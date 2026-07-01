# 074 Patient Feedback Open Cycle Persistence

## Goal

Persist patient feedback collection before release so invite tokens and partial responses survive API restarts.

## Scope

- Save open patient feedback MSF cycles and nominations through the MSF repo.
- Resolve patient feedback submissions by token hash from persisted nominations.
- Persist each anonymous response before the release threshold is met.
- Update released-report persistence so pre-existing collecting cycles become released.
- Add DB-aware API smoke checks for open and released patient feedback state.

## Out of Scope

- Public patient-facing form UI.
- Patient identity capture.
- Reminder or expiry handling for unsubmitted tokens.

## Validation

- `pnpm validate`
