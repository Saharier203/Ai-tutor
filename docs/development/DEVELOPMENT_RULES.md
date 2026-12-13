# Development Rules

## Before you start

1. Read `AGENTS.md`, then `docs/SESSION_HANDOFF.md`, then the relevant part of `docs/PROJECT_MAP.md`.
2. Read the actual files you are about to change. Planned paths in docs may not exist yet.
3. Confirm the task does not require a stack change. The approved stack is fixed (see `AGENTS.md`).

## Code rules

- **Language:** TypeScript everywhere; strict, explicit types; no `any`.
- **Frontend:** React 19 + Tailwind CSS v4 + React Router (when routing exists). No Redux, no global state library, no UI kit.
- **Backend (when it exists):** Express + Mongoose under `backend/src/` only. No frontend imports.
- **Organization:** feature folders own their code; shared components only with demonstrated cross-feature reuse.
- **Data:** mock/placeholder data lives in `src/mocks/` and must be visually marked as demo where user-facing.
- **Size:** keep components small and readable; extract only real repetition.
- **Comments:** avoid commented-out code; comments only where the *why* is non-obvious.
- **Dependencies:** do not install packages unless explicitly asked. Do not upgrade existing ones casually.

## Honesty rules

- Never mark something `implemented` in docs unless the code exists and builds.
- Never invent API endpoints, database models, or file paths. Use `TBD` and document them in `docs/architecture/` first.
- Placeholder UI (`window.alert`, "coming soon", demo text) must stay clearly labeled until real functionality lands.
- Never claim a planned feature from the roadmap is done.

## Git & workspace rules

- Do not delete or move existing files without approval.
- Do not overwrite `design-reference/design_refrence.html`.
- Do not commit secrets, `.env` files, or student data.
- Do not scan or commit `node_modules/`, `dist/`, or generated build output.
- Commit only when explicitly asked; write focused commit messages.

## Definition of done

1. Code builds (`pnpm build`) and lints clean (`pnpm lint`).
2. UI verified at mobile and desktop widths; keyboard accessible.
3. `docs/PROJECT_MAP.md` status entries updated for touched items.
4. `docs/SESSION_HANDOFF.md` updated (last task, next action).
5. New endpoints/models documented in `docs/architecture/API_CONTRACTS.md` / `DATABASE_DESIGN.md` before implementation.
