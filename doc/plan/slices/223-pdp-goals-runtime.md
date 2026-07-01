# 223 PDP Goals Runtime

Goal: Add runtime-backed PDP goals for the trainee PDP page.

Scope:
- Add API-backed list/create support for PDP goals using existing evidence feature types and runtime fallback storage.
- Persist PDP goals through existing portfolio/activity structures only if a table already exists; otherwise keep runtime fallback for this slice.
- Replace the local-only PDP state in the web app with API-loaded PDP goals.
- Add API/browser smoke coverage.

Out of scope:
- Supervisor comments.
- PDP action-item workflow automation.
- New database tables.

Validation: pnpm validate
