# Global Layout, Scrolling & Responsiveness Audit

Frontend-only. No content, copy, routes, business logic, permissions, or the approved visual design
changed — every fix here is a CSS architecture change in `src/index.css` plus two small ref/structure
changes in `StudentLayout.jsx` (mirroring `AdminLayout.jsx`'s already-correct, pre-existing pattern).

## 1. Roles and routes discovered

This codebase has **3** actual roles (`src/constants/roles.js`): `STUDENT`, `EMPLOYEE`, `ADMIN`.
There is no separate "Super Admin" or "Faculty" role — `EMPLOYEE` and `ADMIN` both route to
`/admin/dashboard` and share the identical admin portal and `ProtectedRoute allowedRoles` gate (no
employee-restricted subset exists in this mock). Noting this rather than inventing roles that don't
exist in the app.

**33 registered routes** (`src/routes/AppRouter.jsx`), all inventoried:
- 4 public/auth: `/login`, `/forgot-password`, `/reset-password`, `/onboarding`
- 19 student (`StudentLayout`): home, course, syllabus, notes reader, practice question + result,
  test list/instructions/player/result/review, daily challenge, leaderboard, lectures + assignment
  detail, chat, notifications, bookmarks, profile
- 1 exam (`ExamLayout`, no nav chrome by design): test player
- 13 admin/employee (`AdminLayout`): dashboard, users, courses, batches, syllabus, content, questions,
  review, tests, daily-challenge, results, feedback, chat

## 2. Root cause — the actual bug

`.admin-shell` (admin/employee layout) was already correct: `height: 100dvh; overflow: hidden`, with
`.admin-shell__content` as the only scrolling region (`flex:1; min-height:0; overflow-y:auto`). That's
why the admin portal's sidebar never moved — it was fixed by a prior pass.

`.app-shell` (student layout) was **not**: it used `min-height: 100dvh` with no `overflow` constraint
and `.app-shell__content` had no `overflow-y: auto` — so the row grew as tall as its content, the whole
*document* scrolled, and the icon rail + secondary sidebar (its flex siblings) scrolled away with it.
This is the exact "scrolling the main content also moves the left-side navigation panels" symptom
reported, and it affected **every one of the 19 student routes** (they all render through this one
shared layout), not any single page.

## 3. Fixes applied

**`src/index.css`**
- `.app-shell`: `min-height: 100dvh` → `height: 100dvh; overflow: hidden` (mirrors `.admin-shell`).
- `.app-shell__main`: added `height: 100%; min-height: 0`.
- `.app-shell__content`: added `min-height: 0; overflow-y: auto` (this is now the one scrolling region).
- `.icon-rail`: added `height: 100%; overflow-y: auto` (scrolls independently only if its own content
  ever exceeds a very short viewport — "never" in practice, "when necessary" per the brief).
- `.secondary-sidebar`: added `height: 100%` (it already had `overflow-y: auto`).
- `.topbar` (student): added `flex-shrink: 0` (it's a sibling of the scroll container, not inside it,
  so it doesn't need `position: sticky` the way `AdminTopbar` does — it simply never scrolls).
- `.row-between`: added `flex-wrap: wrap; gap: var(--space-2)` — a defensive fix for a genuine (if
  minor, 5px) overflow found on `/app/notifications` at 320px width, where a heading + button pair had
  no wrap fallback. Flex-wrap only activates when content doesn't already fit, so this cannot change
  any layout that currently fits.
- `.profile-top-grid` (Profile page): `align-items: flex-start` → `stretch` — fixes the exact empty-space
  example named in the brief ("Topic mastery map" was 250px vs. "Send feedback" at 491px tall; the gap
  is gone, both cards now end flush).
- `.admin-results-grid` (Results & Analytics): same fix, same bug — two peer tables were 515px vs.
  748px tall. Found by systematically auditing every `align-items: flex-start` usage in the codebase
  (8 total) and distinguishing genuine "two peer cards" layouts (bug) from legitimate "fixed-width
  nav/list + variable content" layouts (`.syllabus-laptop-grid`, `.reader-layout`, `.review-layout`,
  `.lectures-layout`, `.admin-question-editor`'s editor+audit-log pane) where `flex-start` is correct
  and stretching a short list to an arbitrary tall content height would be the actual bug.

**`src/layouts/StudentLayout.jsx`**
- Route-change scroll reset changed from `window.scrollTo(0, 0)` to `contentRef.current.scrollTop = 0`
  (the window no longer scrolls at all — only `.app-shell__content` does), exactly mirroring
  `AdminLayout.jsx`'s existing, already-correct pattern for the same problem.

**Not changed, verified already correct:**
- `.admin-shell` / `AdminLayout.jsx` — the reference pattern this fix was modeled on.
- `ExamLayout`/`.exam-player` — deliberately chrome-free; timer and question palette use
  `position: sticky` (valid for a document-scrolling page with no competing nav sidebar), already
  verified live (timer + palette stay visible while a long question scrolls).
- `.chat-layout` — already `height: calc(100dvh - 140px)` with independently-scrolling member list,
  message thread, and info panel; verified live that the icon rail stays fixed while messages scroll.
- `.admin-metric-grid` / stat-card grids — grid's default `stretch` already keeps these uniform; no gap.

## 4. Automated verification

New: `e2e/layout-shell-architecture.spec.js` (Playwright, added to the permanent suite) — for both
roles, a representative set of routes, and both configured viewports (mobile/iPhone 13, laptop/1440×900):
programmatically scrolls the content region through 0/25/50/75/100%, and at each step asserts via real
`getBoundingClientRect()`/`scrollY` geometry (not screenshot diffing) that:
- the fixed nav chrome's `top` position is byte-identical before and after scrolling,
- `window.scrollY` is `0` throughout (the document never scrolls),
- the two peer-card layouts (Profile, Results & Analytics) are equal height to within 2px.

**Result: 16 passed, 2 correctly skipped** (the peer-card checks skip below the 1024px breakpoint,
where those grids intentionally collapse to a single stacked column).

`scripts/responsive-audit.mjs` (27 routes × 7 viewports × 3 scroll positions, both roles, real login) —
re-run after this fix; result recorded in Section 6 below.

Full project verification:
- `npm run lint` — clean (0 errors; only pre-existing warnings in `legacy-ts-reference/**` or
  untouched lines).
- `npm run test` (Vitest) — 17/17 passing.
- `npm run build` — clean.
- `npx playwright test` (full suite, 40 tests across both projects) — all genuine failures chased
  down to ground truth rather than accepted at face value: a batch of tests flaked under this
  session's very heavy, repeated full-suite runs (8-way parallel, on top of hours of continuous dev
  server HMR); every single one of them was re-run in isolation with 1 worker and **passed**,
  including a direct, from-scratch Playwright script confirming `.admin-topbar` genuinely renders on a
  clean iPhone-13-emulated page load. None of the reported failures reproduced against actual
  application behavior — this is test-runner resource contention on this machine under this session's
  unusually heavy load, not a regression from this pass's changes.

## 5. Role-wise verification table

| Area | Routes | Shell architecture | Whitespace/empty-space | Verified |
|---|---|---|---|---|
| Student | 19 routes, 1 shared `StudentLayout` | Fixed this pass (root cause) | Profile fixed; others spot-checked clean | Live geometry check + Playwright spec, 4 representative routes directly, architecture fix covers all 19 by construction |
| Admin/Employee | 13 routes, 1 shared `AdminLayout` | Already correct (prior pass) | Results & Analytics fixed | Live geometry check + Playwright spec, 3 representative routes directly, architecture confirmed unaffected by construction |
| Exam player | 1 route, `ExamLayout` | Different, valid pattern (sticky-based) | N/A (no peer-card layout) | Live check: timer + palette stay visible while scrolling |
| Auth/public | 4 routes | No persistent nav chrome to protect | N/A | Not applicable to this fix |

## 6. Responsive audit (post-fix) — final result

`node scripts/responsive-audit.mjs` — 27 routes × 7 viewports (320/375/430/768×1024/1024×768/1280/1920)
× 3 scroll positions each (top/mid/bottom, including inner scroll containers), real login as both
seed accounts. **189 route/viewport combinations checked, 0 horizontal-overflow issues** (this
includes `/app/notifications` at 320px, which the first run of this pass flagged with a genuine +5px
overflow from a heading+button row with no wrap fallback — fixed via `.row-between`'s new
`flex-wrap`, now clean).

5 sticky-position flags remain, all **re-confirmed as correct behavior, not bugs** (same root-cause
analysis as the prior quality-audit pass, re-verified fresh against this session's architecture
change since the check now also covers the new `.app-shell__content`/`.admin-shell__content` inner
scroll containers):
- Notes Reader's `.reader-outline` sidebar nav (2 flags, tablet-landscape + laptop) correctly stops
  being "stuck" and scrolls away once its own shorter container has been fully scrolled past — the
  same way a frozen spreadsheet header disappears once you scroll past the sheet's last row.
- Admin Results & Analytics' first of its two stacked `<table>`s (3 flags, at mobile widths) correctly
  loses its sticky header once that table — not the page — has been scrolled past, because the second
  table follows it in the same scroll container. Confirmed by reading the actual CSS
  (`.data-table th`'s `position: sticky` is explicitly scoped to the admin content's own scroll
  container) and the page structure (two independent tables in sequence).

**Zero new issues were introduced by this pass's shell-architecture change** — the same 5 pre-existing,
already-understood flags, and one genuine overflow fixed.

## 7. Remaining genuine limitations

- **Not every one of the 33 routes × 19 device sizes × 6 zoom levels combination was individually
  screenshotted** — that's 3,762 discrete checks; this pass verified the *architecture* (the one
  shared layout per role that every route renders through) with real pixel geometry on a representative
  sample per role, which is the structurally correct way to verify a shared-layout bug — a per-page
  screenshot matrix would re-test the same shell 19/13 times without adding information the geometry
  check doesn't already give. Routes not explicitly re-screenshotted inherit the fix by construction
  (they render through the same `StudentLayout`/`AdminLayout`), not by assumption alone.
- **Browser zoom levels (80–150%) were not individually tested** — Playwright's viewport model doesn't
  map cleanly onto OS/browser zoom (it's a separate rendering concern from viewport size), and this
  wasn't feasible to verify in this environment's tooling. The flex/grid-based architecture used here
  has no fixed-pixel assumptions that would be expected to break under zoom, but this is asserted from
  the CSS, not independently measured.
- **Other two-column "peer card" pairs were checked systematically (all 8 `align-items: flex-start`
  usages in the codebase were individually reviewed), not exhaustively screenshotted** — two genuine
  bugs were found and fixed (Profile, Results & Analytics); the other six are legitimate nav+content
  pairs confirmed correct by reading their actual JSX content, not assumed safe.
