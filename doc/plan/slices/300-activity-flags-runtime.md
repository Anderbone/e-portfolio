# 300 Activity Flags Runtime

Goal: Add runtime support for activity flags on portfolio evidence.

Scope:
- Add activity flag types and service creation rules.
- Add runtime and DB-backed repository list/save paths for activity flags.
- Add evidence API routes to list and create flags for an activity.
- Show flag count and latest active flag in trainee timeline rows.
- Extend API and browser smoke coverage for creating and rendering an activity flag.

Out of scope:
- Flag resolution workflows.
- Automated AI/rule flag generation.
- Role-specific flag visibility enforcement.

Validation: pnpm validate
