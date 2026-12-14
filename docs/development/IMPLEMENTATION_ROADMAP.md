# Implementation Roadmap

> Status: **partially implemented.** Phase 0–5 foundations exist, and the student auth/onboarding/dashboard flow is now end-to-end. Unbuilt phases remain recommendations. Dates are intentionally not given.
> Nothing here is implemented unless `docs/PROJECT_MAP.md` says so.

## Phase 0 — Project context (DONE)

- Repository structure, `AGENTS.md`, `docs/` map, architecture/design/development/security guidelines.
- Status: completed.

## Phase 1 — Frontend foundations

1. Formalize design tokens in `src/index.css` (only with approval; values already listed in `docs/design/DESIGN_SYSTEM.md`).
2. Extract landing sections from `src/App.tsx` into `src/features/public/` components (no behavior change). — **not started (landing design unchanged)**
3. Introduce `react-router-dom` routing with `src/app/` shell + layouts. — **done (`AppRouter`, `AuthLayout`, `StudentLayout`)**
4. Create `src/components/` only when a component is genuinely reused by 2+ features. — **in progress (`BrandMark`, `FormField`, `FormAlert`, `EmptyStateCard`, `ModuleUnavailablePage`)**

Exit criteria: `tsc -b`/`pnpm lint` and `pnpm build` pass; landing page renders identically. — **passing**

## Phase 2 — Public pages & static feature content

- Public pages: about, contact/support entry, books preview page (data from `src/mocks/` until API exists).
- Replace `window.alert(...)` placeholders with real routes or explicit "coming soon" states.

## Phase 3 — Auth, onboarding & student shell

- Real auth: register/login/logout, expiring Bearer session saved in `localStorage`, mount-time restore via `GET /users/me`, 401 reset.
- Real onboarding: dynamic classes/versions from the public curriculum API, `PATCH /users/me` persistence, server-derived completion.
- Student shell: `StudentLayout`, dashboard with real profile/subjects, profile name update, account/logout, support, admin placeholder, 403/404, route guards.
- **Status (2026-12-14): implemented end-to-end** for backend + frontend. Exam/results/subscription/notification pages are honest unavailable states. No frontend/e2e test runner; DB tests skip without a local test MongoDB.

## Phase 4 — Backend bootstrap

- **Done:** pnpm workspace `backend/` package, Express + TypeScript + Mongoose wiring, env validation, graceful shutdown, health endpoint, error envelope, auth/users modules.
- `auth` and `users` modules implemented first, with contracts documented before coding.

## Phase 5 — Core learning features

- `curriculum` → `questions` → `exams` → `submissions` → `grading` → `results` (frontend + backend pairs, one module at a time).
- Each module: contract → model docs → backend module → frontend feature + service client.
- Status: **backend `curriculum` implemented 2026-12-14** — models + 15 endpoints (see `API_CONTRACTS.md`); DB integration/live HTTP verification pending a local test MongoDB; frontend curriculum browsing not started. The frontend already consumes classes/versions in onboarding. Next in line: `questions` (backend contract first).

## Phase 6 — Monetization & engagement

- `subscriptions`, `payments` (payment provider `TBD`, needs security review), `notifications`, `support`.
- Admin console (`src/features/admin/`) — **admin role enforcement exists in frontend guards and backend middleware**; console features are a placeholder and still `TBD`.
- Backend subscription/notification modules are not built; their student pages currently show unavailable states.

## Phase 7 — Quality & launch

- Test suites (`tests/integration`, `tests/e2e`), performance, accessibility audit, Vercel deployment checks.

## Explicitly deferred / needs approval

- AI tutor live integration (currently demo text only)
- Audio summaries delivery
- Parent progress sharing
- Exam-short book downloads
- Any infrastructure beyond the approved stack (no Redis, queues, Redux, microservices)
