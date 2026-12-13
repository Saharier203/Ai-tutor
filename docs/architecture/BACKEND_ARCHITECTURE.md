# Backend Architecture

> Status: **Phase 1 foundation, Phase 2.1 authentication, and Phase 3.1 curriculum module implemented**; remaining product modules planned. The `backend/` tree contains implemented `config/`, `middleware/` (error handling, auth incl. `requireRole`, rate-limit), `shared/` (incl. `validation.ts`), `modules/health/`, `modules/auth/`, `modules/users/`, `modules/curriculum/` — everything else is planned.

## Approved stack

- Node.js + Express + TypeScript
- MongoDB + Mongoose
- Package manager: pnpm

## Structure

```
backend/src/
├── config/            env loading, DB connection, constants        (implemented)
├── middleware/        auth (Bearer JWT + requireRole), rate-limit, errors (implemented)
├── shared/            shared types, response helpers, token helpers, validation helpers (implemented)
└── modules/
    ├── health/        liveness check                               (implemented)
    ├── auth/          register, login (logout/refresh deferred)    (implemented Phase 2.1)
    ├── users/         GET /me identity (profiles, goals later)     (implemented Phase 2.1 — /me only)
    ├── curriculum/    class, curriculum version, subject, chapter, topic (implemented Phase 3.1; audio summaries not designed)
    ├── questions/     question bank (MCQ/creative), tagging        (planned)
    ├── exams/         exam definitions, schedules, attempts        (planned)
    ├── submissions/   answer submission and attempt state          (planned)
    ├── grading/       scoring, error classification                (planned)
    ├── results/       result records, analysis, suggestions        (planned)
    ├── subscriptions/ plans, entitlements                          (planned)
    ├── payments/      payment provider integration (provider TBD)  (planned)
    ├── notifications/ scheduled reminders, delivery (channel TBD)  (planned)
    └── support/       tickets, feedback                            (planned)
```

## Module conventions (confirmed with the first product modules, Phase 2.1)

Each module owns:

- `*.routes.ts` — Express router factory when config is needed, mounted under `/api/v1` in `app.ts`
- `*.controller.ts` — request/response handling
- `*.service.ts` — business logic
- `*.model.ts` — Mongoose schema (only for entities that belong to that module)
- module-local validation schemas (`*.validation.ts`, Zod)

The file naming and layer split are documented in `docs/architecture/API_CONTRACTS.md` (*Phase 2 module structure*; curriculum structure in *Phase 3.1 module structure*).

## Cross-cutting rules

1. No route is implemented before its entry exists in `docs/architecture/API_CONTRACTS.md`.
2. No model is created before its entry exists in `docs/architecture/DATABASE_DESIGN.md`.
3. Secrets come from environment variables only; never commit `.env` files (`.env` is git-ignored; `backend/.env.example` holds placeholders only).
4. Auth scheme: **decided and implemented 2026-12-13** — short-lived HS256 JWT Bearer tokens (details in `API_CONTRACTS.md`); password hashing: Node.js `crypto.scrypt`; refresh-token strategy: still **TBD** (no refresh tokens exist). Role authorization: `requireRole(...roles)` added Phase 3.1 in `middleware/auth.ts` (403 `Forbidden`; mount only behind `requireAuth`).
5. Frontend consumes the API only through `src/services/` client functions.
6. Backend never imports from the frontend `src/` tree.
