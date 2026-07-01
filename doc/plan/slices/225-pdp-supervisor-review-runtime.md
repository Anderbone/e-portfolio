# 225 PDP Supervisor Review Runtime

Goal: Add supervisor review comments for PDP goals.

Scope:
- Add service/repo support for PDP reviews using the existing `pdp_reviews` table when a database is configured, with runtime fallback storage.
- Add an API route to add a supervisor review/comment to the latest PDP goal.
- Add a web action and list output for the latest PDP review.
- Add API/browser smoke coverage.

Out of scope:
- Notifications.
- Full supervisor review workflow.
- New database tables.

Validation: pnpm validate
