# Database Design (MongoDB / Mongoose)

> Status: **connection implemented (Phase 1); `User` model approved and implemented (Phase 2.1, 2026-12-13) as `backend/src/modules/users/user.model.ts`; curriculum models (`Class`, `CurriculumVersion`, `Subject`, `Chapter`, `Topic`) approved and implemented (Phase 3.1, 2026-12-14) as `backend/src/modules/curriculum/*.model.ts`, with Phase 3.1.2 (2026-12-14) case-insensitive collation added to all five unique indexes.** Entries are added only when a model is explicitly approved for implementation.

## Current state

| Item | Status |
|---|---|
| MongoDB connection (`backend/src/config/database.ts`) | implemented (Phase 1) |
| Mongoose dependency | installed (`backend/package.json`, Phase 1) |
| Any `*.model.ts` file | `backend/src/modules/users/user.model.ts` (Phase 2.1); `backend/src/modules/curriculum/{class,curriculum-version,subject,chapter,topic}.model.ts` (Phase 3.1) |
| `User` model design (below) | **approved and implemented 2026-12-13 (Phase 2.1)** |
| Curriculum model designs (below) | **approved and implemented 2026-12-14 (Phase 3.1)** |

## Model: `User` (Phase 2 authentication — implemented 2026-12-13)

> Prepared 2026-12-13 as part of the Phase 2 authentication contracts; approved and implemented in Phase 2.1. The field list is deliberately minimal — every field traces to a documented requirement, and nothing is added "just in case".

- **Model name:** `User`
- **Collection:** `users`
- **File:** `backend/src/modules/users/user.model.ts` — owned by the `users` module; the `auth` module imports it (module structure documented in `docs/architecture/API_CONTRACTS.md`)
- **Purpose:** authentication credentials, role, and the student's own profile/onboarding state. Onboarding data is stored on the user document (2026-12-14) so the student journey is database-backed without inventing a separate profile collection.

### Fields

| Field | Type | Rules | Requirement source |
|---|---|---|---|
| `email` | string | required; normalized (trim + lowercase) before save and before lookup; unique | login identifier — Phase 2 proposal (email + password); existing documentation did not specify an identifier |
| `passwordHash` | string | required; Mongoose `select: false`; format `scrypt$<N>$<r>$<p>$<salt-b64>$<hash-b64>` (cost parameters embedded in the string so they can be raised later without breaking existing hashes); never returned by any API and never logged | `docs/security/SECURITY_GUIDELINES.md`: password hashing before any credential storage (algorithm was `TBD`; Node.js `crypto.scrypt` proposed — no new dependency) |
| `role` | string enum | required; allowed values `student`, `staff`, `admin`; default `student`; **public registration always creates `student`** (server-forced; the register request schema contains no role field) | `DATABASE_DESIGN` accounts area ("Student/staff accounts") and `docs/PROJECT_MAP.md` (admin role, model `TBD`); no other roles are documented and none may be invented |
| `name` | string | optional for legacy accounts; trimmed; max 100; registration requires 2–100 chars; profile update allows 2–100 | student identity for dashboard/profile (added 2026-12-14) |
| `class` | ObjectId ref `Class` | optional; must be active when set; validated by `PATCH /users/me` | onboarding class selection; uses the implemented curriculum hierarchy |
| `curriculumVersion` | ObjectId ref `CurriculumVersion` | optional; must be active and belong to `class` | onboarding curriculum/version selection |
| `goalIds` | string[] | default `[]`; max 10 | onboarding study goals (UI-defined constants) |
| `dailyMinutes` | number | optional; integer 15–1440 | onboarding daily study time |
| `examName` | string | optional; trimmed; max 100 | onboarding target exam |
| `examYear` | number | optional; integer 2000–2100 | onboarding target exam year |
| `examDate` | Date | optional; stores a date-only value | onboarding target exam date |
| `targetGpa` | string | optional; one of `5.00`, `4.50`, `4.00`, `3.50`, `best` | onboarding target GPA |
| `onboardingCompleted` | boolean | required; default `false`; server-derived, never client-writable directly | gates student routes and dashboard access |
| `onboardingCompletedAt` | Date | optional; set when completion transitions to `true` | audit of onboarding completion |
| `createdAt` | Date | maintained by Mongoose `timestamps: true` | standard audit field |
| `updatedAt` | Date | maintained by Mongoose `timestamps: true` | standard audit field |

**Email change policy (2026-12-13 review correction):** the stored `email` is **not mutable through any Phase 2 endpoint** (`PATCH /users/me` is deferred — see `API_CONTRACTS.md`). Changing a login identifier requires a future email-verification workflow (notification channel `TBD`); **email verification does not exist today and is not claimed anywhere in this design.** When that workflow is designed, the change policy is documented here and in the API contract before implementation.

**Deliberately excluded — no requirement found in the documentation:**

- **Account status / active flag** — no moderation, ban, suspension, or deactivation requirement exists anywhere in the docs. Add only when a requirement is documented (e.g. admin console, roadmap Phase 6).
- ~~**Profile fields**~~ — **added 2026-12-14** for the student journey (`name`, class/curriculum refs, goals, daily time, target exam/GPA, completion state). Email and role remain immutable through the profile endpoint.
- **Email-verification / password-reset tokens** — password reset is deferred until email-delivery infrastructure exists (notification channel `TBD`).
- **Refresh-token storage** — the refresh-token strategy is an open decision; no refresh tokens exist in Phase 2.
- **Parent/guardian linkage** — parent visibility is consent-based (`SECURITY_GUIDELINES`, landing FAQ requirement) and roadmap-deferred; there are no parent accounts.

### Indexes

| Index | Type | Reason |
|---|---|---|
| `email` | unique | one account per email; values are stored normalized (lowercase), so a plain unique index gives case-insensitive uniqueness without a collation |

No other indexes — no Phase 2 query pattern justifies one.

### Sensitive field protection

- `passwordHash` is `select: false` — queries must explicitly opt in (`.select('+passwordHash')`), and only inside login / credential-verification logic.
- API responses are whitelisted to `id`, `email`, `role`, `createdAt` — `passwordHash` never appears in any response body.
- Raw passwords and `passwordHash` must never be logged (see `docs/security/SECURITY_GUIDELINES.md`).
- `JWT_SECRET` never touches this model — token signing/verification lives in `backend/src/shared/token.ts` (see module structure in `docs/architecture/API_CONTRACTS.md`).

### Relationships

- `class` → `Class` and `curriculumVersion` → `CurriculumVersion` (optional until onboarding; validated for active status and ownership). No separate profile collection exists. Parent-visibility consent records remain roadmap-deferred.

### Staff and admin account creation

> Requirement: public registration must not allow users to create `staff` or `admin` accounts.

1. **Public registration** (`POST /api/v1/auth/register`) hardcodes `role: "student"` server-side. The register request schema contains **no** `role` field and validation is strict (unknown fields rejected with 400), so role-injection attempts fail at the boundary.
2. **No API endpoint creates `staff` or `admin` accounts in Phase 2.** The admin console is roadmap Phase 6 (access-control design `TBD`); inventing a provisioning endpoint now would violate the no-invented-endpoints rule.
3. **Provisioning mechanism (proposed — awaiting approval):** a one-off local script `backend/scripts/provision-user.ts`, run manually via `node --import tsx backend/scripts/provision-user.ts`. It needs no package.json script and no new dependency. Mandatory requirements for the script (2026-12-13 review):
   - **Password input must not echo to the terminal** — read interactively from stdin with echo disabled (masked prompt), so bystanders/screen recordings never see it.
   - **Passwords must never appear in logs or command-line arguments** — never passed via argv (argv leaks into shell history and process lists like `ps`), never written to stdout/stderr or any log file; only the derived hash reaches the database.
   - **Existing accounts must not be overwritten** — if the normalized email already exists, the script aborts with a clear message and makes no changes (no in-place role/password rewrites through this path).
   - **Only authorized operators can execute provisioning** — the script is a local, manually run tool with no network exposure; execution requires shell access to the machine holding the repository/database, which is restricted to the project owner and explicitly authorized operators. It is never deployed as a service or exposed via any API.
   - **Role assignment must be explicit** — the target role (`staff` or `admin`) must be provided as a required argument validated against the enum; there is no default role, and `student` provisioning is left to public registration.
   - It hashes the password with the same scrypt parameters as the auth module and normalizes the email.
   - Rejected alternatives (recorded for the owner): env-seeded bootstrap admin (places credentials in environment files and adds startup side effects); a provisioning API endpoint (no admin console exists to justify or protect it — Phase 6).

## Models: curriculum hierarchy (Phase 3.1 — implemented 2026-12-14)

> Prepared and implemented 2026-12-14 as Phase 3.1. Five models form one tree: `Class` → `CurriculumVersion` → `Subject` → `Chapter` → `Topic`. The shape is deliberately uniform: every model has `name` (English), `nameBn` (Bangla), `order` (sort position), `isActive` (soft deactivation), and `timestamps`; every child also has exactly one parent reference. Structure only — curriculum *content* (descriptions, audio summaries) is not part of these models.

### Hierarchy and relationships

```
Class (top level — Class 6 … Class 12)
 └── CurriculumVersion  (a syllabus version as it applies to one class)
      └── Subject       (e.g. Bangla, English, Math — scoped to one version)
           └── Chapter  (scoped to one subject)
                └── Topic (scoped to one chapter)
```

- Parent links are stored on the child (`ref` set for future populate; no population is required by current queries — reads walk down from an id supplied by the client).
- **No denormalization:** `Subject` does not copy `class` (it is derivable via its `CurriculumVersion`), and no entity stores path/ancestor ids. Reads that take both `classId` and `curriculumVersionId` validate that the version belongs to the class at request time.
- `Class` is the only model without a parent reference.

### Common fields (all five models)

| Field | Type | Rules | Requirement source |
|---|---|---|---|
| `name` | string | required; trimmed; max 100; **unique within its scope, case-insensitive** (global for `Class`, per-parent for the rest) — the English name is the natural/duplicate key | task: prevent duplicate records; matches the `User.email` "one natural key" pattern; case-insensitivity added Phase 3.1.2 (collation, below) |
| `nameBn` | string | required; trimmed; max 100; **not** DB-unique (uniqueness enforced on `name` only — see decision below) | task: Bangla + English curriculum content |
| `order` | number | required; integer ≥ 0; listing sort key (`{ order: 1, _id: 1 }`) | deterministic ordering of classes/versions/subjects/chapters/topics (alphabetical order is wrong for e.g. Class 10 vs Class 6) |
| `isActive` | boolean | required; default `true`; **soft deactivation only — no hard delete exists anywhere in the module** | task: safe deactivation; records may later be referenced by questions/exams |
| `createdAt` / `updatedAt` | Date | `timestamps: true` | standard audit fields |

### Per-model specifics

| Model | File | Collection | Parent field | Unique index | Notes |
|---|---|---|---|---|---|
| `Class` | `backend/src/modules/curriculum/class.model.ts` | `classes` | — | `name` | top level |
| `CurriculumVersion` | `backend/src/modules/curriculum/curriculum-version.model.ts` | `curriculumversions` | `class` → `Class` | `{ class, name }` | one class's syllabus version |
| `Subject` | `backend/src/modules/curriculum/subject.model.ts` | `subjects` | `curriculumVersion` → `CurriculumVersion` | `{ curriculumVersion, name }` | does **not** store `class` |
| `Chapter` | `backend/src/modules/curriculum/chapter.model.ts` | `chapters` | `subject` → `Subject` | `{ subject, name }` | |
| `Topic` | `backend/src/modules/curriculum/topic.model.ts` | `topics` | `chapter` → `Chapter` | `{ chapter, name }` | |

All five unique-index columns above also carry the shared case-insensitive collation — see *Indexes*.

### Indexes

| Model | Index | Type | Collation | Reason |
|---|---|---|---|---|
| `Class` | `name` | unique | `locale: 'en', strength: 2` | one class per name, regardless of capitalization |
| `CurriculumVersion` | `class` + `name` | unique compound | `locale: 'en', strength: 2` | one version per name per class; prefix also serves "versions for a class" queries |
| `Subject` | `curriculumVersion` + `name` | unique compound | `locale: 'en', strength: 2` | one subject per name per version; prefix serves "subjects for a version" queries |
| `Chapter` | `subject` + `name` | unique compound | `locale: 'en', strength: 2` | one chapter per name per subject; prefix serves "chapters for a subject" queries |
| `Topic` | `chapter` + `name` | unique compound | `locale: 'en', strength: 2` | one topic per name per chapter; prefix serves "topics for a chapter" queries |

**Case-insensitive uniqueness (Phase 3.1.2):** all five unique indexes carry the collation defined once in `backend/src/modules/curriculum/name-collation.ts` (`{ locale: 'en', strength: 2 }` — case-insensitive, accent-sensitive), and the service duplicate pre-checks run with the **same** collation so the friendly `409` and the database-level `11000 → 409` race path agree. Stored names keep their original capitalization; only comparison is folded. (`User.email` reaches the same effect by storing lowercase — curriculum names must stay display-ready, so collation is the mechanism instead.)

**Index migration (existing databases only):** the Phase 3.1 release created these same five index names (`name_1`, `class_1_name_1`, …) **without** collation. MongoDB refuses to rebuild an index with the same name but different options (`IndexOptionsConflict`, code 85), so on any database that already ran Phase 3.1 code the new definitions will not take effect until the old indexes are dropped. Procedure — **no documents are deleted by this**:

1. Verify duplicates first (case-variant pairs would block the new build): for each scope, check for names equal under case folding.
2. Drop each old index by name: `db.classes.dropIndex("name_1")` (and `curriculumversions` → `class_1_name_1`, `subjects` → `curriculumVersion_1_name_1`, `chapters` → `subject_1_name_1`, `topics` → `chapter_1_name_1`).
3. Restart the backend (or run `Model.syncIndexes()`): mongoose rebuilds the five indexes with collation.

Fresh databases (including `tests/auth.db.test.ts`'s `prostuti_test` and `tests/curriculum.db.test.ts`'s `prostuti_test_curriculum`, both dropped per run) build the collated indexes directly — the curriculum suite calls `Model.init()` up front so a broken/conflicting index definition fails the suite loudly.

No query-performance indexes beyond the uniqueness compounds: every collection is small (curriculum structure, not content) and list queries filter on the parent, which each compound index serves by prefix. Duplicate-key races (`11000`) map to `409` in the service, mirroring `register`.

### Decisions and deliberate exclusions

- **`name` uniqueness is case-insensitive (Phase 3.1.2).** `"Class 6"` and `"class 6"` are the same natural key: the unique indexes use `strength: 2` collation and the service pre-checks use the same options (shared `name-collation.ts`). The alternative — storing a lowercased key column — was rejected as a larger schema change for the same effect; `nameBn` (Bangla, no case) needs no equivalent. Pre-collation databases need the index migration described under *Indexes*.
- **`nameBn` is not DB-unique.** The English `name` is the single natural key per scope (same pattern as `User.email`); a Bangla-only collision with a differing English name is a content-quality issue for staff, not a schema invariant. (If the owner later wants it, add `{ parent, nameBn }` unique indexes — documented here so the choice is visible, not accidental.)
- **No hard delete.** Deactivation is `isActive: false` via `PATCH`; nothing in the module accepts a DELETE, because questions/exams (future modules) will reference these ids.
- **No slugs, descriptions, audio-summary fields, or content bodies** — no requirement exists yet; audio summaries are roadmap-deferred.
- **No `year` field on `CurriculumVersion`** — the year/label belongs in `name`.
- **Parent references are immutable through the API** (PATCH schemas accept only `name`, `nameBn`, `order`, `isActive`) — no reparenting, so a subtree can never be orphaned or cross-linked by an update.
- `CurriculumVersion` has an `order` field (like every other level) so listing never depends on name format or language.

## Planned entity areas (candidates only — NOT approved models)

These are product areas that will likely need persistence. Names, fields, and relationships are **TBD** and must be approved here before any model file is written.

| Area | Owning backend module (planned) | Model name | File location | Purpose | Relationships | Status |
|---|---|---|---|---|---|---|
| Accounts | `backend/src/modules/auth/`, `users/` | `User` | `backend/src/modules/users/user.model.ts` | Student/staff/admin accounts: credentials + role (profiles/goals = later design) | none in Phase 2 (profiles, parent consent = `TBD`) | **implemented (Phase 2.1, 2026-12-13)** |
| Curriculum | `backend/src/modules/curriculum/` | `Class`, `CurriculumVersion`, `Subject`, `Chapter`, `Topic` | `backend/src/modules/curriculum/{class,curriculum-version,subject,chapter,topic}.model.ts` | Class → version → subject → chapter → topic structure (Bangla + English names, ordering, soft deactivation) | parent refs per hierarchy above; no other models reference them yet | **implemented (Phase 3.1, 2026-12-14)** |
| Question bank | `backend/src/modules/questions/` | TBD | TBD | MCQ and creative questions, explanations | TBD | TBD |
| Exams & attempts | `backend/src/modules/exams/`, `submissions/` | TBD | TBD | Exam definitions, attempts, answers | TBD | TBD |
| Grading & results | `backend/src/modules/grading/`, `results/` | TBD | TBD | Scores, error categories, suggestions | TBD | TBD |
| Subscriptions & payments | `backend/src/modules/subscriptions/`, `payments/` | TBD | TBD | Plans, entitlements, payment records | TBD | TBD |
| Notifications | `backend/src/modules/notifications/` | TBD | TBD | Scheduled reminders, delivery log | TBD | TBD |
| Support | `backend/src/modules/support/` | TBD | TBD | Feedback, tickets | TBD | TBD |

## Rules for updating this document

1. Before creating a model file, add a row here with: model name, exact file path, purpose, relationships, status `planned` → then `implemented` after the file exists.
2. Never commit a model that is not listed here.
3. Do not copy field-level designs from other projects; design for PROSTUTI's approved scope.
4. Student data privacy requirements are in `docs/security/SECURITY_GUIDELINES.md`.
