# 097 Patient Feedback Row Link Refresh Required Status

## Goal

Show a clear row-level status when a patient feedback invitation has no current one-time link after contact edit, so trainees know to resend before sharing.

## Scope

- Add a minimal row message for invited patient feedback rows without a token.
- Keep resend as the only action that creates a fresh visible link.
- Add browser smoke coverage for the post-edit message and its removal after resend.

## Out of Scope

- Adding new backend state.
- Changing notification delivery.
- Redesigning the invitation list.

## Validation

- `pnpm validate`
