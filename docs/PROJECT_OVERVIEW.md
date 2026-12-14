# PROSTUTI — Project Overview

## Product

PROSTUTI (প্রস্তুতি) — "শিখো বুঝে, এগিয়ে যাও" — is a Bangla-first educational platform for Bangladeshi students in Classes 6–12, built around the SSC/HSC board syllabus.

### Core value propositions (from the approved landing page)

- Personalized study schedule ("আজ কী পড়বেন?")
- Topic-by-topic explanations with examples
- Board-style MCQ and creative-question practice before the real exam
- AI tutor for step-by-step doubt solving (demo only today; live AI is a later phase)
- Audio summaries of topics
- Spaced revision reminders
- Error explanations ("ভুলই হোক শেখার পথ")
- Progress tracking (study time, exam results, growth)

### Product surfaces

| Surface | Purpose | Status |
|---|---|---|
| Public landing page | Marketing, feature explanation, FAQ, CTA | Implemented (single-page) |
| Onboarding | Student goal/class/exam-date setup (incl. frontend-only "skip for now" flow) | Implemented (real API; server-persisted) |
| Auth (login/register) | Student accounts | Implemented (real API) |
| Student dashboard | Daily mission, schedule, progress | Implemented (profile/subjects real; exams/progress await backend modules) |
| Curriculum | Subject/chapter/topic learning | Implemented browsing screens (real API; content data pending seeding) |
| Exams | Practice tests, MCQ/creative questions | Planned |
| Results | Scores, error analysis, suggestions | Planned |
| Exam-short books | Revision book previews/downloads | Planned (preview cards only on landing) |
| Subscriptions | Free/paid plans | Planned (no pricing implemented) |
| Notifications | Reminders, revision nudges | Planned |
| Support | Help, feedback, contact | Implemented page (mailto; ticket system pending backend) |
| Admin | Content/user administration | Planned |

## Scope rules

- Frontend phase first; backend integration is a separate, later phase.
- Do not invent backend behavior, auth flows, or data contracts — they are `TBD` until approved in `docs/architecture/API_CONTRACTS.md`.
- No pricing/payment claims until the subscriptions/payment design is approved.

## Technology

See `AGENTS.md` for the approved stack. Summary: React + TypeScript + Vite + Tailwind CSS v4 + React Router on the frontend; Node.js + Express + TypeScript + MongoDB + Mongoose on the backend (planned); pnpm; Vercel deployment target.

## Key documents

- `docs/PROJECT_MAP.md` — where everything lives and its status.
- `docs/SESSION_HANDOFF.md` — what was done last and what to do next.
- `design-reference/design_refrence.html` — approved visual design source (never overwrite).
