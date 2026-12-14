# Design System

> Source of truth: `design-reference/design_refrence.html` (approved HTML design, **never overwrite**) and the implemented styles in `src/index.css` + `src/App.tsx`.
> Status: **implemented informally** (values are in use in code) but **not yet formalized** into tokens/Storybook. Token naming is `TBD`.

## Typography

| Role | Font | Source | Status |
|---|---|---|---|
| UI / body (Bangla + Latin) | Hind Siliguri (400/500/600/700) | `@fontsource/hind-siliguri` imported in `src/main.tsx` | implemented |
| Monospace / code | JetBrains Mono (500) | `@fontsource/jetbrains-mono` imported in `src/main.tsx` | implemented |
| `@theme` tokens | `--font-sans`, `--font-mono` | `src/index.css` | implemented |

Type scale in use (from `src/index.css` / `src/App.tsx`):

| Token / class | Size / line-height | Usage |
|---|---|---|
| `.section-title` | 36px / 46px, weight 700 | Section headings |
| `.eyebrow` | 13px / 18px, weight 600, color `#08749D` | Section overlines |
| Hero `h1` | 44→56→64px, weight 700 | Landing hero |
| Body default | 15–17px, color `#4F5B62` | Paragraphs |
| Small/meta | 12–13px | Captions, nav links |

Font families for any new page must stay Hind Siliguri (UI) / JetBrains Mono (code). Changing them requires approval.

## Color palette (observed in code)

| Role | Hex | Where |
|---|---|---|
| Primary brand / buttons | `#08749D` | `.primary-button`, icons, accents |
| Primary hover | `#06678D` | `.primary-button:hover` |
| Deep primary / phone mock | `#005A7C` | app-preview mock |
| Hero underline / link blue | `#026AA1` | hero highlight |
| Heading text | `#181C1F` | body text, headings |
| Secondary text | `#4F5B62` | paragraphs, nav |
| Border | `#DCE3E8` | cards, dividers, inputs |
| Light surface | `#F7F9FD` | alternating sections |
| Neutral surface | `#F1F4F7` | chips, secondary fills |
| Success / English accent | `#157363` on `#EFFAF6` | subject cards, checks |
| Bangla accent | `#B83B58` on `#FDF2F4` | subject cards |
| ICT accent | `#08749D` on `#EFF7FC` | subject cards |
| CTA gradient | `#169FD6` → `#5480CF` | `.cta-gradient` |
| Hero gradient | `rgba(239,247,252,.75)` → `#F7F9FD` → `#FFF` | `.hero-gradient` |
| Quote heading | `#274E6B` | feedback section |
| Book covers | `#87394A`, `#145D54`, `#283B78` | exam-short book cards |

A named token system (e.g. `--color-brand-500`) is **TBD** — do not invent one without approval; if formalizing, extract exactly these values.

## Shape, elevation, motion

- Radius: buttons `7px` (`.primary-button`), cards `12–16px` (`rounded-xl`/`rounded-2xl`), phone mock `40px`.
- Borders over shadows for most cards (`1px #DCE3E8`); shadows reserved for floating elements (phone mock, book cards).
- Motion: 150ms ease on color/transform for buttons and nav links; `scroll-behavior: smooth` with `scroll-padding-top: 75px` (header height). Form submitting states use lucide `Loader2` with `animate-spin`.
- Focus: `3px solid rgba(8,116,157,.28)` outline with `3px` offset (`*:focus-visible` in `src/index.css`); visually-styled choice cards use a `focus-within` outline because their native inputs are `sr-only`.
- Disabled buttons: `.primary-button:disabled` / `.secondary-button:disabled` reduce opacity and keep cursor `not-allowed`.

## Layout

- Content max-width: **1152px**, horizontal padding 20px (`px-5`) → 24px (`lg:px-6`).
- Header height: **75px**, sticky, `bg-white/95` + backdrop blur.
- Breakpoints used: `sm`, `lg`, `xl` (Tailwind defaults). Mobile-first with desktop enhancements at `lg`/`xl`.
- Section rhythm: `py-10 → py-14 → py-20` by breakpoint.

## Components in use (defined where?)

| Component / pattern | Defined in | Status |
|---|---|---|
| `.primary-button`, `.secondary-button` | `src/index.css` | implemented (CSS classes) |
| `.nav-link`, `.mobile-nav-link` | `src/index.css` | implemented |
| `.batch-chip`, `.batch-chip-active` | `src/index.css` | implemented |
| `.eyebrow`, `.section-title` | `src/index.css` | implemented |
| Hero/book preview zoom helpers | `src/index.css` | implemented |
| Header, Hero, Subjects, Features, Onboarding, TutorPreview, ExamBooks, Feedback, Faq, CtaBand | `src/App.tsx` | implemented (not extracted to components yet) |
| `AuthLayout` | `src/layouts/AuthLayout.tsx` | implemented (Batch 1) |
| `BrandMark`, `FormField`, `FormAlert` | `src/components/` | implemented (Batch 1, reused by auth/onboarding) |
| `OnboardingPage`, `ClassStep`, `GoalStep`, `ExamStep`, `ReviewStep`, `OnboardingStepper`, `ChoiceCard` | `src/features/dashboard/onboarding/` | implemented (Batch 1, feature-local) |
| React component library (`src/components/`) | — | in progress (only demonstrated-reuse components) |

Icons: `lucide-react` only. No other icon set.

## Design references

- `design-reference/design_refrence.html` — original approved design (134 KB, static HTML, absolute positioning).
- `design-reference/html-design/` — reserved for future HTML design references (empty).
- Agent skills: `.github/skills/frontend-design/SKILL.md`, `frontend-implementation`, `ui-quality-review`.
