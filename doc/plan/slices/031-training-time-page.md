# 031 Training Time Page

## Goal

Expose a trainee training time route that records LTFT/absence-style training time adjustments and proves they feed the compliance passport.

## Scope

- Add training time record types and service helper in `package/feature/src/compliance`.
- Add compliance repo reads/writes for `training_time_records`.
- Add API routes for training time state and demo LTFT record creation.
- Add a trainee web route at `/app/portfolios/demo/training-time`.
- Extend API and browser smoke coverage.

## Out of Scope

- Calendar-based duration calculations.
- Approval workflow beyond recording approved state.
- Reminder scheduling.

## Validation

- `pnpm validate`
