# 058 Admin ARCP Blocker Escalation

## Goal

Notify admins when blocking ARCP items remain.

## Scope

- Create an admin escalation notification from open ARCP blocker/action items.
- Include the escalation in reminder generation.
- Add channel templates for the escalation notification type.
- Keep duplicate detection channel-aware for trainee and admin notification rows.

## Out of Scope

- A separate admin notification centre page.
- Escalation policy configuration.
- External email/SMS provider sends.

## Validation

- `pnpm validate`
