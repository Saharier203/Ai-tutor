# Frontend Architecture

> Status: **implemented for the landing page; feature architecture planned.**

## Current implementation

| File | Role |
|---|---|
| `index.html` | Vite entry; `lang="en"` today, theme color `#08749D`, root div |
| `src/main.tsx` | React root; imports font CSS, `src/index.css`, renders `<App />` |
| `src/App.tsx` | Entire landing page: `Header`, `Hero`, `AppPreview`, `TrustStrip`, `Subjects`, `Features`, `Onboarding`, `TutorPreview`, `ExamBooks`, `Feedback`, `Faq`, `CtaBand`, plus data arrays (`subjectCards`, `features`, `faqs`, `books`) |
| `src/index.css` | Tailwind import, `@theme` font tokens, base styles, reusable classes (`.primary-button`, `.secondary-button`, `.nav-link`, `.eyebrow`, `.section-title`, `.batch-chip`, hero/book preview zoom helpers) |
| `src/assets/` | Empty (kept for component-local assets) |

### Conventions observed in the current code

- Bangla-first UI copy; English mixed in where natural (subject names, labels).
- Colors as arbitrary Tailwind values (`bg-[#08749D]`, `text-[#4F5B62]`) and a few CSS custom classes in `index.css`. A formal token set is `TBD` (see `docs/design/DESIGN_SYSTEM.md`).
- Icons: named imports from `lucide-react`.
- Accessibility: `aria-expanded`, `aria-controls`, `aria-label`, `sr-only` labels, `:focus-visible` outline.
- Placeholder actions use `window.alert(...)` for login, onboarding form, and feedback form — these are explicitly **not** implemented features.

## Planned structure (not yet created as code)

```
src/
├── app/            app shell, router, providers        (planned)
├── layouts/        page layouts (public, auth, dashboard) (planned)
├── components/     genuinely reusable UI               (planned)
├── features/       one folder per product feature      (folders created, code planned)
│   ├── public/         landing, pricing-less public pages
│   ├── auth/           login, register, reset
│   ├── dashboard/      student home, mission, schedule
│   ├── curriculum/     subjects, chapters, topics, audio
│   ├── exams/          practice tests, MCQ/creative
│   ├── results/        scores, error analysis, progress
│   ├── books/          exam-short book previews
│   ├── subscriptions/  plans and checkout UI
│   ├── notifications/  notification center UI
│   ├── support/        help, feedback, contact
│   └── admin/          admin console UI
├── services/       API client functions               (planned)
├── hooks/          custom React hooks                 (planned)
├── types/          shared TypeScript types            (planned)
├── constants/      app-wide constants                 (planned)
├── utils/          pure helpers                       (planned)
└── mocks/          mock data used by planned features (planned)
```

## Rules

1. A component belongs to a feature folder unless it is used by (demonstrated) two or more features — then it goes to `src/components/`.
2. Mock/placeholder data stays out of components (move to `src/mocks/` when features are built).
3. No global state library. Local state + props first; shared client state only with a concrete requirement.
4. API calls live in `src/services/` — never scattered inside components. (No services exist yet; no API exists yet.)
5. TypeScript stays strict; no `any` in new code.
6. Routing will be introduced with `react-router-dom` when the first non-landing page is built; `src/App.tsx` will then become a thin shell and page code moves into `src/features/<feature>/`.

## Tooling

- Build: `tsc -b && vite build` (`pnpm build`)
- Dev: `pnpm dev`
- Lint: oxlint (`pnpm lint`), config in `.oxlintrc.json`
- No test runner installed yet (`TBD`, see `docs/development/TESTING_GUIDELINES.md`)
