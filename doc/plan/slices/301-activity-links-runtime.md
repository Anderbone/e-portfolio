# 301 Activity Links Runtime

Goal: Add runtime support for activity links between portfolio evidence items.

Scope:
- Add activity link types and service creation rules.
- Add runtime and DB-backed repository list/save paths for activity links.
- Add evidence API routes to list and create links for an activity.
- Show outbound and inbound link counts plus latest link summary in trainee timeline rows.
- Extend API and browser smoke coverage for creating and rendering an activity link.

Out of scope:
- Link deletion.
- Link graph visualisation.
- Role-specific link visibility enforcement.
- Attachment metadata.

Validation: pnpm validate
