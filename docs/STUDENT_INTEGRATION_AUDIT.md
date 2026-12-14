# PROSTUTI — Student Frontend–Backend Integration Audit

- **Date:** 2026-12-14
- **Code audited:** frontend + backend at commit `7459e57` ("bug fixed ..", which contains commit `6873e7e` CORS deployment plus the frontend completion pass), working tree otherwise clean except this report and a `SESSION_HANDOFF.md` note.
- **Live backend:** `https://ai-tutor-5ajo.onrender.com` (Render, auto-deployed from `7459e57`; backend runtime changes vs `6873e7e` are only the added seed script file).
- **Live frontend:** `https://aitutor-topaz-five.vercel.app` root verified HTTP 200 with `<html lang="bn">` (i.e. the new frontend is deployed). No authenticated browser session was used by the auditor.
- **Constraints honored:** no production accounts created, no production data written/modified/deleted, no credentials printed, no commits/pushes, no fixes applied. Live tests were read-only or deliberately-invalid requests. One apparent anomaly (login probes returning HTTP 500 via PowerShell→`curl.exe` argument mangling of JSON quotes) was investigated and disproven with correctly-encoded requests — see §F.
- **Status scale:** PASS = complete integration verified including persistence where applicable · PARTIAL = some integration exists but parts are incomplete/unverified · MOCK = mock/hardcoded/browser-only data · NOT CONNECTED = no working backend integration · BLOCKED = cannot verify because a dependency/environment is unavailable. PASS is never awarded for route/service existence alone.

## A. Executive Summary

- **Overall:** the implemented slice (auth, profile/onboarding, curriculum reads, dashboard shell, curriculum browsing) is genuinely wired frontend→API→backend→MongoDB with correct contracts, validation, and authorization. The exam/results loop and several account utilities do not exist yet and are presented honestly as unavailable. The single largest blocker is **data, not code**: the production database contains **zero curriculum records**, so no student can complete onboarding or see any subject.
- **Student-facing features audited:** 25
- **PASS (fully connected, verified):** 1 — class list read (live 200 verified end-to-end).
- **PARTIAL:** 13 — registration, login, logout, session persistence/expiry, curriculum-version selection, dashboard, subjects list, chapters, topics, profile editing, account settings, support, navigation/guards/authorization. (Implemented and code-traced; live error/empty paths verified; **persistence/success-path verification is incomplete** because the 65 DB integration tests cannot run without a test MongoDB and the agent created no live accounts.)
- **BLOCKED:** 2 — onboarding completion save, study-goals/exam-target fields (same `PATCH /users/me` path; code complete, but verification is blocked by the missing test database and by the absence of any class/version data to complete onboarding against).
- **MOCK (frontend-only/static, by design or legacy):** 3 — landing marketing + AI-tutor demo, exam-short book previews, skip-onboarding browser flag.
- **NOT CONNECTED:** 6 — exam creation/participation, MCQ/timer/answer submission, results/performance history, notifications, subscription/payment, password reset.
- **Tests:** backend 82 passed / 65 skipped (DB suites) / 0 failed; backend typecheck pass; frontend lint pass (warnings only); frontend build pass; 22 live read-only probes executed (see §F) — all behaved per contract after correcting one test-harness artifact.
- **P0 issues found:** none.
- **Top blockers:** (1) empty production curriculum data blocks onboarding completion for every new student; (2) the entire exam→results loop has no backend; (3) persistence has never been executed against a real database by an automated test run from this machine (suites skip).

## B. Feature-by-Feature Integration Matrix

| Feature | Frontend | API Service | Backend Route | Database Persistence | Test Result | Status |
|---|---|---|---|---|---|---|
| Registration | `RegisterPage` → `AuthProvider.register` | `registerStudentApi` (`authService.ts`) → `POST /auth/register` | `auth.controller/service`, strict Zod, role forced `student` | `User` (scrypt hash, `select:false`) — code-traced; DB tests written but skipped | Live invalid-input probes 400 ✓; owner live registration succeeded; agent persistence test blocked (no test DB) | PARTIAL |
| Login | `LoginPage` → `AuthProvider.login` | `loginStudentApi` → `POST /auth/login` (rate-limited 10/15 min) | `auth.service.login` (generic 401, HS256 token with only `sub/iat/exp`) | Reads `User`; issues stateless JWT | Live: unknown user 401 ✓, malformed 400 ✓; success owner-observed only | PARTIAL |
| Logout | Header/account buttons → `AuthProvider.logout` | none (client discards session) | `POST /auth/logout` deferred by design | Token removed from `localStorage` only; JWT remains valid until expiry (≤15 min) | Code-traced; owner flows | PARTIAL |
| Session persistence & expiry | `authSession.ts` (expiring Bearer in `localStorage`), restore via `GET /users/me`, 401 event clears | `getMe` | `requireAuth`: HS256-pinned verify + DB reload of user/role by `sub` | Session (token+expiry) browser-only; profile server-side | Token primitives covered by always-on unit tests; live bad-token 401 ✓; good-token restore not agent-executed (no test account) | PARTIAL |
| Onboarding completion save | `OnboardingPage` 4 steps → `updateProfile({onboarding})` | `updateMe` → `PATCH /users/me` | `users.service.updateProfile`: active class/version + ownership checks, server-derived `completed` | `User` onboarding fields in MongoDB (code-traced) | DB tests written (completion, mismatch, class-change) but **skipped**; live completion impossible (no classes exist) | BLOCKED |
| Class selection list | `ClassStep`, `DashboardPage`, `ProfilePage` | `listClasses` → `GET /curriculum/classes?limit=100` (public) | `curriculum.routes` → list service (active-only, paginated) | `classes` collection (empty in prod) | **Live 200 with correct envelope verified by auditor** | PASS |
| Curriculum-version selection | `ClassStep` (depends on class), dashboard/profile labels | `listCurriculumVersions` → `GET /curriculum/classes/:id/curriculum-versions` (public) | list service scoped to class | `curriculumversions` (empty in prod) | Live fake-id → 404 "Class not found" ✓; success-with-data path unverifiable (no data, no test DB) | PARTIAL |
| Student dashboard | `DashboardPage` (profile tiles, subjects grid, honest exam/performance placeholders, skipped-onboarding banner) | `getMe` state + curriculum lists above | users + curriculum modules | Profile/onboarding from Mongo; exams/results none | Build/lint ✓; shape code-traced; populated rendering unverifiable without data | PARTIAL |
| Subjects list | `SubjectsPage` + dashboard cards (now links) | `listSubjects(classId, versionId)` → `GET /curriculum/subjects?...` (public) | list service with parent-pair checks | `subjects` (empty in prod) | Live fake-parent 404 ✓; populated path unverifiable | PARTIAL |
| Chapters | `SubjectDetailPage` chapter list | `listChapters` → `GET /curriculum/subjects/:id/chapters` (public) | list service, parent must be visible | `chapters` (empty in prod) | Live fake-subject 404 ✓; populated path unverifiable | PARTIAL |
| Topics | Expandable chapter panels in `SubjectDetailPage` (lazy fetch) | `listTopics` → `GET /curriculum/chapters/:id/topics` (public) | list service, parent must be visible | `topics` (empty in prod; names/order only — no content model) | Live fake-chapter 404 ✓; populated path unverifiable | PARTIAL |
| Exam creation / participation | `NewExamPage` (`ModuleUnavailablePage`) | none | **no route (live `GET /exams/new` → 404 Route not found)** | none | Honest unavailable UI verified in code | NOT CONNECTED |
| MCQ questions, timer, answer submission | none (no exam-taking UI) | none | no questions/exams/submissions modules | none | — | NOT CONNECTED |
| Results & performance history | `ResultsPage`, `AnswerSheetsPage`, `PerformancePage`, dashboard cards (all honest unavailable) | none | no grading/results routes | none | Honest unavailable UI verified in code | NOT CONNECTED |
| Profile editing (name) | `ProfilePage` form | `updateMe({name})` → `PATCH /users/me` | strict schema (2–100 chars), self-only via token `sub` | `User.name` in Mongo (code-traced) | Live no-token PATCH 401 ✓; persistence test skipped (DB) | PARTIAL |
| Account settings | `AccountSettingsPage` (session card + logout; password-change explanation) | logout only | password-change API **does not exist** (stated honestly on the page) | session browser-only | Code-traced | PARTIAL |
| Daily study goals / time / exam target | Onboarding `GoalStep`/`ExamStep`, profile display | same `PATCH /users/me` onboarding object | `users.validation` (dailyMinutes 15–1440; targetGpa enum; goalIds: any ≤10 strings ≤50 chars — **no server enum**) | `User` fields in Mongo (code-traced) | DB tests skipped; completion blocked by missing classes | BLOCKED |
| Notifications | `NotificationsPage` (honest unavailable) | none | no module/route | none | Honest unavailable UI | NOT CONNECTED |
| Subscription / payment | `SubscriptionPage` (honest unavailable) | none | no module/route | none | Honest unavailable UI | NOT CONNECTED |
| Support | `SupportPage` + landing mailto links | none (mailto) | no ticket system (stated on page) | none (email client) | Links verified in code | PARTIAL |
| Navigation, route guards, authorization | `AppRouter` + `RouteGuards` + `StudentLayout` nav; skip-aware guards | Bearer via `apiClient` when token passed | `requireAuth` (DB role reload) + `requireRole('staff','admin')` on writes/`includeInactive` | roles in Mongo `User.role` | Live: no-token/bad-token 401 ✓, anon `includeInactive=true` 401 ✓, anon curriculum write 401 ✓; role-403 DB tests skipped | PARTIAL |
| Landing marketing + AI tutor demo | `src/App.tsx` (hero, subjects, features, books, FAQ; tutor demo with canned exchange, labelled sample) | none (by design) | — | none (static) | Build/smoke ✓ | MOCK |
| Exam-short books | Landing `ExamBooks` preview cards (static) | none | no books module/route | none | Static only | MOCK |
| Password reset | no link/page (login page has none) | none | no endpoint | none | — | NOT CONNECTED |
| Skip onboarding | "এখনই এড়িয়ে যান" button (`OnboardingPage`), guards, dashboard banner | none (local flag) | none (server state unchanged; completion still server-derived) | browser-only `localStorage` key per user id | Code-traced + build ✓; owner browser click not yet observed by auditor | MOCK |

## C. API Mapping (frontend → backend, as implemented)

All real HTTP calls go through `apiRequest` (`src/services/apiClient.ts`): base `VITE_API_BASE_URL` (dev: Render via git-ignored `.env.development.local`; production build: Render via committed `.env.production`; fallback `http://localhost:5000/api/v1`), JSON envelope `{success,data|error.message}`, `Authorization: Bearer` only when a service passes the token, any fetch rejection → `ApiError(status 0)` with the original error discarded. No other `fetch` exists in `src/` (verified by inspection); legacy `mock*` services make no network calls and are unused.

| Frontend function (file) | Method & path | Auth | Backend handler → model | Response used by UI |
|---|---|---|---|---|
| `registerStudentApi` (`authService.ts:9`) | `POST /auth/register` `{name,email,password}` | none; rate-limit 5/15 min/IP | `handleRegister` → strict Zod → `User.create` (role forced `student`) | `201 PublicUser` (no token); UI then logs in |
| `loginStudentApi` (`authService.ts:16`) | `POST /auth/login` `{email,password}` | none; rate-limit 10/15 min/IP | `handleLogin` → generic 401 on unknown/wrong → `signAccessToken` (HS256, `sub/iat/exp`) | `200 {accessToken,tokenType,expiresIn,user}`; UI stores expiring session, then `GET /me` |
| `getMe` (`userService.ts:4`) | `GET /users/me` | Bearer required | `requireAuth` (DB reload) → `getProfile` | `StudentProfile` (nested onboarding) |
| `updateMe` (`userService.ts:8`) | `PATCH /users/me` `{name?, onboarding?}` | Bearer required | strict schema (rejects `email`/`role`/unknown); active+ownership checks; server-derived completion | updated `StudentProfile` |
| `listClasses` (`curriculumService.ts:9`) | `GET /curriculum/classes?limit=100` | public (active-only) | list service, `{order,_id}` sort, pagination envelope | `Paginated<ClassRecord>` |
| `listCurriculumVersions` | `GET /curriculum/classes/:classId/curriculum-versions?limit=100` | public | scoped to class; 404 if class missing/inactive | `Paginated<CurriculumVersionRecord>` |
| `listSubjects` | `GET /curriculum/subjects?classId=&curriculumVersionId=&limit=100` | public | pair-scoped list | `Paginated<SubjectRecord>` |
| `listChapters` | `GET /curriculum/subjects/:subjectId/chapters?limit=100` | public | parent-visible check then list | `Paginated<ChapterRecord>` |
| `listTopics` | `GET /curriculum/chapters/:chapterId/topics?limit=100` | public | parent-visible check then list | `Paginated<TopicRecord>` |
| — (logout) | none | — | deferred by design | client discards token |
| — (exams/results/notifications/subscriptions/support-tickets/password-reset/AI/books) | none exist | — | no modules/routes (live `GET /exams/new` → 404 verified) | honest unavailable pages |

Payload/type alignment verified field-by-field for the calls above (frontend types in `src/types/auth.ts`, `src/types/profile.ts` match backend public serializers `PublicUser`, `PublicProfile/PublicOnboarding`, `toPublicClass/Version/Subject/Chapter/Topic`). One asymmetry is handled correctly by design: login returns a flattened `user.onboardingCompleted`, but the UI ignores it for state and re-fetches `GET /users/me` (nested profile) after login/register.

## D. Database Persistence

**Stored in MongoDB (models exist):**
- `users`: name, email (unique, lowercased), `passwordHash` (`select:false`, scrypt), role (`student|staff|admin`, default student), onboarding fields (`class`, `curriculumVersion` refs, `goalIds[]`, `dailyMinutes`, `examName/Year/Date`, `targetGpa` enum, `onboardingCompleted[At]`), timestamps.
- `classes`, `curriculumversions`, `subjects`, `chapters`, `topics`: uniform `name/nameBn/order/isActive/timestamps` + single parent ref; case-insensitive unique names per scope (collation indexes); soft deactivation only (no DELETE anywhere). **All five collections are empty in the production database** (verified: classes `total:0` live).

**Browser-only (`localStorage`, via `src/utils/storage.ts` only):**
- Session: `{accessToken, tokenType, expiresAt}` (`prostuti.auth.session.v1`); expiry checked on read; server `exp` is authoritative (15-min TTL default).
- Skip-onboarding flag per user id (`prostuti:onboarding-skipped:<id>`) — UX state only, no authorization effect server-side.
- Legacy mock services also used `localStorage` (demo profile) but are **not imported** by the real flow.

**Not implemented / not persisted:** passwords (never stored client-side; only scrypt hashes server-side), exams/questions/submission answers, results/scores, notifications, subscriptions/payments, support tickets, password-reset tokens, email-change verification, topic content/body, book content, AI conversations. Frontend state for all of these is either absent or an honest unavailable message — nothing fake is persisted or presented as saved.

## E. Security and Authorization

Verified by code trace + live probes (§F), consistent with `docs/security/SECURITY_GUIDELINES.md`:

- **Authentication:** HS256 pinned; tokens carry only `sub/iat/exp` (no role claim, no PII); `requireAuth` reloads the user (and current DB role) on every request, so role changes/revocations take effect immediately; malformed/expired/bad-signature all return one generic 401; missing header returns a distinct generic 401. `JWT_SECRET` ≥32 chars enforced at startup, never echoed.
- **Registration hardening:** strict schema — live probe with injected `"role":"admin"` → `400 Unexpected field: role`; server forces `role:"student"`; duplicate email (incl. case/whitespace variants, unique-index race) → 409.
- **Login hardening:** unknown email and wrong password return the identical generic 401 (live-verified); per-IP rate limits (register 5, login 10 per 15 min, in-memory); passwords ≥8 at registration (login accepts any non-empty, correct asymmetry).
- **Ownership:** profile read/write are token-subject-only (`GET/PATCH /users/me` take no id input); `PATCH` strict schema rejects `email` and any unknown field; onboarding validates active class/version and version-belongs-to-class (400s), clears version on class change, and derives completion server-side — the client cannot set `completed`.
- **Role restrictions:** curriculum writes and `includeInactive=true` require staff/admin behind `requireAuth` (live anon → 401 verified; student 403 covered by written DB tests, skipped locally); public reads are active-only with 404 for missing/inactive parents (no cross-parent leakage).
- **Skip-onboarding flag:** browser-only UX bypass around a *frontend* guard; it grants no API privileges (the APIs it unlocks are public reads or the user's own profile), but future protected modules must enforce completion/authorization server-side, not from this flag.
- **Residual risks (documented tradeoffs, not new findings):** Bearer token in `localStorage` is XSS-readable (accepted Option A; cookie spec exists unapproved); logout does not revoke the JWT server-side (valid ≤15 min after logout); no refresh/revocation design yet; in-memory rate limits reset on restart and are per-instance; live `GET /health` reports `environment:"development"` on Render (config hygiene, see G-P2).

## F. Test Evidence

Environments are kept separate. **Local automated** = this machine, no database writes (no local MongoDB exists: port 27017 closed, no `mongod` process/binary; `backend/.env` points at an Atlas SRV cluster which was **not** used for tests and must not be treated as an isolated test DB). **Live read-only** = production Render, invalid/anonymous requests only. **Owner-observed** = flows the owner performed in the browser during 2026-12-14 development (register → onboarding screen; dashboard after skip implementation not yet observed by auditor).

| # | What was tested | Environment | Expected | Actual | Result | Source |
|---|---|---|---|---|---|---|
| 1 | Backend typecheck (src + tests) | Local automated | exit 0 | exit 0 | ✅ Pass | `pnpm --filter prostuti-backend typecheck` |
| 2 | Backend test suite (13 files) | Local automated | all runnable pass; DB suites skip w/o Mongo | **82 passed, 65 skipped, 0 failed** (147 total) | ✅ Pass (skips = blocked, see #3) | `backend/tests/*.test.ts` (Vitest) |
| 3 | DB integration suites: register/login/me/PATCH/onboarding persistence; curriculum CRUD/roles/collation/`includeInactive` | Local, **not run** | Execute against isolated `*_test` DB | Skipped: no local MongoDB; only configured URI is a shared Atlas cluster (unsafe to guess/use as test DB) | ⛔ Blocked | `auth.db.test.ts`, `curriculum.db.test.ts`, `tests/helpers/mongodb-guard.ts`; `TESTING_GUIDELINES.md` |
| 4 | CORS allowlist + env parsing unit/integration (in-process) | Local automated | exact single-origin reflection; denial w/o grant | Included in #2 (cors/env suites pass) | ✅ Pass | `backend/tests/cors.test.ts`, `env.test.ts` |
| 5 | Frontend lint + build | Local automated | exit 0 | exit 0 (warnings only, pre-existing patterns) | ✅ Pass | `pnpm lint`, `pnpm build` |
| 6 | Dev-server route/module smoke (`/register`, `/subjects`, new curriculum modules, router) | Local dev server | HTTP 200 | 200 ×5 | ✅ Pass | Vite dev (previous pass, same HEAD code; build re-verified in #5) |
| 7 | `GET /api/v1/health` | Live read-only | 200 + db state | 200 `status:ok, database:connected, environment:development` | ✅ Pass (note env value, G-P2) | live probe |
| 8 | `GET /curriculum/classes?limit=100` | Live read-only | 200 envelope | 200, `items:[], total:0` | ✅ Pass (proves empty prod data) | live probe |
| 9 | Versions/subjects/chapters/topics with fake valid ObjectIds | Live read-only | 404 parent-not-found envelope | 404 ×4 with correct messages | ✅ Pass (routes wired; populated paths unverifiable) | live probes |
| 10 | `GET /curriculum/classes?includeInactive=true` anonymous | Live read-only | 401 before query | 401 `Authentication required` | ✅ Pass | live probe |
| 11 | `GET /users/me` no token / bad token | Live read-only | 401 generic | 401 / 401 correct messages | ✅ Pass | live probes |
| 12 | `PATCH /users/me` no token (invalid payload, no write) | Live read-only | 401 | 401 `Authentication required` | ✅ Pass | live probe |
| 13 | `POST /curriculum/classes` no token (invalid intent, no write) | Live read-only | 401 | 401 `Authentication required` | ✅ Pass | live probe |
| 14 | `POST /auth/login` unknown user (proper JSON via Python) | Live read-only | generic 401 | 401 `Invalid email or password` | ✅ Pass | live probe |
| 15 | `POST /auth/login` malformed email / empty body | Live read-only | 400 field message | 400 ×2 correct messages | ✅ Pass | live probes |
| 16 | `POST /auth/register` `{}` and `{…, "role":"admin"}` | Live read-only (invalid only) | 400 validation / unexpected-field | 400 `name is required`; 400 `Unexpected field: role` | ✅ Pass (no account created) | live probes |
| 17 | CORS preflights (localhost + Vercel origins, register endpoint) | Live read-only | 204 + single exact ACAO | 204 + exact single origin each | ✅ Pass | live probes (also first observed 2026-12-14 post-deploy) |
| 18 | Login probes returned 500 via PowerShell→curl.exe | Live, harness artifact | — | 500 on JSON-with-inner-quotes payloads; 400 on `{}`. Root cause: PS 5.1 native-argument quote mangling producing invalid JSON; re-tested correctly (#14/#15) | ✅ Explained — **not** a backend bug | auditor investigation |
| 19 | `GET /exams/new` (nonexistent module) | Live read-only | 404 | 404 `Route not found` | ✅ Pass (absence proven) | live probe |
| 20 | Seed script safety (`--dry-run`; invalid URI; wrong confirm) | Local, no DB | prints records / aborts pre-connect | dry-run exit 0 no connection; aborts exit 1 | ✅ Pass (script **not run** agai
...[truncated 11083 chars]