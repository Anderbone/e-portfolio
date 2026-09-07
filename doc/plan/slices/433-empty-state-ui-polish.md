# 433 - Empty State UI Polish

## Goal

Make empty panels look intentional instead of unfinished.

## Scope

- Add one shared CSS rule for existing panel-level empty-state paragraphs.
- Exclude inline action/API status callouts from the empty-state treatment.
- Keep page components and smoke selectors unchanged.

## Non-Goals

- Do not add an `EmptyState` component and retrofit every page.
- Do not add another UI library.
- Do not rewrite empty-state copy in this slice.

## Validation

- `pnpm validate`
