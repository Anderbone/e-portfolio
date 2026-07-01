# 111 Patient Feedback Disable Invite Invalid Contact Email

## Goal

Keep patient feedback invite actions disabled when entered contact emails are blank or invalid.

## Scope

- Disable `Invite patient feedback` unless every entered contact email passes the current API rule.
- Disable `Add contact to open cycle` unless the last entered contact email passes the current API rule.
- Add browser smoke coverage for disabled and re-enabled invite actions.

## Out of Scope

- Full RFC email validation.
- Changing API validation.
- Inline row editors.

## Validation

- `pnpm validate`
