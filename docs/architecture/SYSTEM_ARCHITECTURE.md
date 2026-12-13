# System Architecture

> Status: **partially implemented** — frontend only. Everything marked `planned` does not exist yet.

## High-level view

```
┌─────────────────────────────┐
│  Browser (Vercel-hosted)    │
│  React + TS + Tailwind v4   │
│  src/  (Vite app)           │
└──────────────┬──────────────┘
               │  HTTPS  (contract: TBD)
               ▼
┌─────────────────────────────┐
│  backend/src (planned)      │
│  Node.js + Express + TS     │
│  modules/* (REST API)       │
└──────────────┬──────────────┘
               │  Mongoose
               ▼
┌─────────────────────────────┐
│  MongoDB (planned)          │
└─────────────────────────────┘
```

## Principles

1. **Single frontend app.** The Vite app at the repository root is the only frontend. It currently renders one landing page without a router.
2. **Frontend/backend separation.** Backend code lives only under `backend/src/`. The frontend must not import from `backend/`, and the backend must not import from `src/`.
3. **Feature-first organization.** Product code is grouped by feature (`src/features/*`, `backend/src/modules/*`), not by technical layer across the whole app.
4. **Module-per-domain backend.** Each domain (auth, exams, payments, …) owns its routes, controllers, services, and models inside `backend/src/modules/<module>/`.
5. **Contracts before code.** API endpoints and database models are documented in `docs/architecture/API_CONTRACTS.md` and `docs/architecture/DATABASE_DESIGN.md` before implementation; both are currently `TBD`.

## Current runtime reality

- `index.html` → `src/main.tsx` → `src/App.tsx` (entire landing page in one component file).
- Tailwind CSS v4 via `@tailwindcss/vite` plugin; global styles and utility classes in `src/index.css`.
- Fonts loaded from `@fontsource/hind-siliguri` and `@fontsource/jetbrains-mono` packages (no local font files in `public/fonts/` yet).
- Icons from `lucide-react`.
- `react-router-dom` is installed but **not yet used** — routing is planned (`src/app/`).

## Planned system additions

| Item | Location | Status |
|---|---|---|
| Router/app shell | `src/app/` | planned |
| Layouts | `src/layouts/` | planned |
| API client layer | `src/services/` | planned |
| Express server entry | `backend/src/` (entry file TBD) | planned |
| Auth middleware | `backend/src/middleware/` | planned |
| DB connection config | `backend/src/config/` | planned |
| Integration/e2e tests | `tests/` | planned |

## Non-goals (without approval)

Microservices, Redis, message queues, Redux, GraphQL, separate frontend/backend repositories, or any additional infrastructure.
