---
name: frontend-implementation
description: Implement approved PROSTUTI frontend features with reusable React components and accessible responsive layouts
---

# Frontend Implementation

Use this skill when building or changing approved frontend code.

## Implementation Workflow

1. Inspect the relevant existing files and approved visual direction.
2. Identify the feature's real responsibilities and page boundaries.
3. Organize code by feature; place genuinely reusable UI in shared component folders.
4. Extract reusable components only when there is actual, demonstrated repetition.
5. Keep components small, understandable, and focused.
6. Use proper, explicit TypeScript types and interfaces.
7. Separate mock data from UI components.
8. Support responsive desktop and mobile layouts.
9. Implement accessible forms, buttons, links, labels, validation states, and keyboard navigation.
10. Avoid duplicated markup, oversized components, unnecessary abstractions, and global state.
11. Preserve the approved design system, routes, and existing behavior.
12. Verify routes and key interactions.
13. Run the production build after meaningful changes.

## Frontend Boundaries

- Keep frontend-only development independent of backend implementation.
- Do not add backend APIs or authentication logic unless they are explicitly approved and documented.
- Do not expose secrets or introduce sensitive student data handling.
- Use mock data only for explicitly frontend-only or preintegration work.
