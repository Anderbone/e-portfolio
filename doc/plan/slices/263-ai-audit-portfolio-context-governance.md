# 263 AI Audit Portfolio Context Governance

Goal: Expose AI audit event portfolio context in governance rows.

Scope:
- Populate portfolio id on AI audit event writes where the audit schema supports it.
- Extend AI audit event governance rows with portfolio id for runtime and DB-backed paths.
- Render portfolio context on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- Organisation context, request id, IP address, or user agent audit metadata.
- New audit event types.
- Audit export or retention workflows.

Validation: pnpm validate
