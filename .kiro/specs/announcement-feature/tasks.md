# Implementation Plan: Announcement Feature

## Overview

This plan implements the Announcement entity for the RITE site following the verified RITE architecture in `design.md`: a Laravel 12 plain-JSON `Api` controller with `FormRequest` validation and a `auth:sanctum` public/admin route split, a minimal Eloquent model with `scopePublishable`/`scopeRecent`, and a Vue 3 SPA layer (shared `http` client, per-entity `announcementService`, `AdminCrudTable`/`AdminEntityModal`, a public `AnnouncementCard`, an in-house `sanitizeHtml` utility, and reduced-motion-aware Flicker/Shiny CSS animations).

Tasks are ordered along the design's dependency chain: backend data layer → validation → controller/routes → backend tests; then the frontend service → sanitizer → admin integration → public card; then integration verification and documentation. TDD is applied where practical: write failing feature/unit tests before (or alongside) the implementation they describe. Security-boundary and validation tests are **required** (not optional). Backend paths are under `backend/`; frontend paths are under `frontend/`.

## Tasks

- [x] 1. Backend data layer: migration, model, factory
  - [x] 1.1 Create the `announcements` migration
    - Add `database/migrations/xxxx_xx_xx_xxxxxx_create_announcements_table.php` following the `create_news_items_table` style
    - Columns/types per design: `id`; `title` string(255); `content` longText; `icon` string(255) nullable; `image` string(2048) nullable; `type` string(20) default `general`; `is_active` boolean default `false`; `start_date` date nullable; `end_date` date nullable; `timestamps()`
    - Add indexes on `is_active`, `start_date`, `end_date`
    - _Design: Data Models → Database Design. Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 1.13_

  - [x] 1.2 Create the `Announcement` Eloquent model
    - Add `app/Models/Announcement.php` with explicit `$fillable` (`title`, `content`, `icon`, `image`, `type`, `is_active`, `start_date`, `end_date`) and `$casts` (`is_active` => boolean, `start_date`/`end_date` => date)
    - Add `public const TYPES = ['general', 'event', 'urgent']`
    - Implement `scopePublishable($query)`: `is_active = true` AND (`start_date` null OR `whereDate('start_date','<=',Carbon::today())`) AND (`end_date` null OR `whereDate('end_date','>=',Carbon::today())`) — app-timezone calendar-date granularity, inclusive `end_date`
    - Implement `scopeRecent($query)`: `orderByRaw("COALESCE(start_date, DATE(created_at)) DESC")` then `orderByDesc('id')`
    - _Design: Backend Components → Announcement model; Publishable + recency query. Requirements: 1.1, 1.6, 7.2, 7.3, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3_

  - [x] 1.3 Create `AnnouncementFactory` with boundary states
    - Add `database/factories/AnnouncementFactory.php` (UserFactory style): random `title`/`content`, random `type` from `Announcement::TYPES`
    - States: `active()`, `inactive()`, `startingInFuture()` (start_date = today+1), `expired()` (end_date = today-1), `endingToday()` (end_date = today)
    - These states drive the publishable/boundary tests in task 4
    - _Design: Backend Components → Factory. Requirements: 7.2, 8.2, 8.4, 9.1_

- [x] 2. Backend validation: FormRequests
  - [x] 2.1 Implement `StoreAnnouncementRequest`
    - Add `app/Http/Requests/StoreAnnouncementRequest.php`; `authorize()` returns `true` (route middleware enforces auth)
    - Rules per design: `title` => `required|string|max:255`; `content` => `required|string`; `type` => `nullable|in:general,event,urgent`; `icon` => `nullable|string|max:255`; `image` => `nullable|string|max:2048` plus a `regex` allowing an absolute `http(s)://` URL OR a root-relative `/storage/...` path; `is_active` => `boolean`; `start_date` => `nullable|date`; `end_date` => `nullable|date|after_or_equal:start_date`
    - `prepareForValidation()` defaults `type` to `general` when absent
    - _Design: Backend Components → FormRequests (incl. `image` rule clarification). Requirements: 1.2, 1.3, 1.4, 1.5, 1.7, 1.8, 1.10, 1.12, 10.2, 10.3, 10.4, 10.5, 14.5_

  - [x] 2.2 Implement `UpdateAnnouncementRequest`
    - Add `app/Http/Requests/UpdateAnnouncementRequest.php` with the same rule set as Store (full-replacement semantics, consistent with `UpdateNewsRequest`); `authorize()` returns `true`; `end_date` keeps `after_or_equal:start_date`; `prepareForValidation()` defaults `type` to `general` when absent
    - _Design: Backend Components → FormRequests. Requirements: 1.10, 1.12, 4.4, 10.1, 10.4, 10.5, 14.5_

- [x] 3. Backend controller and routes
  - [x] 3.1 Implement `Api/AnnouncementController`
    - Add `app/Http/Controllers/Api/AnnouncementController.php` mirroring `NewsController` (extends `App\Http\Controllers\Controller`, plain JSON)
    - `index()` returns `Announcement::latest()->get()` — ALL records incl. expired/inactive
    - `store(StoreAnnouncementRequest)` creates and returns `message` + `data` with HTTP 201
    - `show($id)` and `destroy($id)` use `findOrFail` (404); `destroy` returns a confirmation `message`
    - `update(UpdateAnnouncementRequest, $id)` uses `findOrFail`, applies `->update(validated())`, returns `message` + `data` with HTTP 200
    - `active()` runs `Announcement::publishable()->recent()->first()`; returns `response()->json(null)` (HTTP 200) when none; otherwise returns ONLY the whitelisted fields `title`, `content`, `icon`, `image`, `type`, `start_date`, `end_date`, and computed `display_date` (`start_date ?? created_at` as a date string)
    - _Design: Components and Interfaces → API Contract, Backend Components → AnnouncementController. Requirements: 2.1, 2.2, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 5.1, 5.2, 7.1, 7.2, 7.3, 7.4, 7.5, 8.5, 14.4_

  - [x] 3.2 Register routes with the correct public/auth split
    - In `backend/routes/api.php`, register `GET announcements/active` OUTSIDE the auth group, beside the other public GETs
    - Inside `Route::middleware('auth:sanctum')->group(...)`, register `GET announcements` (index), `GET announcements/{id}` (show), `POST announcements` (store), `PUT announcements/{id}` and `PATCH announcements/{id}` (update), `DELETE announcements/{id}` (destroy)
    - _Design: Backend Components → Routes. Requirements: 4.5, 5.3, 6.1, 6.2, 6.3, 6.4, 7.1, 8.1, 14.1_

- [x] 4. Backend tests: feature + property-based
  - [x] 4.1 Add a PHP property-based testing dev dependency
    - Add a PHPUnit-compatible PBT library (`innmind/black-box` or `eris`) as a **composer dev dependency** in `backend/composer.json` (require-dev) and install it
    - FLAG: this introduces a new dev-only Composer dependency; it is test-only and not shipped at runtime. Pin to an exact/known version
    - _Design: Testing Strategy (PBT library; do not hand-roll). Requirements: 7, 10_

  - [x] 4.2 Write public `active` selection feature tests
    - Add `backend/tests/Feature` tests (in-memory SQLite, `AnnouncementFactory`): `start_date` = today (included) vs tomorrow (excluded); `end_date` = today (inclusive, included) vs yesterday (expired, excluded); null `start_date`/`end_date`; `is_active = false` excluded; recency tie-breaker (equal effective date → greater `id` wins); 200 + `null` body when none publishable
    - _Design: Testing Strategy → Backend feature tests. Requirements: 7.1, 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3_

  - [x] 4.3 Write public field-whitelist feature test
    - Assert the `active` response contains ONLY `title`, `content`, `icon`, `image`, `type`, `start_date`, `end_date`, `display_date` and excludes `id`, `is_active`, and `created_at`/`updated_at`
    - _Design: API Contract (field whitelist). Requirements: 7.5, 14.4_

  - [x] 4.4 Write admin CRUD + authorization feature tests (REQUIRED security boundary)
    - Authenticated (`actingAs`) create/update/delete succeed with the documented status codes and `message`/`data` shape; unauthenticated create/update/delete → 401 and record unchanged; unknown id on show/update/destroy → 404; admin `index` includes expired/inactive records
    - _Design: Testing Strategy; Error Handling. Requirements: 2.1, 2.2, 3.1, 3.3, 3.4, 4.1, 4.3, 5.1, 5.2, 6.1, 6.2, 6.3, 8.5, 14.1_

  - [x] 4.5 Write validation feature tests (REQUIRED)
    - 422 for: missing `title`, oversized `title` (>255); `image` too long (>2048) and bad format; `type` not in the enum; `end_date` earlier than `start_date` — each asserting the offending field appears in `errors` and nothing is persisted
    - _Design: Testing Strategy; API Contract (422 shape). Requirements: 1.11, 1.12, 10.1, 10.2, 10.3, 10.4, 10.5, 14.5_

  - [x] 4.6 Write Property 1 (publishable selection) property-based test
    - **Property 1: Active endpoint selects the correct single publishable record**
    - Generators MUST cover `start_date`/`end_date` ∈ {today-1, today, today+1, null}; assert the endpoint returns the record maximizing `COALESCE(start_date, created_at)` with greater `id` tie-breaker, and `null` when none publishable; ≥100 iterations; tag `Feature: announcement-feature, Property 1: Active endpoint selects the correct single publishable record`
    - **Validates: Requirements 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3**

  - [x] 4.7 Write Property 2 (whitelist) property-based test
    - **Property 2: Public response exposes only whitelisted fields**
    - For any publishable Announcement, response keys are exactly the whitelist and exclude `id`/`is_active`/timestamps; ≥100 iterations; tag `Feature: announcement-feature, Property 2: Public response exposes only whitelisted fields`
    - **Validates: Requirements 7.5, 14.4**

  - [x] 4.8 Write Property 3 (invalid writes rejected) property-based test
    - **Property 3: Invalid write payloads are rejected and persist nothing**
    - Generate payloads violating a rule (missing `title`; `title`/`content` out of bounds; `image` >2048 or bad format; `type` outside enum; `end_date` < `start_date`); assert 422, a field-level error per offending field, and no stored change; ≥100 iterations; tag `Feature: announcement-feature, Property 3: Invalid write payloads are rejected and persist nothing`
    - **Validates: Requirements 1.11, 1.12, 10.1, 10.2, 10.3, 10.4, 10.5, 14.5**

- [x] 5. Frontend service: `announcementService`
  - [x] 5.1 Implement `announcementService.js`
    - Add `frontend/src/services/announcementService.js` following `newsService.js`: `getAll()` GET `/announcements`; `get(id)` GET `/announcements/{id}`; `create(data)` POST `/announcements`; `update(id,data)` PUT `/announcements/{id}`; `delete(id)` DELETE `/announcements/{id}`; `getActive()` GET `/announcements/active` — each returning `.data` from the shared `http` client
    - _Design: Frontend Components → announcementService.js. Requirements: 2.1, 3.1, 3.3, 4.1, 5.1, 7.1_

  - [x] 5.2 Write `announcementService` Vitest test (REQUIRED)
    - Mock the `http` client; assert each method calls the correct URL and verb and returns `.data`
    - _Design: Testing Strategy → Frontend. Requirements: 2.1, 3.1, 4.1, 5.1, 7.1_

- [x] 6. Frontend sanitizer: `sanitizeHtml`
  - [x] 6.1 Implement `sanitizeHtml.js`
    - Add `frontend/src/utils/sanitizeHtml.js` (dependency-free): parse with `DOMParser`; remove `<script>`/`<style>` elements; strip attributes whose name starts with `on`; strip `href`/`src` whose trimmed lowercased value starts with `javascript:`; return `body.innerHTML`
    - _Design: Frontend Components → HTML sanitizer utility. Requirements: 11.7, 14.3_

  - [x]* 6.2 Write `sanitizeHtml` Vitest test (Property 4)
    - **Property 4: HTML sanitization neutralizes all script vectors**
    - Assert output has no `<script>`/`<style>`, no `on*` attributes, no `javascript:` `href`/`src`, while preserving safe markup; tag `Feature: announcement-feature, Property 4: HTML sanitization neutralizes all script vectors`
    - **Validates: Requirements 11.7, 14.3**

- [x] 7. Frontend admin integration (AdminDashboard + AdminEntityModal)
  - [x] 7.1 Add the Announcements admin table block
    - In `frontend/src/views/AdminDashboard.vue`: add a sidebar nav entry "Announcements" that sets `activeTab = 'announcements'`; add an `AdminCrudTable` block (props `title="Announcements"`, `addLabel="Add Announcement"`, `loading`, `empty`, `emptyMessage`) with columns Type (per-type `tag-badge`), Title, Window (`start_date – end_date`, "—" when null), Active (green/gray badge), Status (client-computed **Expired** when `end_date < today`), Actions (edit/delete)
    - Load via `announcementService.getAll()` on tab activation with a `loading` flag; refresh the list after save/delete; show success/error messages — mirroring the news tab
    - _Design: Frontend Components → Admin dashboard; State Management. Requirements: 3.1, 3.5, 3.6, 3.7, 5.4, 5.5, 5.6, 6.5, 8.5, 11.8_

  - [x] 7.2 Add the `announcement` branch to `AdminEntityModal`
    - In `frontend/src/components/AdminEntityModal.vue`: add an `entityType === 'announcement'` branch emitting `update:field`/`close`/`save` with fields `title` (text), `content` (ArticleEditor), `type` (`<select>` general/event/urgent), `icon` (text), `image` (ImageUploadField uploading via media endpoint, storing returned URL; on failure show error and keep values), `is_active` (checkbox), `start_date` and `end_date` (`<input type="date">`)
    - Render field-level 422 errors adjacent to each field and preserve entered values on error
    - _Design: Frontend Components → Admin modal. Requirements: 2.3, 2.4, 2.6, 4.6, 10.6_

- [x] 8. Frontend public card (AnnouncementCard + Home integration)
  - [x] 8.1 Implement `AnnouncementCard.vue`
    - Add `frontend/src/components/AnnouncementCard.vue` (`<script setup>`): layout with large `icon` left, `title` + `display_date` top-right, sanitized `content` (via `sanitizeHtml` before `v-html`) bottom-right, optional `image` region only when non-empty; per-type accent (general neutral, event informational, urgent high-emphasis); at most one card
    - States: loading (`role="status"` loading text, card/empty/error hidden); empty on success+`null` (Shiny Pill "Something is Coming..."); error state isolated to the card with an AT announcement that does not leak internals
    - Animations: Flicker Text on the title (2–4s cycle, opacity ≥60%) and Shiny Pill (1–3s loop) as scoped CSS; `@media (prefers-reduced-motion: reduce)` static full-opacity fallback; a `matchMedia` listener toggles a reactive flag so a live preference change applies within 500ms
    - Accessibility/responsive: text alternatives for `icon`/`image` (empty alt when decorative); body-text contrast and responsive layout at mobile/tablet/desktop breakpoints without horizontal scroll/clipping
    - _Design: Frontend Components → Public card, Animations. Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9, 12.1, 12.2, 12.3, 12.4, 12.5, 13.1, 13.2, 13.4, 13.5, 13.6_

  - [x] 8.2 Integrate `AnnouncementCard` into `Home.vue`
    - In `frontend/src/views/Home.vue`: render `AnnouncementCard`; on `onMounted` set loading, call `announcementService.getActive()`, render card on object, empty/Shiny Pill on `null`, error state on throw — keeping all other homepage sections rendered and interactive
    - _Design: State Management & API Integration → Home.vue. Requirements: 11.4, 11.5, 11.6, 11.9_

  - [x]* 8.3 Write `AnnouncementCard` Vitest tests
    - Cover loading, card with/without image, empty (Shiny Pill), and error states; per-type accent applied; reduced-motion static fallback
    - _Design: Testing Strategy → Frontend. Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.8, 12.4_

- [x] 9. Integration verification and regression checks
  - [x] 9.1 Run backend checks
    - Run `php artisan test` and `./vendor/bin/pint --test` from `backend/`; fix any failures introduced by this feature; confirm authorized vs unauthenticated (401) end-to-end behavior and the public whitelist via the passing feature tests; document any environment blockers
    - _Design: Testing Strategy → Project commands. Requirements: all_

  - [x] 9.2 Run frontend checks
    - Run `npm test`, `npm run lint`, and `npm run build` from `frontend/`; fix any failures introduced by this feature; confirm the public card loading/empty/error states via the passing Vitest tests; document any environment blockers
    - _Design: Testing Strategy → Project commands. Requirements: all_

- [x] 10. Documentation
  - [x] 10.1 Update `docs/api.md` with the announcement endpoints
    - Add the public `GET /api/announcements/active` and the admin CRUD endpoints (list/show/create/update/delete) in the existing table style, noting auth, purpose, and success status — minimal and accurate
    - _Design: Components and Interfaces → API Contract. Requirements: 7, API contract_

## Notes

- Sub-tasks marked with `*` are optional (property-based and card render tests). Security-boundary tests (4.4) and validation tests (4.5), and the service test (5.2), are **required** and not marked optional.
- Each task references specific requirement sub-clauses and the design section it implements, for traceability.
- TDD: within each backend task, write the failing feature test before the implementation where practical; task 4 consolidates the full feature + property suite.
- Checkpoints are the two verification tasks (9.1, 9.2); run them before considering the feature complete.
- Task 4.1 adds a test-only Composer dev dependency — the one new dependency in the plan; it is flagged intentionally.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "6.1"] },
    { "id": 2, "tasks": ["2.1", "2.2", "6.2"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["3.2", "4.1"] },
    { "id": 5, "tasks": ["4.2", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8", "5.1"] },
    { "id": 6, "tasks": ["5.2", "7.1", "7.2", "8.1"] },
    { "id": 7, "tasks": ["8.2", "8.3"] },
    { "id": 8, "tasks": ["9.1", "9.2"] },
    { "id": 9, "tasks": ["10.1"] }
  ]
}
```
