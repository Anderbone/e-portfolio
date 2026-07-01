# 265 AI Audit Request Context Governance

Goal: Expose AI audit event request trace context in governance rows.

Scope:
- Populate request id on AI audit event writes where the audit schema supports it.
- Extend AI audit event governance rows with request id for runtime and DB-backed paths.
- Render request context on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- IP address or user agent audit metadata.
- New audit event types.
- Audit export or retention workflows.

Validation: pnpm validate
