# Requirements Document

## Introduction

The Announcement feature adds a managed Announcement entity to the RITE website (Mindoro State University Research, Innovation, Technology & Extension). Administrators create, read, update, and delete announcements through the existing Sanctum-authenticated admin dashboard, reusing the shared admin table and modal patterns. The public homepage displays the currently active announcement as a card with a large icon, title, date, and content, with motion-aware animations and a placeholder state when no announcement is active.

These requirements describe business behavior and the public API/UI contract for RITE's verified architecture (Laravel 12 API returning plain JSON/resources; FormRequest validation with `authorize()` returning `true` and route-level `auth:sanctum` enforcement; Vue 3 SPA with per-entity service clients and shared admin CRUD components). This feature is new and not yet implemented. The business decisions that previously shaped the lifecycle, scheduling, `type`, and homepage-selection rules are now resolved and recorded as settled policy in the "Resolved Decisions" section; every requirement reflects those decisions directly.

## Resolved Decisions

The following business decisions are settled and are applied throughout this document as firm requirements.

- **Decision 1 — End-date behavior is hide-on-read.** The System never auto-modifies `is_active`. An expired Announcement (its `end_date` is earlier than the current date) is excluded from public reads based on the current date, but remains visible and manageable to Administrators. No scheduled or background deactivation job is introduced.
- **Decision 2 — Scheduled publishing is honored.** A future `start_date` prevents public visibility until that date arrives. A null `start_date` means the Announcement is publishable immediately, subject to being active and not expired.
- **Decision 3 — `type` is a defined enumeration** with exactly three values: `general`, `event`, and `urgent`. The backend validates `type` against this set, defaulting to `general` when not provided. The admin form offers exactly these three options. Each value has a consistent visual treatment on the public card: `general` is neutral/default, `event` uses an informational accent, and `urgent` uses a high-emphasis accent. Announcement `type` is separate from News `category` and MUST NOT be conflated with it.
- **Decision 4 — Homepage shows a single most-recent publishable Announcement.** The public active-announcement endpoint returns at most one Announcement: the most recent currently-publishable one. There is no dismissal behavior in Phase 1. When no Announcement is publishable, the Shiny_Pill placeholder is shown.

## Date and Timezone Policy

- All date comparisons use the application's configured timezone (`config('app.timezone')`) and are compared at calendar-date granularity (time-of-day is ignored).
- **Publishable** means: `is_active` is `true` AND (`start_date` is null OR `start_date` is on or before the current date) AND (`end_date` is null OR `end_date` is on or after the current date). The `end_date` is **inclusive**: an Announcement is publishable through the entirety of its `end_date` and becomes expired only when `end_date` is earlier than the current date.
- **Publication_Date** used for recency ordering is the `start_date` when present, otherwise the `created_at` timestamp. When two candidates share the same effective Publication_Date, the deterministic tie-breaker selects the one with the greater `id` (the most recently created).

## Glossary

- **System**: The RITE application as a whole, comprising the Laravel 12 API backend and the Vue 3 SPA frontend.
- **Announcement_API**: The backend API responsible for storing, validating, and serving Announcement records.
- **Announcement_Admin_UI**: The admin dashboard area (a tab within `AdminDashboard.vue`) through which authenticated administrators manage announcements using the shared `AdminCrudTable` and `AdminEntityModal` components.
- **Homepage_UI**: The public homepage view (`Home.vue`) and its announcement card component.
- **Announcement**: A content record with the fields `title`, `content`, `icon`, `image`, `type`, `is_active`, `start_date`, and `end_date`.
- **Publishable_Announcement**: An Announcement that satisfies the single concrete Publishable rule defined in the Date and Timezone Policy: `is_active` is `true` AND (`start_date` is null OR on or before the current date) AND (`end_date` is null OR on or after the current date, inclusive). The public active-announcement result is drawn exclusively from Publishable_Announcements.
- **Publication_Date**: The effective recency date of an Announcement used for ordering: the `start_date` when present, otherwise the `created_at` timestamp.
- **Announcement_Type**: The enumerated `type` attribute of an Announcement, restricted to exactly `general` (neutral/default treatment), `event` (informational accent), and `urgent` (high-emphasis accent). Distinct from News `category`.
- **Active_Announcement**: The single Publishable_Announcement surfaced to the public homepage at a given time, selected as the most recent Publishable_Announcement by Publication_Date with the greater-`id` tie-breaker. Used by the Homepage_UI to describe the announcement currently available for display.
- **Administrator**: A user authenticated through the Sanctum stateful SPA session (session cookie plus CSRF), permitted to manage announcements.
- **Visitor**: An unauthenticated public user of the website.
- **Sanctum_Auth**: The Laravel Sanctum stateful SPA authentication enforced by the `auth:sanctum` route middleware group.
- **FormRequest**: A Laravel FormRequest validation class (`StoreAnnouncementRequest` / `UpdateAnnouncementRequest`) whose `authorize()` returns `true`, with authorization enforced at the route layer.
- **Media_Endpoint**: The existing `POST /api/media` endpoint that stores an uploaded image (client-side compressed, server-side converted to WebP) and returns its URL.
- **Reduced_Motion**: The user agent preference expressed by the CSS media feature `prefers-reduced-motion: reduce`.
- **Flicker_Text**: The title animation applied to an active announcement's title on the homepage card.
- **Shiny_Pill**: The animated placeholder element displayed on the homepage when no Active_Announcement exists, showing the text "Something is Coming...".

## Requirements

### Requirement 1: Announcement Data Model

**User Story:** As an Administrator, I want announcements to store a defined set of fields with clear constraints, so that content is structured, valid, and renderable on the public homepage.

#### Acceptance Criteria

1. THE Announcement_API SHALL persist an Announcement with the fields `title`, `content`, `icon`, `image`, `type`, `is_active`, `start_date`, and `end_date`.
2. THE Announcement_API SHALL store `title` as a required text value of 1 to 255 characters.
3. THE Announcement_API SHALL store `content` as a required HTML text value of at least 1 character.
4. THE Announcement_API SHALL store `icon` as an optional text value representing a Material icon name of at most 255 characters.
5. THE Announcement_API SHALL store `image` as an optional URL text value of at most 2048 characters.
6. THE Announcement_API SHALL store `is_active` as a boolean value that defaults to `false` when not provided.
7. THE Announcement_API SHALL store `start_date` as a nullable date value.
8. THE Announcement_API SHALL store `end_date` as a nullable date value.
9. THE Announcement_API SHALL record a creation timestamp and a last-update timestamp for each Announcement.
10. THE Announcement_API SHALL store `type` as one of the enumerated values `general`, `event`, or `urgent`, defaulting to `general` when `type` is not provided.
11. IF a request to persist an Announcement omits `title`, or provides `title` or `content` outside its defined length bounds, or provides `image` exceeding 2048 characters or not in a valid URL format, THEN THE Announcement_API SHALL reject the request, return a validation error response identifying each invalid field, and persist no Announcement record.
12. IF both `start_date` and `end_date` are provided and `end_date` is earlier than `start_date`, THEN THE Announcement_API SHALL reject the request, return a validation error response indicating the invalid date range, and persist no changes.
13. WHEN an Announcement is persisted, THE Announcement_API SHALL set the creation timestamp and last-update timestamp to the time of the operation.

### Requirement 2: Create Announcement (Admin)

**User Story:** As an Administrator, I want to create announcements through the admin dashboard, so that I can publish new information to the homepage.

#### Acceptance Criteria

1. WHEN an Administrator submits a create request with a payload that passes all FormRequest validation rules, THE Announcement_API SHALL persist a new Announcement record and return it in the response body with HTTP status 201.
2. WHEN the Announcement_API returns HTTP status 201 for a create request, THE Announcement_API SHALL include both a confirmation message and the created record data in the JSON response body.
3. WHEN an Administrator opens the create action in the Announcement_Admin_UI, THE Announcement_Admin_UI SHALL render an empty entity form through the shared AdminEntityModal component within 1 second.
4. WHEN an Administrator selects an image in the create form, THE Announcement_Admin_UI SHALL upload the image to the Media_Endpoint and store the returned URL string in the Announcement `image` field before submitting the create request.
5. IF a create request omits the required `title` field or provides a `title` that is empty or exceeds 255 characters, THEN THE Announcement_API SHALL reject the request with HTTP status 422 and return a validation error identifying the `title` field, without persisting any Announcement record.
6. IF an image upload to the Media_Endpoint fails, THEN THE Announcement_Admin_UI SHALL display an error message indicating the upload failure and SHALL retain the Administrator's entered form values.

### Requirement 3: Read Announcements (Admin)

**User Story:** As an Administrator, I want to view existing announcements in a table, so that I can review and manage published content.

#### Acceptance Criteria

1. WHEN an authenticated Administrator requests the announcement list, THE Announcement_API SHALL return a JSON array containing all Announcement records.
2. WHEN no Announcement records exist and an authenticated Administrator requests the announcement list, THE Announcement_API SHALL return an empty JSON array with HTTP status 200.
3. WHEN an authenticated Administrator requests a single Announcement by its unique identifier, THE Announcement_API SHALL return the matching Announcement record as a JSON object with HTTP status 200.
4. IF an authenticated Administrator requests a single Announcement whose identifier does not match any existing record, THEN THE Announcement_API SHALL respond with HTTP status 404 and SHALL NOT return an Announcement record.
5. WHEN the Announcement_Admin_UI loads the announcements tab and the announcement list request completes successfully, THE Announcement_Admin_UI SHALL display each returned Announcement record as a row in the shared AdminCrudTable component within 2 seconds of receiving the response.
6. WHILE the announcement list request is in progress, THE Announcement_Admin_UI SHALL display a loading indicator in the shared AdminCrudTable component.
7. IF the announcement list request fails, THEN THE Announcement_Admin_UI SHALL display an error message indicating the list could not be loaded and SHALL retain the shared AdminCrudTable component in a non-populated state.

### Requirement 4: Update Announcement (Admin)

**User Story:** As an Administrator, I want to edit existing announcements, so that I can correct or refresh published content.

#### Acceptance Criteria

1. WHEN an authenticated Administrator submits a PUT or PATCH update request with a valid payload for an existing Announcement, THE Announcement_API SHALL apply the submitted field changes, persist them, and respond with HTTP status 200.
2. WHEN an authenticated Administrator submits an update request with a valid payload for an existing Announcement, THE Announcement_API SHALL return a response body containing a confirmation message and a data object holding the complete updated Announcement record.
3. IF an update request targets an Announcement identifier that does not exist, THEN THE Announcement_API SHALL respond with HTTP status 404 and SHALL NOT modify any stored record.
4. IF an update request contains one or more field values that fail server-side validation, THEN THE Announcement_API SHALL reject the request with HTTP status 422, return a validation error identifying each invalid field, and SHALL NOT persist any submitted change.
5. IF an update request is submitted without valid authentication, THEN THE Announcement_API SHALL respond with HTTP status 401 and SHALL NOT modify any stored record.
6. WHEN an authenticated Administrator toggles the `is_active` value through the Announcement_Admin_UI and saves, THE Announcement_API SHALL persist the submitted `is_active` value and return the updated record reflecting that value.

### Requirement 5: Delete Announcement (Admin)

**User Story:** As an Administrator, I want to delete announcements, so that I can remove content that is no longer relevant.

#### Acceptance Criteria

1. WHEN an authenticated Administrator submits a delete request for an existing Announcement identified by its unique identifier, THE Announcement_API SHALL permanently remove the corresponding record and respond with HTTP status 200 and a confirmation message indicating the Announcement was deleted.
2. IF an Administrator submits a delete request for an Announcement identifier that does not match any existing record, THEN THE Announcement_API SHALL respond with HTTP status 404 and an error message indicating the Announcement was not found, and SHALL leave all stored records unchanged.
3. IF an unauthenticated caller submits a delete request for an Announcement, THEN THE Announcement_API SHALL respond with HTTP status 401 and SHALL leave the targeted record unchanged.
4. WHEN an Administrator confirms deletion in the Announcement_Admin_UI, THE Announcement_Admin_UI SHALL issue the delete request through the per-entity service client.
5. WHEN the Announcement_Admin_UI receives a successful delete response, THE Announcement_Admin_UI SHALL remove the deleted Announcement from the displayed table by refreshing the table data and SHALL display a success confirmation message.
6. IF the Announcement_Admin_UI receives an error response for a delete request, THEN THE Announcement_Admin_UI SHALL retain the Announcement in the displayed table and SHALL display an error message indicating the deletion failed.

### Requirement 6: Server-Side Authorization

**User Story:** As a RITE stakeholder, I want announcement management restricted to authenticated administrators at the server, so that unauthorized users cannot modify public content.

#### Acceptance Criteria

1. WHEN an Administrator with a valid Sanctum_Auth session submits a create, update, or delete request to the Announcement_API, THE Announcement_API SHALL process the request.
2. IF a Visitor submits a create, update, or delete request to the Announcement_API without a valid Sanctum_Auth session, THEN THE Announcement_API SHALL reject the request with HTTP status 401, SHALL NOT modify any announcement record, and SHALL return an error response indicating authentication is required.
3. IF a request carrying an expired or invalid Sanctum_Auth session is submitted to the Announcement_API for a create, update, or delete operation, THEN THE Announcement_API SHALL reject the request with HTTP status 401, SHALL NOT modify any announcement record, and SHALL return an error response indicating authentication is required.
4. THE Announcement_API SHALL enforce authentication for all create, update, and delete operations at the `auth:sanctum` route middleware layer, such that the authentication check executes before any request-handling logic and independently of any frontend control visibility.
5. WHEN an unauthenticated session attempts to navigate to the announcements management area, THE Announcement_Admin_UI SHALL apply the `requiresAuth` route guard to block access and redirect the session away from the management area, with this guard treated as a usability control and not the server security boundary defined in criteria 2 through 4.

### Requirement 7: Public Active-Announcement Retrieval

**User Story:** As a Visitor, I want the homepage to retrieve the currently active announcement without logging in, so that I can see current information.

#### Acceptance Criteria

1. WHEN a Visitor requests the public active-announcement endpoint, THE Announcement_API SHALL return at most one Announcement as plain JSON with HTTP status 200 without requiring authentication.
2. WHEN at least one Publishable_Announcement exists at the time of the request, THE Announcement_API SHALL return the single most-recent Publishable_Announcement by Publication_Date, where Publication_Date is the `start_date` when present and otherwise the `created_at` timestamp.
3. WHEN two or more Publishable_Announcements share the same Publication_Date, THE Announcement_API SHALL return the one with the greater `id` and SHALL exclude the others from the response.
4. WHEN no Publishable_Announcement exists at the time of the request, THE Announcement_API SHALL return an empty result (null or empty payload) with HTTP status 200 and SHALL NOT return an HTTP error status.
5. WHEN a Visitor requests the public active-announcement endpoint, THE Announcement_API SHALL include in the returned record only the fields `title`, `content`, `icon`, `image`, `type`, and the applicable date, and SHALL exclude all other stored fields.
6. IF a request-processing error prevents retrieval of the Publishable_Announcement, THEN THE Announcement_API SHALL return an error response indicating that retrieval failed and SHALL NOT return partial or stale announcement data.

### Requirement 8: Announcement Lifecycle and End-Date Rules

**User Story:** As an Administrator, I want announcements to stop appearing once they expire, so that outdated information is not shown to Visitors.

#### Acceptance Criteria

1. WHILE an Announcement's `is_active` is `false`, THE Announcement_API SHALL exclude that Announcement from the public active-announcement result.
2. WHILE an Announcement's `end_date` calendar date is strictly earlier than the current server calendar date (evaluated in the application's configured timezone, ignoring time-of-day), THE Announcement_API SHALL exclude that Announcement from the public active-announcement result and SHALL leave the stored `is_active` value unchanged.
3. WHEN an Announcement's `end_date` is null, THE Announcement_API SHALL treat that Announcement as not expired and SHALL NOT exclude it from the public active-announcement result on the basis of end-date expiry.
4. WHEN an Announcement's `end_date` calendar date is equal to the current server calendar date, THE Announcement_API SHALL treat that Announcement as not expired (inclusive end date) and SHALL include it in the public active-announcement result, subject to its `is_active` and `start_date` values.
5. WHEN an Administrator lists or views Announcements through the Announcement_Admin_UI, THE Announcement_API SHALL include expired Announcements so that Administrators can continue to view and manage them.

### Requirement 9: Start-Date Visibility Rules

**User Story:** As an Administrator, I want control over whether a future start date hides an announcement until it begins, so that scheduled publishing behaves as the business intends.

#### Acceptance Criteria

1. WHILE an Announcement's `start_date` calendar date in the application timezone is later than the current calendar date in the application timezone, THE Announcement_API SHALL exclude that Announcement from the public active-announcement result.
2. WHEN an Announcement's `start_date` calendar date in the application timezone is equal to or earlier than the current calendar date in the application timezone, THE Announcement_API SHALL include that Announcement in the public active-announcement result, subject to its `is_active` value and not being expired.
3. WHEN an Announcement has a null `start_date`, THE Announcement_API SHALL treat the Announcement as having no start-date restriction and SHALL include it in the public active-announcement result, subject to its `is_active` value and not being expired.

### Requirement 10: Validation and Error Responses

**User Story:** As an Administrator, I want clear validation errors when I submit invalid data, so that I can correct my input and understand failures.

#### Acceptance Criteria

1. WHEN an Administrator submits a create or update request, THE Announcement_API SHALL validate the payload through a FormRequest before persisting any change, and IF any validation rule fails, THEN THE Announcement_API SHALL reject the request with HTTP status 422, persist no change to stored data, and return a response containing one entry per failing field identifying the field name and a human-readable message describing the failure.
2. IF a request includes a `title` that is empty, missing, or longer than 255 characters, THEN THE Announcement_API SHALL reject the request with HTTP status 422 and a validation error identifying the `title` field.
3. IF a request includes an `image` URL longer than 2048 characters or not matching a valid URL format, THEN THE Announcement_API SHALL reject the request with HTTP status 422 and a validation error identifying the `image` field.
4. IF a request includes both `start_date` and `end_date` and the `end_date` is earlier than the `start_date`, THEN THE Announcement_API SHALL reject the request with HTTP status 422 and a validation error identifying the `end_date` field.
5. IF a request includes a `type` value that is not one of `general`, `event`, or `urgent`, THEN THE Announcement_API SHALL reject the request with HTTP status 422 and a validation error identifying the `type` field.
6. WHEN the Announcement_API returns a 422 validation response, THE Announcement_Admin_UI SHALL display each returned field-level error message adjacent to its corresponding form field within 500 milliseconds of receiving the response, and SHALL retain all values the Administrator entered in the form without clearing or resetting them.

### Requirement 11: Public Homepage Display

**User Story:** As a Visitor, I want to see the active announcement presented as a clear card, so that I can read current information at a glance.

#### Acceptance Criteria

1. WHILE an Active_Announcement is available, THE Homepage_UI SHALL display an announcement card showing the `icon` as a large icon positioned on the left side of the card, the `title` and the Announcement's date in the top-right area, and the `content` in the bottom-right area.
2. WHILE an Active_Announcement is available and includes a non-empty `image`, THE Homepage_UI SHALL render the `image` within the card.
3. IF an Active_Announcement is available and its `image` value is empty or absent, THEN THE Homepage_UI SHALL display the card without an image region and SHALL render the remaining card fields.
4. WHILE the Homepage_UI is retrieving the active announcement, THE Homepage_UI SHALL display a loading state and SHALL NOT display the announcement card, the error state, or the Shiny_Pill placeholder.
5. WHEN retrieval succeeds and no Active_Announcement exists, THE Homepage_UI SHALL display the Shiny_Pill placeholder showing the text "Something is Coming...".
6. IF retrieval of the active announcement fails, THEN THE Homepage_UI SHALL display an error state indicating that the announcement could not be loaded, SHALL NOT display the announcement card, and SHALL keep all other homepage sections rendered and interactive.
7. WHILE an Active_Announcement is available, THE Homepage_UI SHALL render the `content` as HTML such that any embedded script content is not executed.
8. WHILE an Active_Announcement is available, THE Homepage_UI SHALL apply a distinct visual treatment to the announcement card according to the Announcement's `type` value: `general` uses the neutral/default treatment, `event` uses an informational accent, and `urgent` uses a high-emphasis accent.
9. WHILE an Active_Announcement is available, THE Homepage_UI SHALL display at most one announcement card at a time.

### Requirement 12: Animation and Reduced-Motion Behavior

**User Story:** As a Visitor, including one who is sensitive to motion, I want announcement animations to be tasteful and respectful of my motion preference, so that the homepage is comfortable to use.

#### Acceptance Criteria

1. WHILE an Active_Announcement is displayed and Reduced_Motion is not requested, THE Homepage_UI SHALL apply the Flicker_Text animation to the announcement `title` with each flicker cycle completing within 2 to 4 seconds and the title returning to full opacity at the end of every cycle.
2. WHILE an Active_Announcement is displayed and Reduced_Motion is not requested, THE Homepage_UI SHALL keep the animated `title` text opacity at or above 60 percent at all points of the Flicker_Text animation cycle so the text remains readable.
3. WHILE no Active_Announcement exists and Reduced_Motion is not requested, THE Homepage_UI SHALL apply the Shiny_Pill animation to the empty-state placeholder with each animation cycle completing within 1 to 3 seconds and repeating continuously while the placeholder is displayed.
4. IF Reduced_Motion is requested, THEN THE Homepage_UI SHALL present the announcement `title` and the empty-state placeholder as static text with no opacity, position, or transform changes over time, with the title displayed at full opacity.
5. IF Reduced_Motion changes from requested to not requested, or from not requested to requested, while the Homepage_UI is displayed, THEN THE Homepage_UI SHALL apply the matching animated or static presentation within 500 milliseconds without reloading the page.

### Requirement 13: Accessibility and Responsive Behavior

**User Story:** As a Visitor using assistive technology or a range of devices, I want the announcement card to be accessible and responsive, so that I can read it regardless of how I browse.

#### Acceptance Criteria

1. THE Homepage_UI SHALL render announcement body text against its background with a contrast ratio of at least 4.5:1 for text smaller than 18pt (or 14pt bold) and at least 3:1 for text that is 18pt and larger (or 14pt bold and larger).
2. THE Homepage_UI SHALL provide a text alternative for the announcement `icon` and `image` that conveys their purpose, and WHERE an `icon` or `image` is decorative and conveys no information, THE Homepage_UI SHALL expose it to assistive technology as having an empty text alternative.
3. WHERE the announcement card includes an interactive control, THE Homepage_UI SHALL make that control reachable and operable using only the keyboard, SHALL expose the control's name, role, and state to assistive technology, and SHALL display a focus indicator with a contrast ratio of at least 3:1 against adjacent colors while the control is focused.
4. WHILE the viewport width is between 320 and 767 pixels (mobile), between 768 and 1023 pixels (tablet), or 1024 pixels and above (desktop), THE Homepage_UI SHALL lay out the announcement card so that all text and controls remain fully visible without horizontal scrolling, clipping, or truncation that hides information, and without requiring content to be enlarged beyond 200 percent to remain readable.
5. WHILE the announcement card is in its loading state, THE Homepage_UI SHALL expose a status indication to assistive technology identifying that content is loading.
6. WHEN the announcement card enters its empty or error state, THE Homepage_UI SHALL announce a message to assistive technology identifying the state, and IF the state is an error, THEN THE Homepage_UI SHALL convey that the announcement failed to load without exposing internal error details.

### Requirement 14: Security

**User Story:** As a RITE stakeholder, I want the announcement feature to follow the site's security conventions, so that public content cannot be tampered with and the site is protected from injection.

#### Acceptance Criteria

1. IF a create, update, or delete request to the Announcement_API is received without a valid authenticated Sanctum_Auth session, THEN THE Announcement_API SHALL reject the request with HTTP status 401 and SHALL NOT modify any announcement data.
2. IF an Administrator submits a state-changing request (create, update, or delete) without a valid CSRF token consistent with the Sanctum stateful SPA configuration, THEN THE Announcement_API SHALL reject the request with HTTP status 419 and SHALL NOT modify any announcement data.
3. WHEN the Homepage_UI renders the `content` HTML, THE Homepage_UI SHALL sanitize the HTML by removing or neutralizing all `<script>` elements, inline event-handler attributes, and `javascript:` URLs so that no embedded script executes.
4. WHEN the public active-announcement endpoint returns a response, THE Announcement_API SHALL include only the whitelisted public display fields and SHALL exclude all administrative, audit, and internal fields from the response payload.
5. IF a create or update request contains an `image` or `icon` value that is not a string or exceeds its allowed length, THEN THE Announcement_API SHALL reject the request with HTTP status 422, return a validation error indicating the offending field, and SHALL NOT persist any changes.
