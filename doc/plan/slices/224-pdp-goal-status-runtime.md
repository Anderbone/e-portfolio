# 224 PDP Goal Status Runtime

Goal: Add status updates for PDP goals.

Scope:
- Add API support to update a PDP goal status using existing evidence service/repo types.
- Persist status changes through existing `pdp_items` storage when a database is configured, with runtime fallback storage.
- Add a web action to mark the latest planned PDP goal in progress.
- Add API/browser smoke coverage.

Out of scope:
- Supervisor comments.
- PDP action-item automation.
- New database tables.

Validation: pnpm validate
