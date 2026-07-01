# 269 AI Audit Read Events Governance

Goal: Expose AI audit read events in governance rows.

Scope:
- Add audit read event schema support where missing.
- Record AI governance read events for runtime and DB-backed paths.
- Render read event rows on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- Full read auditing for every platform route.
- Audit export or retention workflows.
- Security event workflows.

Validation: pnpm validate
