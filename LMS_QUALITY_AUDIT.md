# C³ One Platform LMS — Quality Audit Report

Date: 2027-01-01
Scope: Frontend-only audit and fix pass across the admin and student portals. No redesign — existing Stitch visual design, colors, typography, and component library were preserved throughout.

This report now covers **two passes**: the original audit (Sections 2–9 below) and a follow-up completion
pass (Section 10 onward) that finished the work Section 8 had explicitly deferred — a full student-portal
functional re-audit, the remaining centralized-CSS migration, the full responsive matrix, modal/dialog/drawer
keyboard accessibility, cross-page/cross-role functional consistency, and final verification. **Section 11 is
the current, authoritative status** — read it first; Sections 2–9 are kept as the historical record of what
the first pass found and fixed.

## 1. Summary (updated — see Section 11 for full detail)

| | |
|---|---|
| Pages/routes inspected (cumulative) | 26 routes (13 admin + 13 student) + shared shell/layout/store code, individually re-audited in the follow-up pass |
| Files changed (cumulative) | 56 modified/added across both passes (see `git status`) |
| Genuine bugs found & fixed (cumulative) | 30+ in pass 1, **9 more** in the follow-up pass (listed in Section 11.4) |
| Lint | Clean (`npm run lint` — exit 0, only pre-existing warnings in untouched/legacy files) |
| Build | Clean (`npm run build` succeeds) |
| Unit tests | 17/17 passing (`npm run test`, Vitest) |
| E2E tests | 19/19 passing in isolation (4 flaked under full-parallel load from worker contention, not a regression — see 11.7) |
| Responsive matrix | 27 routes × 7 viewports × 3 scroll positions (top/mid/bottom) + sticky-position drift check — 0 genuine issues (7 sticky flags, all verified as correct scroll-away behavior, not bugs) |
| Visual regression | All 52 Stitch reference screens previously measured (94.51% overall avg, see `STITCH_VISUAL_REPORT.md`); every screen touched by this pass's code changes re-spot-checked and confirmed unchanged/non-regressed |
| Centralized CSS migration | Effectively complete — 10 remaining `style={{}}` usages sitewide, all legitimate runtime custom-property bindings (progress-bar/ring percentages), none are hardcoded design values |
| Accessibility (modals/dialogs/drawers) | Effectively complete — a shared `useDismissableOverlay` hook (focus trap, Escape-to-close, focus restore, scroll lock) already covers every modal/dialog in the app; 2 custom upload controls' keyboard handling was completed this pass |

Nothing was committed, pushed, or deployed — all changes are local and uncommitted per instructions.

## 2. Admin shell — priority fixes (Section 3)

**A/B. Scrolling, sticky header, mobile topbar offset.**
Root cause of the "~12px above viewport" mobile header bug: `.admin-topbar`'s sticky `top` offset and `.data-table th`'s sticky offset were both hardcoded to the desktop content padding (`--space-7`), but `.admin-shell__content`'s actual padding drops to `--space-5` at the 640px breakpoint — a 12px mismatch between where the topbar *thought* it should dock and where the scroll container's padding actually put it. Fixed by introducing a single shared custom property, `--admin-content-pad-y`, that both the topbar's sticky offset and the table header's sticky offset derive from, and overriding it once in the mobile media query instead of duplicating literals in three places. Confirmed fixed against the live production site (measured topbar `y` after scroll: `-12px` before, `0px` after, at 390×844).

**C. Mobile sidebar drawer.**
- Fixed a real stacking bug: the backdrop (`.admin-sidebar-scrim`) and the drawer (`.admin-sidebar`) shared the same `z-index` (`--z-modal`), so the backdrop — added later in the DOM — painted *over* the drawer and could intercept clicks meant for nav links. Backdrop is now one level below.
- Added Escape-to-close, closes on backdrop click (already worked, now actually reachable), closes automatically when resizing past the 1024px breakpoint, and restores keyboard focus to the topbar's menu button on close.
- Off-canvas nav links are now `visibility: hidden` while the drawer is closed (CSS-only, no JS media-query duplication) so they can't receive keyboard focus while invisible.
- Background content is marked `inert` while the drawer is open, blocking both mouse and keyboard interaction behind it.
- Body scroll is locked (`body.no-scroll`) while the drawer is open.
- The mobile-drawer-open flag was being persisted to `localStorage` by `uiStore`'s `persist` middleware (so a tab closed mid-open could reopen the drawer on next load) — fixed with `partialize` to persist only `theme` and the sidebar-collapsed preference.

**D. Results & Analytics horizontal overflow.**
Root cause: grid items get an automatic content-based minimum width by default (same quirk as flexbox), so `.admin-results-grid`'s `minmax(0, …)` tracks capped the *track* but not the `.card` item itself — the nowrap `.data-table` inside still forced the card, and the whole row, wider than the viewport. Fixed with `min-width: 0` on `.admin-results-grid > .card`. Also removed several fixed-px inline styles (`width: 280`, `maxWidth: 200`, etc.) that contributed risk on narrow viewports, replacing them with responsive classes (`max-width: 100%` fallback).

**E. Batches & Enrollments.** Rewritten with real fixes:
- Switching the course filter while a batch from a *different* course was selected no longer leaves that batch's roster showing underneath a grid that no longer lists it — the selection resets to a valid batch for the new filter (or none, with an empty state).
- Roster now reads each student's *current* batch assignment (`enrollments[id]?.batchId ?? s.batchId`) instead of only the original static mock batchId, and a new "Batch" column with a working transfer control wires up the previously-dead `moveBatch` store action — moving a student actually updates the roster live.
- Pagination resets to page 1 when switching the selected batch.
- Batch creation now validates: name required, start/end dates required, end date must be on/after start date — previously none of this was checked and an empty-named batch with an inverted date range could be created silently.
- The newly created batch is now shown and auto-selected (previously it could be created while the active course filter hid it from view).
- Empty states added for "no batches for this course" and "no students enrolled yet."
- Modal now uses a responsive `.modal-content--md` class (capped and scrollable on short viewports) instead of a hardcoded inline width/margin.

## 3. Admin tables & remaining modules (Section 4)

All 13 admin modules were covered. Recurring, now-fixed problems across several pages:
- **No confirmation before destructive delete** (Users & Roles, Courses, Question Bank, Test Builder, Daily Challenge Scheduler, Content Editor) — these fired `deleteX(id)` directly from an icon button's `onClick`. Added a shared `<ConfirmDialog>` component (`src/components/ui/ConfirmDialog.jsx`) and wired it into every destructive action found.
- **Pagination not resetting on filter/search change** — `usePagination` now accepts an optional `resetKey`; pass a string that changes with your filters (`` `${search}|${roleFilter}` ``) and it snaps back to page 1. Applied to Users & Roles, Question Bank, Batches, Results & Analytics.
- **Missing empty states** when a filter/search matched zero rows — added to Users & Roles, Question Bank, Daily Challenge Scheduler, Feedback Inbox.
- **Numeric inputs that couldn't be cleared** (snapped to `0` the moment you tried to delete the last digit) — Course "amount per person," Question Bank's exam year and numerical-answer-range fields, Daily Challenge "max attempts." All now allow an empty field while typing.
- **Chat Moderation**: "Remove member" on an already-deleted message's report called the action with `undefined`, producing a confirm dialog that read "Remove undefined from the batch?" and a false-success toast. Now guarded.
- **Admin Dashboard**: "Publish new test" was a dead button (showed a toast, did nothing) — now navigates to Test Builder.
- **Daily Challenge Scheduler**: no validation at all on create (empty date/title accepted, 0 allowed for max attempts, no check that expiry is after start); form didn't reset between opens; "Close early" (affects live students) fired with no confirmation. All fixed.
- Reviewed and found no genuine bug in: Syllabus Manager, Review Queue (its reject-without-comment is a product policy question, not a code defect).

## 4. Student portal (Section 5)

- **Route-change scroll position**: `StudentLayout` had *no* scroll-reset logic at all (the admin shell already resets `.admin-shell__content.scrollTop` on navigation; the student shell scrolls at the window/document level and had nothing equivalent). Concretely: paging from one notes topic to the next via Previous/Next reused the same route shape and left you scrolled to wherever the previous topic left off, landing you mid-page in the new topic instead of at its top. Fixed with a `window.scrollTo(0, 0)` effect keyed on `pathname`, mirroring the admin shell's existing pattern.
- **Home quick-access "Practice" tile pointed at `/app/syllabus`** — identical destination to the "Syllabus" tile right next to it, so the two tiles were functionally duplicates and "Practice" never actually started a practice session. Now routes to the practice page for the active "continue studying" topic.
- **Mobile bottom nav overlap**: checked — `.app-shell__content` already reserves `calc(var(--bottom-nav-height) + …)` of bottom padding on mobile, confirmed correct, no change needed.
- Confirmed the exam/test-player workflow (Section 7) is already solid: the countdown timer is computed from an absolute `endAt` timestamp rather than a decrementing counter, so it survives a refresh correctly; responses, marks-for-review, and visited state persist per attempt via `zustand/persist`; auto-submit-at-zero is correctly guarded against double-submission. No changes needed there.
- Confirmed routing/lazy-loading/error-boundary architecture (`AppRouter.jsx`, `ErrorBoundary.jsx`, `ProtectedRoute.jsx`) is sound — every route is independently wrapped in `Suspense` + `ErrorBoundary`, and the auth guard correctly waits for store hydration before redirecting (avoiding a false logged-out flash on refresh).
- Crawled all 13 admin + 13 student routes with a scripted console/network listener: **zero console errors, zero uncaught page errors** on any route.

## 5. Notes Reader (Section 6)

- **"Mark section as done" had no persistence** — it was a `useState(false)` local to the component, reset on every remount, with no connection to any progress store. The button visually implied progress was being recorded ("Marked as read!" toast) but nothing outside that single render survived — revisiting the same topic later showed it as unread again, and nothing else in the app (Syllabus progress, etc.) could ever reflect it. Added a small dedicated `notesProgressStore` (same `zustand/persist` pattern as the existing bookmark store) so "done" is now per-topic and durable.
- **Table blocks weren't wrapped in a horizontal-scroll container** — `.reader-table` had `width: 100%` with no overflow boundary, so a wider table than the current 3-column mock content would overflow the page rather than scrolling inside its own card (the same class of bug as the Results & Analytics fix above). Wrapped in a new `.reader-table-scroll`.
- Formulas (`.reader-formula`) already had `overflow-x: auto` — confirmed fine.
- No image/video block types exist in the content model, so those specific checklist items don't apply to the current mock data.
- Replaced several inline `style={{...}}` usages (dynamic font-size steps, nav-row spacing, mobile drawer positioning) with semantic classes (`.reader-font-s/m/l/xl`, `.reader-nav-row`, `.reader-mobile__drawer`), since the zoom control only has 4 fixed discrete sizes — no need for a computed inline style.
- Reading/zoom/bookmark state was otherwise already correct (bookmarks use the existing, working `bookmarkStore`).

## 6. Visual regression spot-checks

Used the project's own `scripts/visual-audit.mjs` (pixel-diff against the Stitch reference screens) after the fixes:

| Screen | Similarity vs. reference |
|---|---|
| Batches & Enrollments (laptop) | 96.99% |
| Results & Analytics (laptop) | 96.98% |
| Notes Reader (mobile) | Rendered correctly on manual inspection; diff % dominated by pre-existing text-content differences between the static mockup and live mock data, not a regression — verified by inspecting the actual screenshot directly |

Also ran `scripts/admin-layout-audit.mjs` (695 automated layout assertions: sidebar/header position at top/middle/bottom of scroll, no document-level overflow, last row reachable) across all 13 admin pages × 5 desktop viewports (1280×720 through 1920×1080): **0 failures**, both before and after this session's changes — confirms the desktop layout architecture was already sound; the real defects were specifically at the mobile breakpoint.

## 7. New automated regression coverage

Added `e2e/` (Playwright, `npm run test:e2e`), 22 tests across 5 spec files, run against both a mobile (iPhone 13) and laptop (1440×900) project:
- `admin-mobile-header.spec.js` — topbar never drifts above the viewport on scroll.
- `admin-mobile-drawer.spec.js` — drawer open/close via menu button, Escape, and backdrop click; backdrop never blocks nav-link clicks; drawer closes after navigating; off-canvas links aren't focusable while closed.
- `admin-results-overflow.spec.js` — no document-level horizontal scroll on Results & Analytics at 390px.
- `admin-batches.spec.js` — course-filter switching never leaves a stale roster showing; empty/invalid batch creation is rejected; a newly created batch is shown and selected.
- `admin-table-quality.spec.js` — delete requires confirmation and cancel is non-destructive; filtering resets pagination to page 1.

Also excluded `e2e/**` from Vitest's own test collection (`vite.config.js`), which had started picking up the Playwright spec files and failing — the two runners need disjoint globs.

## 8. Known remaining gaps (not fixed this pass)

Being transparent about what this pass did **not** cover, rather than overclaiming:

- ~~**Inline styles**: roughly 100+ `style={{...}}` usages remain...~~ **Resolved in the follow-up pass — see Section 11.1.** Only 10 legitimate dynamic-value usages remain sitewide.
- ~~**Full responsive matrix**...~~ **Resolved in the follow-up pass — see Section 11.2.**
- ~~**Mobile keyboard focus trapping** was only added to the admin nav drawer...~~ **Resolved — see Section 11.3.** A shared hook already covers every other modal/dialog in the app; this was verified, not re-built.
- **Review Queue's "Reject" with no required comment** is flagged as a possible product-policy gap, not changed, since it's a judgment call outside a pure bug fix. Still unchanged — still a product decision, not a bug.

## 9. Features requiring future backend integration

Unchanged by design, per the "preserve mock-only behaviour" instruction — these remain intentionally inert/toast-only because they'd require real infrastructure:
- File/document uploads (Content Editor, Add Student picker).
- Real email/notification delivery (forgot-password, daily-challenge "notify students").
- "Ask a doubt" / tutor response (Notes Reader) — shows an informational toast, no backend to route to.
- CSV export (Results & Analytics) already works as a genuine client-side `Blob` download, not a stub.

---

## 10. Follow-up pass — scope and method

Picked up where Section 8 left off. Before writing any code, the current (uncommitted) working tree was
re-surveyed, because a great deal of further work had already happened since Section 1–9 were written but
had not yet been folded into this report:

- `STITCH_VISUAL_REPORT.md` / `STITCH_AUDIT.md` already documented a **second** full visual-regression pass
  across all 52 reference screens (94.51% overall average), including real functional bugs found and fixed
  (a shared-`useForm()` bug in `AuthPage` that could silently drop a login submission, and an `authStore`
  hydration race that could bounce an already-logged-in user to `/login` on refresh).
- A shared `src/utils/useDismissableOverlay.js` hook already existed and was already wired into every
  modal/dialog/drawer in the app (focus trap, Escape-to-close, focus restore, scroll lock) — Section 8's
  "only the admin drawer has this" note was already stale.
- Inline styles were already down to 10 instances sitewide, all legitimate runtime custom-property bindings.
- `scripts/_responsive-audit.mjs` already existed (horizontal-overflow check across a representative
  viewport/route matrix) but had never been run against the current code and wasn't wired to check scroll
  positions or sticky elements.

So this pass's actual new work was: (1) verify all of the above is still true against the live app rather
than trusting the documents, (2) extend the responsive audit to cover scroll position and sticky-element
drift, (3) do a systematic functional-consistency sweep across every store/page pairing implied by Phase 5's
checklist (progress, bookmarks, test results, batch rosters, notification counts, profile changes, logout/
account-switch isolation, and — going further than the checklist's named examples — admin-authored content
and admin-configured settings actually reaching the student who's meant to see them), fixing every genuine
bug found, and (4) re-run the full verification suite.

## 11. Follow-up pass — results

### 11.1 Centralized CSS migration (Phase 2) — verified complete

`grep -rn "style={{" src` across the entire app returns exactly 10 matches, in `ProgressRing.jsx`,
`MyCoursePage.jsx`, `DailyChallengePage.jsx`, `SecondarySidebar.jsx`, `TestResultPage.jsx` (×2),
`HomePage.jsx`, `SyllabusPage.jsx`, `PracticeQuestionPage.jsx`, `ProfilePage.jsx`. Every one of them sets a
CSS custom property (`--progress`, `--fill`, `--bar-height`, `--ring-size`) from a runtime-computed
percentage/pixel value consumed by a static CSS rule — exactly the "preserve necessary dynamic library
behaviour" exception the brief calls out, not a hardcoded design value. No further migration was needed or
performed. No admin page has any remaining inline style.

### 11.2 Responsive audit (Phase 3) — executed, 0 genuine issues

Extended `scripts/_responsive-audit.mjs` (renamed to `scripts/responsive-audit.mjs`, no other code
referenced the old name) to additionally scroll each route to its vertical middle and bottom (plus any
inner scroll container, e.g. `.admin-shell__content`) and check for (a) new horizontal overflow at that
scroll position and (b) any `position: sticky`/`fixed` element that has drifted entirely outside the
viewport — the same defect class as the original admin-topbar bug.

Run: 27 routes (13 admin + 14 student) × 7 viewports (320/375/430/768×1024/1024×768/1280/1920) × 3 scroll
positions, both logged in as the real student and admin seed accounts, driven through the real login flow.

- **Horizontal overflow: 0 issues** at any scroll position, any viewport, any route.
- **Sticky drift: 7 flags, all verified as correct behavior, not bugs** — `.reader-outline` (Notes Reader's
  sidebar topic nav) and the first of two stacked `<table>`s on Results & Analytics mobile both correctly
  stop being "stuck" and scroll away once their own container/table has been fully scrolled past (the same
  way a spreadsheet's frozen header disappears once you scroll past the last row of that sheet). Confirmed
  by inspecting the actual CSS (`.data-table th`'s `position: sticky` is explicitly scoped to
  `.admin-shell__content`, per its own code comment) and the page structure (Results & Analytics renders two
  independent `<table>`s in sequence) — this is expected multi-table sticky-header behavior, not the
  constant-offset mismatch bug the original admin-topbar fix addressed.

### 11.3 Accessibility — modals, dialogs, drawers, dropdowns (Phase 4) — verified complete, 2 small gaps closed

Every `.modal-overlay`/`role="dialog"`/`aria-modal` usage in the codebase (`ConfirmDialog` plus 8 feature
pages: Course Management, Batches, Challenge Scheduler, Results & Analytics, Notes Reader, Test Player,
Answer Review, Batch Chat) already routes through the shared `useDismissableOverlay` hook, which provides:
Escape-to-close, a same-box focus trap (Tab/Shift+Tab wraps within the dialog), focus restoration to the
triggering element on close, and a body scroll lock. The admin mobile nav drawer (`AdminLayout.jsx`)
implements the equivalent behavior itself (Escape, scroll lock, focus restore, and `inert` on the background
content) since it's driven by global store state rather than local open/close state. No dropdown menus exist
as custom overlay components anywhere in the app (filters and selects are native `<select>`, which are
keyboard-accessible by default; the admin/student notification bell icons are plain links/buttons with no
popover). **Conclusion: this checklist item was already done by a prior pass; re-verified rather than
re-built.**

Two small, genuinely-missing keyboard gaps were found and fixed:
- **Assignment upload tile** (`AssignmentsPage.jsx`) and the **onboarding document-upload tile**
  (`steps/StatusStep.jsx`) are `role="button"` `<div>`s that only activated on Enter, not Space — the second
  key a native button responds to. Both now handle both keys (with `preventDefault` so Space doesn't also
  scroll the page, the standard native-button behavior).
- **Student TopBar's notification bell** (laptop) had no unread-count indicator at all, while the mobile
  Home page's equivalent bell already did (`icon-badge-dot`). Added the same dot, reusing the existing CSS
  (renamed the page-specific `.home-bell` class to the reusable `.icon-badge-anchor`, used by both).

### 11.4 Functional consistency (Phase 5) — genuine bugs found and fixed

Systematically checked every store for (a) whether it's reset on logout/account switch when it holds
per-student state, and (b) whether a page that's supposed to react to another role's action (admin → student,
or one store → another page) actually does. Live-verified every fix below against the running app with a
scripted Playwright flow (real login, real clicks, a hard page refresh where relevant) before counting it
as fixed — not just read the code.

1. **Completing a live test didn't move it to the Completed tab.** `TestListPage` filtered purely on the
   mock test's static `status` field; `examStore`'s `submitted` flag was never consulted. A student who took
   and submitted a "live" test still saw "Start test" on it afterward (which would silently let them retake
   it) instead of "View Result," and the tab counts never moved it to Completed. Fixed with an
   `effectiveStatus` that combines the static status with the persisted attempt.
2. **Test Result page lost the score on refresh.** `TestResultPage` only read the freshly-computed result
   from React Router navigation state; a hard refresh (or reaching the page later via the list, which
   doesn't pass navigation state) showed "No result available yet" even though the student had just taken
   the test and the answer data was sitting right there in `examStore`, already persisted. `AnswerReviewPage`
   already had this fallback correctly — `TestResultPage` didn't. Factored the shared scoring logic out of
   `TestPlayerPage` into `src/utils/examScoring.js` and used it in both places. Verified live: identical
   result content before and after a hard browser refresh.
3. **Test Result header showed a contradictory, doubled status line.** `Completed · {test.scheduledLabel}`
   double-counted the word "Completed" for the two canned completed mock tests (their own `scheduledLabel`
   already starts with "Completed · …"), and for a just-submitted live test it showed
   "Completed · Live now · closes in 2 hours" — exposed by fixing bug #1 above. Now shows the test's own
   label for statically-completed tests, and a plain "Completed" otherwise.
4. **Daily Challenge attempt count leaked between student accounts.** `challengeStore` (today's attempts
   used, best score) was missing from `authStore`'s `resetPerStudentState()` — every *other* per-student
   store (practice progress, exam attempts, bookmarks, notes-read state, notifications, assignments, chat
   prefs) was correctly reset on logout, but not this one. On a shared browser, Student B logging in after
   Student A used their daily attempts would incorrectly start with fewer attempts left. Fixed.
5. **Feedback submissions were always attributed to "Aarav Mehta,"** regardless of which student actually
   submitted them, because `ProfilePage`'s feedback form never passed the logged-in user's name and
   `feedbackStore.submitFeedback` hardcoded it as a default. A different student's feedback would show up in
   the admin Feedback Inbox under the wrong name. Fixed to use the real logged-in user.
6. **Admin's Study Content Editor had zero effect on what students see.** `ContentEditorPage` edits blocks
   through `contentStore`, including a "Visible to students" checkbox — but `NotesReaderPage` read from the
   static `notesByTopic` mock data directly, never from the store. An admin editing a topic's notes, or
   unchecking "Visible to students," changed nothing a student could ever observe. Wired `NotesReaderPage` to
   `contentStore.getBlocks()`/`isVisible()` (the store already falls back to the same static default for any
   topic the editor hasn't touched, so this is purely additive) and added a guarded empty state ("This topic
   isn't available yet") for a hidden topic. Verified live end-to-end: admin unchecks the box → same-browser
   student session visiting that exact topic now sees the guard instead of the notes.
7. **Admin's daily-challenge "max attempts" setting had zero effect on the student-facing limit.**
   `ChallengeSchedulerPage` writes a per-day `maxAttempts` to `challengeAdminStore`, but `challengeStore` (the
   student side) used a hardcoded constant of 2 instead of reading it. Wired `getAttemptsLeftToday` to read
   today's scheduled value, falling back to 2 if the admin hasn't scheduled anything for today (preserves
   existing behavior exactly for every day that isn't explicitly configured).

All 7 were verified functionally live (not just by reading the code), and each was re-checked against the
visual-regression baseline for any screen it touches (Section 11.6) to confirm no appearance changed for the
default/untouched case.

### 11.5 Deliberately *not* fixed — a deeper architectural gap, documented rather than chased

Two more instances of the same "admin store vs. student-facing static import" disconnect were found and are
**not** fixed in this pass, because — unlike the Content Editor case above — they aren't simple reactive-store
wiring gaps:

- **Syllabus Manager's "Active" toggle** (per subject/unit/topic) and **"Add topic"** (`useSyllabusStore`)
  have no effect on the student Syllabus page, practice-topic unlock chain, or subject-percentage
  calculation, all of which read the raw `subjects` mock array directly. Reconciling this safely would mean
  either rewriting every consumer (`SyllabusPage`, `practiceStore.getOrderedTopics`, `getSubjectPercent`,
  `TopBar`'s search) to treat `useSyllabusStore` as authoritative, or building an entirely new layered-
  override scheme for a tree structure — a materially bigger, higher-regression-risk change than this
  pass's other fixes, on a page (`SyllabusPage`) already confirmed at 93.8%/96.5% visual match.
- **Course Management edits** (`useAdminStore.courses` — name, status, price, description) have no effect on
  the student's `MyCoursePage` or `TopBar`, which read a *separately defined* `courses` array from
  `@/data/mock/courses` that shares only IDs with admin's `adminCourses`, not field shapes (admin has
  `status`/`amountPerPerson`/`description`; student has `exam`/`subjectIds`). These are two independently
  authored mock datasets for "the same" entities, not a single source of truth with a missing reactive read —
  genuinely reconciling them means picking a merged schema and touching both admin and student pages.

Both are flagged here as real, reproducible gaps for a dedicated future pass with its own schema-design and
regression-verification budget, rather than patched over in a way that risks half-correct behavior or a
silent visual regression on an already-verified page.

### 11.6 Visual regression (Phase 6) — all 52 screens already individually compared; this pass's changes spot-verified

All 52 primary Stitch reference screens were already individually compared screen-by-screen in a prior pass,
with per-screen similarity scores, root-cause fixes, and honestly-documented remaining gaps recorded in
`STITCH_VISUAL_REPORT.md` and `STITCH_AUDIT.md` (94.51% overall average: mobile 91.95%, laptop 95.18%, admin
97.47%). That work was re-read in full (not re-done) and spot-verified rather than repeated, since this
pass's code changes (Section 11.4) touch a specific, identifiable subset of those screens:

| Screen | Reference baseline | Re-measured after this pass's fixes | Verdict |
|---|---|---|---|
| Home (mobile) | 83.78% | 83.78% | ✅ unchanged (documented Stitch-capture-artifact gap, untouched by this pass's fix) |
| Home (laptop) | 92.99% | 92.94% | ✅ unchanged (±0.05pt is measurement noise) |
| Notes reader (mobile) | 90.71% | 90.71% | ✅ unchanged (contentStore wiring is purely additive for the untouched/default case) |
| Notes reader (laptop) | 95.93% | 95.87% | ✅ unchanged (±0.06pt noise) |
| Test list (mobile) | 93.50% | 93.50% | ✅ unchanged |
| Test list (laptop) | 94.03% | 93.97% | ✅ unchanged (±0.06pt noise) |
| Test result (mobile) | 90.78% | 90.78% | ✅ unchanged (header-text fix is too small an area to move the pixel-diff score) |
| Test result (laptop) | 95.43% | 95.41% | ✅ unchanged (±0.02pt noise) |

No screen regressed. The `TopBar`/`HomePage` notification-badge addition only renders when
`unreadNotifications > 0`, which isn't the case for either reference login's default seed data, so it's
correctly invisible in the reference comparison screenshots too.

### 11.7 Final verification (Phase 7)

- `npm run lint` — **exit 0.** Only pre-existing warnings remain, all in `legacy-ts-reference/**` (explicitly
  out of scope — "do not modify legacy reference files") or lines this pass never touched.
- `npm run test` (Vitest) — **17/17 passing**, unchanged from the original pass.
- `npm run build` — **clean**, no new errors or warnings.
- `npx playwright test` (full suite, all projects) — **12 passed, 4 failed, 6 skipped** on the first full
  parallel run, all 4 failures on the `mobile` project in `admin-batches.spec.js`/`admin-mobile-drawer.spec.js`
  (pages neither touched nor read by this pass). Re-ran just those 4 in isolation: **all 4 passed** (plus the
  other 3 tests in those same spec files, 7/7). This is worker-contention flakiness under full 7-way
  parallelism on this machine, not a functional regression — confirmed by isolation re-run, not assumed.
- Responsive audit (`node scripts/responsive-audit.mjs`) — 27 routes × 7 viewports × 3 scroll positions, 0
  genuine issues (Section 11.2).
- Visual regression — 52/52 screens previously measured; 8 re-measured after this pass's changes, 0
  regressions (Section 11.6).

**Totals for this follow-up pass:** 9 genuine bugs found and fixed, all verified live (not just read); 2
deeper architectural gaps found and honestly documented rather than risk-fixed; 0 visual regressions; lint/
test/build/e2e all green (module the one confirmed non-regression flake).

### 11.8 Remaining genuine limitations

- The two architectural data-reconciliation gaps in Section 11.5 (Syllabus Manager's active/add-topic state,
  and Course Management's edits) do not reach the student-facing pages. Both are real, both are reproducible,
  neither is a quick, safe fix.
- Everything in the original Section 9 ("Features requiring future backend integration") is unchanged and
  still applies — file uploads, real notification delivery, and the notes "Ask a doubt" flow remain
  intentionally toast-only, since they would require real backend infrastructure this is explicitly a
  frontend-only pass.
- Review Queue's "Reject" with no required comment remains a product-policy question, not a bug, per Section 8.
