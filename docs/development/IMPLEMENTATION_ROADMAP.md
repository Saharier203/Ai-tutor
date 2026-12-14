# Implementation Roadmap

> Status: **plan only** — phases below are ordered recommendations, not commitments. Dates are intentionally not given.
> Nothing here is implemented unless `docs/PROJECT_MAP.md` says so.

## Phase 0 — Project context (DONE)

- Repository structure, `AGENTS.md`, `docs/` map, architecture/design/development/security guidelines.
- Status: completed.

## Phase 1 — Frontend foundations

1. Formalize design tokens in `src/index.css` (only with approval; values already listed in `docs/design/DESIGN_SYSTEM.md`).
2. Extract landing sections from `src/App.tsx` into `src/features/public/` components (no behavior change). — **not started (landing design unchanged)**
3. Introduce `react-router-dom` routing with `src/app/` shell + `src/layouts/` public layout. — **partially done (Batch 1: router + `AuthLayout`; public layout planned)**
4. Create `src/components/` only when a component is genuinely reused by 2+ features. — **in progress (`BrandMark`, `FormField`, `FormAlert`)**

Exit criteria: `pnpm lint` and `pnpm build` pass; landing page renders identically. — **passing after Batch 1**

## Phase 2 — Public pages & static feature content

- Public pages: about, contact/support entry, books preview page (data from `src/mocks/` until API exists).
- Replace `window.alert(...)` placeholders with real routes or explicit "coming soon" states.

## Phase 3 — Auth & onboarding (frontend only)

- `src/features/auth/` (login/register UI), `src/features/auth/` validation, `src/features/dashboard/` onboarding flow.
- Uses mock services (`src/services/mock*` — clearly marked, `localStorage` only, no network) until backend integration is approved.
- Backend auth contract exists (`API_CONTRACTS.md`, Phase 2.1); frontend integration is still deferred.
- **Status (2026-12-14, Batch 1): implemented** — `/login`, `/register`, 4-step `/onboarding` (class, curriculum/version, goals, daily time, target exam year/date/GPA), completion summary; client-side validation and demo session/profile persistence. No dashboard or real API calls.

## Phase 4 — Backend bootstrap

- `backend/` package (pnpm workspace or separate package — `TBD`), Express + TypeScript + Mongoose wiring in `backend/src/config/`.
- `auth` and `users` modules first; document every endpoint in `API_CONTRACTS.md` **before** coding.

## Phase 5 — Core learning features

- `curriculum` → `questions` → `exams` → `submissions` → `grading` → `results` (frontend + backend pairs, one module at a time).
- Each module: contract → model docs → backend module → frontend feature + service client.
- Status: **backend `curriculum` implemented 2026-12-14 (Phase 3.1)** — models + 15 endpoints (see `API_CONTRACTS.md`); DB integration/live HTTP verification pending MongoDB access; frontend curriculum feature not started. Next in line: `questions` (backend contract first).

## Phase 6 — Monetization & engagement

- `subscriptions`, `payments` (payment provider `TBD`, needs security review), `notifications`, `support`.
- Admin console (`src/features/admin/` + backend access control) — access-control design `TBD`.

## Phase 7 — Quality & launch

- Test suites (`tests/integration`, `tests/e2e`), performance, accessibility audit, Vercel deployment checks.

## Explicitly deferred / needs approval

- AI tutor live integration (currently demo text only)
- Audio summaries delivery
- Parent progress sharing
- Exam-short book downloads
- Any infrastructure beyond the approved stack (no Redis, queues, Redux, microservices)
