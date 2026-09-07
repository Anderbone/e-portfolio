# 610-data-access-security-source-label-polish

Goal: Make data-access audit security event metadata readable.

Scope:
- Label occurred timestamp, client IP, and source metadata in data-access audit security event rows.
- Keep the existing data-access audit layout and data flow.
- Update browser smoke assertions for the labelled security metadata.
- Update Compliance knowledge and build state.

Validation:
- `pnpm validate`
