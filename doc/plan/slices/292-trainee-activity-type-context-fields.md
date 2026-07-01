# 292 Trainee Activity Type Context Fields

Goal: Capture useful type-specific context when trainees add portfolio activities.

Scope:
- Add context fields to the trainee Add Activity form that adapt to selected activity type using the existing activity body payload.
- Persist accepted context fields through the existing activity create API.
- Render key context fields in timeline rows where present.
- Add API/browser smoke coverage for one non-case-log context payload.

Out of scope:
- File upload storage.
- Dedicated per-type database tables.
- Server-side saved filter presets.

Validation: pnpm validate
