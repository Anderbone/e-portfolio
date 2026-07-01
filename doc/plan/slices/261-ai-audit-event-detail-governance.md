# 261 AI Audit Event Detail Governance

Goal: Expose AI audit event actor and timestamp metadata.

Scope:
- Extend AI audit event governance rows with actor user id and occurred timestamp.
- Populate runtime and DB-backed audit event views for governed AI run, accept, and reject events.
- Render audit event actor/timestamp details on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- New audit event types beyond existing AI governance events.
- Audit retention, export, or tamper-evidence workflows.
- Prompt/body disclosure.

Validation: pnpm validate
