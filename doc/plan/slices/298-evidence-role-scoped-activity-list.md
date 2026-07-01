# 298 Evidence Role Scoped Activity List

Goal: Apply the activity visibility model to portfolio activity list reads.

Scope:
- Add a feature-service helper that filters activities for a viewer role.
- Support owner, supervisor, reviewer, and organisation/admin-style role reads.
- Apply the helper in the evidence activity list API through an explicit viewer-role query parameter while preserving the owner default.
- Extend service and API smoke coverage to prove role-specific visibility.

Out of scope:
- Real session/authentication integration.
- Relationship-date access windows.
- Row-level database predicates.
- Browser role switching for the trainee timeline.

Validation: pnpm validate
