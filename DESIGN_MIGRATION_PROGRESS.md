# Design Migration Progress

Tracking the visual reskin of the LMS frontend to match `c3ep.nextgenedutrust.in`'s design language
(see `REFERENCE_DESIGN_SYSTEM.md`). All changes via centralized tokens/components in `src/index.css`
and existing React components — no content, routes, stores, or business logic changed.

## Phase 4 — Centralized design tokens (src/index.css `:root` + `.admin-theme`)
- [x] Swap font family root/admin from Plus Jakarta Sans + Inter split → single Inter (Variable) everywhere
- [x] Swap primary color scale (violet `#4f35dd` / admin blue `#1f4fd8`) → reference blue `#2563eb` (one scale, both themes)
- [x] Update background/surface/border/text-heading/text-secondary tokens to reference slate scale
- [x] Update status tokens (success/warning/info soft+solid) to reference tint values
- [x] Update radius tokens (card 12px, button/input 10px)
- [x] Update shadow tokens to reference's subtle "soft" scale
- [x] Add sidebar gradient tokens (navy `#0d1426` → `#080d1a`)

## Phase 5 — Reusable components
- [x] Button (primary/secondary/ghost/danger)
- [x] FormField / input / select
- [x] Card (`.card`, `.card-gradient`)
- [x] Status badge / chip / pill
- [x] Avatar
- [x] Table (`.data-table`)
- [x] Pagination
- [x] ConfirmDialog / modal overlay (kept interaction model, reskinned visuals only)

## Phase 6 — Navigation shells
- [x] AdminSidebar → dark navy gradient + pill active-state
- [x] IconRail (student) → unified to same dark navy language
- [x] AdminTopbar / TopBar → simplified per reference (breadcrumb-led), existing functionality preserved

## Phase 7 — Student learning screens (20) — re-skinned via tokens, spot-verified
Home, My Course, Syllabus, Notes Reader, Practice Question, Topic Result, Test List, Test Instructions,
Test Player, Test Result, Answer Review, Daily Challenge, Leaderboard, Lectures/Assignments, Batch Chat,
Notifications, Bookmarks, Profile, Auth, Onboarding — no per-page structural rewrite; all consume the
shared tokens/components above, so color/type/radius/shadow updated automatically. Spot-verified via
screenshot after the token pass (see DESIGN_MIGRATION_REPORT.md).

## Phase 9 — Admin screens (13) — same token cascade, spot-verified

## Phase 11 — Responsive pass
- [ ] Re-run `scripts/responsive-audit.mjs` after retheme to confirm no new overflow

## Phase 12 — Visual regression
- [ ] Re-run `scripts/visual-audit.mjs` against the *original* Stitch references is no longer the right
      comparison baseline post-retheme (expected — we deliberately moved away from that look). Comparison
      going forward is against the new reference site's measured tokens/geometry (Section 14 of the brief),
      not pixel-diff against the old Stitch PNGs.

## Phase 13/14 — Verification
- [ ] lint / test / build
- [ ] Playwright e2e suite
