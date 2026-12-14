# Frontend Architecture

> Status: **implemented for the landing page + Batch 1 auth/onboarding (frontend-only mock); dashboard and remaining features planned.**

## Current implementation

| File | Role |
|---|---|
| `index.html` | Vite entry; `lang="en"` today, theme color `#08749D`, root div |
| `src/main.tsx` | React root; imports font CSS, `src/index.css`, renders `<AppRouter />` |
| `src/app/AppRouter.tsx` | `BrowserRouter` route shell: `/`, `/login`, `/register`, `/onboarding`; unknown paths redirect to `/` |
| `src/App.tsx` | Entire landing page: `Header`, `Hero`, `AppPreview`, `TrustStrip`, `Subjects`, `Features`, `Onboarding`, `TutorPreview`, `ExamBooks`, `Feedback`, `Faq`, `CtaBand`, plus data arrays (`subjectCards`, `features`, `faqs`, `books`); login/onboarding CTAs route via `Link` |
| `src/layouts/AuthLayout.tsx` | Shared login/register shell (brand header, benefit panel, form card, footer slot) |
| `src/components/` | `BrandMark`, `FormField` (label/error/hint/password reveal), `FormAlert` — shared across auth/onboarding |
| `src/features/auth/` | `LoginPage`, `RegisterPage`, `authMessages` (frontend-only mock) |
| `src/features/dashboard/onboarding/` | `OnboardingPage` + `ClassStep`, `GoalStep`, `ExamStep`, `ReviewStep`, `OnboardingStepper`, `ChoiceCard` |
| `src/services/` | `mockAuthService`, `mockOnboardingService` — simulated latency, `localStorage` only, no network, no password storage |
| `src/mocks/` | `onboardingOptions` (classes, versions, goals, daily time, target GPA + lookups) |
| `src/types/` | `auth.ts`, `onboarding.ts` |
| `src/hooks/` | `usePageTitle` |
| `src/utils/` | `storage`, `validation`, `date`, `number` |
| `src/index.css` | Tailwind import, `@theme` font tokens, base styles, reusable classes (`.primary-button`, `.secondary-button`, `.nav-link`, `.eyebrow`, `.section-title`, `.batch-chip`, hero/book preview zoom helpers, disabled button state) |
| `src/assets/` | Empty (kept for component-local assets) |

### Conventions observed in the current code

- Bangla-first UI copy; English mixed in where natural (subject names, labels).
- Colors as arbitrary Tailwind values (`bg-[#08749D]`, `text-[#4F5B62]`) and a few CSS custom classes in `index.css`. A formal token set is `TBD` (see `docs/design/DESIGN_SYSTEM.md`).
- Icons: named imports from `lucide-react`.
- Accessibility: `aria-expanded`, `aria-controls`, `aria-label`, `aria-invalid`, `aria-describedby`, native radios/checkboxes (visually styled), `sr-only` labels, `:focus-visible` outline.
- Batch 1 auth/onboarding is **frontend-only**: services are explicitly named `mock*`, store demo name/email/session/profile in `localStorage`, never store passwords, and make no network calls. Replace with `src/services/` API clients only after contracts exist.
- The only remaining `window.alert(...)` placeholders are the support/feedback action (and the static AI tutor demo), which are out of Batch 1 scope.

## Target structure (partially implemented)

```
src/
├── app/            app shell, router, providers        (router implemented; providers planned)
├── layouts/        page layouts (public, auth, dashboard) (auth implemented; public/dashboard planned)
├── components/     genuinely reusable UI               (BrandMark, FormField, FormAlert)
├── features/       one folder per product feature
│   ├── public/         landing, pricing-less public pages (landing still in src/App.tsx)
│   ├── auth/           login, register, reset           (login/register implemented; reset planned)
│   ├── dashboard/      student home, mission, schedule, onboarding (onboarding implemented; home planned)
│   ├── curriculum/     subjects, chapters, topics, audio (planned)
│   ├── exams/          practice tests, MCQ/creative      (planned)
│   ├── results/        scores, error analysis, progress  (planned)
│   ├── books/          exam-short book previews          (planned)
│   ├── subscriptions/  plans and checkout UI             (planned)
│   ├── notifications/  notification center UI            (planned)
│   ├── support/        help, feedback, contact           (planned)
│   └── admin/          admin console UI                  (planned)
├── services/       API clients + mock services          (mock auth/onboarding implemented)
├── hooks/          custom React hooks                   (usePageTitle)
├── types/          shared TypeScript types              (auth, onboarding)
├── constants/      app-wide constants                   (planned)
├── utils/          pure helpers                         (storage, validation, date, number)
└── mocks/          mock data used by planned features   (onboarding options)
```

## Rules

1. A component belongs to a feature folder unless it is used by (demonstrated) two or more features — then it goes to `src/components/`.
2. Mock/placeholder data stays out of components (move to `src/mocks/` when features are built).
3. No global state library. Local state + props first; shared client state only with a concrete requirement.
4. API calls live in `src/services/` — never scattered inside components. Today `src/services/` contains only explicitly named mock services; no real API calls exist.
5. TypeScript stays strict; no `any` in new code.
6. Routing is implemented with `react-router-dom` (`src/app/AppRouter.tsx`). `src/App.tsx` remains the landing component; it can become a thin shell when the landing is extracted into `src/features/public/`.

## Tooling

- Build: `tsc -b && vite build` (`pnpm build`)
- Dev: `pnpm dev`
- Lint: oxlint (`pnpm lint`), config in `.oxlintrc.json`
- No test runner installed yet (`TBD`, see `docs/development/TESTING_GUIDELINES.md`)
