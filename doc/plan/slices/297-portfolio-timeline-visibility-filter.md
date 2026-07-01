# 297 Portfolio Timeline Visibility Filter

Goal: Let trainees filter portfolio timeline rows by activity visibility.

Scope:
- Add a visibility value to local timeline filters.
- Add a visibility select control to the timeline filter grid.
- Filter activity rows by visibility using the existing local filtering path.
- Extend browser smoke coverage for reviewer-visible and supervisor-visible activity rows.

Out of scope:
- Server-side visibility filtering.
- Role-specific access enforcement.
- Saved filter presets.

Validation: pnpm validate
