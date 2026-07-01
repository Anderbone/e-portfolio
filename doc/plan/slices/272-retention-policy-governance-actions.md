# 272 Retention Policy Governance Actions

Goal: Make data retention policies governable from the admin import/migration surface.

Scope:
- Add runtime and DB-backed retention policy save/update support.
- Provide an API path that changes a demo retention policy through the compliance repo.
- Render retention policy timing details and the updated policy state on the existing imports/admin page.
- Add API/browser smoke coverage.

Out of scope:
- Legal hold workflows.
- Physical deletion or archive execution changes.
- Per-resource policy assignment UI.

Validation: pnpm validate
