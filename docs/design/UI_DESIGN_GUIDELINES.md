# UI Design Guidelines

> Derived from the approved design (`design-reference/design_refrence.html`), the implemented landing page, and `.github/skills/ui-quality-review/SKILL.md`.
> Status: **guidelines in effect**; formal component specs are `TBD`.

## Product principles

1. **Bangla-first.** Interface copy is Bangla. English appears only for established terms (SSC, HSC, ICT, MCQ) or where the design already uses it.
2. **Board-focused, not generic.** Content and visuals must feel specific to Bangladeshi classes 6–12 — never placeholder/stock school imagery.
3. **Calm and trustworthy.** White/light surfaces, one strong brand teal, restrained accents. Avoid dense dashboards on marketing pages.
4. **Small steps over big promises.** CTAs say what happens today ("ফ্রি শুরু করুন"), not vague slogans.

## Layout rules

- Use the 1152px content container and the spacing rhythm in `docs/design/DESIGN_SYSTEM.md`.
- Mobile-first: verify every screen at 320px, 375px, 768px, 1024px, 1280px.
- Sticky header (75px) must not cover anchored content — keep `scroll-padding-top` in sync.
- Prefer asymmetric hero + preview compositions (as in the approved design) over centered template layouts.

## Component rules

- **Buttons:** one primary (solid teal) + one secondary (outlined) per action group. Min tap target 44px (`h-11`) on touch.
- **Cards:** border `#DCE3E8`, radius 12–16px, minimal shadow. Avoid nested cards.
- **Forms:** explicit `<label>` (or `sr-only` + `aria-label`), visible focus ring, inline error text with `aria-describedby` (when forms are built).
- **Icons:** `lucide-react`, 16–24px, paired with text unless universally understood.
- **Data/statistics:** only show numbers that are real and actionable; no decorative fake charts. Mock data must be marked as demo (as the landing page does with "অ্যাপের নমুনা ইন্টারফেস").

## Accessibility (required)

- Semantic landmarks: `header`, `nav`, `main`, `section` with headings.
- Every interactive element reachable and operable by keyboard; visible `:focus-visible` outline.
- Toggle buttons expose `aria-expanded`; mobile menu exposes `aria-controls`.
- Color contrast ≥ WCAG AA for text (existing palette passes for `#4F5B62` on white; verify any new pairing).
- Respect `prefers-reduced-motion` if adding animations beyond the existing 150ms transitions.

## Responsiveness

- Hide non-essential secondary text at small breakpoints (pattern already used: `hidden sm:block`) rather than truncating.
- Grids collapse from 3 → 2 → 1 columns; never allow horizontal scroll at 320px.
- Test the phone-preview and book-preview zoom helpers at all widths (they use container queries + `zoom`).

## What to avoid

- Template-looking generic hero sections, emoji icons, gradients outside the approved CTA/hero gradients.
- Introducing a second font, a second icon library, or new color families without approval.
- Global state libraries or heavy UI kits (MUI, Chakra, etc.) — Tailwind + hand-built components only.
- Claiming a page is done when it is still a `window.alert(...)` placeholder.

## Review

Before reporting a UI task complete, run through `.github/skills/ui-quality-review/SKILL.md` (hierarchy, spacing consistency, reuse, responsiveness, meaningful data, accessibility).
