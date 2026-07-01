# 271 Import Row Error Governance

Goal: Expose failed import row detail in governance/admin views.

Scope:
- Add runtime and DB-backed import row error listing for governance.
- Record at least one failed or validation-error import row from an existing import path.
- Render import row error details on an existing import/admin page.
- Add API/browser smoke coverage.

Out of scope:
- Full CSV parser replacement.
- Rollback workflow implementation.
- External file storage integration.

Validation: pnpm validate
