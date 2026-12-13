# Testing Guidelines

> Status: **backend test runner installed (Vitest + Supertest, approved 2026-12-13); frontend/e2e runners still TBD — do not add test dependencies without approval.**

## Current verification (in effect)

| Check | Command | Notes |
|---|---|---|
| Type check + build | `pnpm build` (`tsc -b && vite build`) | must pass before reporting work complete |
| Lint | `pnpm lint` (oxlint) | config: `.oxlintrc.json` |
| Manual render | `pnpm dev` | visual check against `design-reference/design_refrence.html` |
| Backend typecheck | `pnpm --filter prostuti-backend typecheck` | `tsc` for `src/` and `tests/` |
| Backend tests | `pnpm --filter prostuti-backend test` | `vitest run` — **134 tests total** (Phase 1: health, 404/error envelope, env validation, error handler, graceful shutdown incl. child-process signals and exit-code contract; Phase 2.1: password hashing, tokens, rate limiting, auth DB integration; Phase 3.1.2: curriculum validation unit tests + curriculum DB integration). **DB-dependent suites skip (61 tests: 20 auth + 41 curriculum) when MongoDB is unavailable** — see env vars below; skipped ≠ passed |

There is no CI configuration yet (`TBD`).

## Environment variables used by tests

- **`TEST_MONGODB_URI` (optional, Phase 2.1):** connection string for the DB integration suites (`tests/auth.db.test.ts`, `tests/curriculum.db.test.ts`). Default: `mongodb://127.0.0.1:27017/prostuti_test`. Both suites **drop** the database they connect to, so the shared safety guard (`tests/helpers/mongodb-guard.ts`) **parses the URI** (protocol must be `mongodb:`/`mongodb+srv:`, an explicit database name is required, and that **database name** — not a substring of the whole URI — must contain `test`); violations fail the suite before any connection is attempted. All guard/skip messages **redact `user:password@`** — credentials are never printed. Connect timeout is 8s (allows cloud SRV/TLS handshakes). **Parallel-worker isolation (Phase 3.1.2):** the curriculum suite derives its own database `<name>_curriculum` (e.g. `prostuti_test_curriculum`) from the same URI via `resolveTestDatabase(uri, '_curriculum')`, so auth and curriculum files running in parallel Vitest workers never drop each other's data. When MongoDB is unreachable, each suite logs a redacted warning and **skips** its tests; everything else runs without a database.
- Other backend tests read no environment variables — they construct `AppConfig` objects inline and never read `.env`.
- The child-process shutdown tests spawn `node --import tsx tests/fixtures/shutdown-child.ts` (no ports, no env). On Windows, OS signals cannot be delivered cross-process to Node handlers, so the fixture dispatches signals programmatically (`process.emit('SIGINT')`) — this exercises the real `process.on` listeners, real HTTP server close, and real exit codes. **It does NOT prove real OS-level signal delivery** (verified separately: self `process.kill(pid,'SIGINT')` terminates without dispatching listeners on Windows).

## Planned test layout (folders created; suites planned)

```
tests/
├── integration/   API-level tests against backend modules (planned)
└── e2e/           browser flows: onboarding, exam attempt, results (planned)
```

Unit tests for frontend components, if added later, would live beside the code (e.g. `src/features/<feature>/*.test.tsx`) — exact convention **TBD** when a runner is approved.

## Proposed (not yet approved) stack — for discussion only

- Frontend/component: Vitest + React Testing Library
- Backend/integration: ~~Vitest or Jest + Supertest~~ — **Vitest + Supertest approved and in use** (2026-12-13); `mongodb-memory-server` explicitly not added. **Phase 2.1:** auth tests run against **local MongoDB Community** when available (dedicated test database via `TEST_MONGODB_URI`; install required) and skip otherwise; `mongodb-memory-server` stays out until it is evaluated separately and approved.
- E2E: Playwright

Nothing else above may be installed until approved.

## What must be tested first (once a runner exists)

1. Auth flows (registration, login, token expiry) — highest risk.
2. Grading/scoring logic — correctness directly affects students' results.
3. Payment/entitlement gating — prevents unintended paid-feature access.
4. Critical student flows end-to-end: onboarding → exam attempt → result.
5. Accessibility smoke checks on shared layouts (keyboard navigation, labels).

## Rules

- Do not commit tests that assert against invented API endpoints or fake models.
- Tests must not require real student personal data or real payment credentials; use fixtures/mocks.
- Any test that needs environment variables must document them here (list: below).
  - **`TEST_MONGODB_URI` (Phase 2.1, optional):** dedicated test database only (default `mongodb://127.0.0.1:27017/prostuti_test`); the **parsed database name** must contain `test`, never the development database — used by `tests/auth.db.test.ts` (drops `prostuti_test`) and `tests/curriculum.db.test.ts` (drops the derived `prostuti_test_curriculum`); both guard via the shared `tests/helpers/mongodb-guard.ts` (parses the URI, redacts credentials; verified to refuse the dev `appdb` name). No other test env vars exist (`JWT_SECRET`/`JWT_ACCESS_TTL` tests read values set inline, not from `.env`).

## Phase 3.1.2 curriculum test plan (implemented 2026-12-14)

> Covers the Phase 3.1/3.1.2 contracts in `docs/architecture/API_CONTRACTS.md`. Suite = backend Vitest + Supertest, split by dependency: **unit tests never touch a database**; **integration tests require MongoDB** and skip (with a redacted reason) when it is unreachable — skipped ≠ passed.

**Unit — `tests/curriculum.validation.test.ts` (30 tests, always run):**

| Dimension | Coverage |
|---|---|
| Invalid ids | missing → `"<field> is required"`; malformed → `"<field> must be a valid id"`; valid 24-hex (any case) accepted |
| Missing fields | `name`/`nameBn`/`order`/`classId`/`curriculumVersionId`/`subjectId`/`chapterId` required messages on every create schema |
| Unexpected fields | strict schemas → `Unexpected field: <name>` (incl. `isActive` on create) |
| Invalid pagination | `page=0`, `limit=101`, non-numeric, non-integer → contract messages; defaults `{page:1, limit:20, includeInactive:false}` |
| Name trimming/normalization | whitespace trimmed on `name`/`nameBn` (create + PATCH); blank → `"must not be empty"`; >100 → `"must be at most 100 characters"` |
| PATCH ≥1 valid field | `{}` → `"At least one field is required"`; non-boolean `isActive`; invalid `order` |
| Parent-reference immutability | `classId`/`curriculumVersionId`/`subjectId`/`chapterId` in a PATCH body → `400 Unexpected field` (cannot reparent) |
| `includeInactive` validation | only exact `"true"`/`"false"`; anything else → `"includeInactive must be a boolean"`; absent → `false` |

**MongoDB integration — `tests/curriculum.db.test.ts` (41 tests, skip without MongoDB):**

| Dimension | Coverage |
|---|---|
| Public read permissions | unauthenticated list GETs → `200` |
| Staff/admin write permissions | staff + admin `201` creates; contract response shapes |
| Student/anonymous write rejection | anonymous → `401 Authentication required`; student → `403 Forbidden` on POST and PATCH; DB unchanged after rejection |
| Relationships | version-of-another-class → `404` (no cross-class leakage); subjects/chapters/topics lists scoped to the requested parent only |
| Invalid/inactive parents | nonexistent parent → `404`; inactive parent on create → `409 "<Parent> is inactive"`; malformed id → `400` |
| Duplicate conflicts | exact-duplicate create → `409` contract message; self-rename PATCH succeeds, cross-rename → `409`; same name allowed in a different parent scope |
| **Case-insensitive duplicates** | `"CLASS 6"` create → `409` (collation pre-check); direct `Model.create` case variant → rejected with `11000` (index level); PATCH case-variant rename → `409` |
| Active-only reads | inactive class/version/subject/chapter/topic absent from default lists; inactive parent → `404` publicly |
| **Staff retrieval of inactive records** | `includeInactive=true` → `200` incl. inactive at every level (incl. children of an inactive parent); anonymous → `401`; student → `403`; `includeInactive=false` ≡ default |
| Reactivation | staff `PATCH {isActive:true}` on an inactive record → `200`, record reappears publicly; deactivation hides it again but staff lists still show it |
| Pagination & ordering | `{order: 1, _id: 1}` ordering across pages; `total`/`totalPages` (incl. with `includeInactive`); empty collection → `total 0, totalPages 0`; `page=0` → `400` |

The suite seeds a fixed hierarchy before every test (mutations never leak across tests), builds all five collated unique indexes in `beforeAll` (a conflicting index definition fails loudly), and mints staff/admin/student tokens directly via `signAccessToken` + DB users (no rate-limited auth endpoints involved).

## Phase 2 auth test plan (implemented 2026-12-13, Phase 2.1)

> Covers the endpoints in `docs/architecture/API_CONTRACTS.md`. Suite = backend Vitest + Supertest. **Coverage split:** cases 1–3, 5–13 live in `tests/auth.db.test.ts` (require MongoDB — skipped when unavailable) with token/hash/rate-limit primitives also covered by the always-on `tests/token.test.ts`, `tests/password.test.ts`, `tests/rateLimit.test.ts`; case 4 → `tests/password.test.ts`; case 10 → covered by case 3's strict-schema test + absence of any id input; case 12 partially (response-shape assertions; no logger spy); case 14 not applicable — cookie delivery was not selected for Phase 2.1 (regression test written if Option C is ever approved).

| # | Test | Key assertions |
|---|---|---|
| 1 | Registration success | `201`; body has `id`, normalized `email`, `role: "student"`, `createdAt`; **no `passwordHash`** in response; stored value in DB matches `scrypt$…` format and `verify(password)` succeeds |
| 2 | Duplicate email | second register with same email (incl. case/whitespace variants) → `409` with contract message; race path (unique index) also maps to `409` |
| 3 | Invalid input | missing/short/oversized password, malformed email → `400` with field-specific message; **extra `role` field → `400`** (strict schema — privilege-escalation attempt fails); password never echoed in any error |
| 4 | Password hashing | stored hash ≠ password; two users with the same password get different stored hashes (unique salts); parameters embedded in the hash string; hash never returned by any endpoint |
| 5 | Login success | `200`; `accessToken` verifies (correct `sub`, `role`, `exp`); `expiresIn` matches `JWT_ACCESS_TTL`; response contains no hash |
| 6 | Login failure | unknown email and wrong password → **identical** `401` status and `"Invalid email or password"` body (anti-enumeration); password not logged |
| 7 | Missing authentication | `GET /users/me` without credentials → `401` `"Authentication required"` |
| 8 | Invalid authentication | malformed token, wrong signature, tampered payload, wrong `alg` (incl. `none`) → `401` `"Invalid or expired token"` (single generic message — expired vs bad-signature vs malformed are not distinguished) |
| 9 | Expired access token | token with past `exp` (crafted or short-TTL) → `401`; missing `sub`/`iat`/`exp` claim → `401` |
| 10 | Role-based access | no Phase 2 endpoint lets `staff`/`admin` reach another user's data (there is no id input at all); public registration can never produce `staff`/`admin`; `requireRole` behavior is now covered by the Phase 3.1.2 curriculum DB suite (401/403 on role-gated writes and on `includeInactive=true`) |
| 11 | Profile access isolation & read-only identity | user A's token can only read A; response only ever contains the owner's data; `GET /me` is read-only — **`PATCH /me` is deferred, so any `PATCH /users/me` attempt must fall through to `404`** (no email-change capability exists in Phase 2) |
| 12 | Sensitive data exclusion | register/login/`me` responses contain no `passwordHash` and no `JWT_SECRET`; a logger spy during service calls shows no password material |
| 13 | Rate limiting | (register/login) request N+1 within the window → `429` + envelope; limiter is injectable/resettable so the suite stays deterministic |
| 14 | Cookie & CSRF behavior — **only if cookie delivery is approved** | `Set-Cookie` has `HttpOnly`, `SameSite=Strict`, `Path=/`, host-only (no `Domain`), `Max-Age` = token TTL (`Secure` in production); state-changing request with missing/foreign `Origin` → rejected; request without the custom header layer → rejected (asserted as *one layer*, not sole defense); CORS allows only the exact configured origin with `credentials: true`; logout clears the cookie (`Max-Age=0`); same-site deployment constraint verified in staging before launch |
