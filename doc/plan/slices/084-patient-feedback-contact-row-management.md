# 084 Patient Feedback Contact Row Management

## Goal

Let trainees add or remove patient feedback recipient rows before creating invitations.

## Scope

- Add a trainee-page action to append another patient feedback contact row.
- Allow extra rows to be removed while keeping the minimum two contacts required by the API.
- Keep invite submission using the existing contacts payload.
- Cover browser smoke for adding, removing, and inviting with the edited row set.

## Out of Scope

- Drag-and-drop row ordering.
- Bulk paste/import of patient contacts.
- Changing the two-contact minimum.

## Validation

- `pnpm validate`
