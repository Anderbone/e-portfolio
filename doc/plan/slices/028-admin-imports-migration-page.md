# 028 Admin Imports Migration Page

## Goal

Expose an admin imports and migration route that shows import templates, batches, rows, retention policies, and portfolio migration/read-only state from the runtime API.

## Scope

- Add import admin state types and service helpers in `package/feature/src/compliance`.
- Add compliance repo reads/writes for import batches, rows, mapping templates, retention policies, and portfolio read-only migration mode.
- Add API routes for import state, legacy CSV import, and read-only migration mode.
- Add an admin web route at `/app/admin/imports`.
- Extend API and browser smoke coverage.

## Out of Scope

- Full import wizard UI.
- Per-table admin CRUD for every compliance table.
- Destructive retention/delete jobs.

## Validation

- `pnpm validate`
