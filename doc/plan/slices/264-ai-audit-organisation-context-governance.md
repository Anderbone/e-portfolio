# 264 AI Audit Organisation Context Governance

Goal: Expose AI audit event organisation context in governance rows.

Scope:
- Populate organisation id on AI audit event writes where the audit schema supports it.
- Extend AI audit event governance rows with organisation id for runtime and DB-backed paths.
- Render organisation context on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- Request id, IP address, or user agent audit metadata.
- New audit event types.
- Audit export or retention workflows.

Validation: pnpm validate
