# 257 AI Job Governance Runtime

Goal: Expose AI job execution governance state.

Scope:
- Add AI job rows to the governance read model with purpose, resource, status, requester, and timestamps.
- Populate runtime and DB-backed AI job views for governed AI suggestion and redaction runs.
- Render AI jobs on the AI governance/admin surface.
- Add API/browser smoke coverage for job rows after AI runs.

Out of scope:
- Retrying or cancelling AI jobs.
- Background queue execution.
- External model orchestration.

Validation: pnpm validate
