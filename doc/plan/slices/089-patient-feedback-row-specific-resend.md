# 089 Patient Feedback Row Specific Resend

## Goal

Let trainees resend the link for the specific open patient feedback invitation row they just corrected.

## Scope

- Reuse the existing nomination-level resend API.
- Let the trainee UI pass a selected invitation ID to the resend handler.
- Add a resend action to each open invitation row.
- Cover API/browser smoke for resending an edited row to its updated recipient.

## Out of Scope

- Delivery history per invitation row.
- Automatic resend after contact edit.
- New backend routes.

## Validation

- `pnpm validate`
