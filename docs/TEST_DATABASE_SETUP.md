# Test Database Setup — Isolated Demo/Test MongoDB

> Status: **not yet provisioned on the development machine (verified 2026-12-14).**
> No demo seeding may run until an isolated test database exists and is confirmed
> per the rules below. Written during the demo-seed inspection; no data was written.

## Why isolation is mandatory

- The production backend (Render) and the local `backend/.env` both point at MongoDB
  Atlas infrastructure. Demo/test writes must **never** touch production data.
- The backend test suites (`auth.db.test.ts`, `curriculum.db.test.ts`) **drop** the
  database they connect to. Their shared guard (`backend/tests/helpers/mongodb-guard.ts`)
  already refuses any URI whose parsed database name does not contain `test`.
- A demo seed is held to the same standard: dedicated database, explicit name
  confirmation, credentials never printed or committed.

## Current machine state (verified 2026-12-14)

| Check | Result |
|---|---|
| `TEST_MONGODB_URI` in shell env / `backend/.env` / `backend/.env.example` | **not set anywhere** (test suites fall back to `mongodb://127.0.0.1:27017/prostuti_test`) |
| TCP 127.0.0.1:27017 | refused — nothing listening |
| `mongod` binary / process | not on `PATH`, not running |
| Docker | not on `PATH` |
| `backend/.env` `MONGODB_URI` (redacted) | `mongodb+srv://…@cluster0.9funjm8.mongodb.net`, credentials present, **no database name in URI path** — a shared Atlas cluster. **Rejected for testing/demo use**: not isolated, and ambiguous default database. |
| Demo account `ss@gmail.com` in an isolated test DB | **cannot exist / be queried — no test DB exists.** (The account exists in production, owner-observed; production must not be used for this task.) |

## Provisioning options (owner chooses; pick ONE)

### Option A — Separate Atlas test database (owner decision, 2026-12-14)

Use MongoDB Atlas with a **separate test database and separate test credentials**.
Strongest form: a **separate cluster** (free M0 tier is enough). A separate database
on the same cluster is acceptable only with a dedicated test user (below) — the demo
guard rejects reuse of the production username on the production host either way.

Atlas steps (manual, in the Atlas UI — never share the resulting URI in chat/commits):

1. Create a new cluster (M0 free tier suffices) in a **separate Atlas project** if
   possible; note its SRV host. Do not add the test cluster anywhere near production
   credentials/config.
2. **Database Access → Add New Database User**: create a dedicated test user
   (e.g. `prostuti_tester`) with a strong generated password and role
   `readWrite` scoped to the test databases only. Never reuse the production user.
3. **Network Access**: allow only your current IP (do not use `0.0.0.0/0` longer than
   a provisioning session).
4. **Databases → Browse Collections → Add My Own Data**: create database
   `prostuti_demo_test` (demo) — suites derive their own disposable databases from
   `TEST_MONGODB_URI` (see below), so no manual creation is needed for those.
5. Copy the SRV connection string for the test user and put the database name
   explicitly in the path, e.g. `mongodb+srv://<test-user>:<password>@<test-cluster-host>/prostuti_demo_test`.
   Store it **only** in git-ignored local env files (`backend/.env.demo-test` for demo
   backend + demo scripts; `TEST_MONGODB_URI` in `backend/.env` for suites — see below) —
   never in source code, docs, chat, or shell history on shared machines. **Never set
   `MONGODB_URI` in a shell**: the demo backend loads its dedicated env file instead
   (next section), so no terminal state can leak into normal dev/prod workflows.

### Option B — Local MongoDB (full isolation, no cloud)

Install MongoDB Community locally, or run a throwaway container (`mongo:7`) bound to
127.0.0.1:27017 if Docker is installed. Databases: `prostuti_test` (suites) and
`prostuti_demo_test` (demo) — every parsed name must contain `test`.

## Environment wiring (when a test DB exists)

Never commit real URIs/secrets. `backend/.env` (git-ignored) may hold local values;
shell variables take precedence over `.env` (dotenv does not override existing vars).

### The two test URIs — keep them on DIFFERENT databases

| Variable | Used by | Database (example) | Behavior |
|---|---|---|---|
| `TEST_MONGODB_URI` | backend Vitest DB suites only (`auth.db.test.ts`, `curriculum.db.test.ts`) | `prostuti_test` (curriculum suite derives `prostuti_test_curriculum`) | Suites **drop** these databases on every run. Disposable. Guard: parsed DB name must contain `test`. |
| `DEMO_SEED_MONGODB_URI` | demo seed/cleanup scripts only | `prostuti_demo_test` | Demo data **persists** here across runs (idempotent seed). Guard: name must contain `test`, production host+username reuse rejected, explicit confirmation required. |

Never point `TEST_MONGODB_URI` at the demo database (the suites would drop your demo
data), and never point the demo scripts at a suites database. Both URIs may share the
same Atlas **test cluster** (Option A) with the dedicated test user, but must name
different databases. The demo guard enforces this in code: it rejects
`prostuti_test` / `prostuti_test_curriculum` and any database named by
`TEST_MONGODB_URI` (or its `_curriculum` derivative).

Configuration is **file-based per purpose** — no shell `MONGODB_URI` is ever set, so
demo work cannot leak into normal development or production workflows:

- `backend/.env` (existing, git-ignored) — add **only** the suites key:
  `TEST_MONGODB_URI=mongodb+srv://<test-user>:<password>@<test-cluster-host>/prostuti_test`
  Its existing production `MONGODB_URI` stays untouched and is never used by demo scripts.
- `backend/.env.demo-test` (**new local file, git-ignored by the `.env.*` rule**) —
  the complete demo backend + demo-script configuration:

```dotenv
MONGODB_URI=mongodb+srv://<test-user>:<password>@<test-cluster-host>/prostuti_demo_test
DEMO_SEED_MONGODB_URI=mongodb+srv://<test-user>:<password>@<test-cluster-host>/prostuti_demo_test
PROSTUTI_EXPECTED_DB_NAME=prostuti_demo_test
JWT_SECRET=<test-only secret, >= 32 chars, generated locally, never committed>
CORS_ORIGIN=http://localhost:5173
JWT_ACCESS_TTL=900
PORT=5000
NODE_ENV=development
```

`backend/src/config/env.ts` enforces `PROSTUTI_EXPECTED_DB_NAME` at startup
(`assertExpectedDbName`): if the demo file's `MONGODB_URI` ever names a different
database, the backend **refuses to start** with a credential-free error.

### Running suites / local demo backend

```powershell
# Suites — use TEST_MONGODB_URI from backend/.env (disposable prostuti_test only).
corepack pnpm --filter prostuti-backend test   # DB suites execute instead of skipping

# Demo backend — dedicated terminal; loads ONLY backend/.env.demo-test via
# DOTENV_CONFIG_PATH (verified supported by the installed dotenv: plain
# dotenv.config() honors it). backend/.env and shell MONGODB_URI are never touched.
$env:DOTENV_CONFIG_PATH = ".env.demo-test"
corepack pnpm --filter prostuti-backend dev    # local API on :5000 against prostuti_demo_test ONLY

# Demo seed/cleanup — same dedicated-terminal pattern, run from backend/:
corepack pnpm exec tsx src/scripts/seed-demo-student.ts --dry-run
corepack pnpm exec tsx src/scripts/seed-demo-student.ts   # type: prostuti_demo_test
corepack pnpm exec tsx src/scripts/cleanup-demo-data.ts --dry-run
corepack pnpm exec tsx src/scripts/cleanup-demo-data.ts   # type: prostuti_demo_test
```

Rules:

- Parsed database name **must contain `test`**; scripts refuse otherwise and refuse
  production host+username reuse, **except** the intended single-file demo config
  where `MONGODB_URI` already names the identical `*_test` database (implemented in
  `backend/src/scripts/demo-db-guard.ts`, mirroring `tests/helpers/mongodb-guard.ts`).
- Demo scripts read **only** `DEMO_SEED_MONGODB_URI` — there is intentionally no
  fallback to `MONGODB_URI` (which demo scripts read solely to detect reuse).
- The backend test suites read **only** `TEST_MONGODB_URI` (verified: no suite reads
  `MONGODB_URI`); their databases are disposable and dropped by design — never the demo DB.
- The demo student's password is supplied at verification time via an env var
  (e.g. `DEMO_STUDENT_PASSWORD`), never stored in the seed script, never logged.
- Logs may show only protocol/host/database name — never credentials.
- Frontend for API verification: dev server must target the local test backend.
  Use a **dedicated frontend terminal** with the frontend-only shell variable
  `$env:VITE_API_BASE_URL = "http://localhost:5000/api/v1"` (cannot affect any backend
  or production config), and close that terminal afterward. Do not edit committed
  env files or `.env.development.local` for this.

## Registering the demo student (owner step — scripts never create accounts)

The seed scripts require `ss@gmail.com` to **already exist in the demo test DB**.
Register it yourself against the local test backend:

1. Start the backend in a dedicated terminal with
   `$env:DOTENV_CONFIG_PATH = ".env.demo-test"` (see above). Verify it started:
   if the demo file's database name were wrong, startup fails immediately with
   `Refusing to start: configured database is "…" but PROSTUTI_EXPECTED_DB_NAME is "prostuti_demo_test"`.
   `backend/.env` (production Atlas) is not loaded in this mode at all.
2. Start the frontend for this session only:
   `$env:VITE_API_BASE_URL="http://localhost:5000/api/v1"; corepack pnpm dev`
   (shell env outranks `.env.development.local`; do not edit committed env files).
3. Open `http://localhost:5173/register`, register `ss@gmail.com` with a
   test-only password of your choosing, and stop at onboarding (do not complete
   onboarding manually — the seed applies the demo onboarding values).
   Equivalent API form (PowerShell, password typed locally, never committed):
   `Invoke-RestMethod -Method POST http://localhost:5000/api/v1/auth/register -ContentType application/json -Body '{"name":"Demo Student","email":"ss@gmail.com","password":"<chosen-locally>"}'`
4. Keep the chosen password only in your shell for the verification step
   (`$env:DEMO_STUDENT_PASSWORD = "..."`); never write it to any file in the repo.

## Existing-database mode (owner-approved exception, 2026-12-14)

The owner directed/demo-approved seeding the **existing application database**
(`biswasit`, on the existing Atlas cluster) instead of creating the isolated test
database above. The isolated workflow remains the preferred path for suites and
general testing; this mode exists only for demo records on the existing DB.
APIs/suites guards are unchanged — the test-DB demo scripts still refuse `biswasit`.

Local-connection constraints discovered 2026-12-14 (owner machine):

- Node SRV resolution fails (`querySrv EBADRESP`) from this machine, while Windows
  DNS resolves the cluster SRV/TXT records. Use a **direct-host** URI
  (`mongodb://<user>:<pw>@<shard-hosts>/biswasit?replicaSet=<from-TXT>&authSource=admin&tls=true`,
  as shown in Atlas "Connect → Drivers" standard form) in the local env file.
- The credentials then present in `backend/.env` were **rejected (`bad auth`)** on
  direct connections. Before any existing-db run, refresh the Atlas password if
  needed and store the working URI **only** in git-ignored
  `backend/.env.demo-existing` (`EXISTING_DB_DEMO_URI=…`) — never commit or share it.

Guard (`backend/src/scripts/existing-db-guard.ts`): `EXISTING_DB_DEMO_URI` only (no
fallback), parsed DB name must be **exactly `biswasit`**, typed/`EXISTING_DB_CONFIRM_DB`
confirmation before connecting, live `connection.name === "biswasit"` re-verified
before writes, redacted logs. Script `seed-existing-demo.ts` reuses the demo
constants and create-only logic, inspects counts/student state before writing, and
aborts without writes if the student is missing or onboarding is non-demo.

```powershell
# From backend/, after preparing backend/.env.demo-existing (owner local file):
$env:DOTENV_CONFIG_PATH = ".env.demo-existing"
corepack pnpm exec tsx src/scripts/seed-existing-demo.ts --dry-run
corepack pnpm exec tsx src/scripts/seed-existing-demo.ts   # type: biswasit
```

No existing-db cleanup script exists yet: `cleanup-demo-data.ts` remains bound to the
isolated test DB (its guard rejects `biswasit`). Later removal requires either a
separately approved existing-db cleanup or future admin functionality — the backend
currently has **no admin module** (no DELETE routes, no demo-marker query, no
onboarding reset; frontend admin page is an unavailable placeholder). Demo records
are identifiable only by scoped names/parent chain + `Demo:` prefixes.

## Demo seed/cleanup scripts (implemented, UNEXECUTED — pending isolated DB + demo account)

Scripts (prepared 2026-12-14 for owner review; not yet run against any database):

- `backend/src/scripts/demo-db-guard.ts` — shared pre-connection guard:
  `DEMO_SEED_MONGODB_URI` required (no `MONGODB_URI` fallback), parsed DB name must
  contain `test`, suites databases (`prostuti_test`, `prostuti_test_curriculum`, and
  anything derived from `TEST_MONGODB_URI`) rejected, production host+username reuse
  rejected (except the intended identical demo-test file config), typed/env
  confirmation (`DEMO_SEED_CONFIRM_DB` / `DEMO_CLEANUP_CONFIRM_DB`), credential redaction.
- `backend/src/config/env.ts` — `PROSTUTI_EXPECTED_DB_NAME` startup assertion
  (see Environment wiring) + dedicated-file loading via `DOTENV_CONFIG_PATH`.
- `backend/src/scripts/demo-data.ts` — exact demo constants (Class 9
  `নবম শ্রেণি`, `NCTB 2026`, Mathematics/Physics/Chemistry, 2 `Demo:` chapters
  per subject, 2 `Demo:` topics per chapter, onboarding values:
  goals `daily-habit`+`board-prep`, 60 min/day, `SSC পরীক্ষা` 2027, GPA `5.00`).
- `backend/src/scripts/seed-demo-student.ts` — seed (see contract below).
- `backend/src/scripts/cleanup-demo-data.ts` — scoped cleanup (see contract below).
- `backend/src/scripts/existing-db-guard.ts` + `seed-existing-demo.ts` — existing-DB
  variant above (owner-approved exception; unexecuted pending credential fix + go-ahead).

- **Preconditions (abort without writes unless all hold):** `DEMO_SEED_MONGODB_URI`
  set; URI parses with explicit DB name containing `test`; typed/env confirmation
  matches that DB name; demo student found by email `ss@gmail.com`
  (seed does **not** create accounts — owner registers the demo account against the
  test backend first); student's onboarding is still untouched (no class/version set)
  or already points at the demo class/version — otherwise abort and report.
- **Creates only what's missing (idempotent, collation-aware, race-safe):**
  Class 9 (`Class 9` / `নবম শ্রেণি`) → version `NCTB 2026` (`এনসিটিবি ২০২৬`) →
  subjects Mathematics/Physics/Chemistry → two chapters each with `Demo:`-prefixed,
  clearly fictional names → two topics each, same marking. Existing records (any
  field, incl. `isActive`) are skipped, never modified or reactivated.
- **Student profile:** sets only onboarding fields (`class`, `curriculumVersion`,
  `goalIds: ["daily-habit","board-prep"]`, `dailyMinutes: 60`,
  `examName: "SSC পরীক্ষা"`, `examYear: 2027`, `examDate: null`, `targetGpa: "5.00"`,
  completion derived exactly as `users.service` does). `name/email/role/passwordHash`
  are never read for writing and never modified.
- **Cleanup (`cleanup-demo-data.ts`, same guard + confirmation):** deletes only
  demo-marked topics→chapters→subjects→version (child-first, scoped by collected IDs
  under the demo chain — no `dropDatabase` anywhere in the scripts), and resets the
  student's onboarding fields only if they still point at the demo class/version.
  The demo Class record and the student account itself are never deleted. Dry-run
  prints the exact plan first (no connection, no writes).
- **Verification (actual APIs, local test backend):** login as demo student →
  `GET /users/me` (onboarding completed) → subjects/chapters/topics endpoints →
  dashboard data endpoints → logout + re-login persistence check. Exam/MCQ/results/
  notifications/subscriptions have **no backend modules** (see
  `STUDENT_INTEGRATION_AUDIT.md`) and cannot be seeded or verified.

## Related documents

- `docs/STUDENT_INTEGRATION_AUDIT.md` — feature/integration status per module.
- `docs/development/TESTING_GUIDELINES.md` — test-suite guard rules and `TEST_MONGODB_URI`.
- `backend/src/scripts/seed-curriculum.ts` — production curriculum seed (separate;
  owner-run, unrun; do not confuse with the proposed demo seed above).
