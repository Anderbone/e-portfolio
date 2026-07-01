# 267 AI Audit Actor Role Governance

Goal: Expose AI audit event actor role context in governance rows.

Scope:
- Populate actor role key on AI audit event writes where the audit schema supports it.
- Extend AI audit event governance rows with actor role key for runtime and DB-backed paths.
- Render actor role context on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- New audit event types.
- Audit export or retention workflows.
- Full role-binding resolution outside AI audit events.

Validation: pnpm validate
