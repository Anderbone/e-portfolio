# 030 Admin Mandatory Evidence Page

## Goal

Expose an admin mandatory evidence route that creates and lists mandatory evidence definitions and certificate records, and proves certificates feed the trainee compliance passport.

## Scope

- Add mandatory evidence definition and certificate record types/service helper in `package/feature/src/compliance`.
- Add compliance repo reads/writes for `mandatory_evidence_items` and `certification_records`.
- Update passport readiness so linked certificates satisfy mandatory evidence items.
- Add API routes for mandatory evidence state and demo certificate creation.
- Add an admin web route at `/app/admin/mandatory-evidence`.
- Extend API and browser smoke coverage.

## Out of Scope

- Full mandatory evidence CRUD wizard.
- File upload handling for certificates.
- Reminder scheduling for certificate expiry.

## Validation

- `pnpm validate`
