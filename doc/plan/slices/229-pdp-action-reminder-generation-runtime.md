# 229 PDP Action Reminder Generation Runtime

Goal: Include open PDP actions in reminder generation.

Scope:
- Extend the existing reminder-generation API to create an in-app trainee notification for open PDP action items.
- Reuse existing notification storage and duplicate suppression.
- Add API/browser smoke coverage.

Out of scope:
- Scheduled worker changes.
- Email/SMS fanout.
- New database tables.

Validation: pnpm validate
