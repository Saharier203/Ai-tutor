# AGENTS.md — PROSTUTI Project Guide

## What PROSTUTI is

PROSTUTI (প্রস্তুতি) is an educational platform for Bangladeshi students in Classes 6–12 (SSC/HSC board-focused). It provides subject learning, practice exams, results, exam-short books, schedules, and AI tutor support. Product language is Bangla-first.

Current phase: **frontend-only marketing/landing page implemented; backend and app features are planned.**

## Approved technology stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS (v4), React Router
- **Backend (planned):** Node.js, Express, TypeScript, MongoDB, Mongoose
- **Package manager:** pnpm (note: repository currently contains `package-lock.json` from initial setup — see `docs/PROJECT_MAP.md` status notes)
- **Deployment target:** Vercel
- **Linting:** oxlint (`.oxlintrc.json`)

Do not change this stack. Do not add Redis, Redux, queues, microservices, or other infrastructure without explicit approval.

## Repository structure

```
PROSTUTI/
├── AGENTS.md                  ← start here (this file)
├── README.md                  ← Vite template readme (not project docs)
├── index.html                 ← Vite entry HTML
├── package.json / vite.config.ts / tsconfig*.json / .oxlintrc.json
├── .github/
│   ├── copilot-instructions.md   ← Copilot-specific rules (short)
│   └── skills/                   ← agent skills (frontend-design, frontend-implementation, ui-quality-review)
├── docs/                      ← ALL project documentation
│   ├── PROJECT_MAP.md         ← detailed file/feature/API map (read before any change)
│   ├── SESSION_HANDOFF.md     ← progress tracker (update after each task)
│   ├── PROJECT_OVERVIEW.md
│   ├── architecture/  design/  development/  security/
├── src/                       ← frontend source (root-level Vite app today)
│   ├── App.tsx  main.tsx  index.css  assets/
│   ├── app/ layouts/ components/ features/ services/ hooks/ types/ utils/ constants/ mocks/ assets/
│   └── features/              ← one folder per product feature area
│       public auth dashboard curriculum exams results books
│       subscriptions notifications support admin
├── backend/src/               ← backend (planned; not implemented)
│   ├── config/ middleware/ shared/
│   └── modules/               ← auth users curriculum questions exams submissions
│                               grading results subscriptions payments notifications support
├── public/                    ← static assets (images/ icons/ fonts/)
├── design-reference/          ← design source of truth
│   ├── design_refrence.html   ← ORIGINAL approved HTML design (never overwrite)
│   └── html-design/           ← reserved for future HTML design references
└── tests/                     ← integration/ and e2e/ (planned)
```

## Where things belong

| Content | Location |
|---|---|
| Feature pages/components | `src/features/<feature>/` (e.g. `src/features/exams/`) |
| Genuinely reusable UI | `src/components/` (only with demonstrated reuse) |
| App entry / routing shell | `src/app/` (planned; currently `src/App.tsx` renders the landing page directly) |
| Layouts (header/sidebar shells) | `src/layouts/` (planned) |
| API client calls | `src/services/` |
| Custom hooks | `src/hooks/` |
| Shared types | `src/types/` |
| Constants, utils, mock data | `src/constants/`, `src/utils/`, `src/mocks/` |
| Backend routes/controllers/models | `backend/src/modules/<module>/` |
| Backend config/middleware | `backend/src/config/`, `backend/src/middleware/` |
| API contract documentation | `docs/architecture/API_CONTRACTS.md` |
| Database model documentation | `docs/architecture/DATABASE_DESIGN.md` |
| Design tokens / visual rules | `docs/design/` + source `design-reference/design_refrence.html` |
| Static images/icons/fonts | `public/images/`, `public/icons/`, `public/fonts/` |

## Documentation map

- `docs/PROJECT_MAP.md` — authoritative map of files, routes, APIs, models, status labels.
- `docs/SESSION_HANDOFF.md` — current phase, completed work, next action. **Update after every substantial task.**
- `docs/PROJECT_OVERVIEW.md` — product and scope summary.
- `docs/architecture/` — system, frontend, backend, database, API contracts.
- `docs/design/` — design system and UI guidelines.
- `docs/development/` — roadmap, testing, development rules.
- `docs/security/` — security guidelines.

## How agents must work

1. **Inspect first.** Read `AGENTS.md` → `docs/SESSION_HANDOFF.md` → the relevant section of `docs/PROJECT_MAP.md`. Then read the actual files you intend to change. Never assume a planned file exists.
2. **Match reality.** The project map labels every item `implemented`, `in progress`, `planned`, `missing`, or `TBD`. Do not claim planned work is done.
3. **Respect boundaries.** Frontend and backend stay separate. Feature code stays in its feature folder. Do not move or rename existing files without approval.
4. **Protect assets.** Never overwrite `design-reference/design_refrence.html`. Do not delete existing files. Do not install packages unless explicitly asked. Do not invent fake APIs, endpoints, or database models.
5. **Update docs when done.** After completing a task: update `docs/PROJECT_MAP.md` status entries for anything you touched, and update `docs/SESSION_HANDOFF.md` (completed work, last task, next action).
6. **Verify.** Run `pnpm lint` (oxlint) and `pnpm build` (`tsc -b && vite build`) before reporting a task complete, when applicable.
