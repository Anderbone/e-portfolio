# 459 Admin Template Framework Routes

## Goal

Make the registered admin template and framework routes render useful setup pages instead of falling through to the generic admin role page.

## Scope

- Link `/app/admin/templates` and `/app/admin/frameworks` from the Admin operations hub model.
- Render dedicated admin setup pages using already-loaded form template, requirement set, assessment type, and snapshot state.
- Extend browser smoke coverage for the links and route dashboards.
- Update plan state and curriculum knowledge notes.

## Validation

- `node scripts/web-smoke.mjs`
- `pnpm validate`
- `node scripts/plan-status-smoke.mjs`
