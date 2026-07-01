# 381 - MSF Rater Nomination Detail Fields Runtime

## Goal

Carry blueprint MSF rater nomination detail fields through MSF types, service creation, repository persistence, API responses, and smoke coverage.

## Scope

- Add nominated-by user, optional rater user id, rater role label, invited timestamp, and responded timestamp fields to `MsfRaterNomination`.
- Default nominated-by user from the cycle opener and invited timestamp from creation time.
- Extend DB-backed nomination inserts, updates, returned rows, and hydration paths for open cycles, patient-feedback nominations, cancellation, resend, token lookup, and released reports.
- Expose nomination detail fields in patient-feedback nomination API views.
- Populate patient-feedback role labels and peer role labels in platform routes.
- Extend service, repository, and API smoke coverage for nomination detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
