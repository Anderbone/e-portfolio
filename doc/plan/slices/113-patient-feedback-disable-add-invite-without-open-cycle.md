# 113 Patient Feedback Disable Add Invite Without Open Cycle

## Goal

Keep `Add contact to open cycle` disabled until there is an open patient feedback cycle on the page.

## Scope

- Disable `Add contact to open cycle` when no patient feedback invitations are currently listed.
- Keep contact email validation disablement unchanged.
- Add browser smoke coverage for disabled before invite creation and enabled after invite creation.

## Out of Scope

- Backend API changes.
- Cycle selector UI.
- Changing invite persistence.

## Validation

- `pnpm validate`
