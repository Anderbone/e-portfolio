# 072 Patient Feedback Runtime Page

## Goal

Add a dedicated runtime path for patient feedback reports.

## Scope

- Reuse the existing MSF cycle/report machinery for `patient_feedback`.
- Add patient feedback list/release API routes.
- Add a trainee patient feedback page.
- Cover patient feedback in API and browser smoke.

## Out of Scope

- External patient token intake UI.
- Patient identity capture.
- Separate patient feedback database tables.

## Validation

- `pnpm validate`
