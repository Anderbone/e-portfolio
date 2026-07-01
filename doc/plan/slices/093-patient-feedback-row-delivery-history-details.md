# 093 Patient Feedback Row Delivery History Details

## Goal

Show useful channel and timestamp details for patient feedback resend delivery history on each invitation row.

## Scope

- Reuse existing notification workflow event payloads.
- Render event type, channel, and timestamp for matched resend delivery history.
- Cover browser smoke with channel/timestamp history assertions.

## Out of Scope

- New workflow-event APIs.
- Provider-specific diagnostics beyond the existing event payload.
- Redesigning the invitation row.

## Validation

- `pnpm validate`
