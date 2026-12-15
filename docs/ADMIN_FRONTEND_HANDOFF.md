# ADMIN_FRONTEND_HANDOFF.md — PROSTUTI Admin Panel (Stage B)

> Frontend-first admin panel built against a centralized, clearly-labelled demo
> repository. No backend, database, Claude, or payment connection exists yet.
> Last verified: build + lint pass; dev-server smoke 200 for all admin routes.

## How to explore (temporary demo login)

1. Set `VITE_ENABLE_ADMIN_DEMO_LOGIN=true` (already set in committed
   `.env.development` for local dev; explicitly `false` in `.env.production`).
2. Run `corepack pnpm dev`, open `http://localhost:5173/login`.
3. Click **Admin Login (Temporary Demo)** (dark button below the student form).
   It sets only a `sessionStorage` flag (`prostuti:admin-demo=1`) — no JWT, no
   account, no API call — and navigates to `/admin`.
4. Exit via sidebar **Exit demo admin**. Real admin/staff Bearer sessions also
   pass the same guard (`AdminAccess` in `src/app/RouteGuards.tsx`).

The demo button must be disabled/removed for production once Stage C is live.

## Implemented routes (all under `/admin`, `src/layouts/AdminLayout.tsx`)

| Route | Page |
|---|---|
| `/admin` | Dashboard (demo stats, charts, quick actions) |
| `/admin/users` | User Management (search/filter, profile modal, activate/deactivate demo) |
| `/admin/academic?tab=classes\|curricula\|subjects\|chapters\|topics` | Academic Management (dependent dropdowns, CRUD modal, reorder, activate/deactivate confirm) |
| `/admin/questions` | Question Bank (filters, view/edit/duplicate/approve/publish/archive/delete) |
| `/admin/questions/new`, `/admin/questions/:id/edit` | Type-specific question form (MCQ, short, creative ক-ঘ, written + rubric) |
| `/admin/questions/import` | Bulk import: template download, CSV/JSON parse + row validation, remove-row, confirm |
| `/admin/rubrics` | Model answers & rubrics (editor + AI-evaluation preview) |
| `/admin/exams`, `/admin/exams/new`, `/admin/exams/:id`, `/admin/exams/:id/edit` | Exam list + 5-step wizard + student preview; publish validation (approved only) |
| `/admin/ai/generate` | AI generation form → simulated demo generation → Pending Approval |
| `/admin/ai/approval` | Approve/reject/edit pending (incl. AI demo) questions |
| `/admin/ai/grading`, `/admin/ai/grading/:id`, `/admin/ai/manual-review` | Grading queue + review detail (original AI vs separate human review) |
| `/admin/ai/usage` | AI usage & costs (labelled sample data, date/feature filters) |
| `/admin/complaints` | Complaints & appeals (case modal, correct marks demo, history) |
| `/admin/subscriptions` | Plans CRUD (proposed Free/Basic/Premium pricing) |
| `/admin/payments` | Payments list/detail, refund **review** only (no real action) |
| `/admin/resources` | Learning resources CRUD |
| `/admin/content` | Website content (light CMS: faq/blog/announcement/home/feature/contact) |
| `/admin/notifications` | Prepare announcements (audience, publish time) |
| `/admin/reports` | Reports + CSV export (**labelled DEMO**, from mock data) |
| `/admin/audit-logs` | Audit log viewer (search/filter; demo mutations append entries) |
| `/admin/settings` | Demo-mode controls, Stage C config checklist, dataset reset |

## Reusable components & types

- `src/components/admin/AdminUi.tsx` — `Badge`, `Card`, `PageHeader`, `DemoNotice`,
  `Modal`, `Confirm`, `Field`, `SearchBox`, `Select`, `Pagination`, `EmptyRow`,
  `BarList`, `downloadCsv`, button/input class constants, `usePaged`.
- `src/features/admin/cascade.tsx` — dependent Class→Curriculum→Subject→Chapter→Topic selects.
- `src/types/admin.ts` — all entity types (academic hierarchy, Question/Exam/GradingItem/
  Complaint/ManagedUser/Plan/Payment/Resource/ContentItem/AdminNotification/AuditEntry/AiUsageDay).
- `src/services/adminDemoService.ts` — centralized mock repository: seeded demo dataset,
  `useAdminState()` (useSyncExternalStore), `mutate(label, fn)` (clone + audit append),
  `resetDemoData()`, demo-session helpers. **Stage D swaps this module per-feature.**

## Forms & validation implemented

- Question form: type-specific fields; MCQ ≥2 options + correct selection; written
  requires model answer + rubric totalling max marks; creative ক/খ/গ/ঘ marks must total.
- Academic forms: parent-chain dependent dropdowns; name required.
- Exam wizard: title/subject required; publish blocked if unapproved questions selected.
- Import: per-row errors shown; invalid rows never imported; `.xlsx` explicitly
  deferred to server-side parsing (Stage C) with an explanatory row error.
- Grading review: corrected marks bounded 0..max.

## Expected backend operations (Stage C — see task Part 16)

Academic CRUD (reuse existing curriculum module), question bank + rubric versioning,
exam publish rules, Claude generation/grading services (backend-only key, structured
output, token/cost/latency recording), grading queue state machine, complaints,
users, plans/payments (view-only + provider verification), resources/content,
notifications, reports, audit logs, secure uploads (MIME/size/safe names, private
answer images). Admin APIs: `requireAuth` + `requireRole('staff','admin')` (existing
middleware); students get 403. No public admin registration.

## Stage C/D update (backend implemented after frontend verification)

- Backend (`backend/src/modules/{questions,exams,ai,grading,complaints,subscriptions,resources,admin,audit}`):
  staff/admin-only APIs mounted under `/api/v1/admin/*` (401 unauthenticated, 403 students via
  existing `requireAuth`+`requireRole`, DB-reloaded roles). Curriculum APIs reused as-is.
- Question validation (MCQ/written+rubric/creative ক-ঘ), rubric versioning, publish-only-approved
  exams, evaluation state machine with separate AI vs human-review records, complaints with
  correction-as-review, plans/payments (refund = review marker only), resources/content/
  notifications, reports summary, audit logs, upload-policy validation endpoint.
- AI integration (`modules/ai/ai.service.ts`): multi-provider backend service —
  `AI_PROVIDER=auto|anthropic|gemini|groq|openrouter|ollama` (auto = first configured key).
  **Free testing options:** Gemini free tier (`GEMINI_API_KEY`, `gemini-2.5-flash`, via its
  OpenAI-compatible endpoint), Groq free plan (`GROQ_API_KEY`, `openai/gpt-oss-120b`),
  OpenRouter free models (`OPENROUTER_API_KEY`, `openrouter/free` router), or local Ollama
  (`AI_PROVIDER=ollama`, no key, `http://127.0.0.1:11434/v1`). Anthropic remains supported.
  No provider configured → 503, never faked. Structured-output JSON + strict Zod validation,
  malformed AI questions rejected, generated questions saved as `pending`, grading bounds +
  low-confidence/unreadable → review, token/cost/latency/failure usage records (free tiers
  record $0), 30s timeout + 1 bounded retry, AI rate limit (10/min/IP).
- Frontend Stage D: `src/services/adminApi.ts` typed clients for all admin APIs;
  AI Generation page calls the real backend when a staff/admin session exists (503 shown
  honestly). Other pages still run on the demo store until migrated module-by-module —
  swap `adminDemoService` calls for `adminApi` calls per page (types already mirror the API).
- Secure admin provisioning: no public endpoint — provision via existing manual DB/script
  approach; deactivated users (`isActive=false`) are rejected by `requireAuth`.
- Binary uploads: metadata/policy validation endpoint implemented; actual multipart storage
  needs a chosen private storage provider (not added as a dependency yet).

## Known limitations (Stage B)

- Demo data lives only in memory (reset on reload; Settings → Reset demo data).
- AI generation/grading are simulations — Claude NOT connected; PDF/Word source
  upload records the filename only.
- XLSX import preview is server-side in Stage C (CSV/JSON work in-browser now).
- Payments/subscriptions are UI-only; no gateway, no real refunds.
- Old placeholder `src/features/admin/AdminPage.tsx` is no longer routed (kept, unreferenced).
- Chunk-size build warning only; no new dependencies were added.
