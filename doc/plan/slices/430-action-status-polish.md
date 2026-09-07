# 430 - Action Status Polish

## Goal

Make action and API status feedback easier to scan across existing pages.

## Scope

- Reuse existing `data-testid` status paragraphs.
- Add one shared CSS treatment for status text in `app/web/src/style.css`.
- Keep component props, route contracts, and smoke selectors unchanged.

## Non-Goals

- Do not add MUI or shadcn packages.
- Do not rewrite each page component.
- Do not add a toast system until the existing inline status pattern fails review.

## Validation

- `pnpm validate`
