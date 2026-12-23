# C³ One Platform

A frontend-only competitive examination preparation platform for GATE, TNPSC AE and TRB Civil Engineering aspirants. Built with React, TypeScript, Vite and Tailwind CSS v4, with three role-based portals: Student, Faculty and Admin.

This is a **mock-data, frontend-only** implementation. There is no backend, database or real authentication — everything runs against seeded in-memory data persisted to `localStorage` via Zustand.

## Getting started

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build     # tsc -b && vite build
npm run lint       # oxlint
npm run preview    # preview the production build
```

## Demo accounts

Shown directly on the login screen. Click any of them to sign in instantly, or use the credentials manually:

| Role    | Email                          | Password      |
|---------|--------------------------------|---------------|
| Student | arun.kumar1@ccube.edu          | Student@123   |
| Faculty | ramesh.chandran@ccube.edu      | Faculty@123   |
| Admin   | admin@ccube.edu                | Admin@123     |

## Architecture

- **Routing**: `react-router-dom` with lazy-loaded routes, role-based `ProtectedRoute` guards, and dedicated layouts per portal (`StudentLayout`, `AdminLayout`, `FacultyLayout`, `ReaderLayout`, `ExaminationLayout`).
- **State**: Zustand stores under `src/stores`, each hydrated once from seed data in `src/data` via `useHydrateStores`, then persisted to `localStorage` so CRUD changes survive a refresh.
- **Mock data**: `src/data` contains interrelated courses, subjects, chapters, topics, questions, tests, users, engagement and analytics data for Civil Engineering (GATE/TNPSC AE/TRB).
- **Forms**: React Hook Form + Zod resolvers (`src/schemas`). Note: `useForm` calls are intentionally untyped (no explicit generic) where a schema uses `z.coerce` — see the comment pattern in `CourseManagementPage.tsx` etc. This works around a type-only mismatch between `@hookform/resolvers` v7 and zod v4 (the resolver's input type uses `z.input`, which differs from `z.infer`/output for coerced fields). Relying on inference keeps both `defaultValues` and the validated `onSubmit` payload correctly typed.
- **Styling**: All visual styling is centralized in `src/index.css` (CSS variables + Tailwind `@apply`), organized into 44 numbered sections. Components use semantic class names only — no raw Tailwind utility classes or inline styles in TSX.
- **Charts**: Recharts, with colors driven by `--chart-1`..`--chart-5` CSS variables.

## Backend integration

This app is structured so that swapping mock data for a real API mainly means:
1. Replacing the Zustand store actions' in-memory mutations with API calls (the store shape/selectors used by components can stay the same).
2. Replacing `src/data/*` seed functions with API-backed fetches.
3. Wiring real authentication into `useAuthStore` in place of the demo-account lookup.

See `PROGRESS.md` for what's implemented and what remains.
