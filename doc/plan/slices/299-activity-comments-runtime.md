# 299 Activity Comments Runtime

Goal: Add runtime support for activity comments on portfolio evidence.

Scope:
- Add activity comment types and service creation rules.
- Add runtime and DB-backed repository list/save paths for activity comments.
- Add evidence API routes to list and create comments for an activity.
- Show comment count and latest comment in trainee timeline rows.
- Extend API and browser smoke coverage for creating and rendering an activity comment.

Out of scope:
- Nested comment threads.
- Comment deletion/moderation.
- Role-specific comment visibility enforcement beyond stored visibility metadata.

Validation: pnpm validate
