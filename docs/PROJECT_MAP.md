# PROJECT_MAP.md — PROSTUTI

> Authoritative map of the repository: what exists, what is planned, and where things belong.
> Last reviewed: 2026-12-14 (student flow: real auth, persistent onboarding, dashboard, profile).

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
| `vercel.json` | Vercel SPA rewrite | rewrites `/(.*)` → `/index.html` so direct visits to `/login`, `/dashboard`, etc. serve the app (static assets still served first by Vercel) | routing/deployment | → `index.html` | implemented (2026-12-14; deployed-site verification pending) |
| `.env.development` / `.env.production` | Committed non-secret frontend env (explicitly un-ignored in `.gitignore`) | `VITE_API_BASE_URL` → local backend (dev) / Render backend (production build, baked into bundle) | apiClient/deployment | → `src/services/apiClient.ts` | implemented (2026-12-14) |
| `.env.example` (root) | Frontend env template | `VITE_API_BASE_URL=http://localhost:5000/api/v1` placeholder | apiClient | → `src/services/apiClient.ts` | implemented |
| `tsconfig.json` | TS project references | references `tsconfig.app.json`, `tsconfig.node.json` | all | — | implemented |
| `tsconfig.app.json` | App TS config | includes `src`; strict-ish flags (`noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`) — note: `strict` not explicitly set, `TBD` | frontend | → `src/` | implemented |
| `tsconfig.node.json` | Vite config TS | includes `vite.config.ts` | tooling | — | implemented |
| `.oxlintrc.json` | Lint config | plugins react/typescript/oxc; `react/rules-of-hooks` error | all | → `pnpm lint` | implemented |
| `.gitignore` | Ignore rules | `node_modules`, `dist`, `*.local`, `*.tsbuildinfo`, `.env` + `.env.*` (negations: `.env.example`, `.env.development`, `.env.production` stay committable), logs, editor dirs | all | — | implemented (`.env` rule added 2026-12-13; hardened 2026-12-14) |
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
| `src/main.tsx` | React bootstrap | imports font CSS (Hind Siliguri 400–700, JetBrains Mono 500), `index.css`; renders `<AppRouter/>` in `StrictMode` | all | → `src/app/AppRouter.tsx`, `src/index.css` | implemented |
| `src/app/AppRouter.tsx` | Client router + providers | `BrowserRouter` + `AuthProvider`; public/auth/student/admin route trees, guards, unknown → 404 | all | → `src/App.tsx`, `src/features/*`, `src/layouts/StudentLayout.tsx` | implemented (student flow 2026-12-14) |
| `src/app/AuthProvider.tsx` | Auth/session context | mount-time session restore, `login`/`register`/`logout`, profile refresh/update, unauthorized-event handling | auth/profile | → `src/services/authService.ts`, `userService.ts`, `authSession.ts` | implemented (2026-12-14) |
| `src/app/RouteGuards.tsx` | Route access guards | `RequireAuth`, `OnboardingOnly`, `RequireCompletedOnboarding`, `PublicOnly`, `RequireAdmin` | all authenticated | → `AuthProvider` | implemented (2026-12-14) |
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

### Frontend student flow integration (implemented 2026-12-14)

| Path | Responsibility | Status |
|---|---|---|
| `src/layouts/AuthLayout.tsx` | Split auth shell: brand header, desktop benefit panel, white form card, footer slot | implemented |
| `src/layouts/StudentLayout.tsx` | Authenticated student shell with navigation + logout | implemented |
| `src/components/BrandMark.tsx` | Shared brand lockup for auth/onboarding (landing keeps its own `Brand`) | implemented |
| `src/components/FormField.tsx` | Labelled input, inline error/hint, password reveal, `aria-invalid`/`aria-describedby` | implemented |
| `src/components/FormAlert.tsx` | Shared form-level error alert | implemented |
| `src/components/EmptyStateCard.tsx` | Shared real-empty-state card | implemented |
| `src/components/ModuleUnavailablePage.tsx` | Shared unavailable-module page shell | implemented |
| `src/features/auth/LoginPage.tsx` | `/login` real API login; routes by onboarding state | implemented (real API) |
| `src/features/auth/RegisterPage.tsx` | `/register` real API registration + login → onboarding | implemented (real API) |
| `src/features/auth/ForbiddenPage.tsx` | 403 page for non-admin users | implemented |
| `src/features/auth/NotFoundPage.tsx` | 404 page | implemented |
| `src/features/auth/authMessages.ts` | Bangla mapping for API auth errors | implemented |
| `src/features/dashboard/DashboardPage.tsx` | `/dashboard` real profile + curriculum subjects, honest empty states | implemented |
| `src/features/dashboard/onboarding/OnboardingPage.tsx` | `/onboarding` real classes/versions + `PATCH /users/me` | implemented (real API) |
| `src/features/dashboard/onboarding/ClassStep.tsx` | Dynamic class + curriculum/version selection | implemented |
| `src/features/dashboard/onboarding/GoalStep.tsx` | Study goals + daily study-time selection | implemented |
| `src/features/dashboard/onboarding/ExamStep.tsx` | Target exam year/date + target GPA | implemented |
| `src/features/dashboard/onboarding/ReviewStep.tsx` | Review + per-step edit actions | implemented |
| `src/features/dashboard/onboarding/OnboardingStepper.tsx` | 4-step progress indicator | implemented |
| `src/features/dashboard/onboarding/ChoiceCard.tsx` | Accessible radio/checkbox choice card | implemented |
| `src/features/account/ProfilePage.tsx` | Load/save permitted profile fields | implemented |
| `src/features/account/AccountSettingsPage.tsx` | Session info + logout | implemented |
| `src/features/exams/NewExamPage.tsx`, `ExamHistoryPage.tsx` | Exam placeholders (no fake data) | implemented (unavailable state) |
| `src/features/results/ResultsPage.tsx`, `AnswerSheetsPage.tsx`, `PerformancePage.tsx` | Results placeholders (no fake data) | implemented (unavailable state) |
| `src/features/subscriptions/SubscriptionPage.tsx` | Subscription placeholder | implemented (unavailable state) |
| `src/features/notifications/NotificationsPage.tsx` | Notifications placeholder | implemented (unavailable state) |
| `src/features/support/SupportPage.tsx` | Support contact page | implemented (mailto) |
| `src/features/admin/AdminPage.tsx` | Admin-only placeholder | implemented (role-gated) |
| `src/services/apiClient.ts` | Fetch wrapper, Bearer auth, envelopes, `ApiError`, 401 event | implemented |
| `src/services/authService.ts` | Register/login API calls | implemented |
| `src/services/userService.ts` | `GET/PATCH /users/me` | implemented |
| `src/services/curriculumService.ts` | Public classes/versions/subjects lists | implemented |
| `src/services/authSession.ts` | Expiring Bearer session in `localStorage` (no passwords) | implemented |
| `src/services/mockAuthService.ts` | Legacy mock; unused by real flow | retained (not imported) |
| `src/services/mockOnboardingService.ts` | Legacy mock; unused by real flow | retained (not imported) |
| `src/mocks/onboardingOptions.ts` | Goal/GPA/daily labels + exam options (labels only) | implemented |
| `src/types/auth.ts` | Auth user/session/input types | implemented |
| `src/types/profile.ts` | Profile/onboarding/curriculum/pagination types | implemented |
| `src/types/onboarding.ts` | Onboarding draft/option/error types | implemented |
| `src/hooks/usePageTitle.ts` | Per-page `document.title` | implemented |
| `src/utils/storage.ts` | Safe `localStorage` JSON helpers | implemented |
| `src/utils/validation.ts` | Email validation helper | implemented |
| `src/utils/date.ts` | Date-input + Bangla date formatting helpers | implemented |
| `src/utils/number.ts` | Bangla digit conversion | implemented |

### Frontend shared folders

| Planned path | Responsibility | Status |
|---|---|---|
| `src/app/` | App shell, router, providers | implemented (`AppRouter`, `AuthProvider`, guards) |
| `src/layouts/` | Page layouts (public / auth / student) | implemented (`AuthLayout`, `StudentLayout`; public landing still inline) |
| `src/components/` | Genuinely reusable UI | implemented (`BrandMark`, `FormField`, `FormAlert`, `EmptyStateCard`, `ModuleUnavailablePage`) |
| `src/services/` | API client functions | implemented (`apiClient`, auth/user/curriculum, session) |
| `src/hooks/` | Custom React hooks | implemented (`usePageTitle`) |
| `src/types/` | Shared TypeScript types | implemented (`auth`, `profile`, `onboarding`) |
| `src/constants/` | App-wide constants | planned (empty) |
| `src/utils/` | Pure helpers | implemented (`storage`, `validation`, `date`, `number`) |
| `src/mocks/` | Mock/placeholder label data | implemented (`onboardingOptions` labels; real flow uses APIs) |

## 4. Frontend feature folders (`src/features/`)

| Planned path | Feature responsibility | Pages/routes (actual) | Layout | Access | Status |
|---|---|---|---|---|---|
| `src/features/public/` | Landing, about, contact, books preview, FAQ | `/` (still in `src/App.tsx`) | none | public | in progress (landing extraction planned) |
| `src/features/auth/` | Login, register, password reset | `/login`, `/register`, `/forbidden`, 404 | auth | public/own-user | implemented (real API; password reset planned) |
| `src/features/dashboard/` | Student home, onboarding (+ owner-requested skip-onboarding flow: per-account local flag, dashboard banner to resume) | `/dashboard`, `/onboarding` | auth/StudentLayout | authenticated student | implemented (dashboard + persistent onboarding + skip) |
| `src/features/account/` | Profile, account settings | `/profile`, `/account` | StudentLayout | completed onboarding | implemented |
| `src/features/curriculum/` | Subjects list + subject detail (chapters with lazily loaded topics) | `/subjects`, `/subjects/:subjectId` | StudentLayout | authenticated (completed or skipped) student | implemented (2026-12-14; real public curriculum APIs; honest empty states until data exists) |
| `src/features/exams/` | Exam setup, MCQ demo session + result, written-exam demo, exam history (demo) | `/exams/new`, `/exams/session`, `/exams/session/result`, `/exams/written`, `/exams/history` | StudentLayout (session/result outside shell) | completed/skipped onboarding | implemented (2026-12-14 frontend UX pass; LABELLED DEMO flows — no exams backend yet) |
| `src/features/results/` | Scores, error analysis, progress (labelled demo previews) | `/results`, `/answer-sheets`, `/performance` | StudentLayout | completed/skipped onboarding | implemented (2026-12-14; demo data only — no results backend yet) |
| `src/features/books/` + Learning Resources | Demo book catalogue, search/filters, bookmarks, continue-reading, in-page reader (landing keeps static book previews) | `/learning` | StudentLayout | completed/skipped onboarding | implemented (2026-12-14; labelled demo catalogue, browser-persisted demo bookmarks/progress) |
| `src/features/subscriptions/` | Plans, entitlement, checkout UI (labelled demo: plans/comparison/usage/payment history, fake payment explicitly completes no transaction) | `/subscription` | StudentLayout | completed/skipped onboarding | implemented (2026-12-14 demo preview; no payments backend) |
| `src/features/notifications/` | Notification center (labelled demo list, categories, read/unread persisted in browser) | `/notifications` | StudentLayout | completed/skipped onboarding | implemented (2026-12-14 demo preview; no notifications backend) |
| `src/features/support/` | Help, feedback, contact (mailto + labelled demo complaint form/list persisted in browser) | `/support` | StudentLayout | completed/skipped onboarding | implemented (2026-12-14; no tickets backend) |
| `src/features/admin/` | Admin console | `/admin` | none | admin role only | implemented (placeholder, backend/frontend authorization) |

> Student routes are wired and guarded. Exams/results/subscription/notifications intentionally show unavailable states rather than fake data because their backend modules do not exist yet.

## 5. Backend (`backend/` — Phase 1 foundation + Phase 2.1 auth implemented 2026-12-13)

### Package & config (actual)

| Path | Responsibility | Status |
|---|---|---|
| `backend/package.json` | Backend package (pnpm workspace member, CommonJS); deps incl. mongoose, express, helmet, cors, dotenv + Phase 2.1 `zod`, `jsonwebtoken` (+types), `express-rate-limit`; dev: vitest, supertest, tsx, typescript | implemented |
| `backend/tsconfig.json` | Build TS config (`module/moduleResolution: Node16`, strict, `outDir: dist`) | implemented |
| `backend/tsconfig.test.json` | Typecheck config incl. `tests/` (noEmit) | implemented |
| `backend/.env.example` | Placeholder env vars (`MONGODB_URI`, `PORT`, `NODE_ENV`, `CORS_ORIGIN` (comma-separated allowlist), `JWT_SECRET` placeholder ≥32 chars, `JWT_ACCESS_TTL`) — no secrets | implemented |
| `backend/.env` | Real local env file — **must never be committed** (git-ignored); not created by the agent | intentionally absent |
| `backend/dist/` | Build output (git-ignored) | generated |

### Source (actual)

| Path | Responsibility | Status |
|---|---|---|
| `backend/src/server.ts` | Entry: load env → connect MongoDB → listen → registers graceful shutdown | implemented |
| `backend/src/shutdown.ts` | `registerGracefulShutdown()`: SIGINT/SIGTERM handling, server close → cleanup (Mongoose disconnect) → exit; **exit 0 only when close AND cleanup both succeed; close failure or cleanup rejection → exit 1**; duplicate-signal guard; 10s force-exit; safe error formatting; injectable log/exit for tests | implemented (Phase 1.1, corrected 2026-12-13) |
| `backend/src/scripts/seed-curriculum.ts` | Owner-run idempotent curriculum seed (create-only; Classes 6–12 + one `NCTB 2026` version each; `--dry-run`; explicit target-DB confirmation (typed name or `SEED_CONFIRM_DB`); redacted logs; never deletes/overwrites; subjects/chapters/topics untouched) | implemented (2026-12-14; **created for owner review — NOT yet run against any database**) |
| `backend/src/scripts/demo-db-guard.ts` + `demo-data.ts` | Shared demo-seed safety guard (DEMO_SEED_MONGODB_URI only, DB name must contain `test`, production host+username reuse rejected, suites-DB denylist + TEST_MONGODB_URI cross-check, typed/env confirmation, redaction) + exact demo constants (Class 9, NCTB 2026, Mathematics/Physics/Chemistry, Demo-prefixed chapters/topics, onboarding values) | prepared 2026-12-14 (**unexecuted**) |
| `backend/src/scripts/existing-db-guard.ts` + `seed-existing-demo.ts` | Existing-DB demo seed variant (owner-approved exception): exact `biswasit` DB lock pre/post-connect, typed confirmation, create-only demo hierarchy + untouched-only onboarding for `ss@gmail.com`; direct-host URI via git-ignored `backend/.env.demo-existing` | prepared 2026-12-14 (**unexecuted — local Atlas credentials currently rejected; awaiting owner credential fix + go-ahead**) |
| `backend/src/scripts/seed-demo-student.ts` / `cleanup-demo-data.ts` | Idempotent create-only demo seed for existing `ss@gmail.com` in the isolated test DB (never creates accounts, never touches password/auth, aborts on non-demo profile values) / scoped cleanup (deletes only demo-marked topics→chapters→subjects→version under demo chain; resets student onboarding only if pointing at demo records; keeps demo Class + account) | prepared 2026-12-14 (**unexecuted — no DB connection made; dry-run/abort smokes only**) |
| `docs/TEST_DATABASE_SETUP.md` | Isolated test DB provisioning (separate Atlas cluster/DB or local Mongo), `TEST_MONGODB_URI` vs `DEMO_SEED_MONGODB_URI` rules, demo-account registration procedure, seed/cleanup contracts | implemented (2026-12-14) |
| `backend/src/app.ts` | Express app factory: helmet, CORS exact-match allowlist (reflects the single matched origin, never `*` or a comma-joined list; no-Origin requests get no grant), JSON limit 100kb, `/api/v1` routes (health, auth, users, curriculum), 404 + central error handler; `trust proxy` intentionally disabled (documented in code) | implemented (multi-origin CORS 2026-12-14) |
| `backend/src/config/env.ts` | dotenv loading + `validateEnv()` (MONGODB_URI + JWT_SECRET required — JWT_SECRET ≥32 chars, never echoed; PORT default 5000; NODE_ENV default development; `CORS_ORIGIN` parsed as comma-separated allowlist → `string[]`, trimmed/blanks dropped, default `[http://localhost:5173]`; JWT_ACCESS_TTL default 900; optional PROSTUTI_EXPECTED_DB_NAME startup assertion, integer 1–86400) | implemented (Phase 2.1 extended; CORS allowlist 2026-12-14) |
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
| `backend/src/modules/auth/auth.validation.ts` | Zod strict schemas (register with required `name`, login) + `formatZodError` (`Unexpected field: <name>` mapping) | implemented (Phase 2.1; name 2026-12-14) |
| `backend/src/modules/auth/auth.service.ts` | `register` (stores name, forces `role: student`, 409 on duplicate incl. 11000 race) / `login` (generic 401, issues token; public user includes name + onboardingCompleted); `AuthError` | implemented (Phase 2.1; profile fields 2026-12-14) |
| `backend/src/modules/auth/auth.controller.ts` | `createAuthHandlers(config)`: 201 register / 200 login envelopes, 400/409/401 mapping | implemented (Phase 2.1) |
| `backend/src/modules/auth/auth.routes.ts` | `createAuthRouter`: `POST /register` (limiter 5/15min), `POST /login` (limiter 10/15min); exports `registerLimiter`/`loginLimiter` for test `resetKey` | implemented (Phase 2.1) |
| `backend/src/modules/users/user.model.ts` | Mongoose `User`: name, email (unique, trim, lowercase), `passwordHash` (`select:false`), role, class/curriculum refs, goals/daily time/exam/targetGPA/onboarding completion, timestamps | implemented (Phase 2.1; onboarding 2026-12-14) |
| `backend/src/modules/users/users.validation.ts` | Zod strict `updateMe` schema: name + partial onboarding; GPA enum; date-only validation | implemented (2026-12-14) |
| `backend/src/modules/users/users.service.ts` | `getProfile`/`updateProfile`; active class/version checks; completion derivation; `UserProfileError` | implemented (2026-12-14) |
| `backend/src/modules/users/users.controller.ts` | `GET /me` + `PATCH /me` handlers with error mapping | implemented (Phase 2.1; PATCH 2026-12-14) |
| `backend/src/modules/users/users.routes.ts` | `createUsersRouter`: `GET /me` and `PATCH /me` behind `requireAuth` | implemented (Phase 2.1; PATCH 2026-12-14) |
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
| `backend/src/modules/users/` | Profiles, goals, class/exam info | implemented (`GET /me`, `PATCH /me`, persistent onboarding + profile fields) |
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

- **Implemented:** `GET /api/v1/health`; `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/users/me`, `PATCH /api/v1/users/me`; **15 curriculum endpoints** under `/api/v1/curriculum` (5 public list GETs, 5 staff/admin POSTs, 5 staff/admin PATCHes; `includeInactive=true` staff/admin-only on all 5 lists). Contracts are in `docs/architecture/API_CONTRACTS.md`.
- **Deferred (registered, not implemented):** `POST /api/v1/auth/logout` (Bearer tokens are stateless; client clears the token), refresh tokens, password reset, email change.
- Conventions decided: base prefix `/api/v1`; success `{success:true,data}`; error `{success:false,error:{message}}`; **pagination decided Phase 3.1** — `page`/`limit` query (defaults 1/20, limit ≤100), data `{items,page,limit,total,totalPages}`; **`includeInactive` decided Phase 3.1.2** — exact `"true"`/`"false"`, default `false`, `"true"` gated to staff/admin (401/403 before validation); auth scheme: **implemented** — HS256 JWT Bearer, 900s, no refresh tokens (refresh strategy + cookie delivery still open); role gating: `requireRole` (403 `Forbidden`).
- Rule: add a row to `API_CONTRACTS.md` *before* implementing any further route; then implement inside `backend/src/modules/<module>/`.
- Real API client layer exists (`src/services/apiClient.ts` + auth/user/curriculum services). `VITE_API_BASE_URL` comes from committed `.env.development` (local backend) / `.env.production` (Render backend, baked into the production bundle — verified in `dist` output 2026-12-14); see root `.env.example` template; the code falls back to `http://localhost:5000/api/v1`. Legacy `mock*` services remain in the repo but are not imported by the real flow.

## 7. Database models

- **Implemented:** `User` (`backend/src/modules/users/user.model.ts`, incl. student onboarding fields); `Class`, `CurriculumVersion`, `Subject`, `Chapter`, `Topic` (`backend/src/modules/curriculum/*.model.ts`, Phase 3.1) — all registered in `docs/architecture/DATABASE_DESIGN.md` before implementation, per rule.
- MongoDB connection code exists: `backend/src/config/database.ts` (implemented, Phase 1).
- No other models exist; all other areas remain `TBD` in `DATABASE_DESIGN.md`.

## 8. Frontend routes (actual)

| Route | Page component | Layout | Feature folder | Access | Status |
|---|---|---|---|---|---|
| `/` | `src/App.tsx` (landing) | none (inline `Header`) | `public` (not yet foldered) | public | implemented as static page |
| `/login`, `/register` | auth pages | `AuthLayout` | `auth` | public-only (redirects authenticated) | implemented (real API) |
| `/onboarding` | `OnboardingPage` | auth-style shell | `dashboard` | authenticated, incomplete onboarding | implemented (real API) |
| `/dashboard` | `DashboardPage` | `StudentLayout` | `dashboard` | authenticated + completed onboarding | implemented |
| `/exams/new`, `/exams/history` | exam pages | `StudentLayout` | `exams` | completed onboarding | implemented (unavailable state) |
| `/results`, `/answer-sheets`, `/performance` | result pages | `StudentLayout` | `results` | completed onboarding | implemented (unavailable state) |
| `/subscription` | subscription page | `StudentLayout` | `subscriptions` | completed onboarding | implemented (unavailable state) |
| `/profile`, `/account` | account pages | `StudentLayout` | `account` | completed onboarding | implemented |
| `/notifications`, `/support` | notification/support pages | `StudentLayout` | `notifications`/`support` | completed onboarding | implemented |
| `/admin` | admin placeholder | none | `admin` | authenticated admin only | implemented |
| `/forbidden` | 403 page | `AuthLayout` | `auth` | public | implemented |
| `*` | 404 page | `AuthLayout` | `auth` | public | implemented |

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
| `backend/tests/*.test.ts` | Backend unit/integration tests (Vitest + Supertest): Phase 1 health/env/shutdown; Phase 2.1 password/token/rate-limit + `auth.db.test.ts` (model/register/login/me/rate-limit/PATCH/name/onboarding completion/VERSION mismatch); Phase 3.1.2 curriculum validation + DB integration — **DB suites skip when MongoDB unavailable** | implemented (**13 files / 147 tests: 82 pass + 65 DB-skipped without MongoDB**; incl. `cors.test.ts` multi-origin allowlist + env parsing) |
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
| `docs/architecture/API_CONTRACTS.md` | Endpoint register (health, auth, users GET/PATCH, curriculum **implemented**; logout/refresh deferred) | implemented |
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

- **Implemented:** Vite + React + TS + Tailwind v4 tooling; single-file landing page; design reference HTML; agent docs; **pnpm workspace (single `pnpm-lock.yaml`, `package-lock.json` removed after lint/build verification)**; **backend Phase 1 foundation** (env validation, MongoDB connection module, Express app factory, server entry with graceful shutdown, `/api/v1` prefix, JSON envelopes, 404 + central error handler, helmet, env-based multi-origin CORS allowlist (2026-12-14), 100kb JSON limit, `GET /api/v1/health` incl. database connection state, Vitest+Supertest suite); **backend Phase 2.1 authentication** (register/login/GET-me, scrypt passwords, HS256 JWT Bearer, Zod strict validation, express-rate-limit, `User` model); **backend Phase 3.1 curriculum module + Phase 3.1.2 corrections** (2026-12-14: `Class`/`CurriculumVersion`/`Subject`/`Chapter`/`Topic` models, 5 public paginated list endpoints, 5 staff/admin creates, 5 staff/admin PATCHes with safe deactivation, `requireRole` middleware, shared `validation.ts`, pagination convention decided; **3.1.2: case-insensitive `name` uniqueness via shared collation, staff-only `includeInactive` on all 5 lists, 71-test curriculum suite (30 unit + 41 DB), shared `tests/helpers/mongodb-guard.ts`** — typecheck/build/lint green; **147-test suite: 82 pass + 65 DB-skipped**; no local live HTTP verification). **Multi-origin CORS + deployment env prep (2026-12-14):** `CORS_ORIGIN` is now a comma-separated exact-match allowlist (single origin reflected per request, never `*`/list; covered by `backend/tests/cors.test.ts` + env parsing test); committed `.env.development`/`.env.production` bake `VITE_API_BASE_URL` per mode; `vercel.json` SPA rewrite added; `.gitignore` hardened (`*.tsbuildinfo`, `.env.*` with explicit negations).
- **Frontend student flow implemented 2026-12-14 (real API):** `AuthProvider` restores an expiring Bearer session from `localStorage`, calls `GET /users/me`, and clears auth on 401. Registration includes required `name`; login/registration/logout and all protected routes work against the backend. Onboarding loads real classes/curriculum versions from the public curriculum API and persists via `PATCH /users/me`; completion is server-derived and written to MongoDB. Dashboard loads the student profile + real subjects (empty states when no data); profile/account pages load/save permitted fields; exam/results/subscription/notification pages show honest unavailable states (no fake scores). Admin route is blocked for non-admins in both frontend and backend. **Root `pnpm lint`, `pnpm build`, and backend typecheck/tests pass; no frontend test runner exists.** **Frontend completion pass (2026-12-14):** skip-onboarding (per-account local flag; guards accept completed-or-skipped; dashboard resume banner); landing dead-button fixes (feedback `window.alert` → mailto, functional batch chips); honest loading/error/empty states with retry across onboarding/dashboard/profile (no perpetual-loading labels, no error+empty double messages); curriculum browsing screens (`/subjects`, `/subjects/:subjectId` chapters→topics via existing public APIs, dashboard subject cards + sidebar linked); `lang="bn"`. Lint/build green after each group; dev-server route/module smokes 200. Exams/results/subscriptions/notifications remain honest unavailable states (backend modules not built); curriculum screens empty until data is seeded (owner-deferred). All frontend changes uncommitted pending owner approval.
- **Verified 2026-12-13 (Phase 1.1 + shutdown correction):** root `pnpm lint` + `pnpm build` pass; backend `typecheck`, `build`, **22/22 tests** pass (incl. child-process graceful-shutdown tests: SIGINT/SIGTERM → close → cleanup → exit 0, duplicate signals → single cleanup, close failure or cleanup rejection → exit 1, force-timeout → exit 1); clean reinstall from `pnpm install --frozen-lockfile` reproduces a working tree; startup fails fast with clear messages when `MONGODB_URI` missing or MongoDB unreachable; esbuild binary verified working (platform package present, JS API used by tsx/vitest — CLI postinstall intentionally not approved); TypeScript 7.0.2 confirmed as official stable native release, combination with Express 5/Mongoose 9/Vitest 5/tsx verified empirically.
- **Blocked (local dev):** MongoDB is still unreachable from this machine, so **65 DB-integration tests skip** and local live HTTP verification is not claimed. Production Atlas/Render connectivity is a separate owner-managed concern. Use only a test database for `TEST_MONGODB_URI`.
- **Deployment (2026-12-14):** CORS allowlist fix committed/pushed as `6873e7e` and auto-deployed by Render (owner confirmed the Render service source is `Saharier203/Ai-tutor` main in the dashboard). Live-verified: preflights from `http://localhost:5173` and the Vercel origin each return 204 with that single exact `Access-Control-Allow-Origin`; unapproved origins get no grant. `vercel.json` SPA rewrite + committed `.env.production` (`VITE_API_BASE_URL=https://ai-tutor-5ajo.onrender.com/api/v1`) shipped in the same commit. Local dev targets Render via git-ignored `.env.development.local` (Vite precedence: `.env.development.local` > `.env.development` > `.env.local`; `.env.development` unchanged). Remaining manual verification: submit the browser form at `http://localhost:5173/register` and on the deployed Vercel site.
- **Planned:** public landing extraction, real exam/results/subscription/notification modules, password reset, curriculum browsing UI, frontend/e2e tests, payments, AI tutor.
- **TBD decisions:** `strict` tsconfig flag (frontend), refresh-token strategy + browser token delivery (cookie spec gated on same-site deployment) + JWT library + rate-limiter approach (Phase 2 proposals awaiting approval), DB models beyond proposed `User`, payment/notification providers, frontend/e2e test frameworks, route table, esbuild build-script allowlist approval.
