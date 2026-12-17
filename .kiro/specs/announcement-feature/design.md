# Design Document

## Overview

This design adds a managed **Announcement** entity to the RITE website. Administrators manage announcements through the existing Sanctum-authenticated admin dashboard, and the public homepage surfaces at most one currently-publishable announcement as an animated card. The design adapts the IBIBES announcement *business concepts* (a single prominent announcement with icon, title, date, content, and tasteful motion) to RITE's verified Laravel 12 + Vue 3 architecture. It introduces **no new backend Composer dependency** and reuses existing patterns end to end (plain-JSON API controllers, `FormRequest` validation, route-level `auth:sanctum`, the shared `http` axios client, per-entity service modules, `AdminCrudTable`/`AdminEntityModal`, and the existing `POST /api/media` upload).

How the design maps to the Resolved Decisions in `requirements.md`:

- **Decision 1 — hide-on-read end date.** Expiry is computed at read time in the public query (`whereDate` on `end_date`). `is_active` is never auto-modified and no scheduled/background job exists. Admin reads include expired records (Req 8.5).
- **Decision 2 — scheduled publishing.** A future `start_date` hides the record from public reads via the same read-time query; a null `start_date` is immediately publishable (Req 9).
- **Decision 3 — `type` enum.** `type ∈ {general, event, urgent}`, default `general`, validated server-side (Req 1.10, 10.5) and rendered with per-type accents (Req 11.8).
- **Decision 4 — single most-recent publishable announcement.** The public endpoint returns at most one record selected by recency with a deterministic tie-breaker; no dismissal in Phase 1 (Req 7).

The only notable new *code* dependency is on the **frontend**: a small, dependency-free in-house HTML sanitizer utility used before `v-html` on the public card (Req 11.7, 14.3). This is intentionally written in-house to avoid adding a package; DOMPurify is noted as an optional future upgrade that would require explicit approval.

## Architecture

```mermaid
flowchart LR
  subgraph Client [Vue 3 SPA]
    Home[Home.vue + AnnouncementCard.vue]
    Admin[AdminDashboard.vue + AdminCrudTable + AdminEntityModal]
    Svc[announcementService.js]
    HTTP[api/http.js axios client]
  end
  subgraph Server [Laravel 12 API]
    RoutesPub[routes/api.php public GET]
    RoutesAuth["routes/api.php auth:sanctum group"]
    Ctrl[Api/AnnouncementController]
    FR[Store/UpdateAnnouncementRequest]
    Model[Announcement Eloquent model]
  end
  DB[(SQLite / MySQL)]

  Home -->|getActive| Svc
  Admin -->|getAll/get/create/update/delete| Svc
  Svc --> HTTP
  HTTP -->|GET /api/announcements/active| RoutesPub
  HTTP -->|"POST/PUT/PATCH/DELETE + cookie + X-XSRF-TOKEN"| RoutesAuth
  RoutesPub --> Ctrl
  RoutesAuth -->|auth:sanctum| Ctrl
  Ctrl --> FR
  Ctrl --> Model
  Model --> DB
```

Two flows:

1. **Public read flow (unauthenticated, Req 7).** `Home.vue` calls `announcementService.getActive()` on mount. The request hits `GET /api/announcements/active`, registered **outside** the auth group. The controller runs the `publishable()` + recency ordering query, whitelists display fields, and returns a single record or `null` with HTTP 200.

2. **Admin CRUD flow (authenticated, Req 2–6, 14).** The admin tab calls `announcementService` methods. The shared `http` client sends the Sanctum session cookie (`withCredentials`) and `X-XSRF-TOKEN` header; on a `419` it auto-refreshes the CSRF cookie once and retries. Write routes live **inside** `Route::middleware('auth:sanctum')->group(...)`, so authentication executes before controller logic (Req 6.4). Image selection in the form first uploads to `POST /api/media`, which returns a `url`; that URL string is stored in the announcement `image` field (Req 2.4).

## Data Models

This section covers the persisted data model (the `announcements` table and its Eloquent model). The API-facing contract follows under Components and Interfaces.

#### Database Design

New migration `database/migrations/xxxx_xx_xx_xxxxxx_create_announcements_table.php`, following the style of `create_news_items_table`:

```php
Schema::create('announcements', function (Blueprint $table) {
    $table->id();
    $table->string('title', 255);
    $table->longText('content');
    $table->string('icon', 255)->nullable();
    $table->string('image', 2048)->nullable();
    $table->string('type', 20)->default('general');
    $table->boolean('is_active')->default(false);
    $table->date('start_date')->nullable();
    $table->date('end_date')->nullable();
    $table->timestamps();

    $table->index('is_active');
    $table->index('start_date');
    $table->index('end_date');
});
```

Column rationale (Req 1):

| Column | Type | Rule |
| --- | --- | --- |
| `id` | bigint PK | tie-breaker for recency (Req 7.3) |
| `title` | string(255) | required 1–255 (Req 1.2) |
| `content` | longText | required HTML ≥1 char (Req 1.3) |
| `icon` | string(255) nullable | Material icon name (Req 1.4) |
| `image` | string(2048) nullable | media URL string (Req 1.5) |
| `type` | string(20) default `general` | enum enforced in validation, not DB (Req 1.10) |
| `is_active` | boolean default `false` | (Req 1.6) |
| `start_date` | date nullable | scheduled publish (Req 1.7, 9) |
| `end_date` | date nullable | inclusive expiry (Req 1.8, 8) |
| `timestamps` | datetime | created/updated (Req 1.9, 1.13) |

**`type` as `string(20)`, not a DB enum:** SQLite (test DB) does not support a portable native enum, and the codebase keeps constraints in `FormRequest` validation. Using a plain string column with `in:` validation keeps SQLite + MySQL behavior identical and matches how News `category` is stored.

**Date columns + timezone:** `start_date`/`end_date` are `date` columns (no time component), compared with `whereDate(...)` against the app-timezone "today" (`Carbon::today()` resolves in `config('app.timezone')`). This gives calendar-date granularity identically on SQLite and MySQL.

**Publishable + recency query (the concrete selection rule, Req 7.2, 7.3, 8, 9):**

```php
$today = \Carbon\Carbon::today(); // app timezone, date-only

Announcement::query()
    ->where('is_active', true)
    ->where(fn ($q) => $q->whereNull('start_date')->orWhereDate('start_date', '<=', $today))
    ->where(fn ($q) => $q->whereNull('end_date')->orWhereDate('end_date', '>=', $today))
    // recency: start_date else created_at, DESC; tie-break greater id DESC
    ->orderByRaw('COALESCE(start_date, DATE(created_at)) DESC')
    ->orderByDesc('id')
    ->first();
```

- `end_date` is **inclusive** (`>=` today) so a record is publishable through the whole of its `end_date` (Req 8.4).
- Recency uses `COALESCE(start_date, DATE(created_at))`; `DATE(created_at)` is valid on both SQLite and MySQL. Ties resolve by greater `id` (Req 7.3). This ordering is encapsulated in a model scope so it is defined once.

## Components and Interfaces

### API Contract

All responses are plain JSON / resources (no `{success,data}` envelope), matching `NewsController`. Writes return `message` + `data`; `show/update/destroy` use `findOrFail` (404); validation failures return Laravel's standard 422 shape.

| Method | Path | Auth | Purpose | Success |
| --- | --- | --- | --- | --- |
| GET | `/api/announcements/active` | public | most-recent publishable, whitelisted fields | 200, object or `null` |
| GET | `/api/announcements` | `auth:sanctum` | list ALL (incl. expired/inactive) | 200, array |
| GET | `/api/announcements/{id}` | `auth:sanctum` | single full record | 200 / 404 |
| POST | `/api/announcements` | `auth:sanctum` | create | 201, `message`+`data` |
| PUT/PATCH | `/api/announcements/{id}` | `auth:sanctum` | update | 200, `message`+`data` / 404 / 422 |
| DELETE | `/api/announcements/{id}` | `auth:sanctum` | delete | 200, `message` / 404 |

**Public `GET /api/announcements/active` field whitelist (Req 7.5, 14.4).** The response includes only `title`, `content`, `icon`, `image`, `type`, and the applicable date — never `is_active`, `id`, or audit timestamps.

Applicable date decision: the endpoint returns **both `start_date` and `end_date`** plus a computed **`display_date`** (`start_date ?? created_at`, formatted as a calendar date). Rationale: `display_date` is the single value the card shows top-right (Req 11.1) and mirrors the Publication_Date rule, so the frontend needs no date logic; `start_date`/`end_date` are harmless, already public-facing scheduling facts and let the card optionally show a window without exposing any internal/audit field. This stays minimal while satisfying Req 7.5's "applicable date".

Public response (announcement present):

```json
{
  "title": "Research Colloquium 2026",
  "content": "<p>Join us for the annual colloquium.</p>",
  "icon": "campaign",
  "image": "/storage/cms/6f0e....webp",
  "type": "event",
  "start_date": "2026-07-01",
  "end_date": "2026-07-15",
  "display_date": "2026-07-01"
}
```

Public response (none publishable, Req 7.4): HTTP 200 with body `null`.

Admin create request:

```json
{ "title": "Maintenance Notice", "content": "<p>Downtime Saturday.</p>", "type": "urgent",
  "icon": "warning", "image": "/storage/cms/....webp", "is_active": true,
  "start_date": "2026-07-01", "end_date": "2026-07-02" }
```

Admin write success (201/200):

```json
{ "message": "Announcement created successfully", "data": { "id": 12, "title": "Maintenance Notice", "...": "..." } }
```

Validation failure (422, Laravel standard shape, Req 10):

```json
{ "message": "The title field is required.",
  "errors": { "title": ["The title field is required."],
              "end_date": ["The end date must be a date after or equal to start date."] } }
```

404 for unknown id (`findOrFail`); 401 for unauthenticated write (middleware, Req 6/14); 419 for missing/invalid CSRF (Sanctum, Req 14.2).

### Backend Components

#### `app/Models/Announcement.php`

Minimal Eloquent model. Per the brief, use explicit `$fillable` + `$casts` (rather than News's `$guarded = []`) because `type`/`is_active`/dates benefit from explicit mass-assignment intent and casting:

```php
class Announcement extends Model
{
    protected $fillable = ['title', 'content', 'icon', 'image', 'type', 'is_active', 'start_date', 'end_date'];

    protected $casts = [
        'is_active'  => 'boolean',
        'start_date' => 'date',
        'end_date'   => 'date',
    ];

    public const TYPES = ['general', 'event', 'urgent'];

    public function scopePublishable($query)
    {
        $today = \Illuminate\Support\Carbon::today();
        return $query->where('is_active', true)
            ->where(fn ($q) => $q->whereNull('start_date')->orWhereDate('start_date', '<=', $today))
            ->where(fn ($q) => $q->whereNull('end_date')->orWhereDate('end_date', '>=', $today));
    }

    public function scopeRecent($query)
    {
        return $query->orderByRaw('COALESCE(start_date, DATE(created_at)) DESC')->orderByDesc('id');
    }
}
```

#### `app/Http/Controllers/Api/AnnouncementController.php`

Mirrors `NewsController` (extends `App\Http\Controllers\Controller`, plain JSON):

```php
public function index() {                   // admin: ALL records (Req 3.1, 8.5)
    return response()->json(Announcement::latest()->get());
}
public function store(StoreAnnouncementRequest $r) {           // Req 2
    $item = Announcement::create($r->validated());
    return response()->json(['message' => 'Announcement created successfully', 'data' => $item], 201);
}
public function show(string $id) {          // Req 3.3/3.4
    return response()->json(Announcement::findOrFail($id));
}
public function update(UpdateAnnouncementRequest $r, string $id) { // Req 4
    $item = Announcement::findOrFail($id);
    $item->update($r->validated());
    return response()->json(['message' => 'Announcement updated successfully', 'data' => $item]);
}
public function destroy(string $id) {       // Req 5
    Announcement::findOrFail($id)->delete();
    return response()->json(['message' => 'Announcement deleted successfully']);
}
public function active() {                  // public, Req 7
    $a = Announcement::publishable()->recent()->first();
    if (! $a) return response()->json(null);     // Req 7.4
    return response()->json([                     // whitelist, Req 7.5 / 14.4
        'title' => $a->title, 'content' => $a->content, 'icon' => $a->icon,
        'image' => $a->image, 'type' => $a->type,
        'start_date' => optional($a->start_date)->toDateString(),
        'end_date' => optional($a->end_date)->toDateString(),
        'display_date' => optional($a->start_date ?? $a->created_at)->toDateString(),
    ]);
}
```

#### FormRequests (`app/Http/Requests/`)

Both set `authorize(): true` (route middleware enforces auth, Req 6.4), matching `StoreNewsRequest`.

`StoreAnnouncementRequest::rules()`:

```php
return [
    'title'      => 'required|string|max:255',          // Req 1.2, 10.2
    'content'    => 'required|string',                  // Req 1.3
    'type'       => 'nullable|in:general,event,urgent', // Req 1.10, 10.5 (default applied in prepareForValidation)
    'icon'       => 'nullable|string|max:255',          // Req 1.4, 14.5
    'image'      => 'nullable|url|max:2048',            // Req 1.5, 10.3, 14.5
    'is_active'  => 'boolean',                           // Req 1.6
    'start_date' => 'nullable|date',                    // Req 1.7
    'end_date'   => 'nullable|date|after_or_equal:start_date', // Req 1.12, 10.4
];
```

`prepareForValidation()` defaults `type` to `general` when absent (Req 1.10). `UpdateAnnouncementRequest` uses the same rule set (full-replacement semantics, consistent with `UpdateNewsRequest`); `after_or_equal:start_date` still guards the date range on update (Req 10.4). The `url` rule permits the relative `/storage/...` path returned by the media endpoint only if `url` accepts it — since media returns a root-relative path, `image` validation uses `string|max:2048` with a format check noted below rather than strict `url`.

> Clarification on `image` rule: `POST /api/media` returns a **root-relative** path (`/storage/cms/...webp`), which Laravel's `url` rule rejects. To satisfy Req 10.3/14.5 (length + "valid URL format") while accepting the media endpoint's own output, the rule is `nullable|string|max:2048` plus a `regex` allowing either an absolute `http(s)://` URL or a root-relative `/storage/...` path. This is the single deviation-worthy detail and is called out explicitly so it is not treated as an invented pattern.

#### Routes (`routes/api.php`) — correct public/auth split

Public read (outside the auth group, beside the other public GETs):

```php
Route::get('announcements/active', [AnnouncementController::class, 'active']);
```

Admin operations (inside `Route::middleware('auth:sanctum')->group`):

```php
Route::get('announcements', [AnnouncementController::class, 'index']);
Route::get('announcements/{id}', [AnnouncementController::class, 'show']);
Route::post('announcements', [AnnouncementController::class, 'store']);
Route::put('announcements/{id}', [AnnouncementController::class, 'update']);
Route::patch('announcements/{id}', [AnnouncementController::class, 'update']);
Route::delete('announcements/{id}', [AnnouncementController::class, 'destroy']);
```

Register `announcements/active` before `announcements/{id}` is irrelevant here because they live in different groups and paths don't collide; the admin list/show stay authenticated so expired/inactive records are never public (Req 7, 8.1).

#### Factory (`database/factories/AnnouncementFactory.php`)

For tests, following `UserFactory` style — random title/content, random `type` from `Announcement::TYPES`, with states like `active()`, `inactive()`, `startingInFuture()`, `expired()`, `endingToday()` to drive boundary tests.

### Frontend Components

#### `src/services/announcementService.js`

Follows `newsService.js` exactly, plus `getActive()`:

```js
import { http } from "@/api/http";
export const announcementService = {
  async getAll()        { return (await http.get("/announcements")).data; },
  async get(id)         { return (await http.get(`/announcements/${id}`)).data; },
  async create(data)    { return (await http.post("/announcements", data)).data; },
  async update(id,data) { return (await http.put(`/announcements/${id}`, data)).data; },
  async delete(id)      { return (await http.delete(`/announcements/${id}`)).data; },
  async getActive()     { return (await http.get("/announcements/active")).data; },
};
```

#### Admin dashboard (`src/views/AdminDashboard.vue`)

- **Sidebar nav entry** "Announcements" (emits `navigate`), setting `activeTab = 'announcements'`.
- **`AdminCrudTable` block** with props `title="Announcements"`, `addLabel="Add Announcement"`, `page`, `totalPages`, `loading`, `empty`, `emptyMessage`. Columns (thead slot) and rows (default slot):

  | Column | Content |
  | --- | --- |
  | Type | `span.tag-badge` variant per type: general = neutral/gray, event = blue, urgent = red (Req 11.8 mirror) |
  | Title | text |
  | Window | `start_date – end_date` (em dash; "—" when null) |
  | Active | `is_active` as a tag-badge (green active / gray inactive) |
  | Status | client-computed **Expired** indicator when `end_date < today` (Req 8.5 visibility; computed in the component, server still returns the record) |
  | Actions | `button.btn-sm.edit` (open modal) + `button.btn-sm.delete` |

- Loads via `announcementService.getAll()` on tab activation; shows loading via `AdminCrudTable`'s `loading` prop (Req 3.6); refreshes the list after save/delete (Req 5.5), mirroring the existing news flow.

#### Admin modal (`src/components/AdminEntityModal.vue`)

Add an `entityType === 'announcement'` branch emitting `update:field`, `close`, `save`. Fields:

| Field | Control |
| --- | --- |
| `title` | text input |
| `content` | existing **ArticleEditor** rich editor (content is HTML, like news) |
| `type` | `<select>` with general / event / urgent |
| `icon` | text input (Material icon name) |
| `image` | existing **ImageUploadField** (uploads via `mediaService` to `POST /api/media`, stores returned URL — Req 2.4; on failure shows error and keeps values — Req 2.6) |
| `is_active` | checkbox |
| `start_date` | `<input type="date">` |
| `end_date` | `<input type="date">` |

Field-level 422 errors render adjacent to each field and form values are preserved on error (Req 10.6).

#### Public card (`src/components/AnnouncementCard.vue`)

`<script setup>` component consuming `announcementService.getActive()`. Layout (Req 11.1): large `icon` on the left; `title` + `display_date` top-right; sanitized `content` bottom-right; optional `image` region rendered only when `image` is non-empty (Req 11.2/11.3). Per-type accent on the card border/badge (general neutral, event blue `#094A25`-family informational, urgent red; accent `#10b981` echoed from brand tokens — Req 11.8). At most one card (Req 11.9).

States (Req 11.4–11.6):
- **loading**: skeleton/spinner, `role="status"` with loading text (Req 13.5); card/empty/error hidden.
- **empty** (success + `null`): **Shiny Pill** placeholder "Something is Coming..." (Req 11.5).
- **error**: inline error state that does not break the rest of `Home.vue` (Req 11.6), announced to AT without leaking internals (Req 13.6).

#### HTML sanitizer utility (`src/utils/sanitizeHtml.js`)

Dependency-free, used before `v-html` (Req 11.7, 14.3). Minimal allowlist approach:
1. Parse the string with `DOMParser` into a detached document.
2. Remove `<script>` and `<style>` elements entirely.
3. Strip any attribute whose name starts with `on` (inline event handlers).
4. Strip `href`/`src` attributes whose trimmed, lower-cased value starts with `javascript:`.
5. Return `body.innerHTML`.

This neutralizes script execution, inline handlers, and `javascript:` URLs. **DOMPurify is noted as a possible future upgrade** (broader coverage) but would add a dependency and therefore requires explicit approval; it is out of scope for Phase 1.

#### Animations (no new dependencies, reduced-motion aware — Req 12)

- **Flicker Text** (active title): scoped CSS `@keyframes` cycling opacity, each cycle 2–4s, opacity never below 60% (Req 12.1/12.2).
- **Shiny Pill** (empty state): scoped CSS sheen sweep, cycle 1–3s, loops while shown (Req 12.3).
- Both guarded by `@media (prefers-reduced-motion: reduce)` → static full-opacity text, no transforms (Req 12.4). A `matchMedia('(prefers-reduced-motion: reduce)')` listener toggles a reactive flag so a live preference change applies within 500ms without reload (Req 12.5).
- Ports the IBIBES *concept* only, written as idiomatic Vue 3 `<script setup>` + scoped CSS — no React imports.

### State Management & API Integration

- **Home.vue**: on `onMounted`, set `loading = true`, call `announcementService.getActive()`. On success with an object → render card; on success with `null` → empty/Shiny Pill; on throw → error state. No global store needed (single transient fetch), consistent with existing homepage sections.
- **AdminDashboard.vue**: when the announcements tab becomes active, load `getAll()` into a local reactive list with a `loading` flag bound to `AdminCrudTable`. After a successful `create`/`update`/`delete`, re-call `getAll()` to refresh (Req 5.5) and show a success message — mirroring the existing news tab behavior so no new state pattern is introduced.

## Error Handling

| Condition | Backend | Frontend |
| --- | --- | --- |
| Unauthenticated write (Req 6.2, 14.1) | `auth:sanctum` → 401 | `requiresAuth` guard blocks route; surfaced error |
| Missing/invalid CSRF (Req 14.2) | Sanctum → 419 | `http` auto-refreshes CSRF cookie once and retries |
| Unknown id (Req 3.4, 4.3, 5.2) | `findOrFail` → 404 | show "not found"; keep table unchanged (Req 5.6) |
| Validation failure (Req 10) | FormRequest → 422 `{message, errors}` | map `errors` to field messages; preserve entered values (Req 10.6) |
| Public retrieval failure (Req 7.6, 11.6) | error response, no partial data | error state; rest of homepage stays interactive |

The public card's error state is isolated to the card component so a failed `getActive()` never prevents the rest of `Home.vue` from rendering (Req 11.6).

## Security Considerations

- **Server-enforced auth (Req 6, 14.1):** all create/update/delete routes inside `auth:sanctum`; the check runs before controller logic and independent of frontend control visibility. The SPA route guard is a usability aid only (Req 6.5).
- **CSRF (Req 14.2):** Sanctum stateful SPA; `http` sends `X-XSRF-TOKEN` and handles 419 retry.
- **Public field whitelist (Req 7.5, 14.4):** `active()` returns only whitelisted fields; no `id`, `is_active`, or timestamps leak.
- **HTML sanitization (Req 11.7, 14.3):** content sanitized before `v-html` as described above.
- **Input validation (Req 10, 14.5):** `type` restricted to the enum; `image`/`icon` length-bounded and string-typed; date range enforced; invalid requests rejected with 422 and persist nothing.
- **No secrets exposed:** no credentials or config returned in any response.

## Testing Strategy

A **dual approach**: property-based tests for the input-varying selection/validation logic, plus example-based unit/integration/feature tests for specific scenarios and boundaries. PBT applies here because the publishable-selection and date-boundary rules are pure, input-driven logic where generating many `(is_active, start_date, end_date, created_at, id)` combinations finds boundary bugs that 2–3 examples would miss. UI rendering, admin CRUD wiring, and the sanitizer's concrete cases are covered by example-based tests (PBT not appropriate for rendering/CRUD side effects).

**Backend — PHPUnit feature tests** (`backend/tests/Feature`, in-memory SQLite per `phpunit.xml`, `AnnouncementFactory`, Sanctum `actingAs`, following `ApiSecurityTest` style):
- Public `active` selection: boundaries at `start_date` = today / tomorrow, `end_date` = today (inclusive, publishable) / yesterday (expired), null start/end, inactive excluded, recency tie-breaker (equal effective date → greater `id`), and public field whitelist (no `id`/`is_active`/timestamps). 200 + `null` when none.
- Admin CRUD: authorized create/update/delete succeed; unauthenticated writes → 401; unknown id → 404; admin list includes expired/inactive.
- Validation: 422 for missing/oversized `title`, bad `image` length/format, `type` not in enum, `end_date` before `start_date`.

**Property-based tests** use a PBT library for PHP (e.g. an existing PHPUnit-compatible generator such as `innmind/black-box` or `eris`); **do not hand-roll PBT**. Each property test runs **≥100 iterations** and is tagged `Feature: announcement-feature, Property {n}: {text}`.

**Frontend — Vitest** (`npm test`):
- `announcementService`: each method hits the right URL/verb (mock `http`).
- `AnnouncementCard`: loading, card (with/without image), empty (Shiny Pill), and error states render correctly; per-type accent applied; reduced-motion fallback.
- `sanitizeHtml`: strips `<script>`/`<style>`, `on*` attributes, and `javascript:` URLs while preserving safe markup.

Project commands (run after implementation): `php artisan test`, `pint` (backend); `npm test`, `npm run lint`, `npm run build` (frontend).

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The following properties were derived from the prework analysis. The date-boundary acceptance criteria (Req 8.2/8.3/8.4, 9.1/9.3) are not separate properties — they are generator-coverage requirements folded into Property 1 (the generators must produce `start_date`/`end_date` equal to today-1, today, today+1, and null). Middleware/CSRF/404 behaviors are covered by integration/example feature tests, not properties.

### Property 1: Active endpoint selects the correct single publishable record

*For any* set of Announcement records, the public active-announcement endpoint returns exactly the most-recent Publishable_Announcement — the one maximizing `COALESCE(start_date, created_at)` with the greater `id` as tie-breaker — and returns an empty result (`null`) when no record is publishable, where Publishable means `is_active` is true AND (`start_date` is null OR on-or-before today) AND (`end_date` is null OR on-or-after today) in the application timezone at calendar-date granularity.

**Validates: Requirements 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3**

### Property 2: Public response exposes only whitelisted fields

*For any* publishable Announcement, the public active-announcement response contains exactly the fields `title`, `content`, `icon`, `image`, `type`, and the applicable date fields, and excludes `id`, `is_active`, and all audit/timestamp fields.

**Validates: Requirements 7.5, 14.4**

### Property 3: Invalid write payloads are rejected and persist nothing

*For any* create or update payload that violates a validation rule — missing `title`, `title` or `content` outside their length bounds, `image` exceeding 2048 characters or not a valid format, `type` outside `{general, event, urgent}`, or `end_date` earlier than `start_date` — the Announcement_API rejects the request with HTTP 422, returns a field-level error for each offending field, and leaves stored records unchanged.

**Validates: Requirements 1.11, 1.12, 10.1, 10.2, 10.3, 10.4, 10.5, 14.5**

### Property 4: HTML sanitization neutralizes all script vectors

*For any* HTML string, the sanitized output contains no `<script>` or `<style>` elements, no attribute whose name begins with `on`, and no `href`/`src` attribute whose value resolves to a `javascript:` URL, while preserving safe markup.

**Validates: Requirements 11.7, 14.3**
