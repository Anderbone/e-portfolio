# 268 AI Audit Change Payload Governance

Goal: Expose AI audit event before/after payload context in governance rows.

Scope:
- Populate before/after JSON payloads on AI audit event writes where the audit schema supports them.
- Extend AI audit event governance rows with payload summaries for runtime and DB-backed paths.
- Render change payload context on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- Full audit export or retention workflows.
- Large raw payload viewers.
- New audit event types.

Validation: pnpm validate
