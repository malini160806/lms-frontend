# Stitch Design Audit

Tracks the conversion of `stitch_design_system_generator/` (72 exported Stitch
screens, 3 design-system markdown files) into the live React/Vite/Tailwind
frontend. See `STITCH_VISUAL_REPORT.md` for the automated pixel-diff results
produced by `scripts/visual-audit.mjs`.

## Second pass (maximum-fidelity re-audit)

A second pass re-verified every screen against its reference `code.html`/`screen.png` (not just the
pixel-diff score), fixed every genuine discrepancy found, and re-measured. Overall average moved
93.85%→94.51% (mobile `_pro` 90.26%→91.95%, laptop 95.15%→95.18%, admin unchanged at 97.47%), but the
average understates the work: several of the fixes were **root-cause CSS/architecture bugs each affecting
multiple screens at once**, and two were **real functional bugs** (not visual) that would have affected real
users. Full detail in the "What changed in this pass" and "Remaining discrepancies" sections of
`STITCH_VISUAL_REPORT.md`; the highlights:

- **Root-cause fixes (multi-screen impact):** the full-bleed mobile wrapper pattern (gradient hero + white
  sheet) was compounding its own padding with the shared layout's padding, rendering ~40px narrower than the
  reference on Home, Notes Reader, Practice Question, Test Instructions, Daily Challenge, Test Result, and
  Lectures simultaneously - fixed once, centrally. Icon buttons were rendering as 44×52px ovals instead of
  44×44px circles on mobile sitewide - fixed once. The login illustration was hardcoded 80px narrower than
  spec, which cascaded into the whole mobile login page rendering 47px short - the single largest individual
  fix (mobile login 85%→94%).
- **Real functional bugs fixed:** `AuthPage` shared one `useForm()` instance across its mobile and laptop
  trees (both always mounted, CSS-toggled) - the second tree's field registration silently overwrote the
  first's, so logging in from the currently-"unregistered" breakpoint could silently submit empty values.
  `authStore`'s `isAuthenticated` was read before zustand's `persist` rehydration completed, so a hard page
  refresh on any protected route could briefly bounce an already-logged-in user to `/login`.
- **Test harness bug found and fixed:** the visual-audit script's fresh-signup flow didn't wait for the mock
  API's artificial delay before navigating to `/onboarding`, so it was actually screenshotting the login page
  and scoring onboarding against it - the previously-reported 87-88% for onboarding was itself wrong; the true
  score is 95-98%.
- **Structural rebuilds:** Lectures & Assignments (mobile) - the prior pass's one documented 🔴 gap - rebuilt
  to the reference's flat per-lecture layout (82%→95.5%). Test Result (both breakpoints) rebuilt from the
  shared ring/trophy composition to each reference's actual, different composition. Progress & Profile
  reordered to match the reference's header→mastery-map→feedback priority and given a 2-column desktop layout.
  Notes reader sub-section tabs and Practice question type-indicators (previously documented as not
  implemented) are now implemented.
- **Honestly documented, not chased:** Home (mobile)'s remaining gap is a Stitch capture artifact (its fixed
  nav is frozen at the original device viewport while the export reveals overflow content below it); Batch
  chat (mobile)'s is a content-length difference (our demo thread is longer than the reference's, so a
  correctly-functioning scroll-to-latest leaves the top message partially out of frame); Lectures & Assignments
  (laptop)'s reference uses a one-off simplified page chrome inconsistent with every other laptop screen's
  shared shell.

## Reference selection

- **Mobile (390px, 20 screens):** every `*_pro` folder (`1._login_sign_up_pro` … `20._progress_profile_pro`).
- **Laptop (1440px, 19 screens):** every `*_laptop` folder (`l1._login_sign_up_laptop` … `l19._progress_profile_laptop`).
- **Admin (1440px, 13 screens):** folders `21._admin_dashboard` … `33._chat_moderation`.
- Non-`_pro`/non-`_laptop` numbered folders (`1._login_sign_up`, `4._my_course`, …) and `student_home/` are the
  older draft pass and are intentionally **ignored** per the brief.

## Design systems in play

Two different design-system markdown files describe two different visual eras of this export, and the
`_pro`/`_laptop`/admin folders actually use **both**, split by role - this was true before this pass and
confirmed correct by reading every reference `code.html`:

| Scope | Design system file | Look |
|---|---|---|
| Student screens (`_pro`, `_laptop`) | `design_1_0722a0.md` ("C3 One Professional") | Violet `#4F35DD`, Plus Jakarta Sans, large radii (12/20/28/32px), gradient hero panels |
| Admin screens (`21`–`33`) | `c3_one_platform_design_system.md` / `design_ce048d.md` (identical) | Blue `#1F4FD8`, Inter, smaller radii (8/12/16px), flat bordered cards |

`src/index.css` already encoded this split correctly (root tokens = violet/Plus Jakarta Sans for the student
app, `.admin-theme` on `AdminLayout` overrides to blue/Inter) - verified, no change needed.

Material Symbols Outlined (the icon font every `code.html` uses) is not part of the preserved stack; every
icon is mapped to the closest **lucide-react** equivalent instead, per Step 4's "preserve technology stack"
requirement.

## Method

1. Read all 3 design-system markdown files and every required `code.html` (not just screenshots) for exact
   values - colors, radii, spacing, copy text, button placement.
2. Built `scripts/visual-audit.mjs`: logs in as the seed demo accounts, drives real app flows (sign-in,
   sign-up + onboarding, completing a practice set) rather than faking auth state, screenshots every route at
   its reference's exact viewport (390×H for `_pro`, 1440×1024 for laptop/admin), pixel-diffs against
   `screen.png` with `pixelmatch`, writes a similarity percentage per screen.
3. Ran the full 52-screen batch repeatedly, fixed the lowest-scoring / most structurally-wrong screens first,
   re-measured.

Two test-harness bugs were found and fixed along the way (both artifacts of the harness, not the app):
the seed student account has no `profileCompletedAt`, so a bare login always lands on `/onboarding` - this
was silently producing screenshots of the *onboarding redirect* for every other student screen, scoring them
inaccurately. Fixed by patching the persisted auth store after login for screens that need a profile-complete
session. `TestResultPage`/`AnswerReviewPage`/`TopicResultPage` require real navigation `state` (no result
without it) - fixed by pointing the harness at an already-completed mock test (`test-mock-4`, which has
canned `result` data) and by actually driving the practice flow for the topic-result screen.

## Status legend

✅ matches reference closely (≥93%, or verified by eye) · 🟡 close, workable, minor remaining gaps ·
🔴 known structural gap, documented below · ⬜ not specifically audited by eye (score only)

## Phase 1 — Login, Signup, Complete Profile

| # | Reference | Route | Impl file(s) | Status | Notes |
|---|---|---|---|---|---|
| 1 / l1 | `1._login_sign_up_pro` / `l1.` | `/login` | `features/auth/AuthPage.jsx`, `assets/illustrations/AuthIllustration.jsx` | ✅ | Replaced the illustration with the **exact** inline SVG from both `code.html` files (mobile 320×156 and laptop 360×190 variants - they differ). Moved "Forgot password?" inline with the Password label (`FormField labelExtra`). Fixed footer copy to the exact `Need help? Contact support@c3one.in`. Laptop: large illustration + footer row ("Course > Batch > Syllabus" / cohort text), copy changed to match ("Sign in to continue your study streak and batch tests."). Demo-account quick-login chips (not in the original design, see deviations) pushed below the fold so they don't compete with the reference's hierarchy. |
| 2 / l2 | `2._complete_profile_pro` / `l2.` | `/onboarding` | `features/onboarding/OnboardingPage.jsx`, `steps/*.jsx` | ✅ | Full rebuild of the page chrome (the step *field* components were already close and mostly unchanged). Mobile: gradient hero with icon tile, "Step X of 3" subtitle + "%" badge, 3-segment progress bar with icon/label per step, white sheet, fixed bottom Previous/Save-and-continue bar. Laptop: bordered shell with gradient top header + step pill, centered 680px wizard, 3 step-indicator cards, bordered form card with a border-top actions row. Refactored each step component to take a `formId` prop and drop its own submit buttons (parent now owns navigation via `form={id}` attribute), since mobile needs a *fixed* bottom bar outside the scrolling form while laptop wants it inline - same pattern already used by `AuthPage`/`HomePage` (independent mobile/laptop trees, toggled with `.mobile-only`/`.laptop-only`). |

## Phase 2 — Dashboard, Nav, My Course

| # | Reference | Route | Impl file(s) | Status | Notes |
|---|---|---|---|---|---|
| 3 / l3 | `3._home_pro` / `l3.` | `/app/home` | `features/dashboard/HomePage.jsx` | 🟡 | Content/order already matched the reference closely. Real gap was **density**: reference fits greeting + progress card + daily-challenge + continue-studying + upcoming-test + a 2-row "Quick access" grid inside one 390×1027 fold; the implementation's larger paddings pushed Quick access below it. Tightened mobile-only card padding, header/sheet overlap, and ring size via a scoped `@media (max-width:1023px)` block in `index.css` rather than touching the shared `.card`/`.card-gradient` classes (which laptop also uses and was already fine). Remaining gap is mostly unavoidable content differences (live greeting text, streak icon glyph). |
| nav | n/a (shell) | all `/app/*` | `layouts/StudentLayout.jsx`, `components/navigation/*` | ✅ | Icon rail (72px) + secondary sidebar (subjects/favorites) + topbar (search, batch pill, notifications, avatar) + bottom tab bar already matches `l3._home_laptop`'s described shell almost exactly - confirmed by direct comparison, no changes made. |
| 4 / l4 | `4._my_course_pro` / `l4.` | `/app/course` | `features/courses/MyCoursePage.jsx` | ✅ | 91.6% / 95.9%, no structural issues found on inspection. |

## Phase 3 — Syllabus, Notes, Practice, Topic Result

| # | Reference | Route | Impl file(s) | Status | Notes |
|---|---|---|---|---|---|
| 5 / l5 | `5._syllabus_pro` / `l5.` | `/app/syllabus` | `features/syllabus/SyllabusPage.jsx` | ✅ | 93.8% / 96.5%, matches the described subject→unit→topic tree with locks. |
| 6 / l6 | `6._notes_reader_pro` / `l6.` | `/app/notes/:subjectId/:topicId` | `features/notes/NotesReaderPage.jsx` | 🟡 | Mobile had a real **overflow bug**: hamburger + breadcrumb + font −/+ buttons + bookmark + "Ask a doubt" all crammed into one row, wrapping to 3 lines. Rebuilt mobile chrome to match reference: gradient hero (back button, S/M/L/XL **segmented** font-size control instead of −/+ buttons, bookmark), white sheet, and moved "Ask a doubt"/"Mark section as done" into a proper two-button fixed footer. Laptop keeps its existing toolbar + sidebar-outline layout (already correct, font toggle restyled to match). Did **not** implement the reference's in-topic sub-section tabs ("1. Sign Convention / 2. Point Load / 3. UDL") - the content model (`notesByTopic`) is a flat block array per topic with no sub-section structure; adding it would mean a content-model change beyond this pass's scope. Documented as a deviation. |
| 7 / l7 | `7._practice_question_pro` / `l7.` | `/app/practice/:topicId` | `features/practice/PracticeQuestionPage.jsx` | 🟡 | Rebuilt mobile chrome: gradient hero (back, "Q x/y" pill, bookmark), white sheet, compact "Mark for review" text-link + Prev/Next row, fixed "Check answer"/"Next question" bottom bar. Laptop keeps the existing single-column layout, same text-link row added there too. Did not add the reference's MCQ/Multi-select/Numerical type-selector tabs (this app mixes question types within one topic session rather than letting the student pick a type) - documented deviation. |
| 8 | `8._topic_result_pro` (mobile only - no laptop ref) | `/app/practice/:topicId/result` | `features/practice/TopicResultPage.jsx` | ✅ | Restyled the 4 result stats as colour-coded tiles (success/danger/neutral) matching the reference instead of plain text stats. |

## Phase 4 — Tests, Player, Results, Review

| # | Reference | Route | Impl file(s) | Status | Notes |
|---|---|---|---|---|---|
| 9 / l8 | `9._test_list_pro` / `l8.` | `/app/tests` | `features/tests/TestListPage.jsx` | ✅ | Card was a `row` flex (icon + title + button side-by-side) which made a 3-line title wrap against the button and leave a huge empty gap below. Changed to a stacked card (status pill + schedule row, title, stats row, full-width action button) matching the reference. Tab order now Live/Upcoming/Completed with counts, defaulting to Live when one exists (matches reference's default state). |
| 10 / l9 | `10._test_instructions_pro` / `l9.` | `/app/tests/:testId/instructions` | `features/tests/TestInstructionsPage.jsx` | ✅ | Real **overflow bug**: the "Section-wise marks" `<table>` had 5 columns and clipped off-screen on a 390px viewport with no scroll affordance. Replaced with the reference's row-based "Sections & negative marking" card (name + "Qs · marks each" + negative-marking pill), added the violet "Timer & rules" callout, gradient mobile hero with back button, fixed bottom bar (checkbox + Start test). Laptop keeps the simpler single-column layout. |
| 11 / l10 | `11._test_player_pro` / `l10.` | `/app/tests/:testId/player` | `features/tests/TestPlayerPage.jsx`, `layouts/ExamLayout.jsx` | ✅ | Replaced the 4 stacked full-width buttons (Previous/Clear/Mark/Save) with the reference's compact pattern: pill "Question X of Y" + marks pill, a text-link row ("Mark for review" / "Clear response"), and a sticky/bordered bottom bar with just Previous + Save and next (matches both mobile sticky-footer and laptop's bordered bottom-bar card treatments from `l10`). |
| 12 / l11 | `12._test_result_pro` / `l11.` | `/app/tests/:testId/result` | `features/tests/TestResultPage.jsx` | 🟡 | Restyled the 3 stat tiles with colour backgrounds (success/danger/neutral) and condensed the 3 stacked action buttons into one primary "Review answers" button plus two inline text links, matching the reference's weight. Kept the circular score ring + trophy rather than rebuilding to the reference's plain "74.5/100 + Passed/Rank pills + section-wise bars" composition (ring/trophy already exist as a shared result pattern with `TopicResultPage`; rebuilding would mean adding section-wise breakdown data this mock dataset doesn't have). Documented deviation. |
| 13 / l12 | `13._answer_review_pro` / `l12.` | `/app/tests/:testId/review` | `features/tests/AnswerReviewPage.jsx` | ✅ | 94.8% / 97.4%, matches the described filter + question list + answer detail pattern. |

## Phase 5 — Daily Challenge, Leaderboard, Lectures, Assignments

| # | Reference | Route | Impl file(s) | Status | Notes |
|---|---|---|---|---|---|
| 14 / l13 | `14._daily_challenge_pro` / `l13.` | `/app/daily-challenge` | `features/dailyChallenge/DailyChallengePage.jsx` | ✅ | Biggest single fix of this pass. Added the missing chrome entirely: gradient hero (back button, live "0Xh 0Ym left" countdown pill computed from `dailyChallenge.expiresAt()`), title/subtitle, and a real Intro/Player/Result **tab switcher** (previously the 3 phases had no persistent navigation between them). Also replaced the intro's dark violet gradient hero-card with the reference's flatter `primary-soft` card - the dark card alone was responsible for a large fraction of the pixel diff. Mobile score went 71%→89%, laptop 93%→96% from this one change. |
| 15 / l14 | `15._leaderboard_pro` / `l14.` | `/app/leaderboard` | `features/leaderboard/LeaderboardPage.jsx` | ✅ | Already matched closely (94-98%) before this pass - podium + ranked list structure confirmed against the reference, no changes needed. |
| 16 / l15 | `16._lectures_assignments_pro` / `l15.` | `/app/lectures`, `/app/lectures/:id/assignment` | `features/lectures/LecturesPage.jsx`, `features/assignments/AssignmentsPage.jsx` | 🔴 | Replaced the plain grey video placeholder with a dark gradient video player (big circular play button, title, elapsed/duration) and added a 2-column "Lecture Summary Notes" / "Assignment upload" grid matching `l15`'s desktop layout - this fixed the laptop view. **Mobile reference is structurally different**: `16._lectures_assignments_pro` shows one flat list (video row → PDF row → assignment-with-upload card) for a *single* lecture, not a modules-sidebar + detail-panel pattern. Rebuilding mobile to that flat single-lecture list would mean a different navigation model (the module list would need to live elsewhere, e.g. reached from "My course"). Out of scope for this pass; mitigated by capping the mobile video player height and giving the modules list a scrollable max-height so the regression from the heavier video player is minimized. Documented as the one real remaining structural gap. |
| assignments | (covered by 16/l15, no separate numbered screen) | `/app/lectures/:id/assignment` | `features/assignments/AssignmentsPage.jsx` | ✅ | Real upload/submission flow unchanged; the lectures page's assignment panel now links into it instead of duplicating upload state. |

## Phase 6 — Chat, Notifications, Bookmarks, Profile

| # | Reference | Route | Impl file(s) | Status | Notes |
|---|---|---|---|---|---|
| 17 / l16 | `17._batch_chat_pro` / `l16.` | `/app/chat` | `features/chat/ChatPage.jsx` | ✅ | Mobile was wrapped in one plain bordered card (header + pinned message + thread + composer all inside one flat box); reference uses the gradient-hero + white-sheet pattern used everywhere else. Split mobile header onto the gradient, added mute/members icon buttons matching the reference's circular buttons, added an "Unread messages" divider before the most recent incoming message, and changed the composer placeholder to `Message {batch name}…`. Laptop's 3-column layout (members / conversation / info) was already correct and untouched. Residual score gap is mostly the mock conversation text differing from the reference's specific demo messages (expected - message content is data, not layout). |
| 18 / l17 | `18._notifications_pro` / `l17.` | `/app/notifications` | `features/notifications/NotificationsPage.jsx` | ✅ | Already close (93-97%), unread-row treatment confirmed against the reference. |
| 19 / l18 | `19._bookmarks_pro` / `l18.` | `/app/bookmarks` | `features/bookmarks/BookmarksPage.jsx` | ✅ | Already close (95-99%). |
| 20 / l19 | `20._progress_profile_pro` / `l19.` | `/app/profile` | `features/profile/ProfilePage.jsx` | ✅ | Already close (91-97%). |

## Phase 7 — Admin (13 screens)

All 13 admin screens were already in very good shape before this pass (95-96% on the first accurate
measurement) - the earlier JS rewrite had clearly been built directly against these `code.html` files. Only
one received a structural fix:

| # | Reference | Route | Impl file(s) | Status | Notes |
|---|---|---|---|---|---|
| 21 | `21._admin_dashboard` | `/admin/dashboard` | `features/admin/AdminDashboardPage.jsx` | ✅ | 97.1% |
| 22 | `22._users_roles` | `/admin/users` | `features/admin/UsersRolesPage.jsx` | ✅ | 97.5% |
| 23 | `23._courses` | `/admin/courses` | `features/admin/CourseManagementPage.jsx` | ✅ | 97.4% |
| 24 | `24._batches_enrolments` | `/admin/batches` | `features/admin/BatchesPage.jsx` | ✅ | 97.3% |
| 25 | `25._syllabus_manager` | `/admin/syllabus` | `features/admin/SyllabusManagerPage.jsx` | ✅ | 98.2% |
| 26 | `26._study_content_editor` | `/admin/content` | `features/admin/ContentEditorPage.jsx` | ✅ | 98.3% |
| 27 | `27._question_bank` | `/admin/questions` | `features/admin/QuestionBankPage.jsx` | ✅ | 97.7% |
| 28 | `28._review_queue` | `/admin/review` | `features/admin/ReviewQueuePage.jsx` | ✅ | 97.0% |
| 29 | `29._test_builder` | `/admin/tests` | `features/admin/TestBuilderPage.jsx` | ✅ | 98.4% |
| 30 | `30._daily_challenge_scheduler` | `/admin/daily-challenge` | `features/admin/ChallengeSchedulerPage.jsx` | ✅ | 96.9% |
| 31 | `31._results_analytics` | `/admin/results` | `features/admin/ResultsAnalyticsPage.jsx` | ✅ | Rebuilt from a Recharts bar-chart layout to the reference's actual layout: 4 metric cards (Total attempts/Average score/Overall accuracy/Voided attempts) + a 2-column "Question-wise accuracy" table / "Student attempts" searchable table, replacing the single bar-chart + stacked-list layout. 90.7%→97.1%. Recharts remains an installed, available dependency (stack preserved) but isn't the right component for *this* screen per the reference. |
| 32 | `32._feedback_inbox` | `/admin/feedback` | `features/admin/FeedbackInboxPage.jsx` | ✅ | 96.8% |
| 33 | `33._chat_moderation` | `/admin/chat` | `features/admin/ChatModerationPage.jsx` | ✅ | 97.5% |

## Phase 8 — Visual regression tooling

- `scripts/visual-audit.mjs` - Playwright (`playwright-core`, already a transitive dependency of
  `@playwright/test`) + `pixelmatch`/`pngjs` (added as devDependencies) harness.
  - Logs in as the seed student (`aarav.mehta@c3one.edu`) / admin (`vikram.rao@c3one.edu`) accounts through
    the real UI, not by faking tokens.
  - Patches the persisted `c3one-auth` localStorage entry to mark the student profile-complete for screens
    that aren't the onboarding flow itself (a fresh login always needs onboarding by design - see Known
    issues below).
  - For routes that require real navigation state (`TestResultPage`, `AnswerReviewPage`), points at
    `test-mock-4`, a `completed` mock test with canned `result` data, instead of trying to fake React Router
    state. For `TopicResultPage` (no canned fallback exists), drives the actual practice-question flow.
  - Screenshots every route at its reference's exact pixel dimensions (390×H mobile, 1440×1024 laptop/admin),
    pixel-diffs against `screen.png` with a 15% per-channel threshold, writes `results.json` plus a
    `<folder>.actual.png` / `<folder>.diff.png` per screen.
  - Run with `node scripts/visual-audit.mjs [filter]`. Output directory defaults to `.visual-audit/`
    (git-ignored, dev-only tooling, **not** part of the production build - confirmed via `npm run build`).

See `STITCH_VISUAL_REPORT.md` for the final run's per-screen numbers.

## Known, deliberate deviations from the exported HTML

1. **Icons:** Material Symbols Outlined → closest `lucide-react` icon (Step 4 stack requirement - Material
   Symbols isn't in the preserved stack).
2. **Demo-account quick-login chips** on the login screen are a pre-existing app convenience not present in
   the Stitch export (useful for anyone evaluating the app); kept for functionality, pushed below the first
   viewport fold so they don't compete with the reference's visual hierarchy.
3. **Notes reader sub-section tabs** (`1. Sign Convention / 2. Point Load / 3. UDL` in `6._notes_reader_pro`)
   not implemented - the content model has no sub-section structure within a topic's notes.
4. **Practice question type tabs** (MCQ / Multi-select / Numerical in `7._practice_question_pro`) not
   implemented - practice sessions mix question types rather than letting the student pick one.
5. **Test result page** keeps its circular score-ring + trophy composition rather than the reference's
   plain-number + pill-badge + section-wise-bars composition, to stay consistent with `TopicResultPage`'s
   shared result pattern and because section-wise breakdown data doesn't exist in the mock dataset.
6. **Lectures & Assignments mobile** keeps the existing modules-sidebar + detail-panel pattern rather than the
   reference's flat single-lecture list (video → PDF → assignment rows) - a faithful mobile rebuild would
   change the navigation model (where/how a student picks a lecture) beyond this pass's scope. This is the
   one screen left at 🔴 in this audit.
7. Admin screens keep the **original blue/Inter "C3 One Platform" system** (not the violet "Professional"
   system) because that is what `21`–`33` `code.html` actually use - confirmed by reading every admin
   `code.html`, not assumed.
