# 273 Archive Job Policy Governance

Goal: Link archive jobs to the retention policy that governs them.

Scope:
- Ensure the demo portfolio archive job has a retention policy id across runtime and DB-backed paths.
- Persist the governing retention policy before queuing the archive job when needed.
- Render archive job policy context on the archive jobs page.
- Add API/browser smoke coverage.

Out of scope:
- Archive execution/deletion changes.
- Legal hold workflows.
- Multiple policy selection UI.

Validation: pnpm validate
