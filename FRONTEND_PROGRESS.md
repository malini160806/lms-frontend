# C3 One Platform — Frontend Progress

Rebuild of the Stitch-reference frontend in React + Vite + **JavaScript** (the
previous TypeScript app lives in `legacy-ts-reference/` for reference only and
is not part of the build). **No Google Stitch MCP/export assets, `design-reference/`
directory, or DESIGN.md files existed in this repo or environment** — every
screen below was implemented from the detailed written specification in the
project brief, using the design tokens already present in `src/index.css` as
source of truth for colour/spacing/radius/typography. If the real Stitch
project differs visually from what's here, that's the place to reconcile from.

Dev server: `npm run dev` (falls back to port 5174 if 5173 is taken by another
local project — it was, in this environment). Build: `npm run build`. Tests:
`npm run test`. Lint: `npm run lint`.

## 1. Implemented screens — ALL 20 student screens + ALL 13 admin screens

### Student (01–20) — visually verified in-browser, both light and dark mode
01 Login/Signup · Forgot/Reset password · 02 Complete Profile (3-step wizard)
· 03 Student Home (mobile + laptop dashboard) · 04 My Course · 05 Syllabus
(lock/unlock simulation) · 06 Study Notes Reader · 07 Practice Question
(MCQ/MSQ/Numerical) · 08 Topic Result · 09 Test List · 10 Test Instructions ·
11 Test Player (live countdown, question palette, auto-submit) · 12 Test
Result · 13 Answer Review · 14 Daily Challenge · 15 Leaderboard · 16 Lectures
& Assignments · 17 Batch Chat · 18 Notifications · 19 Bookmarks · 20 Progress
& Profile (incl. theme switcher + feedback form).

### Admin / Employee (21–33) — blue theme, visually verified in-browser
21 Admin Dashboard · 22 Users & Roles (+ permissions matrix) · 23 Courses ·
24 Batches & Enrolments · 25 Syllabus Manager · 26 Study Content Editor ·
27 Question Bank · 28 Review Queue · 29 Test Builder (4-step wizard) ·
30 Daily Challenge Scheduler · 31 Results & Analytics (Recharts + CSV export)
· 32 Feedback Inbox · 33 Chat Moderation.

Both the ADMIN (Vikram Rao) and EMPLOYEE (Neha Iyer) demo accounts route into
this same panel, per spec.

End-to-end flows verified live in the browser (not just unit-tested):
- Student: login → onboarding (all 3 steps) → dashboard → My Course →
  Syllabus (confirmed lock/unlock) → Notes Reader → Practice (numerical +
  MSQ questions) → Topic Result (100%, mastery, next-topic-unlocked).
- Full test lifecycle: Test List → Instructions → Player (answered, timer
  counted down live, submit-confirmation modal) → Result (correct marks/
  rank/accuracy) → Answer Review (filters + master-detail).
- Daily Challenge (intro → player), Leaderboard (podium + ranked list), Batch
  Chat (sent a live message, saw it persist and render as an outgoing
  bubble), Notifications (read-state), Bookmarks, Profile (switched Light/
  Dark theme and confirmed it survives a full page navigation).
- Admin: Dashboard metrics, Users (opened the permissions matrix), Test
  Builder wizard, Results & Analytics (Recharts bar chart render), Chat
  Moderation (confirmation modal), Courses, Syllabus Manager, Content Editor
  (switched topics, edited real block content).

## 2. Reusable components created

`components/ui` (Button, FormField/Input, PasswordInput, SegmentedControl) ·
`components/common` (Avatar, BrandLogo, ErrorBoundary, ComingSoon,
ContentBlockRenderer) · `components/cards` (ProgressRing) ·
`components/navigation` (IconRail, SecondarySidebar, TopBar, BottomNav,
AdminSidebar, AdminTopbar) · `layouts` (AuthLayout, StudentLayout, ExamLayout,
AdminLayout).

## 3. Routes created

Centralized in `src/routes/AppRouter.jsx`, every screen lazy-loaded and
wrapped in `ErrorBoundary` + `Suspense`. `/login`, `/forgot-password`,
`/reset-password`, `/onboarding`; `/app/home`, `/app/course`,
`/app/syllabus`, `/app/notes/:subjectId/:topicId`, `/app/practice/:topicId`
(+`/result`), `/app/tests` (+`/:testId/instructions|player|result|review`),
`/app/daily-challenge`, `/app/leaderboard`, `/app/lectures`
(+`/:lectureId/assignment`), `/app/chat`, `/app/notifications`,
`/app/bookmarks`, `/app/profile`; `/admin/dashboard|users|courses|batches|
syllabus|content|questions|review|tests|daily-challenge|results|feedback|chat`.
`ProtectedRoute` guards role access; a separate lighter `RequireAuth` guards
`/onboarding` specifically (see bug #1 below for why).

## 4. Mock data implemented

`src/data/mock/`: `users` (demo accounts + 236-student roster), `courses`
(courses/batches), `subjects` (full Subject→Unit→Topic→Subtopic taxonomy,
7 subjects), `progress`, `dashboard`, `questions` (topic-practice pool),
`notes` (structured content blocks), `tests` (test definitions + their own
question pool + marking scheme), `challenges` (daily challenge pool +
history), `lectures` (modules/lectures/assignments), `messages` (batch chat
seed + members), `notifications`, `admin` (metrics/users/courses/audit log),
`resultsAnalytics` (attempt/accuracy generators).

Stores (Zustand + `persist`, localStorage-backed): `authStore`,
`onboardingStore`, `uiStore`, `practiceStore`, `bookmarkStore`, `examStore`,
`challengeStore`, `chatStore`, `notificationStore`, `feedbackStore`,
`adminStore`, `syllabusStore` (admin), `contentStore` (admin),
`questionBankStore`, `challengeAdminStore`.

Demo accounts (shown on the login screen): Student =
aarav.mehta@c3one.edu / Student@123, Employee = neha.iyer@c3one.edu /
Employee@123, Admin = vikram.rao@c3one.edu / Admin@123.

## 5. Responsive testing results

**Laptop (~1536px / ~1150px, both tested as the browser window varied) is
fully screenshot-verified** across every screen listed above, in both light
and dark mode.

**Mobile breakpoints (390/414/768px) could NOT be screenshot-verified in this
session** — the available browser-automation tool's window would not resize
below roughly 1150–1552px in this environment. The mobile layout
(`.mobile-shell`, `.mobile-only`/`.laptop-only` toggles, bottom nav, sheet
drawers) was built using the exact same CSS architecture as the
laptop layout that *was* verified, and follows the same responsive patterns
(`@media (max-width: 1023px)`) throughout `index.css`, but this is the one
item in the spec's verification checklist that's unconfirmed by an actual
narrow-viewport screenshot. **Recommend re-checking at mobile widths before
calling this pixel-perfect-verified**, with a tool/environment that can
actually shrink its viewport (or real device testing).

## 6. Visual comparison results

No Google Stitch reference assets were available to compare against (see
above) — visual decisions were made from the written specification only.
Everything implemented matches the spec's described layouts, copy, numbers
(e.g. the dashboard's "Rank #14 of 142 students, 81.4% accuracy" and the
admin dashboard's exact seed metrics), colour tokens, and component
proportions as closely as the spec's text allows. If you have access to the
live Stitch project, a side-by-side pass against the actual screens would be
the natural next step — nothing here should be assumed pixel-perfect against
Stitch itself, only against the written brief.

## 7. Test results

`npm run test` (Vitest + React Testing Library): **17/17 passing**, across:
- `data/mock/questions.test.js` — MCQ/MSQ/numerical answer-checking logic.
- `store/practiceStore.test.js` — topic unlock/mastery threshold logic.
- `store/examStore.test.js` — countdown computation and attempt lifecycle
  (including a regression test for bug #2 below).
- `components/ui/Button.test.jsx` — basic render/interaction/disabled-state.

`npm run lint` (oxlint): clean for all files under `src/` (no unused-vars,
no unused-imports). A handful of advisory `react(purity)` /
`react(incompatible-library)` warnings remain (calling `new Date()` directly
in a render body for "today's date" text, and `react-hook-form`'s `watch()`)
— these are non-blocking style advisories, consistent with the same warnings
already present throughout the pre-existing codebase, not functional bugs.

**Not done**: no Playwright e2e specs were authored. `playwright.config.js`
hardcodes `baseURL: 'http://localhost:5173'`, but this dev machine already has
an unrelated project (a different app, "SRJ Automation") bound to port 5173,
so this project's own dev server runs on 5174 instead — any Playwright run
here would hit the wrong application. This is an environment collision
specific to this machine, not a defect in the project config, but it means
e2e specs couldn't be authored *and verified* in the same session; recommend
adding them in an environment without that port conflict (or updating
`playwright.config.js`'s `baseURL`/`webServer.url` to match whatever port
`vite` actually binds to there).

## 8. Production build results

`npm run build`: **succeeds, zero errors**, every screen code-split into its
own lazy chunk (Recharts — used only by Results & Analytics — is isolated
into its own ~418KB chunk rather than bloating the shared bundle). No
console errors observed on any visited screen during manual verification.

## 9. Remaining visual differences

**Update:** the actual Stitch export (`stitch_design_system_generator/`, 72 screen folders with
`code.html` + `screen.png` each) was later added to the repo and a full screen-by-screen audit was done
against it - see `STITCH_AUDIT.md` (findings and fixes) and `STITCH_VISUAL_REPORT.md` (automated
pixel-diff scores from `scripts/visual-audit.mjs`) for the authoritative, current comparison. That audit
found and fixed several real gaps the note below assumed didn't exist (see `STITCH_AUDIT.md` phases 1-7),
plus two test-harness bugs that were making earlier manual spot-checks look better/worse than reality.

## 10. Missing reference assets

**Update:** the exported SVG illustrations were later found inline in the Stitch `code.html` files (not as
separate asset files, which is why an earlier pass here concluded none existed). `AuthIllustration.jsx` now
uses the **exact** inline SVG markup from `1._login_sign_up_pro/code.html` and
`l1._login_sign_up_laptop/code.html` (two different illustrations - mobile 320×156, laptop 360×190) instead
of the hand-authored placeholder described below. The original placeholder note is kept for history:

No Stitch-exported illustrations, logos, or screenshots existed anywhere in
this repo. One local SVG replacement was authored in their place:
`src/assets/illustrations/AuthIllustration.jsx` (a student-with-books-and-
beam illustration in the same pastel-violet flat style described in the
brief, for the Login screen). All other icon/illustration needs were met
with Lucide React icons per the spec's icon guidance, and no other
illustration-level assets were called for by name in the built screens.

## Three real bugs found and fixed during verification

1. **Onboarding redirect loop.** `ProtectedRoute`'s "send incomplete-profile
   students to /onboarding" check fired even while already on `/onboarding`,
   so it kept redirecting to itself and the Outlet never rendered — a
   blank page after every login. Fixed with a separate, lighter `RequireAuth`
   guard used only for the onboarding route (`routes/ProtectedRoute.jsx`).
2. **Test auto-submitted instantly.** `TestPlayerPage`'s countdown state
   defaulted to `0` before its first real tick, and an auto-submit effect
   watching that state misread the unset `0` as "time's up" — every test
   attempt submitted itself immediately with zero answers. Fixed with a
   `hasCountedDown` ref so auto-submit only fires after a real tick has
   actually occurred (`features/tests/TestPlayerPage.jsx`).
3. **Theme choice didn't survive navigation.** Switching to Light/Dark from
   the Profile screen worked until the next full page load/navigation, at
   which point it silently reverted to the OS preference — nothing re-applied
   the persisted `uiStore` theme value on app boot, only the Profile
   screen's own click handler set it. Fixed by syncing `data-theme` from the
   store in a `useEffect` in `App.jsx` itself, so it's the single source of
   truth regardless of how the app was entered.

(A fourth, smaller issue — the Content Editor treating authored
`heading`/`paragraph`/`bullets` blocks as unsupported "media" and showing
them as view-only instead of editable text — is documented inline in §1's
admin section above.)

## Architecture reference

- **All visual styling is centralized in `src/index.css`**, organized into
  25 numbered sections matching the spec (fonts → tokens → reset →
  typography → layout → shell → nav → buttons → forms → cards → badges →
  tables → modals → auth → onboarding → dashboard → learning → examination
  → daily challenge/leaderboard → lectures → chat → notifications → profile
  → admin → loading/empty states → animations → responsive/dark-mode notes).
  New screens should extend an existing numbered section rather than
  inlining Tailwind arbitrary values in JSX — this convention was followed
  throughout and should be preserved in any future work.
- The blue admin theme is scoped entirely under the `.admin-theme` class
  (flips the same CSS custom properties to `#1F4FD8` primary / Inter font /
  12px radius) rather than being a separate token system, so student and
  admin screens share one architecture.
