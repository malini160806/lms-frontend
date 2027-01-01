# Reference Design System — c3ep.nextgenedutrust.in

Extracted by live-inspecting the reference site's rendered, computed CSS (Chrome DevTools-equivalent
inspection via Claude in Chrome, authenticated manually by the project owner — no credentials were
handled by the assistant). Values below are **measured**, not estimated — each was read from
`getComputedStyle()` on the actual rendered element, with colors normalized to sRGB hex via a canvas
round-trip (the site renders some colors in OKLCH/Lab color space under Tailwind v4).

Access scope: this account reaches the **Admin console** only (`/admin/*`) — no student-facing route
was reachable with it. Pages inspected: Manage Exams (+ inline "Add Exam" form), Manage Students (+
inline "Add Student" form), Tests & Results, Daily Challenge, Question Bank, Student Feedback (loaded,
with real data and stat tiles). Sidebar/topbar/breadcrumb chrome is shared and was captured once.
Login page was inspected pre-authentication (public, no credentials entered by the assistant).

## A. Colors

| Token | Value | Where measured |
|---|---|---|
| Primary (brand-600) | `#2563eb` | "Add Exam" button background |
| Primary hover (implied, standard Tailwind step) | `#1d4ed8` (blue-700) | used as chip/avatar/link text color |
| Brand-400 (lighter accent) | `#60a5fa` | feedback card's left accent bar |
| Brand-100 (tint bg) | `#dbeafe` | avatar circle bg, page-header icon tile bg |
| Brand-50 (lightest tint) | `#eff6ff` | exam/category chip bg, "neutral" stat-tile bg |
| Page background | `#f6f7fb` | `body` background-color |
| Surface / card background | `#ffffff` | every card, table, input |
| Border (default) | `#e2e8f0` (slate-200) | card borders, `border-slate-200/80` |
| Border (input/button) | slate-300 equivalent (~`#cad5e2`) | search input, secondary button border |
| Heading text | `#0f172a` (slate-900) | H1 "Manage Exams" |
| Body/secondary text | `#62748e` (slate-500) | page subtitle |
| Muted/inactive nav text | `#90a1b9` (slate-400) | inactive sidebar link |
| Sidebar gradient start | `rgb(13, 20, 38)` — `#0d1426` | `aside` computed `background-image` |
| Sidebar gradient end | `rgb(8, 13, 26)` — `#080d1a` | same, gradient endpoint |
| Active sidebar item | white text (`#ffffff`) on ~10%-opacity white overlay | `.bg-white/10`-style active pill |
| Success tint / text | bg `#d1fae5`, text `#059669` (emerald-600) | "Reviewed" stat tile, implies "Active" status pill |
| Warning tint / text | bg `#fef3c7`/`#fdf3c6`, text `#92400e` (amber-800) | "Open" stat tile + status pill |
| Info tint / text | bg `#eff6ff`/`#dbeafe`, text `#1d4ed8`/`#2563eb` | category chips, neutral stat tiles |

## B. Typography

- **Font family:** `"Inter Variable", Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif` — applied to `html`/`body` root, used everywhere (no secondary display font detected).
- Base root font-size: `16px` (1rem baseline; component font-sizes below are all explicit, not rem-relative surprises).
- H1 (page title): `24px` / weight `700` / line-height `32px` / color `#0f172a`.
- Page subtitle: `14px` / weight `400` / color `#62748e`.
- Sidebar nav label: `13px` / weight `500`.
- Table/card body text: `14px` / weight `400`, names/emails bold at `14px`/`600`-ish.
- Badge/pill text: `12px` / weight `500`.
- Button label: `13px` / weight `500` (secondary/ghost), primary buttons similar size, slightly bolder weight.
- Stat-tile big number: large bold (~`28–32px`, weight `700`), label above it `14px` regular slate-500.

## C. Layout

- Sidebar width: `256px` (`w-64`), fixed, full-height, no visible collapse affordance found on desktop width tested (≥1536px) — collapses responsively on narrow width instead of a manual toggle (not confirmed since window resize was constrained in this environment).
- Top strip: minimal — just a breadcrumb (`Admin > Management > Page Name`, `14px`, slate-500/900) on the left and a single `Sign out` ghost/outline button top-right. No persistent search/avatar/notifications in the topbar itself (unlike our current `AdminTopbar`).
- Page content pattern (repeated on every admin page): **icon tile (44×44px, radius 16px, brand-100 bg, brand-600 icon) + H1 + subtitle**, with a primary action button (e.g. "+ Add Exam") aligned to the far right of that same row.
- Stat-tile row: a responsive grid of small metric cards (label + big number + colored icon tile), 3–4 per row on desktop.
- Card padding: `12–16px` (`p-3`/`sm:p-4`).
- Table rows: CSS grid-based (not `<table>`), `grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_6rem_2.5rem]` desktop, collapsing to `[minmax(0,1fr)_auto]` narrow; row height ~`40px`; `gap-x-4 gap-y-2`.

## D. Components

- **Border radius:** cards/tables `12px` (`rounded-xl`); buttons/inputs `10px` (`rounded-lg` resolves to 10px here, not Tailwind's stock 8px — a custom radius scale); badges/pills fully round (`9999px`).
- **Shadow:** a single, very subtle custom "soft" shadow scale — `shadow-soft-sm` = `0 1px 2px 0 rgba(15,23,42,0.05)` at rest, `shadow-soft-md` on hover (slightly larger, not individually measured — card class is `transition-shadow hover:shadow-soft-md`). No heavy/dark drop shadows anywhere observed.
- **Buttons:** primary = solid `#2563eb` bg / white text, `10px` radius, `~40px` height, `13–14px` medium-weight label. Secondary/ghost = white bg, slate-300 border, slate-700 text, same radius/height.
- **Inputs:** white bg, `1px solid` slate-300 border, `10px` radius, `40px` height, `14px` text, left-icon padding `40px` when an icon is present (search fields).
- **Avatars:** `36×36px` circle, `brand-100` bg, `brand-700` text, bold `14px` initial letter.
- **Badges/pills:** fully rounded, `12px`/`500`, `2px 10px` padding, color-coded by semantic meaning (info=blue, warning=amber, success=emerald) — both for status (Active/Open/Reviewed) and for category/tag chips (exam name, feedback category).
- **"Add" forms are inline-expanding cards, not centered modal overlays** — clicking "+ Add Exam"/"+ Add Student" expands a bordered panel directly in the page flow (name/email/password fields + Cancel/Submit pair), not a `position:fixed` dialog. This is a genuinely different interaction pattern from our current `ConfirmDialog`/modal-overlay system.
- **Tabs** (e.g. All/Active/Inactive/Blocked): underline style — active tab gets a colored bottom border + bold/colored label, inactive tabs are plain slate-500 text, no pill background.
- **Skeleton loading state:** flat light-gray (`slate-100`-ish) pulsing rectangles matching the shape of the content about to render (text-line bars + icon-tile placeholders), not shimmering gradients.

## E. Interactions

- Hover: cards go from `shadow-soft-sm` to `shadow-soft-md` (very subtle lift, no scale/translate observed).
- Buttons: `active:scale-[0.98]` on press (measured in class list) — a small tactile press-down, not used elsewhere.
- Transitions: generic `transition` / `transition-shadow` / `transition-colors`, no custom durations beyond Tailwind defaults (~150ms).
- No dropdown menus were found as custom overlay components in the pages inspected (native `<select>`-style filters only).

## Known gaps / not inspected

- **No student-facing page was reachable** with the provided admin account — the design language above (color system, typography, card/table/badge geometry) is applied uniformly to the student portal per the project owner's explicit instruction ("if the reference does not contain an equivalent screen, use the same extracted design language").
- Examination interface, practice questions, leaderboard, and chat screens have no reference equivalent inspected (same reason) — styled from the same extracted tokens, not invented independently.
- Manual window resize to phone/tablet widths was not available in this environment — mobile-specific reference behavior (drawer, stacked nav) was not directly observed; our existing, already-audited mobile patterns (drawer, bottom nav, scroll-lock, focus trap) are preserved and only re-skinned with the new tokens, not redesigned.
- Exact secondary/hover shades for `shadow-soft-md`, and any dark-mode variant on the reference, were not individually measured (the reference showed no dark-mode toggle).
