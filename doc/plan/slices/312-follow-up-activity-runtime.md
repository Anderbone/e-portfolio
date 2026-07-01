# 312 Follow-Up Activity Runtime

Goal: Add a runtime workflow to create a follow-up activity and link it back to the source evidence.

Scope:
- Add a feature-service helper that creates a submitted follow-up activity and a `follow_up` activity link.
- Add an API route to create a follow-up from an existing activity.
- Add a trainee timeline action to create a follow-up activity from a row.
- Render and smoke-test the resulting outbound/inbound follow-up relationship.
- Extend service and API smoke coverage for follow-up creation.

Out of scope:
- Follow-up task assignment and reminder scheduling.
- Due dates and workflow-task escalation.
- Follow-up completion state.

Validation: pnpm validate
