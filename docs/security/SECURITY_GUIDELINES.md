# Security Guidelines

> Status: **guidelines in effect**; backend foundation (Phase 1) and authentication (Phase 2.1) are implemented — the controls below marked `implemented` are enforced in code and covered by tests.

## Threat model in one paragraph

PROSTUTI handles minors' personal data (name, class, study goals, later: exam performance and possibly payment data). The main risks are: exposed credentials in the repo, insecure auth once implemented, over-sharing student data (e.g. parent visibility), injection via any future API, and third-party script/dependency supply chain issues.

## Secrets

- Never commit API keys, JWT secrets, DB connection strings, or payment credentials.
- Secrets belong in environment variables (`.env` **is now git-ignored** — rule added 2026-12-13 alongside `backend/.env.example`; never commit real values).
- The landing page and any client bundle must never contain server secrets. Anything shipped to the browser is public.
- Rotate any secret that has ever been pasted into a chat, issue, or commit.

## Data protection (control status)

| Control | Status |
|---|---|
| Password hashing before any credential storage | implemented (Phase 2.1 — Node.js `crypto.scrypt`, parameters in `API_CONTRACTS.md` §4; `passwordHash` is `select: false` and never returned) |
| Auth scheme (JWT), token expiry, refresh rotation | implemented (Phase 2.1 — HS256 JWT, 900s access tokens, `Authorization: Bearer`; refresh rotation remains an open decision — no refresh tokens exist) |
| Authorization checks per endpoint (never trust client-sent user id/role) | implemented for Phase 2.1 endpoints (identity from verified token `sub`, role re-read from DB per request; no endpoint accepts a user id input) |
| Student data minimization; no unnecessary PII in logs | in effect for frontend (no data collection today) |
| Parent/guardian visibility of student progress — consent-based only | planned (product requirement from landing FAQ) |
| Rate limiting on auth endpoints | implemented (Phase 2.1 — `express-rate-limit`, register 5/15min, login 10/15min per IP; support endpoints = Phase 6) |
| Payment data: never store raw card numbers; use a provider's hosted fields | planned (provider TBD) |

## Frontend rules (in effect)

- No `dangerouslySetInnerHTML` with untrusted content.
- No secrets in `src/`, `index.html`, or query strings.
- External links use `rel="noopener noreferrer"` when opening a new tab.
- Keep dependencies minimal; review anything new before installing (dependency approvals: required).

## Backend rules (in effect)

- Validate all input at the boundary (Zod, strict — unknown fields rejected; implemented Phase 2.1).
- Parameterized queries via Mongoose — no string-built queries.
- Restrict CORS to an explicit allowlist of exact origins (`CORS_ORIGIN`, comma-separated; the matching origin is reflected singly); never `*`, and never `*` with credentials.
- Central error handler: return generic messages to clients, detailed logs server-side (no stack traces to clients).
- Security headers (helmet or equivalent) and HTTPS-only cookies if cookie auth is chosen.

## Reporting

Any suspected leak or vulnerability: stop work on the feature, document it in `docs/SESSION_HANDOFF.md` under *Known bugs and blockers*, and notify the project owner before continuing.
