# API Contracts

> Status: **Phase 1 foundation implemented (health endpoint); Phase 2 auth/users endpoints implemented (Phase 2.1, 2026-12-13), extended by the student-profile work (2026-12-14); Phase 3.1 curriculum endpoints implemented (2026-12-14) and corrected/extended by Phase 3.1.2; student auth/onboarding/profile integration implemented 2026-12-14.** Contracts below are the intended implementation; DB integration tests are written but skipped while MongoDB is unreachable from the development machine. `POST /auth/logout` remains deferred by design (stateless Bearer tokens; client discards the token).

## Current state

- Express server exists (`backend/` — Phase 1 foundation: app factory, server entry, error handling, health endpoint).
- The frontend now calls these endpoints through `src/services/apiClient.ts` + `authService.ts`/`userService.ts`/`curriculumService.ts`. `VITE_API_BASE_URL` must point at the backend (fallback `http://localhost:5000/api/v1`). Sessions are stored client-side as expiring Bearer sessions; no passwords are stored.
- Base URL / versioning scheme: **`/api/v1`** (decided in Phase 1).
- Authentication scheme: **implemented 2026-12-13 (Phase 2.1) — short-lived JWT access tokens (HS256, `jsonwebtoken`), Bearer header delivery (Option A), no refresh tokens; refresh strategy remains an open decision.** HttpOnly-cookie delivery (Option C) was evaluated and not selected for Phase 2.1. Full design: *Phase 2 authentication design*.
- Error response shape (decided in Phase 1): `{ "success": false, "error": { "message": string } }` — HTTP status set appropriately; no stack traces or internal details sent to clients.
- Success response shape (decided in Phase 1): `{ "success": true, "data": <payload> }`.
- Pagination convention: **decided 2026-12-14 (Phase 3.1)** — list endpoints accept `page` (integer ≥ 1, default 1) and `limit` (integer 1–100, default 20) as query parameters (coerced from query strings; unknown query parameters rejected). Success `data` = `{ "items": [...], "page": n, "limit": n, "total": n, "totalPages": n }` with `totalPages = ceil(total / limit)` (0 when `total` is 0). First implemented by the curriculum list endpoints; later list endpoints must reuse this shape.

## Endpoint register

| Method | Endpoint | Purpose | Backend module | Auth | Status |
|---|---|---|---|---|---|
| GET | `/api/v1/health` | Liveness check; returns service status, uptime, environment, and database connection state (`connected` / `connecting` / `disconnecting` / `disconnected`, read from Mongoose `connection.readyState`) | `backend/src/modules/health/` | none (public) | implemented (Phase 1) |
| POST | `/api/v1/auth/register` | Create a student account (`name` + `email` + `password`); always `role: "student"` | `backend/src/modules/auth/` | none (public) | implemented (Phase 2.1; `name` added 2026-12-14) |
| POST | `/api/v1/auth/login` | Verify credentials; issue short-lived access token | `backend/src/modules/auth/` | none (public) | implemented (Phase 2.1) |
| POST | `/api/v1/auth/logout` | End the client's session | `backend/src/modules/auth/` | valid access token (variant-dependent) | **deferred by design — Bearer tokens are stateless; the client clears its stored token** (see *Logout* below) |
| GET | `/api/v1/users/me` | Return the authenticated student's own profile + onboarding state | `backend/src/modules/users/` | required (valid access token) | implemented (Phase 2.1; profile extended 2026-12-14) |
| PATCH | `/api/v1/users/me` | Update own permitted profile fields and/or onboarding data | `backend/src/modules/users/` | required (valid access token) | implemented (2026-12-14) |
| GET | `/api/v1/curriculum/classes` | List classes (paginated; active-only, or all with staff `includeInactive=true`) | `backend/src/modules/curriculum/` | none (public; `includeInactive=true` → staff/admin) | implemented (Phase 3.1; +Phase 3.1.2) |
| GET | `/api/v1/curriculum/classes/:classId/curriculum-versions` | List curriculum versions for a class (paginated; active-only, or all with staff `includeInactive=true`) | `backend/src/modules/curriculum/` | none (public; `includeInactive=true` → staff/admin) | implemented (Phase 3.1; +Phase 3.1.2) |
| GET | `/api/v1/curriculum/subjects?classId=&curriculumVersionId=` | List subjects for a class + curriculum version (paginated; active-only, or all with staff `includeInactive=true`) | `backend/src/modules/curriculum/` | none (public; `includeInactive=true` → staff/admin) | implemented (Phase 3.1; +Phase 3.1.2) |
| GET | `/api/v1/curriculum/subjects/:subjectId/chapters` | List chapters for a subject (paginated; active-only, or all with staff `includeInactive=true`) | `backend/src/modules/curriculum/` | none (public; `includeInactive=true` → staff/admin) | implemented (Phase 3.1; +Phase 3.1.2) |
| GET | `/api/v1/curriculum/chapters/:chapterId/topics` | List topics for a chapter (paginated; active-only, or all with staff `includeInactive=true`) | `backend/src/modules/curriculum/` | none (public; `includeInactive=true` → staff/admin) | implemented (Phase 3.1; +Phase 3.1.2) |
| POST | `/api/v1/curriculum/classes` | Create a class | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| PATCH | `/api/v1/curriculum/classes/:classId` | Update a class's `name`/`nameBn`/`order`/`isActive` (incl. safe deactivation) | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| POST | `/api/v1/curriculum/curriculum-versions` | Create a curriculum version for a class | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| PATCH | `/api/v1/curriculum/curriculum-versions/:curriculumVersionId` | Update a curriculum version (incl. deactivation) | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| POST | `/api/v1/curriculum/subjects` | Create a subject for a curriculum version | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| PATCH | `/api/v1/curriculum/subjects/:subjectId` | Update a subject (incl. deactivation) | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| POST | `/api/v1/curriculum/chapters` | Create a chapter for a subject | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| PATCH | `/api/v1/curriculum/chapters/:chapterId` | Update a chapter (incl. deactivation) | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| POST | `/api/v1/curriculum/topics` | Create a topic for a chapter | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |
| PATCH | `/api/v1/curriculum/topics/:topicId` | Update a topic (incl. deactivation) | `backend/src/modules/curriculum/` | staff or admin | implemented (Phase 3.1) |

> No DELETE endpoint exists for curriculum records (or any resource): deactivation is `PATCH { "isActive": false }` — see *Phase 3.1 curriculum contracts*.

## Phase 1 structural conventions (decided 2026-12-13)

- Entry points: `backend/src/app.ts` (Express app factory, no listening) and `backend/src/server.ts` (env load → DB connect → listen → graceful shutdown).
- Routes: `backend/src/modules/<module>/<name>.routes.ts` exporting an Express `Router` (or a router factory when config is needed); mounted under `/api/v1` in `app.ts`.
- Cross-cutting middleware: `backend/src/middleware/` (404 handler, central error handler).
- Response helpers and shared types: `backend/src/shared/`.
- Environment loading/validation: `backend/src/config/env.ts`; MongoDB connection: `backend/src/config/database.ts`.
- Layer split (controller/service/model) — adopted for the first product modules in Phase 2.1 (`auth`, `users`) as specified in *Phase 2 module structure* below (satisfies the `BACKEND_ARCHITECTURE.md` rule).

---

# Phase 2 authentication design (approved and implemented 2026-12-13, Phase 2.1)

> Prepared 2026-12-13; approved by the owner the same day and implemented in Phase 2.1. Decisions recorded inline where the original *Decision required* flags were resolved.

## 1. Token scheme (strengthened 2026-12-13 review)

- **Stateless JWT access tokens**, algorithm **HS256 only**. Verification must reject: any `alg` other than `HS256` (including `none`), tokens whose header is not a single-segment JSON object with `alg: "HS256"` and `typ` compatible with JWT, and any signature that fails the pinned-secret check.
- **Required claims:** `sub` (user id string), `iat` (issued-at, seconds), `exp` (expiry, seconds). Verification rejects a token when `sub`, `iat`, or `exp` is missing or of the wrong type. `role` (`student` | `staff` | `admin`) is a proposed additional claim; no other claims — no PII inside tokens.
- **Expiration validation:** `exp` must be present and in the future at verification time; expired tokens are rejected with the contract's generic `401` (`"Invalid or expired token"`). Token lifetime comes from `JWT_ACCESS_TTL` (proposed default 900 seconds / 15 minutes — short-lived by design). No clock-skew leeway is proposed (server time is expected to be NTP-synchronized; a leeway value, if ever needed, is a future decision).
- **Malformed-token rejection:** structurally invalid input (bad base64url segments, non-JSON payload, truncated token, wrong segment count) → same generic `401`. Verification failures never distinguish "expired" vs "bad signature" vs "malformed" to the client — one message, details server-side only.
- **Secret requirements:** `JWT_SECRET` is required from the moment auth is implemented — minimum 32 characters (proposed), sourced from the environment only, validated in `validateEnv()` (fail fast at startup), never logged, never returned by any endpoint, never shipped to the browser.
- **Issuer / audience considerations:** single-service app today, so token-confusion risk is low; however, setting `iss` (proposed: `prostuti`) and `aud` (proposed: the API identity) at signing time and validating them at verification time is cheap defense-in-depth and avoids a painful migration if a second service ever appears. **Decision (2026-12-13): omitted for now** — tokens carry only `sub`, `iat`, `exp`; revisit when a second service or identity provider exists.
- **Secret rotation implications:** rotating `JWT_SECRET` invalidates **all** outstanding access tokens — every user re-authenticates at next request. With 15-minute tokens, no refresh tokens, and no server-side session state, that cost is acceptable and rotation should be performed whenever the secret is suspected compromised (per `SECURITY_GUIDELINES` "rotate any secret that has ever been pasted…"). A dual-secret grace window (verify against old + new during rotation) is possible but adds complexity and extends the life of a possibly-leaked secret — not proposed for Phase 2.
- **Library comparison (decided 2026-12-13: `jsonwebtoken`):**

  | | `jsonwebtoken` (recommended) | Hand-rolled HS256 via `node:crypto` |
  |---|---|---|
  | Maintenance | actively maintained, widely audited, de-facto standard | maintained by us — every parsing edge case is our responsibility |
  | Algorithm confusion (`alg: none`, RS256→HS256) | well-documented handling; still must pin `algorithms: ['HS256']` | must be re-implemented correctly from scratch |
  | Dependency | **new dependency → owner approval required** | zero dependency |
  | Fit with stack | CommonJS-compatible (project is CommonJS — `jose` is ESM-only and ruled out) | native `node:crypto` |
  | Code to review | small wrapper around a vetted library | all sign/verify/timing logic in-repo |

  **Decision: `jsonwebtoken`** — installed in Phase 2.1; `algorithms: ['HS256']` is pinned at verification.
- **No refresh tokens in Phase 2.** The refresh strategy (rotation, revocation, storage) remains an open decision per `BACKEND_ARCHITECTURE.md` rule 4 and `SECURITY_GUIDELINES.md`; **no refresh endpoint may be created until that design is documented and approved here.**
- Resolves: `API_CONTRACTS` / `SECURITY_GUIDELINES` "auth scheme TBD" — Bearer scheme implemented 2026-12-13.

## 2. Environment configuration (implemented 2026-12-13)

| Variable | Required | Default | Notes |
|---|---|---|---|
| `JWT_SECRET` | yes, from the moment auth is implemented | — | proposed minimum length 32 characters; validated in `validateEnv()` (fail fast at startup); never logged, never returned, never shipped to the browser |
| `JWT_ACCESS_TTL` | no | `900` | access-token lifetime in seconds (positive integer) |

Existing variables (`MONGODB_URI`, `PORT`, `NODE_ENV`, `CORS_ORIGIN`) unchanged. `.env.example` gained the two rows in Phase 2.1 (placeholder secret only — never a real value). **2026-12-14:** `CORS_ORIGIN` is now parsed as a comma-separated exact-match allowlist (`string[]`; entries trimmed, blanks dropped; default `[http://localhost:5173]`) — see "Exact allowed CORS origins" below. This changes only how many origins may be granted, not the never-`*` rule.

## 3. Browser token delivery — evaluation (decided 2026-12-13: Option A Bearer header for Phase 2.1; Option C cookie specified for a future amendment)

| | A. Bearer header + token in `localStorage` | B. Bearer header + token in memory only | C. HttpOnly cookie |
|---|---|---|---|
| Survives page reload | yes | no (re-login after every reload) | yes |
| XSS: token theft | possible (JS can read storage) | possible while page is alive | **protected** (JS cannot read HttpOnly) |
| CSRF exposure | none (no ambient credential) | none | **present — layered defenses specified below** |
| CORS changes | none | none | `credentials: true` + exact origin (never `*` — already the project rule) |
| Extra dependencies | none | none | none required (`res.cookie` is built into Express; `cookie-parser` optional, or parse the `Cookie` header manually) |
| Logout | client discards token (no server effect) | same | server clears the cookie — **makes `POST /auth/logout` meaningful** |

**Preferred proposal: Option C (HttpOnly cookie)** for PROSTUTI's threat model (minors' data; `SECURITY_GUIDELINES` already anticipates "HTTPS-only cookies if cookie auth is chosen"), subject to owner approval. Full specification:

### Cookie attributes (all mandatory)

| Attribute | Value | Reason |
|---|---|---|
| `HttpOnly` | set | no JavaScript access — XSS cannot read the token |
| `Secure` | set in production (HTTPS only); omitted only in local development over plain HTTP | `SECURITY_GUIDELINES`: HTTPS-only cookies in production |
| `SameSite` | `Strict` | cookie is not sent on any cross-site request — primary CSRF barrier |
| `Path` | `/` | API-wide scope |
| `Domain` | **omitted** (host-only cookie) | narrower scope than a domain cookie; no subdomain leakage |
| Name (proposed) | `prostuti_access` | single access-token cookie |

### Exact allowed CORS origins

- **Implemented 2026-12-14 (Bearer delivery):** an explicit **allowlist** taken from `CORS_ORIGIN` — a comma-separated list of exact origins (e.g. `http://localhost:5173,https://<deployed-frontend-origin>`), parsed in `validateEnv()` to `string[]` (default `[http://localhost:5173]`). The CORS middleware reflects the request `Origin` only when it exactly matches a list entry; `Access-Control-Allow-Origin` is therefore always a single exact origin (never `*`, never the comma-joined list — browsers reject multi-value `Access-Control-Allow-Origin`) and `Vary: Origin` is sent. Unapproved origins and requests with no `Origin` header receive no CORS grant (non-browser clients are unaffected). Verified by `backend/tests/cors.test.ts` (actual/preflight headers) + env parsing test.
- If cookie delivery (Option C) is later approved, this same allowlist applies: `credentials: true` only together with the exact reflected origin (never `*`).
- Requests whose `Origin` is not in the allowlist are rejected for state-changing methods (see Origin validation, future cookie spec).

### Credentials policy

- CORS configured with `credentials: true` **only** together with the exact reflected origin from the allowlist above (complies with the standing rule "never `*` with credentials").
- Cookies are attached to requests only from that origin; the frontend client must use `credentials: 'include'` on auth requests.
- No other ambient credentials (no HTTP basic, no URL-embedded tokens).

### CSRF defense (layered — no single control is treated as sufficient)

1. **`SameSite=Strict` cookie** (primary): cross-site requests never carry the cookie.
2. **`Secure` in production**: token never travels over plaintext.
3. **Origin validation on every state-changing request** (POST/PATCH/DELETE): require an `Origin` header and compare it exactly against the configured allowed origin; reject with `403` (standard envelope) on mismatch or absence. Browsers always attach `Origin` to cross-origin and same-origin `fetch`/`XHR` writes, so a missing/foreign `Origin` on a cookie-authenticated write is anomalous.
4. **Custom-header requirement** (proposed: `X-Requested-With: XMLHttpRequest` on state-changing requests): forces a CORS preflight, which only the allowed origin passes.
   - **Explicit limitation:** this header is *one layer only* — it is **not** complete CSRF protection by itself (it rests entirely on correct CORS configuration and header enforcement). It is documented here as defense-in-depth on top of controls 1–3, never as the sole defense.

A synchronizer/double-submit CSRF token would add a fifth layer but requires per-session server state or careful cookie pairing — not proposed for Phase 2; revisit only if the layered set above proves insufficient.

### Cookie expiration

- Cookie `Max-Age` mirrors the JWT `exp` (proposed: `JWT_ACCESS_TTL` = 900 seconds). The cookie is **not** a long-lived session cookie: it dies with the token.
- A fresh cookie is issued only on successful login; there is no sliding renewal in Phase 2 (no refresh tokens). After expiry the client re-authenticates.

### Logout behavior (with cookie delivery)

- `POST /api/v1/auth/logout` clears the cookie (`Set-Cookie` with `Max-Age=0` / past `Expires`, same attributes) and returns the standard success envelope; idempotent (clearing an absent cookie still succeeds).
- **Honest limitation:** the stateless JWT itself cannot be revoked server-side — clearing the cookie ends browser sessions but a token captured out-of-band remains cryptographically valid until `exp` (residual exposure ≤ 15 minutes). Full revocation is part of the future refresh/session design.

### Deployment constraint (gates feasibility)

- The SPA and API must be **same-site** (e.g. `app.prostuti.app` + `api.prostuti.app`, or same host different ports in development), otherwise `SameSite=Strict` will not send the cookie on API calls. **If the eventual deployment cannot guarantee same-site topology, Option C is marked *unresolved* and must fall back to Option A until a safe cookie design exists.**
- With controls 1–4 above and the same-site constraint met, a safe implementation fits the current architecture (env-based CORS in `app.ts`, Express `res.cookie`, one Origin-check middleware) — no new infrastructure.

Fallback if the owner prefers zero CORS/CSRF changes in Phase 2: **Option A** (Bearer + `localStorage`) — simpler, but weaker against XSS; documented trade-off.

**No decision → no implementation.** The login contract below documents Option A's shape and marks Option C as an amendment. **Decision (2026-12-13): Option A (Bearer header) for Phase 2.1**; Option C remains specified above for a future amendment if cookie delivery is later approved.

## 4. Password hashing (corrected 2026-12-13 review — implemented 2026-12-13)

- **Node.js `crypto.scrypt`** — resolves the `SECURITY_GUIDELINES` "algorithm TBD" row; no new dependency.
- **Parameters:** `N = 32768 (2^15)`, `r = 8`, `p = 1`, `keylen = 32` bytes, **salt = 16 bytes** per password.
- **`maxmem`: explicitly set to 64 MiB (`67108864` bytes).** Node's default `maxmem` (32 MiB) is insufficient for these parameters: memory needed ≈ `128 × N × r` = 33,554,432 bytes (32 MiB) *plus* per-call overhead. **Verified on the dev machine (2026-12-13): a default-`maxmem` attempt with these parameters fails with a memory-limit error, while 64 MiB succeeds** — asserted by `tests/password.test.ts`.
- **Async hashing:** hashing uses the promisified async `crypto.scrypt` API so KDF work never blocks the event loop (concurrent logins must not stall the server).
- **Random salt generation:** 16 cryptographically random bytes per password from `crypto.randomBytes(16)` — two users with the same password always get different stored hashes; salts are stored alongside the hash (not secret).
- **Verification:** `crypto.timingSafeEqual` on the derived key — constant-time comparison, no early-exit timing oracle.
- **Parameter encoding in the stored hash:** one string `scrypt$<N>$<r>$<p>$<salt-b64>$<hash-b64>` (e.g. `scrypt$32768$8$1$<b64salt>$<b64hash>`). Parameters travel with the hash, so cost can be raised later without invalidating existing hashes (verification reads parameters from the stored string; old hashes keep verifying).
- **Password input size limits:** minimum 8 characters, maximum 1024 characters (validated before hashing). The maximum bounds the KDF input and prevents oversized-payload abuse; no invented complexity rules (no "must contain a symbol" requirement exists in the documentation).
- **Generic authentication failure behavior:** at login, *every* credential failure — unknown email, wrong password, malformed/corrupt stored hash, or any internal verification error — returns the **identical** `401` with `"Invalid email or password"`. Failures are never distinguished to the client (no enumeration, no hash-format disclosure), details stay server-side, and raw passwords are never logged or returned.
- Raw passwords are never logged, never returned, and never stored (only the hash).
- **Decided:** parameters, `maxmem` (64 MiB, dev-machine verified), and minimum length (8) as above.

## 5. Input validation (implemented 2026-12-13)

- **Zod** — resolves `SECURITY_GUIDELINES` "validation library choice TBD". Installed in Phase 2.1.
- Schemas live beside their module (`*.validation.ts`, see module structure) and run at the route boundary.
- **Strict:** unknown/extra fields are rejected with 400 (this is what blocks `role` injection on register, and mass-assignment attempts generally).
- Validation failures return the standard envelope with a field-specific, secret-free message (e.g. `"password must be at least 8 characters"`); passwords are never echoed back.

## 6. Rate limiting (implemented 2026-12-13 — `express-rate-limit`)

Narrows the `SECURITY_GUIDELINES` row "Rate limiting on auth and support endpoints" — the support half belongs to Phase 6 (support module). Only these two endpoints are limited in Phase 2:

| Endpoint | Limit (proposed, per IP) | Response |
|---|---|---|
| `POST /api/v1/auth/register` | 5 requests / 15 minutes | `429` + standard error envelope |
| `POST /api/v1/auth/login` | 10 requests / 15 minutes | `429` + standard error envelope |

**Decided:** `express-rate-limit` (installed in Phase 2.1) with the thresholds above; limiters are module-scope exports (`registerLimiter`, `loginLimiter`) so tests can call `resetKey` between cases.

**Documented limitations of in-memory rate limiting (either approach stores counters in process memory):**

- **Counters reset after restart** — every deploy/restart/crash clears all windows, briefly restoring full request allowances. An attacker who triggers or awaits restarts can gain extra attempts; acceptable as a *targeted brake*, not as a hard security boundary.
- **Multiple application instances do not share counters** — each process keeps its own map, so the effective global limit is per-instance (an attacker spreading requests across N instances gets roughly N× the intended budget). Scaling horizontally would multiply allowances silently.
- **No persistence, no Redis, no distributed infrastructure** — explicitly out of scope per the approved stack (no Redis/queues/microservices without approval); these limitations are accepted for Phase 2's single-process deployment and must be re-evaluated if horizontal scaling is ever proposed.
- Rate limiting is defense-in-depth against brute force; the primary controls remain generic `401` responses, password hashing cost, and (proposed) account-level protections later if a requirement is documented.

## 7. Logout (deferred — reasoning recorded)

With stateless, short-lived access tokens and no refresh tokens, a server endpoint **cannot revoke** the client's token (there is no server-side session state, and a denylist would require infrastructure outside the approved stack). Therefore:

- If **Option A/B (Bearer)** is approved: `POST /auth/logout` stays **deferred** until the refresh/session design exists; logout is client-side token discard.
- If **Option C (cookie)** is approved: `POST /auth/logout` becomes **supported** — it clears the access-token cookie (idempotent, returns the standard success envelope) and can be activated in the register table with a one-line contract.
- Per the task constraint: **no refresh endpoints** are created until the refresh strategy is approved.

---

# Phase 2 endpoint contracts (approved and implemented 2026-12-13, Phase 2.1)

All endpoints: JSON in/out, base `/api/v1`, envelopes `{success:true,data}` / `{success:false,error:{message}}` (decided Phase 1). All validation via Zod (strict). Statuses/messages below are the implemented contract. `PATCH /users/me` is implemented; logout remains client-side by design.

## POST `/api/v1/auth/register`

- **Authentication:** none (public).
- **Authorization:** none. The created account is always `role: "student"` — server-forced; role injection is impossible (no role field accepted).
- **Request schema (JSON):**

  | Field | Type | Rules |
  |---|---|---|
  | `name` | string | required; trimmed; 2–100 chars |
  | `email` | string | required; valid email format; max 254 chars; normalized (trim + lowercase) |
  | `password` | string | required; min 8, max 1024 chars |

  Any other field (including `role`) → `400` (`"Unexpected field: <name>"`). Missing/invalid fields → `400` with field-specific message.
- **Success:** `201 Created`

  ```json
  { "success": true, "data": { "id": "<id>", "name": "<trimmed name>", "email": "<normalized email>", "role": "student", "onboardingCompleted": false, "createdAt": "<ISO date>" } }
  ```

  No token is issued at registration (token issuance happens only at login — keeps issuance in one place). The client logs in after a successful registration to obtain a token.
- **Error responses:**

  | Status | Condition | `error.message` |
  |---|---|---|
  | 400 | schema violation / unknown field | field-specific, e.g. `"password must be at least 8 characters"` |
  | 409 | email already registered | `"An account with this email already exists"` |
  | 429 | rate limited | `"Too many requests, please try again later"` |
  | 500 | unexpected (central handler) | generic — details logged server-side only |
- **Validation behavior:** normalize → check schema → uniqueness pre-check; a concurrent-request race is caught via the unique index (Mongo duplicate-key error mapped to the same `409`). *Known trade-off:* registration reveals whether an email is taken (`409` vs `201`) — unavoidable without email-verification infrastructure; login discloses nothing.

## POST `/api/v1/auth/login`

- **Authentication:** none (public).
- **Authorization:** n/a — this endpoint authenticates the requester.
- **Request schema (JSON):** `email` (string, required, valid email) + `password` (string, required, non-empty, max 1024). Strict — unknown fields → `400`.
- **Success:** `200 OK` — token delivery pending the Section 3 decision:

  - **Variant A (Bearer — documented contract):**

    ```json
    { "success": true, "data": { "accessToken": "<jwt>", "tokenType": "Bearer", "expiresIn": 900, "user": { "id": "<id>", "name": "<name>", "email": "<email>", "role": "student", "onboardingCompleted": true } } }
    ```

    `expiresIn` = seconds until expiry (mirrors `JWT_ACCESS_TTL`).
  - **Variant C (HttpOnly cookie — if approved):** `accessToken` and `tokenType` are omitted from the body; the JWT is set as `Set-Cookie: prostuti_access=<jwt>; HttpOnly; SameSite=Strict; Path=/` (+ `Secure` in production). `data` = `{ "expiresIn": 900, "user": {…} }`. This variant requires the CORS/CSRF controls in Section 3.

- **Error responses:**

  | Status | Condition | `error.message` |
  |---|---|---|
  | 400 | schema violation | field-specific |
  | 401 | unknown email **or** wrong password — identical status and body | `"Invalid email or password"` (no user enumeration) |
  | 429 | rate limited | `"Too many requests, please try again later"` |
  | 500 | unexpected | generic |
- **Validation behavior:** normalize email → lookup with `+passwordHash` selected → `timingSafeEqual` verify. Passwords never logged; response contains no hash.

## POST `/api/v1/auth/logout`

- **Status: deferred — pending refresh/session design** (row in register; reasoning in design Section 7).
- Contract to be written when the delivery/session decision is approved: with cookie delivery it clears the access cookie and returns the standard success envelope; with Bearer delivery it remains client-side until revocation semantics exist.

## GET `/api/v1/users/me`

- **Authentication:** required — valid, unexpired access token via `Authorization: Bearer <accessToken>`.
- **Authorization:** identity comes exclusively from the verified token (`sub` claim). The endpoint accepts **no** id parameter (path or query) — it can only ever return the token owner's data.
- **Request:** no body.
- **Success:** `200 OK`

  ```json
  {
    "success": true,
    "data": {
      "id": "<id>",
      "name": "<name>",
      "email": "<email>",
      "role": "student",
      "createdAt": "<ISO date>",
      "onboarding": {
        "completed": false,
        "completedAt": null,
        "classId": null,
        "curriculumVersionId": null,
        "goalIds": [],
        "dailyMinutes": null,
        "examName": null,
        "examYear": null,
        "examDate": null,
        "targetGpa": null
      }
    }
  }
  ```

- **Error responses:**

  | Status | Condition | `error.message` |
  |---|---|---|
  | 401 | no credentials | `"Authentication required"` |
  | 401 | malformed / bad signature / expired token | `"Invalid or expired token"` |
  | 500 | unexpected | generic |
- **Validation:** none (no body). Response is whitelist-serialized — never includes `passwordHash`.

## PATCH `/api/v1/users/me`

- **Authentication:** required — valid, unexpired access token. Only the token owner's document is ever updated.
- **Authorization:** no id parameter; `req.user.id` is the only target. `email`, `passwordHash`, `role`, and audit fields are not accepted.
- **Request schema (JSON, strict, at least one field):**

  | Field | Type | Rules |
  |---|---|---|
  | `name` | string | optional; trimmed; 2–100 chars |
  | `onboarding` | object | optional; partial allowed for progress; all present fields validated |
  | `onboarding.classId` | 24-hex id | must reference an **active** `Class` |
  | `onboarding.curriculumVersionId` | 24-hex id | must reference an **active** `CurriculumVersion` belonging to the selected class |
  | `onboarding.goalIds` | string[] | max 10, each 1–50 chars; progress can be saved with fewer than one, but completion requires at least one |
  | `onboarding.dailyMinutes` | integer | 15–1440 |
  | `onboarding.examName` | string | trimmed; 1–100 chars |
  | `onboarding.examYear` | integer | 2000–2100 |
  | `onboarding.examDate` | `YYYY-MM-DD` string or `null` | optional; must be a valid date if present |
  | `onboarding.targetGpa` | string | one of `5.00`, `4.50`, `4.00`, `3.50`, `best` |

  Unknown fields → `400` `"Unexpected field: <name>"`. An empty body → `400` `"At least one field is required"`.

- **Completion rule:** after applying the update, `onboarding.completed` is `true` only when `classId`, `curriculumVersionId`, at least one goal, `dailyMinutes`, `examName`, `examYear`, and `targetGpa` are all present. `completedAt` is set on the transition to completed. Partial progress is stored with `completed: false`.
- **Success:** `200 OK` — same profile shape as `GET /users/me`.
- **Error responses:** `400` validation / inactive or mismatched class/curriculum; `401` missing/invalid token; `500` unexpected (generic).
- **Not supported:** email changes (require a future verification workflow), password changes (future reset workflow), role changes, and any write to another user's document.

## Rate limiting (applies to register/login only — proposed)

See design Section 6: `429` + standard envelope; thresholds and implementation approach pending approval.

---

# Phase 2 module structure (implemented)

> Satisfies `BACKEND_ARCHITECTURE.md`: "the exact file naming and layer split … must be documented in `docs/architecture/API_CONTRACTS.md` before implementation." Follows the Phase 1 conventions above; no abstraction layers beyond routes → controller → service → model.

```
backend/src/modules/auth/
├── auth.routes.ts        # POST /register, POST /login (logout deferred) — mounts validation + controller
├── auth.controller.ts    # parse/validate request → call service → build envelope; maps domain errors to statuses
├── auth.service.ts       # register/login business logic; scrypt hash/verify; issues token via shared/token.ts
├── auth.validation.ts    # Zod schemas: registerBody, loginBody (strict)
└── password.ts           # scrypt hash/verify helpers (module-local; only auth hashes passwords)
    (no model file — auth imports modules/users/user.model.ts)

backend/src/modules/users/
├── users.routes.ts       # GET /me + PATCH /me behind requireAuth
├── users.controller.ts   # parse → service → envelope; domain-error mapping
├── users.service.ts      # getProfile/updateProfile; active class/version checks; onboarding completion
├── users.validation.ts   # Zod strict updateMe schema (name + partial onboarding)
└── user.model.ts         # Mongoose User schema incl. onboarding fields

backend/src/middleware/
├── auth.ts               # requireAuth: extract credential (Bearer header or approved cookie) → verify JWT → attach req.user {id, role}; 401s per contract; (requireRole(...) deferred until the first role-gated endpoint exists — Phase 6)
├── rateLimit.ts          # limiter factory applied to register/login (exact approach pending approval)
└── errorHandler.ts       # existing Phase 1 404 + central error handler — unchanged

backend/src/shared/
├── token.ts              # signAccessToken(user) / verifyAccessToken(token): HS256 pinned, timing-safe, used by auth service (sign) and middleware (verify)
└── (existing response.ts; req.user type augmentation lives here with the shared types)
```

Responsibility rules:

- Controllers never contain business logic; services never touch `req`/`res`; models never format responses.
- The `auth` module imports the `users` module's `user.model.ts` (documented dependency — not a copy of the schema).
- Validation schemas are module-local (`*.validation.ts`) per `BACKEND_ARCHITECTURE.md`.
- New cross-cutting middleware joins `backend/src/middleware/`; JWT helpers go to `shared/` because both `auth` (sign) and the middleware (verify) need them.

**Dependencies added at implementation time (Phase 2.1):** `zod` (validation); `jsonwebtoken` + `@types/jsonwebtoken` (JWT library — decided); `express-rate-limit` (rate limiting — decided). `cookie-parser` not added (cookie delivery not selected).

---

# Phase 3.1 curriculum contracts (implemented 2026-12-14; amended by Phase 3.1.2, 2026-12-14: case-insensitive `name` uniqueness, staff-only `includeInactive` on all five lists)

> All endpoints live under `/api/v1/curriculum`, use the standard envelopes, and validate with Zod (strict). Model designs: `docs/architecture/DATABASE_DESIGN.md` (*Models: curriculum hierarchy*). Registered in the endpoint table above before implementation.

## Access model

- **Reads (the 5 list endpoints) are public** — no token required; by default they return **only `isActive: true` records**. **Staff/admin opt-in (Phase 3.1.2):** adding `includeInactive=true` to any list returns inactive records too — the flag is rejected for everyone else (`401` without a token, `403` for `student`) *before* validation runs, so public/student reads can never reach inactive data. See *Limitations* for what the flag does not change.
- **Writes (5 POST + 5 PATCH) require authentication + role `staff` or `admin`** via the existing `requireAuth(config)` plus the new `requireRole('staff', 'admin')` helper (`backend/src/middleware/auth.ts` — `requireAuth` behavior is unchanged):

  | Caller | Result on a write |
  |---|---|
  | no / malformed / expired token | `401` — existing messages (`"Authentication required"` / `"Invalid or expired token"`) |
  | authenticated `student` | `403` — `"Forbidden"` |
  | authenticated `staff` / `admin` | allowed |

- **No DELETE endpoints** — records are never hard-deleted (future questions/exams reference them). Deactivation = `PATCH` with `isActive: false`; reactivation = `PATCH` with `isActive: true` (PATCH finds records by id regardless of `isActive`, so deactivation is reversible).
- **PATCH accepts only** `name`, `nameBn`, `order`, `isActive` (strict). Parent references are immutable — records cannot be reparented, so updates can never orphan or cross-link a subtree.
- **Creates never accept `isActive`** (unknown field → 400); new records are always active.

## Shared request/response shapes

**Pagination query (every list endpoint):**

| Param | Type | Rules | Default |
|---|---|---|---|
| `page` | query string → number | integer ≥ 1 | `1` |
| `limit` | query string → number | integer 1–100 | `20` |
| `includeInactive` | query string → boolean | exact `"true"` or `"false"` (anything else → `400` `includeInactive must be a boolean`); **`"true"` requires staff/admin** (`401`/`403` otherwise, enforced before validation); absent behaves as `"false"` | `false` |

Unknown query parameters → `400` `Unexpected field: <name>`. Non-numeric `page`/`limit` → `400` `page must be a number` / `limit must be a number`; out-of-range → `page must be at least 1` / `limit must be at most 100`.

**Paginated success `data` (all list endpoints):**

```json
{ "items": [ /* entity shapes below */ ], "page": 1, "limit": 20, "total": 0, "totalPages": 0 }
```

`totalPages = ceil(total / limit)` (0 when `total` is 0). List sort: `{ order: 1, _id: 1 }` on every level.

**Entity shapes** (whitelist-serialized; `createdAt`/`updatedAt` are never exposed):

| Entity | Shape |
|---|---|
| class | `{ id, name, nameBn, order, isActive }` |
| curriculum version | `{ id, classId, name, nameBn, order, isActive }` |
| subject | `{ id, curriculumVersionId, name, nameBn, order, isActive }` |
| chapter | `{ id, subjectId, name, nameBn, order, isActive }` |
| topic | `{ id, chapterId, name, nameBn, order, isActive }` |

In list responses `isActive` is `true` for every item **without** the flag (only active records are listed); with staff `includeInactive=true` an item may be `false`. It is present for a uniform shape with create/PATCH responses.

**Field rules (create + PATCH where present):**

| Field | Rules |
|---|---|
| `name`, `nameBn` | string; required on create; trimmed; 1–100 chars; messages: `"<field> is required"` (missing), `"<field> must not be empty"` (blank), `"<field> must be at most 100 characters"` |
| `order` | number; required on create; integer ≥ 0; messages: `"order must be a number"`, `"order must be an integer"`, `"order must be at least 0"` |
| `isActive` | boolean; PATCH only; `"isActive must be a boolean"` |
| id params/body ids | 24-hex string; `"<field> must be a valid id"` (malformed), `"<field> is required"` (missing) |
| anything else | `400` `Unexpected field: <name>` |
| empty PATCH body | `400` `At least one field is required` |

## Read endpoints (public, active-only, paginated)

| Endpoint | Params | Success | 404 conditions (message) |
|---|---|---|---|
| `GET /classes` | pagination only | `200` paginated classes | never — always `200` (empty `items` allowed) |
| `GET /classes/:classId/curriculum-versions` | `classId` path + pagination | `200` paginated versions | class missing **or inactive** → `"Class not found"` |
| `GET /subjects?classId=&curriculumVersionId=` | both query (required) + pagination | `200` paginated subjects | class missing/inactive → `"Class not found"`; version missing/inactive **or not belonging to `classId`** → `"Curriculum version not found"` (a version of another class is reported as not found — no cross-class leakage) |
| `GET /subjects/:subjectId/chapters` | `subjectId` path + pagination | `200` paginated chapters | subject missing or inactive → `"Subject not found"` |
| `GET /chapters/:chapterId/topics` | `chapterId` path + pagination | `200` paginated topics | chapter missing or inactive → `"Chapter not found"` |

Malformed id → `400` (`"<field> must be a valid id"`). Missing `classId`/`curriculumVersionId` query → `400` (`"<field> is required"`). Reads perform **no** role check by default and never expose inactive records.

**`includeInactive=true` (Phase 3.1.2, all five lists):** gated by a route-level middleware that matches the validator exactly — only the literal string `"true"` triggers the gate. Anonymous → `401` `"Authentication required"`; authenticated `student` → `403` `"Forbidden"`; `staff`/`admin` → allowed. With the flag: the child `isActive: true` filter is dropped (inactive children appear) and parent resolution becomes *exists-only* (an inactive parent no longer 404s — still `404` if it does not exist). Without the flag (or `"false"`), behavior is byte-identical to Phase 3.1, including the `404` for an inactive parent. The `classId`↔`curriculumVersionId` ownership check on `GET /subjects` applies in both modes.

**Visibility rule:** every id *named in the request* must exist and be `isActive: true` (plus the class/version ownership check on `GET /subjects`); ancestors **not** named in the request are not re-resolved. Consequence (documented, deliberate): deactivating a class hides `/classes/:classId/curriculum-versions` and `/subjects?classId=…`, but a stale deep link such as `/chapters/:subjectId/chapters` still resolves while that subject itself is active — structural data that was already public, never content from an inactive record directly named in the URL.

## Write endpoints (staff/admin)

Parent resolution on **create**: the parent must exist and be `isActive: true`.

| Endpoint | Body (strict) | Success | Extra errors |
|---|---|---|---|
| `POST /classes` | `{ name, nameBn, order }` | `201` class | `409` `"A class with this name already exists"` |
| `POST /curriculum-versions` | `{ classId, name, nameBn, order }` | `201` version | parent: `404` `"Class not found"` / `409` `"Class is inactive"`; `409` `"A curriculum version with this name already exists for this class"` |
| `POST /subjects` | `{ curriculumVersionId, name, nameBn, order }` | `201` subject | parent: `404`/`409` `"Curriculum version …"`; `409` `"A subject with this name already exists for this curriculum version"` |
| `POST /chapters` | `{ subjectId, name, nameBn, order }` | `201` chapter | parent: `404`/`409` `"Subject …"`; `409` `"A chapter with this name already exists for this subject"` |
| `POST /topics` | `{ chapterId, name, nameBn, order }` | `201` topic | parent: `404`/`409` `"Chapter …"`; `409` `"A topic with this name already exists for this chapter"` |

| Endpoint | Body (strict, ≥ 1 field) | Success | Extra errors |
|---|---|---|---|
| `PATCH /classes/:classId` | any of `{ name, nameBn, order, isActive }` | `200` updated class | `404` `"Class not found"`; `409` duplicate-name (same message as create) — the uniqueness pre-check excludes the record itself, so re-patching the same name succeeds |
| `PATCH /curriculum-versions/:curriculumVersionId` | same fields | `200` version | `404` `"Curriculum version not found"`; `409` duplicate |
| `PATCH /subjects/:subjectId` | same fields | `200` subject | `404` `"Subject not found"`; `409` duplicate |
| `PATCH /chapters/:chapterId` | same fields | `200` chapter | `404` `"Chapter not found"`; `409` duplicate |
| `PATCH /topics/:topicId` | same fields | `200` topic | `404` `"Topic not found"`; `409` duplicate |

Notes:

- Duplicate detection is pre-checked in the service **and** raced through the unique index (`11000` → same `409`), mirroring `POST /auth/register`.
- **Names are case-insensitive duplicates (Phase 3.1.2):** the five unique indexes and every service pre-check use the same collation (`locale: 'en'`, `strength: 2`, shared as `name-collation.ts`), so `Class 6` and `class 6` are one name → `409` on create and on PATCH rename. Trimming is unchanged (Zod + Mongoose). Index-migration notes for pre-existing databases: `DATABASE_DESIGN.md`.
- `404` on create = parent missing; `409 "<Entity> is inactive"` = parent exists but is deactivated (staff-only endpoint, so the distinction leaks nothing to students).
- `404` on PATCH = record missing (by id). Inactive records **are** found and updatable — that is how reactivation works.
- `500` on any unexpected failure: generic `"Internal server error"` (central handler; details server-side only). No rate limits on curriculum endpoints.

## Phase 3.1 module structure

```
backend/src/modules/curriculum/
├── curriculum.routes.ts           # createCurriculumRouter(config): 5 public GETs (each behind the includeInactive gate); 5 POST + 5 PATCH behind requireAuth + requireRole('staff','admin')
├── curriculum.controller.ts       # parse/validate (params/body/query) → service → envelope; maps CurriculumError → status
├── curriculum.service.ts          # business logic: parent checks (exists/active), uniqueness + collation pre-checks, includeInactive filters, pagination, whitelist serializers; exports CurriculumError
├── curriculum.validation.ts       # Zod strict schemas: create/patch per entity, list query (page/limit/includeInactive), id params
├── name-collation.ts              # NAME_COLLATION = { locale: 'en', strength: 2 } — shared by the 5 unique indexes and the service pre-checks (Phase 3.1.2)
├── class.model.ts                 # Mongoose Class
├── curriculum-version.model.ts    # Mongoose CurriculumVersion
├── subject.model.ts               # Mongoose Subject
├── chapter.model.ts               # Mongoose Chapter
└── topic.model.ts                 # Mongoose Topic

backend/src/middleware/auth.ts     # Phase 3.1 addition: requireRole(...roles) → 403 "Forbidden"; requireAuth untouched
backend/src/shared/validation.ts   # Phase 3.1 addition: formatZodError (same semantics as auth's module-local copy; auth module untouched)
```

Responsibility rules (same as Phase 2): controllers never contain business logic; services never touch `req`/`res`; models never format responses; validation is module-local; curriculum models are owned by the curriculum module (no other module imports them today).

## Limitations

- **Visibility rule (deliberate):** every id *named in the request* must exist and be active (unless staff use `includeInactive`); ancestors not named in the request are not re-resolved — a saved deep link to an active child of a deactivated parent still resolves (documented above under *Read endpoints*).
- **No DELETE anywhere; no rate limits on curriculum endpoints** (documented Phase 3.1 decisions).
- **`includeInactive` is list-only:** there is no single-record `GET /:id` for any entity — staff discover inactive records through the flagged lists, and reactivation stays a `PATCH` by id.
- **`nameBn` is not unique** (decision in `DATABASE_DESIGN.md`).
- **Index migration:** databases that already built the Phase 3.1 (pre-collation) unique indexes must drop/rebuild those five indexes before the new definitions take effect — steps and risk notes in `DATABASE_DESIGN.md`. Fresh databases (including the test suites) build the collated indexes directly.

---

## How to add an endpoint (process)

1. Get the endpoint approved (product + architecture decision).
2. Add a row above with: HTTP method, full path, purpose, owning module in `backend/src/modules/`, auth requirement, status (`planned` → `implemented`).
3. Implement it inside the owning module only.
4. If the frontend uses it, add the matching client function under `src/services/` and reference it from the relevant `src/features/<feature>/` folder.
5. Update `docs/PROJECT_MAP.md` and `docs/SESSION_HANDOFF.md`.

## Planned module → API responsibility map (no paths defined)

| Module (planned) | Responsibility | Status |
|---|---|---|
| `auth` | registration, login, token lifecycle | implemented (Phase 2.1: register, login; logout/refresh deferred) |
| `users` | profile, onboarding and study-goal data | implemented (Phase 2.1 + 2026-12-14: `GET /me`, `PATCH /me`, onboarding persistence) |
| `curriculum` | subjects/chapters/topics content delivery | implemented (Phase 3.1: 5 public list endpoints + staff/admin create/PATCH for class, curriculum version, subject, chapter, topic; audio summaries still not designed) |
| `questions` | question bank access | planned |
| `exams` | exam definitions and attempt lifecycle | planned |
| `submissions` | storing answers for attempts | planned |
| `grading` | scoring attempts | planned |
| `results` | result retrieval and analysis | planned |
| `subscriptions` | plans and entitlements | planned |
| `payments` | payment provider integration | planned |
| `notifications` | notification delivery | planned |
| `support` | feedback and tickets | planned |

## Rules

- Do not implement an endpoint that has no row in the register above.
- Do not create frontend fetch/axios calls to endpoints that do not exist.
- Do not document example payloads that pretend to be real contracts — mark them `TBD` instead. (The Phase 2 payloads above are explicitly **proposed** and may not be implemented until approved.)
