# Progress

## Status: Student, Admin and Faculty portals functionally complete

All three portals are implemented, routed, and build cleanly (`tsc -b` and `vite build` both pass with zero errors; `oxlint` passes with warnings only).

## Demo data now reads as ~2 months of real usage
The demo student account (`student-1` / Arun Kumar) and the wider seed data were reshaped so the platform looks lived-in rather than freshly seeded, for demo purposes:
- `src/data/users.ts` - students now joined over a window ~2 months before "today" (2026-12-22) instead of a single fixed date nearly a year prior; `student-1` has a believable 16-day streak (was 0).
- `src/data/analytics.ts` - `dailyActivityByStudent` now spans 60 days (was 30), with a gentle upward trend, roughly doubling "Total Study Hours".
- `src/data/results.ts` - `student-1` now has a 12-test history spread across the full 2 months with scores improving from ~50% to ~86% (was 5 tests crammed into the last month, flat performance). Every test they've attempted also gets ~24 peer attempts, so rank/percentile reads as "#9 of 25", not "#1 of 1".
- `src/data/engagement.ts` - daily challenges extended from 7 to 60 days; chat, notifications, feedback and bookmarks all extended and spread across the same window (batch-1 chat plus a new batch-4 conversation for the faculty demo account).
- Two tests and the Environmental Engineering subject deliberately stay "unattempted" so the student-facing Test List still shows an Available tab, not just Completed.
- Verified visually: Progress page's Test Performance Trend line, Daily Challenge history, Bookmarks, Notifications, Batch Chat ("2 months ago" timestamps), and Admin Results & Analytics (25 attempts per test) all reflect the richer history correctly after a `localStorage.clear()` + re-seed.

## Completed

### Phase 1-6 — Foundation, design system, student portal (pre-existing)
- Vite + React + TS + Tailwind v4 + shadcn-style primitives, centralized `src/index.css` design system (44 sections), light/dark theme, portal-scoped brand tokens (purple for student, blue for admin/faculty).
- Auth (login/register/forgot/reset/verify/onboarding), role-based routing, demo accounts.
- Student: dashboard, courses, syllabus tree, study reader (structured content blocks), practice questions, tests (list/instructions/player/results/review), daily challenge, leaderboard, bookmarks, batch chat, notifications, feedback, progress analytics, profile/settings.

### Phase 7-9 — Admin and Faculty portals (this session)
Built out all previously-missing screens that `AppRouter.tsx` already referenced:

**Admin** (`src/features/admin/`): Dashboard, Users & Roles (CRUD, role/status change, batch assignment), Course Management (CRUD, publish toggle, duplicate, faculty assignment), Batches & Enrollment (CRUD + student enrollment picker), Syllabus Management (subject/chapter/topic CRUD with publish/lock toggles), Study Content Management (block-level content editor + review workflow), Question Bank (full question CRUD incl. MCQ/MSQ/numerical/assertion-reason types, approve/reject), Review Queue (pending questions + pending content approval), Test Builder (3-step wizard: details → question picker → review/publish) + list, Daily Challenge Management, Results & Analytics (per-test stats + CSV export), Platform Analytics (enrollment trend, course completion, subject accuracy, difficulty distribution), Feedback Inbox, Chat Moderation (pin/flag/delete messages, mute/unmute students), Platform Settings, Audit Logs.

**Faculty** (`src/features/faculty/`): Dashboard (scoped to assigned courses/batches), My Courses (scoped), My Batches (roster + announcement composer that posts a pinned batch-chat message), Student Performance (master-detail with live charts), Profile.

Several admin pages are shared by both portals via role-aware filtering inside the component (checks `currentUser.role === 'faculty'` and narrows by `assignedCourseIds`/`assignedBatchIds`/`assignedSubjectIds`): Study Content Management, Question Bank, Review Queue, Test Builder (list), Feedback Inbox, Chat Moderation.

### New supporting infrastructure added this session
- `useSyllabusStore` — subjects/chapters/topics now live in a persisted Zustand store (previously static-only), with full CRUD + publish/lock toggles.
- `useContentStore` — study materials as a persisted, editable store (add/delete content blocks, title edits, review-status workflow), replacing the previously read-only static array.
- `useAdminSettingsStore` — platform settings (institution details, exam defaults, feature toggles).
- `useChatStore` extended with `mutedStudentIds` / `toggleMute` / `isMuted` for chat moderation.
- `DataTable` (`src/components/tables/DataTable.tsx`) — generic paginated table used across all admin list screens.
- `CheckboxList` (`src/components/forms/CheckboxList.tsx`) — reusable multi-select picker (faculty/batch/course assignment).
- `EnrollmentTrendChart`, `CourseCompletionChart` — two new Recharts components for admin analytics.
- `data/auditLogs.ts` — static mock audit trail (see Known limitations).
- CSS additions: more `status-badge` state mappings, `.checkbox-list`, `.detail-list`, `.syllabus-admin-row`/`.syllabus-admin-actions` (fixes nested-button issue when admin syllabus rows need both an accordion trigger and action buttons), `.table-user-cell`, clickable/active `.activity-item` states.

## Verified working (manual browser testing this session)
- Full login → demo account → portal flow for all three roles, plus logout.
- Admin: create/delete user (toast + optimistic table update), syllabus 3-level accordion with publish/edit/delete at each level, full Test Builder wizard (details → question selection with live mark total → review → publish → appears in list → delete), Chat Moderation (view batch messages, mute/unmute a student), Platform Settings (switches, save).
- Faculty: dashboard stats scoped correctly to the demo faculty's 2 assigned courses/batches, Student Performance master-detail view with live charts, My Batches roster + "Post Announcement" (confirmed it also appears pinned in Admin's Chat Moderation for the same batch — cross-store persistence via shared `localStorage` works as expected).
- No console errors observed across any visited page.

## Mock / simulated functionality (by design — frontend-only)
- All data is seeded in `src/data` and mutated only in browser `localStorage` via Zustand `persist`. Refreshing preserves state; clearing site data resets to the original seed.
- Authentication is a fake 600ms delay + demo-account lookup; there is no real session/token.
- Audit Logs page reads from a static mock log (`src/data/auditLogs.ts`), not a live write-through log of every store action — wiring every store mutation to append an audit entry was out of scope for this pass.
- Examination timer/scoring use client-side logic only (documented in-app as not production-secure, per the original spec).
- CSV export in Admin Results is a real client-side blob download — works in the actual app (not inside an Artifact sandbox).

## Known limitations / next steps
1. No automated test suite (Vitest/Playwright) exists yet — `package.json` has no test runner configured. Spec Section 24 calls for this; it was not in scope for "complete the missing admin/faculty portals."
2. Audit Logs are illustrative mock entries, not derived from real store activity.
3. A few admin pages that manage content normally backed by a CMS (Study Content Management) offer a simplified block editor (add paragraph/note/summary/subheading blocks, delete blocks) rather than a full rich editor for every block type (formula/table/video/diagram authoring is view-only).
4. `DESIGN_SYSTEM.md` and `API_REQUIREMENTS.md` (spec section 26) have not been written — `README.md` covers the essentials (tokens live in `index.css`, backend-integration notes) but dedicated docs are still pending if needed.

## How to resume
- All routes in `src/routes/AppRouter.tsx` now resolve to real components — there are no more missing-file build errors.
- To add real backend integration, start with `useAuthStore` and `src/data/index.ts` re-exports, per the "Backend integration" section in `README.md`.
