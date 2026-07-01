# 092 Patient Feedback Row Delivery History

## Goal

Show patient feedback resend failure and retry history directly on the invitation row.

## Scope

- Reuse loaded workflow events from notification delivery.
- Match workflow events to resend notifications by notification id.
- Render compact row history for resend delivery failure/retry events.
- Cover browser smoke for failed and requeued history on the edited row.

## Out of Scope

- New workflow APIs.
- Expanded event payload details.
- Provider-specific delivery diagnostics.

## Validation

- `pnpm validate`
