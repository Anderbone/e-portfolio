# 436 - Nested Grid UI Polish

## Goal

Keep dashboard summary panels aligned with the rest of each operational page.

## Scope

- Flatten direct nested `.grid` containers so reused dashboard sections do not create a boxed grid inside the page grid.
- Keep `GovernanceDashboard` markup and all page components unchanged.
- Preserve the local CSS system.

## Non-Goals

- Do not rewrite dashboard components.
- Do not change route, API, or data behavior.
- Do not add layout dependencies.

## Validation

- `pnpm validate`
