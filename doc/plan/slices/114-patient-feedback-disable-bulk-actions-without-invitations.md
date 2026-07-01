# 114 Patient Feedback Disable Bulk Actions Without Invitations

## Goal

Keep patient feedback bulk actions disabled until invitations exist on the page.

## Scope

- Disable `Submit patient feedback responses`, `Cancel patient feedback invitations`, and bulk `Resend patient feedback link` when no invitations are listed.
- Keep row-specific actions unchanged.
- Add browser smoke coverage for disabled before invite creation and enabled after invite creation.

## Out of Scope

- Backend API changes.
- Row action changes.
- Changing token submission behavior.

## Validation

- `pnpm validate`
