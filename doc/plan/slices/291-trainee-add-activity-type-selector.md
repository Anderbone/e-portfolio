# 291 Trainee Add Activity Type Selector

Goal: Let trainees choose the activity type when adding portfolio evidence.

Scope:
- Add an activity type selector to the trainee Add Activity form for the blueprint activity types supported by the current generic activity model.
- Accept and validate the selected activity type in the existing activity create API, preserving the current case-log default.
- Tag created activities consistently with their selected type so timeline filters work immediately.
- Add API/browser smoke coverage for creating and filtering a non-case-log activity.

Out of scope:
- File upload handling for certificates.
- Dedicated per-type form schemas.
- Imported hospital case workflow changes.

Validation: pnpm validate
