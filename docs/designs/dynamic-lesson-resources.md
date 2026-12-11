# Dynamic Lesson Resources

*   **Author:** Mostafa Yaser
*   **Status:** Review
*   **Date:** 2026-12-03

--------------------------------------------------------------------------------

## Overview

Dynamic Lesson Resources replaces the static, hardcoded resource list on the ScholarX Lesson Page with database-backed external links managed per lesson in the Admin Portal. Instructors and admins can attach, edit, reorder, archive, and restore external `https://` links (such as Google Drive files, slide decks, worksheets, Notion guides, YouTube walkthroughs, and scholarship portals) directly for each lesson, and track how often enrolled learners click each resource.

On the learner side, enrolled students see only the active resources attached to the lesson they are viewing inside the existing `ResourcesBottomSheet` drawer. When a lesson has no active resources, the `Resources` tab and drawer are omitted completely so learners are never shown placeholder links or empty controls.

## The Problem

Today, the Lesson Page renders four hardcoded placeholder items (`DEFAULT_RESOURCES` in `resources-bottom-sheet.tsx`), three of which point to dead `#` anchors and display invented file sizes. There is no database storage for lesson materials and no way in the Admin Portal to attach or remove materials per lesson.

As a result:

1.  **Learners hit dead placeholders:** Enrolled students opening the `Resources` tab see fake PDFs and case studies that do not correspond to the lesson they are watching.
2.  **Instructors lack a structured channel for lesson materials:** Admins must either paste raw Google Drive URLs into the free-text lesson description or share links outside the platform, losing consistent presentation, ordering, and link typing.
3.  **Zero visibility into material engagement:** Because links are not modeled as tracked entities, admins cannot tell which slides, checklists, or scholarship portals learners actually open—or whether removing a link loses historical engagement data.
4.  **Confusion with graded tasks:** ScholarX already has `External Link` tasks inside the `lesson_tasks` modal (which award points and track submissions), but has no dedicated home for optional reference materials that learners simply open while studying.

This design resolves all four issues by introducing a normalized `courses.lesson_resources` table, a dedicated **Resources** management tab beside **Tasks** in the Admin Portal, server-loaded learner delivery with conditional hiding when empty, and enrollment-gated outbound click tracking with soft-delete retention.

## Goals

*   Allow admins to create, edit, reorder, soft-delete (archive), and restore external `https://` links per lesson in the Admin Portal, with `title`, `type` (`pdf`, `slides`, `document`, `video`, `link`), `url`, optional `description`, and display order.
*   Replace hardcoded `DEFAULT_RESOURCES` on the Lesson Page with live, server-fetched database records restricted to authenticated, actively enrolled learners.
*   Hide both the `Resources` tab and `ResourcesBottomSheet` completely whenever a lesson has zero active resources, and clear open drawer state when navigating between lessons.
*   Track every outbound learner click (counting repeat clicks by the same learner) behind an authenticated, active-enrollment check, incrementing an atomic per-resource DB click counter visible in the Admin Portal and emitting `lesson_resource_click` events to both `executive_analytics` and PostHog.
*   Preserve historical click counts when an admin removes a resource by soft-deleting (`archived_at`) and surfacing archived resources in a collapsible Admin section with 1-click Restore.
*   Prevent link-secret leakage and click inflation by never logging raw URL query strings/tokens to analytics, never caching lesson resources in public Redis course payloads, ignoring browser prefetches/`HEAD` probes, and providing a direct admin "Test Link" action that bypasses click tracking.

## Non-Goals

*   **No file uploads or hosted storage in v1:** Admins attach external `https://` links only; object storage (R2/Azure/Bunny), MIME scanning, file-size computation, and orphan-file cleanup are out of scope.
*   **No third-party download tracking:** ScholarX cannot observe file downloads inside Google Drive or external hosts; only outbound clicks leaving ScholarX are tracked.
*   **No automated link-health monitoring in v1:** Background cron checks for broken links or Google Drive permission errors are deferred.
*   **No public or unenrolled resource access:** Lesson resources are never exposed in public course detail payloads or to visitors without an active enrollment.
*   **No unique-learner deduplication on the Admin click badge:** The Admin Portal displays total outbound clicks per resource; per-user uniqueness can be queried later from `executive.analytics_events` without changing v1 storage.

## Open Questions

None. All product scope and architectural boundaries from `concepts_brief.md` were resolved prior to drafting.

## Critical User Journeys (CUJs)

### CUJ 1: Admin Attaches, Tests, and Reorders Lesson Resources

*   **Given**: An authenticated admin opens `/admin/courses/[courseId]/lessons/[lessonId]` (directly from the course curriculum list or via the quick link inside `LessonEditor`) and selects the **Resources** tab.
*   **When**: The admin adds two `https://` resources (for example, a Google Drive PDF slide deck and a scholarship portal link), sees a non-blocking Drive sharing reminder, clicks **Test Link** to verify the Drive URL opens, and drags/reorders the second resource above the first.
*   **Then**: Both resources persist in `courses.lesson_resources` with strict `https://` validation, the new display order commits transactionally without unique-index errors, `admin_audit_log` records the mutations, and clicking **Test Link** does not increment the resource's click counter (`0 clicks`).

### CUJ 2: Enrolled Learner Opens a Lesson Resource

*   **Given**: An authenticated learner with an active subscription to the course navigates to `/courses/[slug]/lessons/[lessonId]` for a lesson that has two active resources.
*   **When**: The page loads and the learner clicks the `Resources` tab (displaying count badge `2`), opens `ResourcesBottomSheet`, sees each resource's type icon, title, description, and destination hostname (for example `drive.google.com`), and clicks a resource (left-click, middle-click, or right-click "Open in new tab").
*   **Then**: The browser requests the first-party redirect route (`GET .../open`), which verifies session and active enrollment, atomically increments `click_count` by 1, writes an authenticated `lesson_resource_click` event (with sanitized hostname metadata, never raw URL query parameters) to `executive.analytics_events`, and returns `302 Found` (`Cache-Control: private, no-store`) to the target `https://` URL while the client fires the PostHog event.

### CUJ 3: Lesson With Zero Active Resources Hides the Resources Surface

*   **Given**: An enrolled learner is viewing a lesson with active resources and has `ResourcesBottomSheet` open, then navigates to another lesson in the same course that has zero active resources.
*   **When**: The destination lesson renders on the server and hydrates on the client.
*   **Then**: `isResourcesSheetOpen` resets to `false`, the `Resources` tab is omitted from `LessonTabs`, `ResourcesBottomSheet` is not mounted, and the learner sees zero placeholder links or empty resource tabs.

### CUJ 4: Admin Archives and Restores a Resource Without Losing Click Metrics

*   **Given**: A lesson resource has accumulated `14` outbound learner clicks.
*   **When**: The admin clicks **Archive** on that resource, confirms the action, expands the collapsible **Archived** section to inspect its `14 clicks` count, and later clicks **Restore**.
*   **Then**: Archiving sets `archived_at` so the resource disappears immediately from the learner Lesson Page while preserving its `14` clicks in the Admin Archived list. Restoring clears `archived_at`, places the resource at the end of the active display order, and restores it to the Lesson Page with its existing `14` clicks intact.

## Technical Plan (Architecture)

### 1. System Architecture & Data Flow

Dynamic Lesson Resources follows ScholarX's layered domain architecture (`contracts -> validation -> repository -> application service -> factory`), keeping public course caches isolated from private enrolled materials.

```text
+----------------------------------------------------------------------------+
| ADMIN FLOW (/admin/courses/[courseId]/lessons/[lessonId] -> Resources Tab) |
+----------------------------------------------------------------------------+
  |
  | GET / POST / PATCH / DELETE / Reorder / Restore
  | (JSON auth: getSession + role==="admin" + lesson.courseId===courseId)
  v
+----------------------------------------------------------------------------+
| LessonResourcesService + AuditLogger (src/domain/courses/lesson-resources) |
|  - Zod https:// + public-host validation (max 2048 chars, no credentials)  |
|  - Transactional sortIndex CASE update + MAX(sortIndex)+1 on restore       |
|  - Direct "Test Link" in Admin UI bypasses learner tracking                |
+----------------------------------------------------------------------------+
  |
  v
+----------------------------------------------------------------------------+
| PostgreSQL: courses.lesson_resources                                       |
|  - Active rows: archived_at IS NULL, partial index (lesson_id, sort_index) |
|  - Atomic counter: click_count = click_count + 1, last_clicked_at = NOW()  |
+----------------------------------------------------------------------------+
  |
  +--> Server Read (LessonPageView: after requireSession() & !isLocked)
  |      -> Passes active LessonResourceDto[] into LessonClientBridge
  |         (never cached in Redis buildPublicCourseDetail)
  |      -> If count === 0: omits Resources tab & ResourcesBottomSheet
  |      -> If count > 0: LessonTabs (badge) + ResourcesBottomSheet
  |
  +--> Outbound Click (Plain <a> -> GET .../resources/[resourceId]/open)
         1. Ignore HEAD / prefetch headers (Sec-Purpose, Purpose, X-Purpose)
         2. Verify session (401) + active enrollment in courseId (403)
         3. Apply distributed burst rate limit (fail-open)
         4. Atomic click_count + 1 in courses.lesson_resources (active row only)
         5. recordAnalyticsEvent("lesson_resource_click", { userId, ...host })
         6. Return 302 Found to stored https:// URL (Cache-Control: private, no-store)
         7. Client onClick / middle-click emits PostHog-only event (not mirrored)
```

### 2. Database Schema & Ordering Guarantees

A new table `courses.lesson_resources` is added alongside `courses.lessons` and `courses.lesson_tasks` via a Drizzle schema definition and SQL migration:

| Column | Type / Constraint | Purpose |
| :--- | :--- | :--- |
| `id` | `uuid` PK, `defaultRandom()` | Stable resource identifier |
| `lesson_id` | `uuid` NOT NULL FK -> `courses.lessons.id` (`ON DELETE CASCADE`) | Owning lesson UUID |
| `title` | `varchar(255)` NOT NULL | Learner-facing resource title |
| `type` | `varchar(24)` NOT NULL (`pdf \| slides \| document \| video \| link`) | Icon & category taxonomy |
| `url` | `varchar(2048)` NOT NULL | Validated external `https://` target |
| `description` | `text` nullable | Optional short summary for learners |
| `sort_index` | `integer` NOT NULL `default 0` | Display order within active rows |
| `click_count` | `integer` NOT NULL `default 0` (`CHECK >= 0`) | Lifetime outbound click total |
| `last_clicked_at` | `timestamp` nullable | Most recent outbound click time |
| `archived_at` | `timestamp` nullable | Soft-delete timestamp (single source of truth) |
| `created_by` | `text` nullable FK -> `auth.user.id` (`ON DELETE SET NULL`) | Creating admin user ID |
| `updated_by` | `text` nullable FK -> `auth.user.id` (`ON DELETE SET NULL`) | Last editing admin user ID |
| `created_at` / `updated_at` | `timestamp` NOT NULL `defaultNow()` | Audit timestamps |

**Indexing & Ordering Rules:**

*   Add a **non-unique partial composite index** on `(lesson_id, sort_index) WHERE archived_at IS NULL` and an index on `(lesson_id, archived_at)`. Avoiding a `UNIQUE (lesson_id, sort_index)` constraint prevents `23505` unique-violation crashes during position swaps and allows soft-deleted rows to retain historical records cleanly.
*   Active queries always sort deterministically with `ORDER BY sort_index ASC, created_at ASC`.
*   Reordering runs inside a single database transaction validating that every submitted ID belongs to `lesson_id` with `archived_at IS NULL`, updating `sort_index` in one `UPDATE ... SET sort_index = CASE id ... END` statement.
*   Archiving sets `archived_at = NOW()`. Restoring clears `archived_at = NULL` and assigns `COALESCE(MAX(sort_index), -1) + 1` among active rows for that lesson.

### 3. Domain Module, Validation & Security Boundaries

*   **Domain Module (`src/domain/courses/lesson-resources/`):** Mirrors `src/domain/courses/lesson-tasks/` with contracts (`LessonResourceType`, `LessonResourceDto`, `AdminLessonResourceDto`), shared Zod schemas, Drizzle repository, command/query services, and a factory.
*   **Strict URL Validation:** Both Admin UI forms and server Zod schemas parse URLs with `new URL(trimmed)` and reject anything failing:
    *   `protocol === "https:"` (blocks `http:`, `javascript:`, `data:`, and protocol-relative strings)
    *   empty `username` and `password`
    *   public hostname check (contains `.`, rejects `localhost`, `127.0.0.0/8`, `::1`, `169.254.169.254`, and private RFC1918 ranges)
    *   max length `<= 2048` characters with no control characters
*   **Cache Isolation:** `NextCourseCatalogService.buildPublicCourseDetail()` and `course-cache.ts` remain untouched; lesson resources never enter Redis public course caches.
*   **Lesson UUID Resolution:** `LessonPageView` loads resources using `currentLesson.id` (the resolved UUID from `getLesson()`), never the raw route parameter (which may be `1` or `lesson-1`).

### 4. API Surface

**Admin Endpoints** (require `session.user.role === "admin"`, returning JSON `401`/`403` rather than `NEXT_REDIRECT`; verify `lesson.courseId === courseId` and scope all mutations by `lesson_id`; log every mutation to `admin_audit_log`):

*   `GET /api/admin/courses/[courseId]/lessons/[lessonId]/resources` — returns active and archived resources with `clickCount`, `lastClickedAt`, `archivedAt`, `url`, `type`, `title`, `description`, and `sortIndex`.
*   `POST /api/admin/courses/[courseId]/lessons/[lessonId]/resources` — validates payload, assigns next active `sortIndex`, inserts row, returns `201`.
*   `PATCH /api/admin/courses/[courseId]/lessons/[lessonId]/resources/[resourceId]` — updates `title`, `type`, `url`, or `description` on an active or archived row.
*   `DELETE /api/admin/courses/[courseId]/lessons/[lessonId]/resources/[resourceId]` — soft-deletes by setting `archived_at = NOW()` (preserves `clickCount` and `lastClickedAt`).
*   `POST /api/admin/courses/[courseId]/lessons/[lessonId]/resources/[resourceId]/restore` — clears `archived_at` and appends to end of active list.
*   `PATCH /api/admin/courses/[courseId]/lessons/[lessonId]/resources/reorder` — accepts `{ orderedIds: string[] }` and transactionally updates `sortIndex`.

**Learner Click Redirect Endpoint:**

*   `GET /api/courses/[courseId]/lessons/[lessonId]/resources/[resourceId]/open`:
    1.  If `request.method === "HEAD"` or prefetch headers (`Sec-Purpose: prefetch`, `Purpose: prefetch`, `X-Purpose: preview`) are present, return `204 No Content` with `Cache-Control: private, no-store` without incrementing or redirecting.
    2.  Authenticate via `auth.api.getSession({ headers })` (`401` if unauthenticated).
    3.  Verify resource exists, `archivedAt IS NULL`, belongs to `lessonId`, owning lesson belongs to `courseId` and is not archived (`404` otherwise).
    4.  Verify active enrollment row in `courses.subscriptions` (`userId`, `courseId`, `isActive = true`; `403` otherwise).
    5.  Apply `checkDistributedRateLimit` (fail-open burst cap, e.g., 60 clicks/min per user) to protect DB/analytics under automated spam while allowing repeated human clicks.
    6.  Atomically update `click_count = click_count + 1, last_clicked_at = NOW()`.
    7.  Emit `lesson_resource_click` via `recordAnalyticsEvent` (non-blocking, with authenticated `userId`, `entityType: "lesson_resource"`, `entityId: resourceId`, and sanitized metadata `{ courseId, lessonId, resourceType, destinationHost }`).
    8.  Return `302 Found` (`Location: resource.url`, `Cache-Control: private, no-store`).

### 5. Analytics Pipeline Consistency

*   Extend `ExecutiveAnalyticsEventType` (`src/db/schema/executive-analytics.schema.ts`), `ANALYTICS_EVENTS` (`src/lib/executive/analytics/constants.ts`), and `AnalyticsEventName` with `"lesson_resource_click"`.
*   Extend `RecordAnalyticsEventInput` (`src/lib/executive/record-analytics-event.ts`) with optional `userId?: string | null` and pass it into `analyticsEvents.record()`.
*   Keep `"lesson_resource_click"` **out of `MIRRORED_EVENTS`** (`src/lib/executive/analytics/mirror-routing.ts`) so `trackClientEvent` emits PostHog-only on the client while the server `302` route writes `executive.analytics_events` once with authenticated `userId`—preventing double writes and anonymous `userId: null` mirror rows.
*   Strip URL paths and query strings before sending analytics metadata: only `destinationHost` (parsed `URL.hostname`) is recorded, preventing Google Drive `resourcekey` or sharing-token leaks.

### 6. UI Components & State Management

*   **Admin Portal (`/admin/courses/[courseId]/lessons/[lessonId]`):**
    *   Upgrade the page into a tabbed **Lesson Content** view with **Tasks** and **Resources** tabs (preserving `LessonTaskEditor` unchanged under **Tasks**).
    *   Add mobile + desktop navigation from the course curriculum list (`src/app/admin/courses/[courseId]/page.tsx`) and a `"Manage Resources →"` shortcut inside `LessonEditor` (`lesson-editor.tsx`) so resource CRUD stays outside the buffered drawer save flow.
    *   `LessonResourceEditor` displays clear copy distinguishing reference **Lesson Resources** from graded **External Link Tasks**, auto-suggests `type` from pasted URLs, shows a non-blocking Drive sharing reminder (`"Anyone with the link can view"`), provides a direct **Test Link** button (`target="_blank"` bypassing `/open`), shows lifetime `clickCount` badges, and includes a collapsible **Archived** section with 1-click **Restore**.
*   **Learner Lesson Page:**
    *   `LessonPageView` queries active resources server-side after `requireSession()` and `!isLocked`, mapping each to a learner view model (`id`, `title`, `type`, `description`, `destinationHost`, `openHref`)—keeping raw URLs out of RSC payloads.
    *   `LessonClientBridge` owns the `resources` prop, resets `useUILayoutStore.getState().setResourcesSheetOpen(false)` whenever `lessonId` changes, passes `resources` to `LessonMeta` -> `LessonTabs` (displaying a count badge on the `Resources` tab and omitting the tab when `resources.length === 0`), and mounts `ResourcesBottomSheet` only when `resources.length > 0`.
    *   `ResourcesBottomSheet` removes `DEFAULT_RESOURCES`, `size`, and upload-era copy, renders distinct icons per `type` (`pdf`, `slides`, `document`, `video`, `link`) plus the visible `destinationHost` chip, and uses a plain `<a href={resource.openHref} target="_blank" rel="noopener noreferrer">` (never Next.js `<Link>`) with `onClick` / middle-click `onAuxClick` firing PostHog `trackClientEvent`.

## Alternatives Considered

### Alternative A: Store Resources as a JSONB Array on `courses.lessons`

*   **Pros**: Avoids creating a new database table, foreign keys, and migration joins.
*   **Cons**: Lacks stable per-resource primary keys for analytics joins, makes concurrent `click_count` increments error-prone under row-level JSONB rewrites, and forces workarounds to retain historical click counts after a resource is removed.
*   **Reason for Rejection**: Rejected by author: a normalized `courses.lesson_resources` table handles stable IDs, atomic SQL counter updates, ordering, and soft-delete history cleanly.

### Alternative B: Support Direct File Uploads Alongside External Links in v1

*   **Pros**: Allows admins to upload PDFs or slides directly to ScholarX object storage and lets the server control `Content-Disposition` downloads.
*   **Cons**: Introduces storage quotas, MIME/malware validation, signed URL plumbing, and orphan-file cleanup across lesson/course archival before the link workflow is validated.
*   **Reason for Rejection**: Rejected by author: admins currently share Google Drive links; external `https://` links meet v1 requirements without storage overhead.

### Alternative C: Track Third-Party Downloads on Google Drive Instead of Outbound Clicks

*   **Pros**: Would measure actual file downloads rather than link opens.
*   **Cons**: Technically impossible without proxying or hosting every file; Google Drive controls the download action once the learner leaves ScholarX.
*   **Reason for Rejection**: Rejected by author: outbound click tracking is the accurate, measurable boundary when linking to external hosts.

### Alternative D: Direct External `<a>` Links With Client-Side `keepalive` `POST` Tracking

*   **Pros**: Browser hover status bar shows the external URL directly without a server redirect hop.
*   **Cons**: Misses right-click "Open in new tab" and some mobile gestures, exposes raw private Drive/Notion URLs in RSC HTML payloads, and cannot block clicks if a learner's enrollment was revoked mid-session.
*   **Reason for Rejection**: Rejected by author: a first-party `302` redirect route (`GET .../open`) captures middle-clicks and right-click opens while enforcing active enrollment on every click.

### Alternative E: Keep the `Resources` Tab Visible With an Empty State When Empty

*   **Pros**: Maintains identical tab counts across every lesson in a course.
*   **Cons**: Adds visual noise and prompts learners to open an empty drawer on lessons without supplemental materials.
*   **Reason for Rejection**: Rejected by author: lessons with zero active resources must hide both the `Resources` tab and `ResourcesBottomSheet`.

### Alternative F: Embed Live Resource CRUD Inside the Buffered `LessonEditor` Drawer

*   **Pros**: Keeps all lesson editing controls in one slide-over drawer.
*   **Cons**: `LessonEditor` commits lesson fields via a single Save/Dismiss footer with optimistic version locking (`expectedVersion`); firing immediate per-resource API mutations inside that drawer creates conflicting save/discard semantics.
*   **Reason for Rejection**: Rejected by author: placing **Resources** as a dedicated tab beside **Tasks** on `/admin/courses/[courseId]/lessons/[lessonId]` (with a shortcut from `LessonEditor`) keeps save behavior consistent.

### Alternative G: Keep Legacy `pdf | link | video | code` Types and Read-Only Archive View

*   **Pros**: Reuses the existing type union in `resources-bottom-sheet.tsx` and avoids a restore endpoint.
*   **Cons**: `code` does not fit ScholarX's scholarship/bootcamp decks and documents, and a read-only archive forces admins to recreate accidentally archived resources—splitting click history across duplicate rows.
*   **Reason for Rejection**: Rejected by author: expanding types to `pdf | slides | document | video | link` matches real course materials, and a 1-click **Restore** action preserves continuous click history.

### Alternative H: Render Resources Inline Inside the `Resources` Tab Instead of `ResourcesBottomSheet`

*   **Pros**: Saves one drawer interaction on desktop.
*   **Cons**: Alters the established Lesson Page interaction flow and duplicates drawer styling.
*   **Reason for Rejection**: Rejected by author: keeping the `Resources` tab opening `ResourcesBottomSheet` preserves the existing Lesson Page UX.

### Alternative I: Route `lesson_resource_click` Through `/api/analytics/events` (`MIRRORED_EVENTS`)

*   **Pros**: Uses client-side `shouldMirrorEvent()` without custom server analytics wiring.
*   **Cons**: `/api/analytics/events` does not authenticate sessions (`userId: null`), hardcodes `"cta"` or `"page"` entity types, and would double-write alongside server-side click tracking.
*   **Reason for Rejection**: Technical incompatibility identified during architecture review: the authenticated `302` route writes `executive.analytics_events` directly with `userId`, while the client sends PostHog only.

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Security & Privacy**:
    *   Admin resource routes verify an authenticated `"admin"` session (returning JSON `401`/`403`), check `lesson.courseId === courseId`, and scope every query by `lesson_id`.
    *   Learner click route (`GET .../open`) verifies both an authenticated session (`401`) and an active row in `courses.subscriptions` (`403`), returning `Cache-Control: private, no-store`.
    *   URL validation enforces `https://` only with no embedded credentials and public hostnames only (blocking `localhost`, loopback, link-local, and private RFC1918 ranges).
    *   Raw resource URLs are excluded from public Redis course caches (`buildPublicCourseDetail()`), RSC HTML props, PostHog payloads, and `executive.analytics_events.metadata` (only `destinationHost` is logged).
*   **Performance & Latency**:
    *   Server-side fetching of active resources in `LessonPageView` runs in parallel with `ensureCourseCompletionCertificate()` after enrollment verification, adding zero client fetch waterfalls and zero layout shift.
    *   Admin reorder runs in a single SQL `CASE` update transaction; learner click counting runs a single atomic `UPDATE ... SET click_count = click_count + 1` plus non-blocking `recordAnalyticsEvent()`.
    *   `GET .../open` rejects `HEAD` and prefetch headers (`Sec-Purpose: prefetch`, `Purpose: prefetch`, `X-Purpose: preview`) with `204` and applies fail-open distributed burst rate limiting.
*   **Rollout & Rollback**:
    *   Additive Drizzle migration creates `courses.lesson_resources` with zero modifications to existing `courses.lessons` rows; rollback is a reversible table drop if needed prior to data creation, or keeping the feature hidden by having zero active rows in `courses.lesson_resources`.

--------------------------------------------------------------------------------

### Additional Resources

*   `src/db/schema/lesson-tasks.schema.ts` — Reference schema pattern for lesson-scoped entities in `coursesSchema`.
*   `src/db/schema/admin-db.schema.ts` — Reference definitions for `dbLessons`, `dbCourses`, and `adminAuditLog`.
*   `src/app/api/bunny/token/route.ts` — Reference pattern for active `courses.subscriptions` enrollment checks and distributed rate limiting.
*   `src/lib/executive/analytics/event-registry.ts` — Canonical analytics event contract and mirror policy definitions.
*   `drizzle.config.ts` — Explicit Drizzle schema registry used by `pnpm db:generate`.

### Future Improvements

*   **Direct Object Storage Uploads**: Add optional first-party file uploads (with size caps, MIME inspection, and signed download URLs) if instructors later require hosting files directly on ScholarX rather than linking to Google Drive or external portals.
*   **Per-User Engagement Breakdown & Charts**: Expose unique-learner click counts and time-series engagement charts in the Admin Portal on top of `executive.analytics_events`.
*   **Automated Link Health Checks**: Run background periodic checks against external resource URLs to flag broken `404` or permission-restricted links to admins.
*   **Resource Search & Tagging**: Support cross-lesson resource search or topic tags when course resource libraries grow large.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

All implementation work stays isolated within a new `lesson-resources` domain module, additive Drizzle schema/migration files, new API routes, and targeted admin and learner UI updates. Two existing boundary files remain intentionally untouched: `src/domain/courses/application/next-course-catalog.service.ts` (`buildPublicCourseDetail()` stays untouched so private resource links never enter public Redis course caches) and `src/lib/executive/analytics/mirror-routing.ts` (`MIRRORED_EVENTS` stays untouched so `/api/analytics/events` never double-writes `lesson_resource_click`).

### Target Files to Create/Modify

#### 1. `src/db/schema/lesson-resources.schema.ts` (Create)

*   **Type / Scope**: Drizzle PostgreSQL Schema (`courses` schema)
*   **Proposed Changes**: Define `dbLessonResources` via `coursesSchema.table("lesson_resources", ...)` with columns `id` (UUID PK), `lessonId` (UUID FK -> `dbLessons.id` with `onDelete: "cascade"`), `title` (`varchar(255)`), `description` (`text` nullable), `type` (`varchar(24)`), `url` (`varchar(2048)`), `sortIndex` (`integer` default `0`), `clickCount` (`integer` default `0` with `CHECK (click_count >= 0)`), `lastClickedAt` (`timestamp with timezone` nullable), `archivedAt` (`timestamp with timezone` nullable), `createdBy` (`text` nullable FK -> `dbUsers.id` `onDelete: "set null"`), `updatedBy` (`text` nullable FK -> `dbUsers.id` `onDelete: "set null"`), `createdAt`, and `updatedAt`. Add the non-unique partial composite index `lesson_resources_lesson_active_sort_idx` on `(lesson_id, sort_index) WHERE archived_at IS NULL` and `lesson_resources_lesson_archived_idx` on `(lesson_id, archived_at)`. Export `LESSON_RESOURCE_TYPES` (`["pdf", "slides", "document", "video", "link"]`) and inferred row/insert types.

#### 2. `drizzle.config.ts` (Modify)

*   **Type / Scope**: Drizzle Kit Configuration
*   **Proposed Changes**: Append `"./src/db/schema/lesson-resources.schema.ts"` to the `schema` array in `defineConfig(...)` so `pnpm db:generate` discovers `courses.lesson_resources`.

#### 3. `drizzle/0028_lesson_resources.sql` & `drizzle/meta/_journal.json` (+ snapshot JSON) (Create / Modify)

*   **Type / Scope**: Database Migration (Generated via `pnpm db:generate`)
*   **Proposed Changes**: Generate the additive SQL migration creating `courses.lesson_resources`, its foreign key constraint to `courses.lessons(id)`, and both indexes without altering existing tables.

#### 4. `src/db/schema/executive-analytics.schema.ts` (Modify)

*   **Type / Scope**: Drizzle Schema Type Definition
*   **Proposed Changes**: Add `"lesson_resource_click"` to the `ExecutiveAnalyticsEventType` TypeScript union. Because the underlying `event_type` column is `varchar(64)`, no database enum migration is required.

#### 5. `src/lib/executive/analytics/constants.ts` (Modify)

*   **Type / Scope**: Analytics Event Constants
*   **Proposed Changes**: Add `LESSON_RESOURCE_CLICK: "lesson_resource_click"` to `ANALYTICS_EVENTS`.

#### 6. `src/lib/executive/analytics/event-registry.ts` (Modify)

*   **Type / Scope**: Analytics Contract Registry
*   **Proposed Changes**: Add a registry entry for `ANALYTICS_EVENTS.LESSON_RESOURCE_CLICK` with `owner: "product"`, `ingestion: "client_direct"`, `mirrorEligible: false`, `piiClass: "none"`, `schemaVersion: 1`, and a non-empty `description`. This satisfies `event-registry.test.ts` and `contract-completeness.test.ts` while leaving `analyticsEventsRouteInputSchema` unchanged.

#### 7. `src/lib/executive/record-analytics-event.ts` (Modify)

*   **Type / Scope**: Server Analytics Helper
*   **Proposed Changes**: Add optional `userId?: string | null` to `RecordAnalyticsEventInput` and forward `userId: input.userId ?? null` to `createExecutiveDomain().repositories.analyticsEvents.record(...)`, leveraging the existing `userId` column on `DrizzleAnalyticsEventRepository.record()`.

#### 8. `src/domain/courses/lesson-resources/contracts/lesson-resource.types.ts` (Create)

*   **Type / Scope**: Domain Contracts & Interfaces
*   **Proposed Changes**: Define `LessonResourceType` (`"pdf" | "slides" | "document" | "video" | "link"`), `AdminLessonResourceDto` (includes `url`, `clickCount`, `archivedAt`, `destinationHost`, timestamps), `LearnerLessonResourceViewModel` (`id`, `title`, `description`, `type`, `destinationHost`, `openHref`, `sortIndex` — omits raw `url`), `CreateLessonResourceInput`, `UpdateLessonResourceInput`, `LessonResourceRepository` interface, and `LessonResourcesService` interface.

#### 9. `src/domain/courses/lesson-resources/models/lesson-resource.schemas.ts` (Create)

*   **Type / Scope**: Zod Validation & Pure Helpers
*   **Proposed Changes**: Define Zod schemas for create, update, and reorder payloads (`title` trimmed 1–255 chars; `description` trimmed nullable 0–500 chars; `type` enum; `url` max 2048 validated via `new URL()` permitting `https:` only, rejecting embedded username/password credentials, and blocking non-public hosts including `localhost`, `127.0.0.0/8`, `::1`, `169.254.0.0/16`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, and `*.local`; `reorder` requiring `{ orderedIds }` as a unique UUID array). Export pure helpers for `extractDestinationHost(url)`, URL-based default `type` suggestion (for example `docs.google.com/presentation` -> `slides`, `docs.google.com/document` -> `document`, `.pdf` -> `pdf`, `youtube.com`/`youtu.be` -> `video`), and Google Drive/Docs sharing-hint detection.

#### 10. `src/domain/courses/lesson-resources/infrastructure/drizzle-lesson-resource.repository.ts` (Create)

*   **Type / Scope**: Drizzle Data Repository
*   **Proposed Changes**: Implement database operations scoped strictly by `lessonId` and course ownership (`dbLessons`): `verifyLessonInCourse(courseId, lessonId)`, `listForAdmin(lessonId)` returning active (`ORDER BY sort_index ASC, created_at ASC`) and archived (`ORDER BY archived_at DESC`) rows, `listActiveForLearner(lessonId)`, `create(lessonId, input, adminId)` computing `COALESCE(MAX(sort_index), -1) + 1` among active rows, `update(lessonId, resourceId, input, adminId)`, `archive(lessonId, resourceId, adminId)` setting `archived_at = NOW()`, `restore(lessonId, resourceId, adminId)` clearing `archived_at` and setting `sort_index = MAX(active sort_index) + 1` while preserving `click_count`, transactional single-query SQL `CASE` `reorder(lessonId, orderedIds)` verifying exact active ID set equality, and atomic `incrementClickAndReturnTarget(lessonId, resourceId)` executing `UPDATE ... SET click_count = click_count + 1, last_clicked_at = NOW() WHERE id = $1 AND lesson_id = $2 AND archived_at IS NULL RETURNING url, type`.

#### 11. `src/domain/courses/lesson-resources/application/lesson-resources.service.ts` (Create)

*   **Type / Scope**: Domain Application Service
*   **Proposed Changes**: Coordinate lesson-course validation, admin CRUD/reorder/archive/restore workflows with `adminAuditLog` persistence (matching `src/db/schema/admin-db.schema.ts`), learner active list mapping into `LearnerLessonResourceViewModel` (`openHref = /api/courses/${courseId}/lessons/${lessonId}/resources/${id}/open`), and `openLearnerResource({ userId, courseId, lessonId, resourceId })` which verifies an active `courses.subscriptions` row (`userId`, `courseId`, `isActive = true`), triggers the atomic `click_count` increment, and fires non-blocking `recordAnalyticsEvent({ eventType: "lesson_resource_click", userId, entityType: "lesson_resource", entityId: resourceId, metadata: { courseId, lessonId, resourceType, destinationHost } })` with zero raw URL query strings.

#### 12. `src/domain/courses/lesson-resources/lesson-resources.factory.ts` (Create)

*   **Type / Scope**: Domain Factory
*   **Proposed Changes**: Wire `DrizzleLessonResourceRepository` into `LessonResourcesService` and export `createLessonResourcesService()` (matching `src/domain/courses/lesson-tasks/lesson-tasks.factory.ts`).

#### 13. `src/domain/courses/lesson-resources/index.ts` (Create)

*   **Type / Scope**: Domain Barrel Exports
*   **Proposed Changes**: Re-export `createLessonResourcesService`, contract types, and validation helpers for API routes, Server Components, and tests.

#### 14. `src/app/api/admin/courses/[courseId]/lessons/[lessonId]/resources/route.ts` (Create)

*   **Type / Scope**: Admin REST Route Handler (`GET`, `POST`)
*   **Proposed Changes**: Authenticate with `getSession()` from `src/lib/dal.ts` returning JSON `401` (unauthenticated) or `403` (non-admin) instead of `requireRole()` redirects. Validate `courseId`/`lessonId` UUIDs and ownership (`404` on mismatch). `GET` returns `{ active, archived }` resource lists; `POST` validates the request body with Zod (`400` on invalid payload), creates the resource, writes an admin audit log entry, and returns `201`.

#### 15. `src/app/api/admin/courses/[courseId]/lessons/[lessonId]/resources/[resourceId]/route.ts` (Create)

*   **Type / Scope**: Admin REST Route Handler (`PATCH`, `DELETE`)
*   **Proposed Changes**: Authenticate admin session (`401`/`403`) and verify course/lesson/resource ownership (`404`). `PATCH` applies validated partial updates (`title`, `type`, `url`, `description`) and logs audit metadata; `DELETE` soft-archives the row (`archived_at = NOW()`) so historical `clickCount` is retained.

#### 16. `src/app/api/admin/courses/[courseId]/lessons/[lessonId]/resources/[resourceId]/restore/route.ts` (Create)

*   **Type / Scope**: Admin REST Route Handler (`POST`)
*   **Proposed Changes**: Authenticate admin session (`401`/`403`), verify course/lesson ownership (`404`), and restore an archived resource to the bottom of the active list while keeping its accumulated `clickCount` intact.

#### 17. `src/app/api/admin/courses/[courseId]/lessons/[lessonId]/resources/reorder/route.ts` (Create)

*   **Type / Scope**: Admin REST Route Handler (`PATCH`)
*   **Proposed Changes**: Authenticate admin session (`401`/`403`), validate `{ orderedIds: string[] }` against the lesson's full active resource ID set (`400`/`409` on mismatch), and persist updated `sort_index` values in one transaction.

#### 18. `src/app/api/courses/[courseId]/lessons/[lessonId]/resources/[resourceId]/open/route.ts` (Create)

*   **Type / Scope**: Learner Outbound Tracking Redirect Route (`GET`, `HEAD`)
*   **Proposed Changes**: Export `HEAD` returning `204` with zero side effects. In `GET`, return `204` immediately when prefetch/preview headers (`Sec-Purpose: prefetch`, `Purpose: prefetch`, `X-Purpose: preview`) are present; verify authenticated session via `getSession()` (`401` JSON if missing); validate `courseId`, `lessonId`, `resourceId` UUIDs; enforce active enrollment (`403` JSON if not enrolled); apply fail-open `checkDistributedRateLimit()` from `src/lib/rate-limit/rate-limit.factory.ts` (`429` with `Retry-After` on extreme burst); invoke `openLearnerResource()` (`404` if missing or archived); and return `302 Found` with `Location: <validated https URL>`, `Cache-Control: private, no-store`, and `Referrer-Policy: no-referrer`.

#### 19. `src/config/query-keys.ts` (Modify)

*   **Type / Scope**: React Query Key Registry
*   **Proposed Changes**: Add `resources: (courseId: string, lessonId: string) => [...queryKeys.admin.lessons.all, courseId, lessonId, "resources"] as const` under `queryKeys.admin.lessons`.

#### 20. `src/hooks/admin/use-admin-lesson-resources.ts` (Create)

*   **Type / Scope**: Admin React Query Client Hooks
*   **Proposed Changes**: Implement `useAdminLessonResources(courseId, lessonId)`, `useCreateLessonResource`, `useUpdateLessonResource`, `useArchiveLessonResource`, `useRestoreLessonResource`, and `useReorderLessonResources` calling the admin endpoints and invalidating `queryKeys.admin.lessons.resources(courseId, lessonId)` on mutation success.

#### 21. `src/components/admin/resources/lesson-resource-editor.tsx` (Create)

*   **Type / Scope**: Admin Client Feature Component
*   **Proposed Changes**: Build the admin resource management UI mirroring `LessonTaskEditor` patterns: active resources list showing type badge, `destinationHost`, lifetime `clickCount` counter, **Test Link** external anchor (bypassing `/open` tracking), up/down reorder controls, edit dialog, and archive button; create/edit modal with URL-based auto-type suggestion and a non-blocking Google Drive/Docs sharing-permission reminder; brief helper copy clarifying optional **Resources** vs graded **Tasks**; and a collapsible **Archived** section with 1-click **Restore**.

#### 22. `src/components/admin/resources/lesson-content-tabs.tsx` (Create)

*   **Type / Scope**: Admin Client Tab Switcher
*   **Proposed Changes**: Render the `Tasks` and `Resources` tabs inside `/admin/courses/[courseId]/lessons/[lessonId]` with accessible tab semantics, reading the initial `?tab=resources` query parameter so deep links from `LessonEditor` open directly on Resources.

#### 23. `src/app/admin/courses/[courseId]/lessons/[lessonId]/page.tsx` (Modify)

*   **Type / Scope**: Admin Lesson Management Server Page
*   **Proposed Changes**: Fetch basic lesson/course context for page header navigation, read `searchParams.tab`, and render `<LessonContentTabs>` wrapping `<LessonTaskEditor>` and `<LessonResourceEditor>` side by side.

#### 24. `src/app/admin/courses/[courseId]/_components/lesson-editor.tsx` (Modify)

*   **Type / Scope**: Admin Slide-Over Lesson Editor Component
*   **Proposed Changes**: Add a `"Manage Resources"` navigation link pointing to `/admin/courses/${courseId}/lessons/${lesson.id}?tab=resources` (rendered when editing an existing lesson) so admins can jump to resource management without introducing immediate API writes inside the buffered-save drawer.

#### 25. `src/app/admin/courses/[courseId]/page.tsx` (Modify)

*   **Type / Scope**: Admin Course Curriculum Page
*   **Proposed Changes**: Update each lesson row's desktop `"Manage Tasks"` button label to `"Manage Content"` and add an equivalent mobile-visible link button pointing to `/admin/courses/${course.id}/lessons/${lesson.id}` so admins on mobile viewports can access both Tasks and Resources.

#### 26. `src/app/(platform)/courses/[slug]/lessons/[lessonId]/_components/lesson-page-view.tsx` (Modify)

*   **Type / Scope**: Authenticated Learner Lesson Server Component
*   **Proposed Changes**: Strictly after `requireSession()` and verifying `!isLocked`, fetch active `LearnerLessonResourceViewModel[]` using `currentLesson.id` (the resolved DB UUID, not the raw route param) in parallel with `ensureCourseCompletionCertificate()`. Pass `resources` (or `[]` when locked) down to `<LessonClientBridge>`.

#### 27. `src/app/(platform)/courses/[slug]/lessons/[lessonId]/_components/lesson-layout-shell.tsx` (Modify)

*   **Type / Scope**: Learner Lesson Layout Shell
*   **Proposed Changes**: Remove the un-propped `<ResourcesBottomSheet />` mount from `LessonLayoutShell` so `<LessonClientBridge>` becomes the sole conditional owner of the drawer and its live `resources` prop.

#### 28. `src/app/(platform)/courses/[slug]/lessons/[lessonId]/_components/lesson-client-bridge.tsx` (Modify)

*   **Type / Scope**: Learner Lesson Client Orchestrator
*   **Proposed Changes**: Accept `resources: LearnerLessonResourceViewModel[]`, `courseId`, and `lessonId`; reset `isResourcesSheetOpen` to `false` on `lessonId` changes; pass `resources` to `<LessonMeta>`; and mount `<ResourcesBottomSheet>` only when `resources.length > 0`.

#### 29. `src/app/(platform)/courses/[slug]/lessons/[lessonId]/_components/lesson-meta.tsx` (Modify)

*   **Type / Scope**: Learner Lesson Metadata Wrapper
*   **Proposed Changes**: Accept `resources: LearnerLessonResourceViewModel[]` and forward it to `<LessonTabs>`.

#### 30. `src/app/(platform)/courses/[slug]/lessons/[lessonId]/_components/lesson-tabs.tsx` (Modify)

*   **Type / Scope**: Learner Lesson Tabs Component
*   **Proposed Changes**: Conditionally render the `Resources` tab button (with active resource count badge) only when `resources.length > 0`; guard `activeTab` state so transitioning to an empty lesson falls back to `"overview"`; and update Overview footer copy when no resources exist for the lesson.

#### 31. `src/app/(platform)/courses/[slug]/lessons/[lessonId]/_components/resources-bottom-sheet.tsx` (Modify)

*   **Type / Scope**: Learner Resources Drawer Component
*   **Proposed Changes**: Remove `DEFAULT_RESOURCES`, file `size` display, `Download` icon, and upload-era copy. Accept `resources: LearnerLessonResourceViewModel[]`, `courseId`, and `lessonId`; render distinct icons and badges for `pdf | slides | document | video | link`, optional `description`, and `destinationHost` badge; wrap each row in a native `<a href={resource.openHref} target="_blank" rel="noopener noreferrer">` using an `ExternalLink` indicator; and fire client-only `trackClientEvent(ANALYTICS_EVENTS.LESSON_RESOURCE_CLICK, { courseId, lessonId, resourceId, resourceType, destinationHost })` on `onClick` and middle-click `onAuxClick` (`button === 1`).

#### 32. `src/domain/courses/lesson-resources/models/lesson-resource.schemas.test.ts` (Create)

*   **Type / Scope**: Unit Tests
*   **Proposed Changes**: Verify `https://` enforcement, rejection of `http:`, `javascript:`, `data:`, embedded URL credentials, `localhost`, loopback (`127.0.0.1`, `::1`), RFC1918/link-local hosts, >2048-character URLs, `type` auto-suggestion from Google Drive/Docs/YouTube/PDF URLs, and Drive sharing-hint detection.

#### 33. `src/domain/courses/lesson-resources/application/lesson-resources.service.test.ts` (Create)

*   **Type / Scope**: Service Unit Tests
*   **Proposed Changes**: Verify course/lesson ownership mismatches fail with not-found, reorder rejects mismatched active ID sets, archive + restore preserves accumulated `clickCount` and appends at bottom, and `openLearnerResource()` enforces active subscription, increments `clickCount`, and passes `userId` plus sanitized `destinationHost` (never raw URL or query params) to `recordAnalyticsEvent`.

#### 34. `src/app/api/courses/[courseId]/lessons/[lessonId]/resources/[resourceId]/open/route.test.ts` (Create)

*   **Type / Scope**: API Route Handler Tests
*   **Proposed Changes**: Verify `401` for unauthenticated requests, `403` for unenrolled or inactive subscriptions, `404` for archived or mismatched resources, `204` on `HEAD` and prefetch headers with zero click increments, `302` redirect headers (`Location`, `Cache-Control: private, no-store`, `Referrer-Policy: no-referrer`), and `429` burst rate-limit responses.

#### 35. `src/lib/executive/analytics/__tests__/mirror-routing.test.ts` (Modify)

*   **Type / Scope**: Analytics Contract Test
*   **Proposed Changes**: Assert `shouldMirrorEvent(ANALYTICS_EVENTS.LESSON_RESOURCE_CLICK)` returns `false` alongside existing non-mirrored product events so `/api/analytics/events` never double-writes clicks.

### Verification Plan

*   **Automated Schema, Type & Static Checks**:
    *   Run `pnpm db:generate` to verify Drizzle detects `src/db/schema/lesson-resources.schema.ts` and generates the clean `0028` migration with the partial composite index.
    *   Run `pnpm typecheck`, `pnpm test` (covering `lesson-resource.schemas.test.ts`, `lesson-resources.service.test.ts`, `open/route.test.ts`, `contract-completeness.test.ts`, `event-registry.test.ts`, and `mirror-routing.test.ts`), targeted `npx eslint` on all touched files, and `pnpm audit:schema-literals`.
*   **Manual End-to-End Verification (Mapped to CUJs 1–4)**:
    *   **CUJ 1 (Admin Authoring & Lifecycle)**: Create, edit, reorder, archive, and 1-click restore resources on `/admin/courses/[courseId]/lessons/[lessonId]?tab=resources`, jump via `LessonEditor`, and confirm **Test Link** opens the external URL directly without incrementing `clickCount`.
    *   **CUJ 2 (Enrolled Learner Open & Analytics)**: Open a resource via left-click and middle-click on `/courses/[slug]/lessons/[lessonId]`; confirm `302` redirect lands on the external URL, `clickCount` increments by 1 per click in the Admin Portal, one `executive.analytics_events` row (`userId`, `destinationHost`, no raw URL query params) is written per click, and one PostHog `lesson_resource_click` event fires per click with no `/api/analytics/events` call.
    *   **CUJ 3 (Zero-Resource Visibility & Navigation)**: Verify a lesson with zero active resources hides both the `Resources` tab and `ResourcesBottomSheet`, and navigating from a lesson with resources (drawer open) to an empty lesson closes the drawer and hides the tab cleanly.
    *   **CUJ 4 (Access Boundary & Public Cache Isolation)**: Verify `GET .../open` returns `401` when logged out and `403` when unenrolled, and verify raw resource URLs never appear in public `/api/courses/*` JSON or unauthenticated SSR/RSC payloads.

*Drafted with EGM*
