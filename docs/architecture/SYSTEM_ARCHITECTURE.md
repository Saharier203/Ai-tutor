# System Architecture

> Status: **partially implemented** — landing + auth/onboarding frontend (mocked) and backend foundation/auth/curriculum. Everything marked `planned` does not exist yet.

## High-level view

```
┌─────────────────────────────┐
│  Browser (Vercel-hosted)    │
│  React + TS + Tailwind v4   │
│  src/  (Vite app)           │
└──────────────┬──────────────┘
               │  no network yet (mock services; contract: TBD)
               ▼
┌─────────────────────────────┐
│  backend/src (partial)      │
│  Node.js + Express + TS     │
│  foundation/auth/curriculum │
└──────────────┬──────────────┘
               │  Mongoose
               ▼
┌─────────────────────────────┐
│  MongoDB (unreachable here) │
└─────────────────────────────┘
```

## Principles

1. **Single frontend app.** The Vite app at the repository root is the only frontend. It renders the landing page plus routing for `/login`, `/register`, and `/onboarding`.
2. **Frontend/backend separation.** Backend code lives only under `backend/src/`. The frontend must not import from `backend/`, and the backend must not import from `src/`.
3. **Feature-first organization.** Product code is grouped by feature (`src/features/*`, `backend/src/modules/*`), not by technical layer across the whole app.
4. **Module-per-domain backend.** Each domain (auth, exams, payments, …) owns its routes, controllers, services, and models inside `backend/src/modules/<module>/`.
5. **Contracts before code.** API endpoints and database models are documented in `docs/architecture/API_CONTRACTS.md` and `docs/architecture/DATABASE_DESIGN.md` before implementation. Auth and curriculum contracts/models are implemented; onboarding, profile, and other domains remain `TBD`.

## Current runtime reality

- `index.html` → `src/main.tsx` → `src/app/AppRouter.tsx` → `src/App.tsx` (landing) or `/login`, `/register`, `/onboarding`.
- Tailwind CSS v4 via `@tailwindcss/vite` plugin; global styles and utility classes in `src/index.css`.
- Fonts loaded from `@fontsource/hind-siliguri` and `@fontsource/jetbrains-mono` packages (no local font files in `public/fonts/` yet).
- Icons from `lucide-react`.
- Auth/onboarding services are **frontend-only mocks** (`mockAuthService`, `mockOnboardingService`): simulated latency, `localStorage` persistence, no network calls, no password storage. The frontend does not call the backend yet.

## Planned system additions

| Item | Location | Status |
|---|---|---|
| Router/app shell | `src/app/AppRouter.tsx` | implemented (Batch 1 routes) |
| Layouts | `src/layouts/AuthLayout.tsx` | implemented (auth/onboarding) |
| API client layer | `src/services/` | planned (only `mock*` services exist) |
| Express server entry | `backend/src/` | implemented (foundation + auth/curriculum) |
| Auth middleware | `backend/src/middleware/auth.ts` | implemented; DB integration tests skipped |
| DB connection config | `backend/src/config/` | implemented; MongoDB unreachable here |
| Integration/e2e tests | `backend/tests/`, `tests/` | backend Vitest suites implemented (61 DB tests skipped); frontend/e2e `TBD` |

## Non-goals (without approval)

Microservices, Redis, message queues, Redux, GraphQL, separate frontend/backend repositories, or any additional infrastructure.
