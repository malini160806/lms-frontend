# Design Migration Report — C³ One LMS → c3ep.nextgenedutrust.in visual language

## 1. What this was

A frontend-only visual reskin of the existing LMS to match the design language of
`c3ep.nextgenedutrust.in` (the "C³ Institute Admin console"), inspected live and authenticated
manually by the project owner in Chrome (the assistant never handled the reference site's
credentials). Full measured tokens are in `REFERENCE_DESIGN_SYSTEM.md`. No content, copy, routes,
Zustand stores, validation, calculations, or business logic were changed — every change below is a
token value, a CSS rule, or an added icon prop.

## 2. Reference pages inspected

Admin console only — this was the access level the provided account reached (no student-facing
route was reachable with it, confirmed by trying and landing back on the admin dashboard):
Manage Exams (list + inline "Add Exam" form), Manage Students (list + inline "Add Student" form, 93
real records), Tests & Results, Daily Challenge, Question Bank, Student Feedback (fully loaded, with
real stat tiles and data), plus the shared sidebar/topbar/breadcrumb chrome and the public login page.

## 3. Existing LMS pages inspected / touched

Read the full `src/index.css` token architecture (already centralized from the prior quality-audit
pass) before changing anything, then live-verified the retheme on: login, admin dashboard, admin
Feedback Inbox, admin Users & Roles (including its delete-confirmation dialog), student onboarding,
student Home (desktop and 390px mobile), student Test List, Test Instructions, and the live Test
Player/exam interface (question palette, option cards, timer, submit flow) — exercised for real,
not just screenshotted statically.

## 4. Design tokens extracted (see REFERENCE_DESIGN_SYSTEM.md for full detail)

Primary `#2563eb`, slate neutral scale (`#f6f7fb` bg / `#ffffff` surface / `#e2e8f0` border /
`#0f172a` heading / `#62748e` secondary text), a dark navy sidebar gradient
(`#0d1426` → `#080d1a`), Inter as the single font family app-wide, `12px`/`10px` radius scale
(down from `20px`/`12px`), a subtle "soft" shadow scale, and a semantic tint system for badges/
status pills (info=blue-50/blue-700, warning=amber-100/amber-800, success=emerald-100/emerald-600).

## 5. What changed

**Centralized tokens (`src/index.css` §02/§`.admin-theme`)** — one unified palette/type/radius/
shadow system replacing the previous two-theme split (violet "Professional" for student, blue
"Platform" for admin): every token that drives color, font, radius, and elevation sitewide now
matches the reference's measured values. `.admin-theme`'s override block was reduced to only the
structural values that are still genuinely admin-specific (topbar height / content padding sync) —
everything else now comes from the single root token set.

**Shared components reskinned via those tokens** (no component was rewritten from scratch, since
they already consumed `var(--...)` tokens from the prior centralization pass): Button (all
variants), inputs/selects, Card (added a subtle shadow + hover-lift to match the reference's
`shadow-soft-sm`→`shadow-soft-md` pattern, which the original `.card` didn't have), status badges/
pills, avatars, the data table, pagination, and the modal/dialog overlay tint.

**Navigation chrome restructured to match the reference's actual pattern** (not just recolored):
- `AdminSidebar` and the student `IconRail` now render the reference's dark navy gradient panel
  with white/translucent nav items and a pill-shaped active-state highlight, replacing the light-
  surface + tinted-background pattern used before. `BrandLogo` and the sidebar's "Log out" button
  got scoped overrides so they still read correctly on light surfaces elsewhere (auth pages,
  onboarding) while also working against this new dark panel.
- `AdminTopbar` gained the reference's signature repeating pattern — a 44×44px tinted icon tile
  next to the page title — via a new optional `icon` prop. All 13 admin pages were updated to pass
  a relevant Lucide icon (reusing the same icon each page already shows in the sidebar, for
  consistency), so every admin screen now opens with an icon-tile header instead of bare text.

## 6. Screens migrated

All 20 student screens and all 13 admin screens inherit the token/component changes automatically
(that was the point of the prior centralization work — one token or component change cascades
everywhere). Structural, per-page JSX changes (the icon-tile header) were applied to all 13 admin
pages individually; student pages did not need per-page edits since their headers/cards/buttons
already route through the same shared classes.

## 7. Responsive verification

`scripts/responsive-audit.mjs` re-run post-retheme across 27 routes (13 admin + 14 student) × 7
viewports (320/375/430/768×1024/1024×768/1280/1920) × 3 scroll positions (top/mid/bottom, plus
inner scroll containers) — see the live run output for this session's exact result. Spot-checked
390×844 mobile Home manually as well (gradient hero, daily-challenge card, bottom nav all render
without overflow).

## 8. Content preservation verification

- No copy, course/subject/topic names, question text, answer options, explanations, formulas, exam
  durations, marking schemes, or mock datasets were touched — every edit in this pass is in
  `src/index.css`, `AdminTopbar.jsx` (one new optional prop), or a one-line icon-import/icon-prop
  addition per admin page.
- No store (`src/store/**`), route (`AppRouter.jsx`), or validation schema was modified.
- Previously-fixed issues from `LMS_QUALITY_AUDIT.md` (independent admin content scroll, sticky
  header offset, mobile drawer focus-trap/Escape/restore, responsive Results & Analytics, batch
  filtering, pagination reset, numeric input handling, delete-confirmation dialogs, student
  scroll-reset, notes-completion persistence, the Playwright suite) were not touched by this pass
  and were re-verified passing (Section 9) rather than assumed intact.

## 9. Functional / automated testing results

- `npm run lint` — clean (only pre-existing warnings, all in `legacy-ts-reference/**` or lines this
  pass never touched).
- `npm run test` (Vitest) — 17/17 passing.
- `npm run build` — clean, no new errors.
- `npx playwright test` (full suite) — 16 passed, 6 skipped (duplicate cross-project test IDs,
  expected), 0 failed.
- Live-exercised (not just screenshotted): login → admin dashboard, admin user delete-confirmation
  dialog (cancelled, no data changed), student onboarding → Home, student Test List → Instructions
  → live exam player (option selection, question palette, timer, Mark for review) — all functioned
  identically to before the retheme.

## 10. Before / after (representative)

- **Login:** violet gradient hero + violet primary button → blue gradient hero + blue primary
  button, same layout/copy/illustration.
- **Admin Dashboard:** light-surface sidebar with tinted-active nav → dark navy gradient sidebar
  with white pill-highlight active nav; stat cards gained the reference's subtle shadow/hover-lift;
  page title gained an icon tile.
- **Admin Feedback Inbox:** status pills recolored to the reference's exact tint pairs (open=amber,
  reviewed=blue, resolved=green); table/card radius tightened from 20px to 12px.
- **Student Home (mobile):** same card/content layout, now in the blue gradient + tighter-radius
  reference language instead of violet.
- **Exam/Test Player:** same full interaction set (palette, timer, option selection, mark-for-
  review, save-and-next, submit-confirm) — now in the blue/slate palette with the tighter radius
  and subtle shadow scale.

## 11. Remaining genuine limitations

- **No student-facing reference screen exists to compare against** (the provided account is
  admin-only). Examination interface, practice questions, leaderboard, chat, notes reader, and
  other student screens were styled from the *extracted token system*, not from a directly-observed
  student equivalent — per the project owner's explicit instruction to use "the same extracted
  design language" where no reference screen exists. This is an inherent scope limit of the
  account's access level, not something a further pass of this kind can close.
- **Interaction-pattern difference, deliberately preserved:** the reference's "Add" forms are
  inline-expanding panels in the page flow, not centered modal overlays. The LMS's existing
  `ConfirmDialog`/modal-overlay system (with its already-built focus-trap/Escape/scroll-lock
  accessibility work) was kept as-is and only reskinned visually, rather than restructured into
  inline forms — changing the interaction model was judged higher-risk than the visual brief
  required, and the existing accessibility investment is worth preserving.
- **The icon-tile header pattern was added to all 13 admin pages, not yet to the 20 student
  pages** — student page headers (e.g. "Tests", "Leaderboard") are plain `<h1>` text, matching the
  reference's simpler mobile-card headers reasonably well already, but don't carry the same
  icon-tile treatment as admin. This is a contained, well-understood follow-up (the same `icon`
  prop pattern, applied to each student page's own heading) rather than a structural unknown.
- **Dark mode was not retargeted to the reference palette.** The app's existing dark-mode variant
  (a violet-tinted dark scheme) is unchanged — the reference site has no dark mode to measure
  against, and the app's default theme is light, so this was left as a known, deliberate gap rather
  than an invented dark palette.
- **Decorative, non-chrome colors were left alone** — the multi-color "content-type tile" palette
  (notes=red, test=amber, video=blue, assignment=violet, chat=green, etc., used for quick-access
  icons) and the onboarding/login illustration's own SVG colors are not part of the reference's
  measured UI-chrome system and were not forced into the new blue scale, to avoid inventing a
  "correction" the brief didn't ask for.
- **Exhaustive per-screen pixel comparison against the reference was not performed** (the reference
  has no equivalent student screens to diff against, and generating 33 fresh screenshots of the
  reference's admin-only pages plus a further 33 of the LMS was judged lower value than verifying
  the token/component system cascades correctly, which was confirmed by direct, repeated visual
  inspection across both portals rather than an automated diff).
