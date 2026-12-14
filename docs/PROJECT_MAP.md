# PROJECT_MAP.md — PROSTUTI

> Authoritative map of the repository: what exists, what is planned, and where things belong.
> Last reviewed: 2026-12-14 (Frontend Batch 1: auth + onboarding).

## How to read this document

**Status legend**

| Status | Meaning |
|---|---|
| `implemented` | Code/file exists and is part of the working app |
| `in progress` | Started but incomplete |
| `planned` | Decided and documented; **path shown is a planned path, not a real file yet** |
| `missing` | Needed by the current design but not created |
| `TBD` | Decision not made yet — do not assume anything |

**Convention:** paths written in *italics with `(planned)`* do not exist yet. All other paths were verified against the repository at the time of review.

---

## 1. Root files (actual)

| Path | Responsibility | Key contents / exports | Related features | Connections | Status |
|---|---|---|---|---|---|
| `AGENTS.md` | Agent navigation guide | structure, stack, rules, doc map | all | points to `docs/` | implemented |
| `README.md` | Vite template readme (not project docs) | template instructions | — | — | implemented (generic) |
| `index.html` | Vite entry HTML | `#root`, `/src/main.tsx`, theme color `#08749D` | public | → `src/main.tsx` | implemented |
| `package.json` | Scripts + dependencies (root = frontend) | `packageManager: pnpm@10.34.3`; scripts: `dev`, `build`, `lint`, `preview`; deps: react 19, react-dom, react-router-dom 7, tailwindcss 4, @tailwindcss/vite, lucide-react, @fontsource/hind-siliguri, @fontsource/jetbrains-mono; dev: oxlint, typescript, vite 8, @vitejs/plugin-react | all | → `vite.config.ts`, workspace root | implemented |
| `pnpm-workspace.yaml` | pnpm workspace definition | packages: `.`, `backend` | all | → `pnpm-lock.yaml` | implemented (2026-12-13) |
| `pnpm-lock.yaml` | Single pnpm lockfile (frontend + backend) | imported from former `package-lock.json` via `pnpm import`; versions preserved | all | → `pnpm install` | implemented (2026-12-13; replaces `package-lock.json`) |
| `vite.config.ts` | Vite config | plugins: `react()`, `tailwindcss()` | all | → `src/`, Tailwind v4 | implemented |
| `tsconfig.json` | TS project references | references `tsconfig.app.json`, `tsconfig.node.json` | all | — | implemented |
| `tsconfig.app.json` | App TS config | includes `src`; strict-ish flags (`noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`) — note: `strict` not explicitly set, `TBD` | frontend | → `src/` | implemented |
| `tsconfig.node.json` | Vite config TS | includes `vite.config.ts` | tooling | — | implemented |
| `.oxlintrc.json` | Lint config | plugins react/typescript/oxc; `react/rules-of-hooks` error | all | → `pnpm lint` | implemented |
| `.gitignore` | Ignore rules | `node_modules`, `dist`, `*.local`, `.env`, logs, editor dirs | all | — | implemented (`.env` rule added 2026-12-13) |
| `.git/` | Git repo | — | — | — | implemented |

## 2. `.github/` (actual)

| Path | Responsibility | Status |
|---|---|---|
| `.github/copilot-instructions.md` | Short Copilot-specific rules + navigation pointers (does not duplicate `AGENTS.md`) | implemented (updated in this setup) |
| `.github/skills/frontend-design/SKILL.md` | Skill: design study before proposing UI | implemented |
| `.github/skills/frontend-implementation/SKILL.md` | Skill: implementation workflow for approved features | implemented |
| `.github/skills/ui-quality-review/SKILL.md` | Skill: strict UI review checklist | implemented |
| `.github/modernize/.runtime/agent-hooks/*` | Tooling runtime hooks (telemetry/delegation scripts) — not project code | implemented (tool-managed; leave untouched) |

## 3. Frontend — existing source (`src/`, actual)

| Path | Responsibility | Important components/exports | Related features | Connections | Status |
|---|---|---|---|---|---|
| `src/main.tsx` | React bootstrap | imports font CSS (Hind Siliguri 400–700, JetBrains Mono 500), `index.css`; renders `<AppRouter/>` in `StrictMode` | public/auth/onboarding | → `src/app/AppRouter.tsx`, `src/index.css` | implemented (router introduced 2026-12-14) |
| `src/app/AppRouter.tsx` | Client router shell | `BrowserRouter` + routes `/`, `/login`, `/register`, `/onboarding`; unknown paths → `/` | auth/onboarding | → `src/App.tsx`, `src/features/auth/*`, `src/features/dashboard/onboarding/*` | implemented (2026-12-14) |
| `src/App.tsx` | **Entire landing page** (single file) | default export `App`; internal components: `Brand`, `Header`, `AppPreview`, `Hero`, `TrustStrip`, `Subjects`, `Features`, `Onboarding`, `TutorPreview`, `ExamBooks`, `Feedback`, `Faq`, `CtaBand`; data arrays: `subjectCards`, `features`, `faqs`, `books`; auth/onboarding CTAs now navigate via `Link` | public (landing) | → `lucide-react`, `react-router-dom`, `src/index.css` classes | implemented (unchanged design; placeholder links wired 2026-12-14) |
| `src/index.css` | Global styles + design tokens | `@import "tailwindcss"`; `@theme` fonts; classes: `.nav-link`, `.mobile-nav-link`, `.primary-button`, `.secondary-button`, `.hero-gradient`, `.cta-gradient`, `.eyebrow`, `.section-title`, `.batch-chip(-active)`, `.hero-underline`, `.hero-preview-stage/-art`, `.book-preview/-stage/-art`; focus-visible outline | all | → Tailwind v4 via Vite plugin | implemented |
| `src/assets/` | Component-local assets | empty (`.gitkeep`) | — | — | implemented (empty) |

### Placeholder behaviors inside `src/App.tsx` (not real features)

| Location (component) | Placeholder | Real feature status |
|---|---|---|
| `Header` → "লগ ইন" | now navigates to `/login` (no alert) | auth login — implemented (frontend mock) |
| `Onboarding` / hero / CTA → "ফ্রি শুরু করুন" / "আমার প্রস্তুতি সাজাই" | now navigate to `/register` | auth registration + onboarding — implemented (frontend mock) |
| `Feedback` → "আপনার মতামত দিন" | `window.alert('মতামত ফর্মটি পরবর্তী পর্যায়ে যুক্ত হবে।')` | support — planned |
| `TutorPreview` | static demo chat; note "লাইভ AI সংযোগ প্রয়োজন" | AI tutor — planned/deferred |
| `AppPreview` | static phone mockup | dashboard — planned (visual only) |

### Frontend batch 1 — auth + onboarding (implemented 2026-12-14, frontend-only mock)

| Path | Responsibility | Status |
|---|---|---|
| `src/layouts/AuthLayout.tsx` | Split auth shell: brand header, desktop benefit panel, white form card, footer slot | implemented |
| `src/components/BrandMark.tsx` | Shared brand lockup for auth/onboarding (landing keeps its own `Brand`) | implemented |
| `src/components/FormField.tsx` | Labelled input, inline error/hint, password reveal, `aria-invalid`/`aria-describedby` | implemented |
| `src/components/FormAlert.tsx` | Shared form-level error alert | implemented |
| `src/features/auth/LoginPage.tsx` | `/login` form + demo success state + client-side mock logout | implemented (mock) |
| `src/features/auth/RegisterPage.tsx` | `/register` student form (name/email/password/confirm) → `/onboarding` | implemented (mock) |
| `src/features/auth/authMessages.ts` | Bangla mapping for mock auth errors | implemented |
| `src/features/dashboard/onboarding/OnboardingPage.tsx` | `/onboarding` 4-step flow + completion summary | implemented (mock) |
| `src/features/dashboard/onboarding/ClassStep.tsx` | Class + curriculum/version selection | implemented |
| `src/features/dashboard/onboarding/GoalStep.tsx` | Study goals + daily study-time selection | implemented |
| `src/features/dashboard/onboarding/ExamStep.tsx` | Target exam year/date + target GPA | implemented |
| `src/features/dashboard/onboarding/ReviewStep.tsx` | Review + per-step edit actions | implemented |
| `src/features/dashboard/onboarding/OnboardingStepper.tsx` | 4-step progress indicator | implemented |
| `src/features/dashboard/onboarding/ChoiceCard.tsx` | Accessible radio/checkbox choice card | implemented |
| `src/services/mockAuthService.ts` | Mock register/login/logout + session storage (no network, no password storage) | implemented (mock, replace on API integration) |
| `src/services/mockOnboardingService.ts` | Mock onboarding save/load in `localStorage` | implemented (mock) |
| `src/mocks/onboardingOptions.ts` | Class/version/goal/daily-time/target-GPA options + lookup helpers | implemented (mock data) |
| `src/types/auth.ts` | Auth user/session/input types | implemented |
| `src/types/onboarding.ts` | Onboarding draft/profile/option/error types | implemented |
| `src/hooks/usePageTitle.ts` | Per-page `document.title` | implemented |
| `src/utils/storage.ts` | Safe `localStorage` JSON helpers | implemented |
| `src/utils/validation.ts` | Email validation helper | implemented |
| `src/utils/date.ts` | Date-input + Bangla date formatting helpers | implemented |
| `src/utils/number.ts` | Bangla digit conversion | implemented |

### Frontend shared folders (Batch 1 populated; `.gitkeep` files remain)

| Planned path | Responsibility | Status |
|---|---|---|
| `src/app/` | App shell, router, providers | implemented (router `AppRouter.tsx`; providers still none) |
| `src/layouts/` | Page layouts (public / auth / dashboard) | in progress (`AuthLayout.tsx` implemented; public/dashboard shells planned) |
| `src/components/` | Genuinely reusable UI (2+ feature reuse only) | in progress (`BrandMark`, `FormField`, `FormAlert`) |
| `src/services/` | API client functions | in progress (mock auth/onboarding services; real API clients planned) |
| `src/hooks/` | Custom React hooks | in progress (`usePageTitle`) |
| `src/types/` | Shared TypeScript types | in progress (`auth.ts`, `onboarding.ts`) |
| `src/constants/` | App-wide constants | planned (empty) |
| `src/utils/` | Pure helpers | in progress (`storage`, `validation`, `date`, `number`) |
| `src/mocks/` | Mock/placeholder data for planned features | in progress (`onboardingOptions.ts`) |

## 4. Frontend feature folders (`src/features/`)

| Planned path | Feature responsibility | Planned pages/routes (proposed — `TBD`, not implemented) | Layout (planned) | Access | Status |
|---|---|---|---|---|---|
| `src/features/public/` | Landing, about, contact, books preview, FAQ | `/` (migrated from `src/App.tsx`) | public | public | in progress (landing remains in `src/App.tsx`; extraction planned) |
| `src/features/auth/` | Login, register, password reset | `/login`, `/register` | auth | public/own-user | implemented (login/register frontend-only mock 2026-12-14; password reset planned) |
| `src/features/dashboard/` | Student home, daily mission, schedule, onboarding | `/onboarding` (dashboard home proposed `TBD`) | auth (onboarding) / dashboard (home) | authenticated student | in progress (onboarding flow implemented 2026-12-14; dashboard home/schedule planned) |
| `src/features/curriculum/` | Subjects, chapters, topics, audio summaries | `/curriculum/...` (proposed `TBD`) | dashboard | authenticated student | planned |
| `src/features/exams/` | Practice tests, MCQ/creative attempts | `/exams/...` (proposed `TBD`) | dashboard | authenticated student | planned |
| `src/features/results/` | Scores, error analysis, progress | `/results/...` (proposed `TBD`) | dashboard | authenticated student | planned |
| `src/features/books/` | Exam-short book previews/downloads | `/books` (proposed `TBD`) | public/dashboard | mixed (`TBD`) | planned |
| `src/features/subscriptions/` | Plans, entitlement, checkout UI | `/pricing`, `/subscribe` (proposed `TBD`) | public/dashboard | authenticated | planned |
| `src/features/notifications/` | Notification center, preferences | `/notifications` (proposed `TBD`) | dashboard | authenticated | planned |
| `src/features/support/` | Help, feedback, contact | `/support` (proposed `TBD`) | public | public | planned |
| `src/features/admin/` | Admin console | `/admin/...` (proposed `TBD`) | admin | admin role (model `TBD`) | planned |

> Batch 1 routes are wired (`/`, `/login`, `/register`, `/onboarding`). Remaining feature routes are still proposed `TBD` and require approval.

## 5. Backend (`backend/` — Phase 1 foundation + Phase 2.1 auth implemented 2026-12-13)

### Package & config (actual)

| Path | Responsibility | Status |
|---|---|---|
| `backend/package.json` | Backend package (pnpm workspace member, CommonJS); deps incl. mongoose, express, helmet, cors, dotenv + Phase 2.1 `zod`, `jsonwebtoken` (+types), `express-rate-limit`; dev: vitest, supertest, tsx, typescript | implemented |
| `backend/tsconfig.json` | Build TS config (`module/moduleResolution: Node16`, strict, `outDir: dist`) | implemented |
| `backend/tsconfig.test.json` | Typecheck config incl. `tests/` (noEmit) | implemented |
| `backend/.env.example` | Placeholder env vars (`MONGODB_URI`, `PORT`, `NODE_ENV`, `CORS_ORIGIN`, `JWT_SECRET` placeholder ≥32 chars, `JWT_ACCESS_TTL`) — no secrets | implemented |
| `backend/.env` | Real local env file — **must never be committed** (git-ignored); not created by the agent | intentionally absent |
| `backend/dist/` | Build output (git-ignored) | generated |

### Source (actual)

| Path | Responsibility | Status |
|---|---|---|
| `backend/src/server.ts` | Entry: load env → connect MongoDB → listen → registers graceful shutdown | implemented |
| `backend/src/shutdown.ts` | `registerGracefulShutdown()`: SIGINT/SIGTERM handling, server close → cleanup (Mongoose disconnect) → exit; **exit 0 only when close AND cleanup both succeed; close failure or cleanup rejection → exit 1**; duplicate-signal guard; 10s force-exit; safe error formatting; injectable log/exit for tests | implemented (Phase 1.1, corrected 2026-12-13) |
| `backend/src/app.ts` | Express app factory: helmet, CORS (env origin), JSON limit 100kb, `/api/v1` routes (health, auth, users, curriculum), 404 + central error handler; `trust proxy` intentionally disabled (documented in code) | implemented |
| `backend/src/config/env.ts` | dotenv loading + `validateEnv()` (MONGODB_URI + JWT_SECRET required — JWT_SECRET ≥32 chars, never echoed; PORT default 5000; NODE_ENV default development; CORS_ORIGIN default localhost:5173; JWT_ACCESS_TTL default 900, integer 1–86400) | implemented (Phase 2.1 extended) |
| `backend/src/config/database.ts` | `connectDatabase` / `disconnectDatabase` (Mongoose; URI only from env) | implemented |
| `backend/src/middleware/errorHandler.ts` | 404 handler + central error handler (generic messages, details logged server-side only) | implemented |
| `backend/src/middleware/auth.ts` | `requireAuth(config)` factory: Bearer header → HS256 verify (`sub` required) → load user by id from DB → `req.user` (`{id,email,role,createdAt}`, never `passwordHash`); 401s per contract; config errors → 500. **Phase 3.1:** added `requireRole(...roles)` → 403 `Forbidden` (mount only behind `requireAuth`; `requireAuth` itself unchanged) | implemented (Phase 2.1; extended Phase 3.1) |
| `backend/src/middleware/rateLimit.ts` | `createRateLimit` factory: `express-rate-limit` wrapper, standard headers, 429 contract envelope; documents trust-proxy/XFF topology | implemented (Phase 2.1) |
| `backend/src/shared/response.ts` | JSON envelopes: `{success:true,data}` / `{success:false,error:{message}}` | implemented |
| `backend/src/shared/types.ts` | `Role`/`ROLES`, `AuthenticatedUser`, global `Express.Request.user` augmentation | implemented (Phase 2.1) |
| `backend/src/shared/token.ts` | `signAccessToken`/`verifyAccessToken` (HS256 pinned, claims `sub`/`iat`/`exp` only — no iss/aud/role), `TokenConfigError` for bad config | implemented (Phase 2.1) |
| `backend/src/shared/validation.ts` | `formatZodError` + `parseInput` (shared copy of the auth module's local helper — auth module untouched) | implemented (Phase 3.1) |
| `backend/src/modules/health/health.routes.ts` | `GET /api/v1/health` router factory — reports `status`, `uptime`, `environment`, `database` (Mongoose `readyState` mapped to strings) | implemented |
| `backend/src/modules/auth/password.ts` | scrypt hash/verify (`N=32768,r=8,p=1,keylen=32`, 16B salt, **64 MiB maxmem**, `timingSafeEqual`, params embedded in hash, malformed/unsupported → false) | implemented (Phase 2.1) |
| `backend/src/modules/auth/auth.validation.ts` | Zod strict schemas (register/login) + `formatZodError` (`Unexpected field: <name>` mapping) | implemented (Phase 2.1) |
| `backend/src/modules/auth/auth.service.ts` | `register` (forces `role: student`, 409 on duplicate incl. 11000 race) / `login` (generic 401, issues token); `AuthError` | implemented (Phase 2.1) |
| `backend/src/modules/auth/auth.controller.ts` | `createAuthHandlers(config)`: 201 register / 200 login envelopes, 400/409/401 mapping | implemented (Phase 2.1) |
| `backend/src/modules/auth/auth.routes.ts` | `createAuthRouter`: `POST /register` (limiter 5/15min), `POST /login` (limiter 10/15min); exports `registerLimiter`/`loginLimiter` for test `resetKey` | implemented (Phase 2.1) |
| `backend/src/modules/users/user.model.ts` | Mongoose `User`: email (unique, trim, lowercase), `passwordHash` (`select:false`), role enum default student, timestamps | implemented (Phase 2.1) |
| `backend/src/modules/users/users.controller.ts` | `GET /me` handler — returns whitelisted `req.user` | implemented (Phase 2.1) |
| `backend/src/modules/users/users.routes.ts` | `createUsersRouter`: `GET /me` behind `requireAuth` | implemented (Phase 2.1) |
| `backend/src/modules/curriculum/class.model.ts` | Mongoose `Class`: name (unique **+ case-insensitive collation**, trim, ≤100), nameBn (trim, ≤100), order (int ≥0), isActive (default true), timestamps; collection `classes` | implemented (Phase 3.1; collation Phase 3.1.2) |
| `backend/src/modules/curriculum/curriculum-version.model.ts` | Mongoose `CurriculumVersion`: `class` ref + name/nameBn/order/isActive/timestamps; unique `{class, name}` + collation | implemented (Phase 3.1; collation Phase 3.1.2) |
| `backend/src/modules/curriculum/subject.model.ts` | Mongoose `Subject`: `curriculumVersion` ref + name/nameBn/order/isActive/timestamps; unique `{curriculumVersion, name}` + collation | implemented (Phase 3.1; collation Phase 3.1.2) |
| `backend/src/modules/curriculum/chapter.model.ts` | Mongoose `Chapter`: `subject` ref + name/nameBn/order/isActive/timestamps; unique `{subject, name}` + collation | implemented (Phase 3.1; collation Phase 3.1.2) |
| `backend/src/modules/curriculum/topic.model.ts` | Mongoose `Topic`: `chapter` ref + name/nameBn/order/isActive/timestamps; unique `{chapter, name}` + collation | implemented (Phase 3.1; collation Phase 3.1.2) |
| `backend/src/modules/curriculum/name-collation.ts` | `NAME_COLLATION = { locale: 'en', strength: 2 }` — shared by the 5 unique indexes and the service duplicate pre-checks | implemented (Phase 3.1.2) |
| `backend/src/modules/curriculum/curriculum.validation.ts` | Zod strict schemas: per-entity create bodies, shared PATCH `updateSchema` (≥1 field, no parent refs), list query (page/limit coerce + defaults + `includeInactive`), id params | implemented (Phase 3.1; `includeInactive` Phase 3.1.2) |
| `backend/src/modules/curriculum/curriculum.service.ts` | list/create/update for all five entities: parent checks (reads: 404 hidden — exists-only when staff `includeInactive`; writes: 404 missing / 409 inactive), collation-aware uniqueness pre-check + 11000 race → 409, pagination, whitelist serializers; `CurriculumError` | implemented (Phase 3.1; Phase 3.1.2) |
| `backend/src/modules/curriculum/curriculum.controller.ts` | `curriculumHandlers`: parse params/body/query → service → envelope; 400/404/409 mapping | implemented (Phase 3.1) |
| `backend/src/modules/curriculum/curriculum.routes.ts` | `createCurriculumRouter(config)`: 5 GETs behind the `includeInactive` gate (staff-only when `=true`); 5 POST + 5 PATCH behind `requireAuth` + `requireRole('staff','admin')` | implemented (Phase 3.1; gate Phase 3.1.2) |

### Module folders

| Planned path | Responsibility | Status |
|---|---|---|
| `backend/src/modules/auth/` | Registration, login, token lifecycle | implemented (Phase 2.1: register + login; logout/refresh deferred) |
| `backend/src/modules/users/` | Profiles, goals, class/exam info | implemented (Phase 2.1: `GET /me` + `User` model only; profiles/goals later) |
| `backend/src/modules/curriculum/` | Class → curriculum version → subject → chapter → topic structure (Bangla + English names) | implemented (Phase 3.1: 5 models + 15 endpoints — 5 public lists, 5 staff POST, 5 staff PATCH; no DELETE; audio summaries not designed; **Phase 3.1.2: case-insensitive names + staff `includeInactive` lists + 71-test suite**) |
| `backend/src/modules/questions/` | Question bank | planned |
| `backend/src/modules/exams/` | Exam definitions, attempts | planned |
| `backend/src/modules/submissions/` | Answer storage, attempt state | planned |
| `backend/src/modules/grading/` | Scoring, error classification | planned |
| `backend/src/modules/results/` | Result records, analysis, suggestions | planned |
| `backend/src/modules/subscriptions/` | Plans, entitlements | planned |
| `backend/src/modules/payments/` | Payment provider integration (provider `TBD`) | planned |
| `backend/src/modules/notifications/` | Reminders, delivery (channel `TBD`) | planned |
| `backend/src/modules/support/` | Feedback, tickets | planned |
| `backend/src/middleware/` | Cross-cutting middleware | implemented (error handler Phase 1; auth + rate-limit Phase 2.1; validation lives in module `*.validation.ts`) |

**Backend scripts:** `dev` (tsx watch), `build` (tsc), `start` (node dist/server.js), `typecheck`, `test` (vitest run).

## 6. API endpoints

- **Implemented:** `GET /api/v1/health` (Phase 1); `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/users/me` (Phase 2.1); **15 curriculum endpoints** under `/api/v1/curriculum` (Phase 3.1 — 5 public list GETs, 5 staff/admin POSTs, 5 staff/admin PATCHes; **Phase 3.1.2 added staff/admin-only `includeInactive=true` to all 5 lists**; contracts in `docs/architecture/API_CONTRACTS.md` before implementation, per rule).
- **Deferred (registered, not implemented):** `POST /api/v1/auth/logout` (pending session design) and `PATCH /api/v1/users/me` (pending a justified profile field — email change needs a future verification workflow).
- Conventions decided: base prefix `/api/v1`; success `{success:true,data}`; error `{success:false,error:{message}}`; **pagination decided Phase 3.1** — `page`/`limit` query (defaults 1/20, limit ≤100), data `{items,page,limit,total,totalPages}`; **`includeInactive` decided Phase 3.1.2** — exact `"true"`/`"false"`, default `false`, `"true"` gated to staff/admin (401/403 before validation); auth scheme: **implemented** — HS256 JWT Bearer, 900s, no refresh tokens (refresh strategy + cookie delivery still open); role gating: `requireRole` (403 `Forbidden`).
- Rule: add a row to `API_CONTRACTS.md` *before* implementing any further route; then implement inside `backend/src/modules/<module>/`.
- Real API client layer does not exist yet; `src/services/` contains only `mock*` services and the frontend makes zero network calls.

## 7. Database models

- **Implemented:** `User` (`backend/src/modules/users/user.model.ts`, Phase 2.1); `Class`, `CurriculumVersion`, `Subject`, `Chapter`, `Topic` (`backend/src/modules/curriculum/*.model.ts`, Phase 3.1) — all registered in `docs/architecture/DATABASE_DESIGN.md` before implementation, per rule.
- MongoDB connection code exists: `backend/src/config/database.ts` (implemented, Phase 1).
- No other models exist; all other areas remain `TBD` in `DATABASE_DESIGN.md`.

## 8. Frontend routes (actual)

| Route | Page component | Layout | Feature folder | Access | Status |
|---|---|---|---|---|---|
| `/` | `src/App.tsx` (landing) | none (inline `Header`) | `public` (not yet foldered) | public | implemented as static page |
| `/login` | `src/features/auth/LoginPage.tsx` | `AuthLayout` | `auth` | public | implemented (frontend-only mock) |
| `/register` | `src/features/auth/RegisterPage.tsx` | `AuthLayout` | `auth` | public | implemented (frontend-only mock) |
| `/onboarding` | `src/features/dashboard/onboarding/OnboardingPage.tsx` | auth-style onboarding shell | `dashboard` | public in demo (session optional) | implemented (frontend-only mock; 4 steps) |
| `*` | redirect to `/` | — | — | — | implemented |

## 9. Design references & assets

| Path | Responsibility | Status |
|---|---|---|
| `design-reference/design_refrence.html` | **Approved original HTML design** (134 KB static HTML, absolute-positioned). Source of truth for visuals. **Never overwrite.** | implemented (protected) |
| `design-reference/html-design/` | Reserved for future HTML design references (empty, `.gitkeep`) | planned (empty) |
| `public/images/` | Static images (empty, `.gitkeep`) | planned (empty) |
| `public/icons/` | Static icons (empty, `.gitkeep`) — current icons come from `lucide-react` | planned (empty) |
| `public/fonts/` | Local font files (empty, `.gitkeep`) — current fonts come from `@fontsource` packages | planned (empty) |
| `src/assets/` | Component-local assets (empty, `.gitkeep`) | implemented (empty) |

## 10. Tests

| Path | Responsibility | Status |
|---|---|---|
| `backend/tests/*.test.ts` | Backend unit/integration tests (Vitest + Supertest): Phase 1 — health + DB state, 404/error envelope, env validation, error handler, graceful shutdown (in-process + child-process); Phase 2.1 — `password.test.ts` (scrypt params, verify, default-maxmem failure), `token.test.ts` (HS256 round-trip, alg=none/tamper/expiry/missing-sub rejection), `rateLimit.test.ts` (429 envelope, XFF ignored), `env.test.ts` (JWT env rules), `auth.db.test.ts` (model/register/login/me/rate-limit/PATCH-404 integration — **skips when MongoDB unavailable**); Phase 3.1.2 — `curriculum.validation.test.ts` (30 always-on Zod unit tests), `curriculum.db.test.ts` (41 endpoint/model integration tests — **skips when MongoDB unavailable**) | implemented (**12 files / 134 tests: 73 pass + 61 DB-skipped without MongoDB**) |
| `backend/tests/helpers/mongodb-guard.ts` | Shared DB-suite safety guard: parses `TEST_MONGODB_URI` (protocol + parsed db name must contain `test`), redacts credentials, derives per-suite database names for parallel workers | implemented (Phase 3.1.2) |
| `backend/tests/fixtures/shutdown-child.ts` | Child-process fixture: real HTTP server + real `registerGracefulShutdown`, driven over stdin | implemented |
| `tests/integration/` | Future API/integration tests (empty, `.gitkeep`) | planned |
| `tests/e2e/` | Browser end-to-end tests (empty, `.gitkeep`) | planned |

Backend test framework decided: **Vitest + Supertest** (2026-12-13). Frontend/e2e frameworks still `TBD` — nothing may be installed for them without approval.

## 11. Documentation (`docs/`, actual)

| Path | Responsibility | Status |
|---|---|---|
| `docs/PROJECT_MAP.md` | This file — authoritative repo map | implemented |
| `docs/SESSION_HANDOFF.md` | Progress, last task, next action | implemented |
| `docs/PROJECT_OVERVIEW.md` | Product scope and surfaces | implemented |
| `docs/architecture/SYSTEM_ARCHITECTURE.md` | System diagram, principles | implemented (describes plan) |
| `docs/architecture/FRONTEND_ARCHITECTURE.md` | Current + planned frontend structure | implemented |
| `docs/architecture/BACKEND_ARCHITECTURE.md` | Planned backend structure/conventions | implemented (all `planned`) |
| `docs/architecture/DATABASE_DESIGN.md` | Model register (`User` + 5 curriculum models **implemented**; other areas `TBD`) | implemented |
| `docs/architecture/API_CONTRACTS.md` | Endpoint register (health, Phase 2 auth/users, Phase 3.1 curriculum **implemented**; logout + PATCH-me deferred; pagination decided Phase 3.1) | implemented |
| `docs/design/DESIGN_SYSTEM.md` | Tokens, palette, typography, layout observed in code | implemented |
| `docs/design/UI_DESIGN_GUIDELINES.md` | UI/a11y/responsiveness rules | implemented |
| `docs/development/IMPLEMENTATION_ROADMAP.md` | Phased plan | implemented (plan only) |
| `docs/development/TESTING_GUIDELINES.md` | Current checks + future test plan | implemented |
| `docs/development/DEVELOPMENT_RULES.md` | Coding/honesty/git rules | implemented |
| `docs/security/SECURITY_GUIDELINES.md` | Secrets, data protection, planned controls | implemented |

## 12. Ignored / out of scope directories

| Path | Note | Status |
|---|---|---|
| `node_modules/` | Dependencies — never scan or commit | generated |
| `dist/` | Build output — never edit | generated |
| `.qodo/` | Empty tool directories (`.qodo/agents`, `.qodo/workflows`) — untracked, leave alone | tool artifact |

## 13. Status summary (2026-12-14)

- **Implemented:** Vite + React + TS + Tailwind v4 tooling; single-file landing page; design reference HTML; agent docs; **pnpm workspace (single `pnpm-lock.yaml`, `package-lock.json` removed after lint/build verification)**; **backend Phase 1 foundation** (env validation, MongoDB connection module, Express app factory, server entry with graceful shutdown, `/api/v1` prefix, JSON envelopes, 404 + central error handler, helmet, env-based CORS, 100kb JSON limit, `GET /api/v1/health` incl. database connection state, Vitest+Supertest suite); **backend Phase 2.1 authentication** (register/login/GET-me, scrypt passwords, HS256 JWT Bearer, Zod strict validation, express-rate-limit, `User` model); **backend Phase 3.1 curriculum module + Phase 3.1.2 corrections** (2026-12-14: `Class`/`CurriculumVersion`/`Subject`/`Chapter`/`Topic` models, 5 public paginated list endpoints, 5 staff/admin creates, 5 staff/admin PATCHes with safe deactivation, `requireRole` middleware, shared `validation.ts`, pagination convention decided; **3.1.2: case-insensitive `name` uniqueness via shared collation, staff-only `includeInactive` on all 5 lists, 71-test curriculum suite (30 unit + 41 DB), shared `tests/helpers/mongodb-guard.ts`** — typecheck/build/lint green; **134-test suite: 73 pass + 61 DB-skipped**; no live HTTP verification).
- **Frontend Batch 1 implemented 2026-12-14 (auth + onboarding, frontend-only mock):** `react-router-dom` now wired via `src/app/AppRouter.tsx` with `/login`, `/register`, `/onboarding` (+ `/` landing, unknown → `/`); `AuthLayout` + shared `BrandMark`/`FormField`/`FormAlert`; login/register pages with client-side validation, password reveal, loading/error states; 4-step onboarding (class → goals → target exam → review) with completion summary and edit actions; mock auth/onboarding services store only demo name/email/session/profile in `localStorage` (**no passwords stored, no network calls**); landing CTAs/login now route instead of alerting (visual design unchanged). **Root `pnpm lint` and `pnpm build` pass; no frontend test runner exists (frontend/e2e still `TBD`).**
- **Verified 2026-12-13 (Phase 1.1 + shutdown correction):** root `pnpm lint` + `pnpm build` pass; backend `typecheck`, `build`, **22/22 tests** pass (incl. child-process graceful-shutdown tests: SIGINT/SIGTERM → close → cleanup → exit 0, duplicate signals → single cleanup, close failure or cleanup rejection → exit 1, force-timeout → exit 1); clean reinstall from `pnpm install --frozen-lockfile` reproduces a working tree; startup fails fast with clear messages when `MONGODB_URI` missing or MongoDB unreachable; esbuild binary verified working (platform package present, JS API used by tsx/vitest — CLI postinstall intentionally not approved); TypeScript 7.0.2 confirmed as official stable native release, combination with Express 5/Mongoose 9/Vitest 5/tsx verified empirically.
- **Blocked (re-verified 2026-12-14, twice):** MongoDB still unreachable from this machine — no local `mongod`/Docker (TCP 127.0.0.1:27017 → `ECONNREFUSED`), and `backend/.env`'s Atlas URI fails: Node's SRV lookup errors `querySrv EBADRESP _mongodb._tcp.cluster0.9funjm8.mongodb.net` (a direct-host `mongodb://` + `tls=true` attempt previously reached the network but failed server selection). Consequences: the **61 DB-integration tests (20 auth + 41 curriculum) skip**, live server startup fails fast, curl checks impossible.
- **Planned:** public landing extraction into `src/features/public/`, dashboard/home + curriculum/exam/results features, real frontend service integration (auth/onboarding APIs do not exist for profile data), remaining backend modules (questions next), frontend/e2e tests, payments, AI tutor.
- **Proposed (2026-12-13, awaiting owner approval — documentation only, no code):** Phase 2 auth/users contracts — `User` model design (`DATABASE_DESIGN.md`); register/login/GET-me endpoints, deferred logout + deferred PATCH-me (email change requires future verification), JWT design (HS256, required claims, rotation implications), scrypt (64 MiB maxmem pending dev test), Zod validation, auth rate limits (in-memory limitations documented), layered HttpOnly-cookie spec, hardened provisioning rules, module file structure, auth test plan (`API_CONTRACTS.md`, `TESTING_GUIDELINES.md`).
- **TBD decisions:** `strict` tsconfig flag (frontend), refresh-token strategy + browser token delivery (cookie spec gated on same-site deployment) + JWT library + rate-limiter approach (Phase 2 proposals awaiting approval), DB models beyond proposed `User`, payment/notification providers, frontend/e2e test frameworks, route table, esbuild build-script allowlist approval.
