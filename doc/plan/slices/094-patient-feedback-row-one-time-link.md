# 094 Patient Feedback Row One Time Link

## Goal

Show the fresh one-time patient feedback link beside the invitation row after invite or resend.

## Scope

- Reuse the `token` already returned by invite/resend responses.
- Render a row-local public feedback link only when that token is available.
- Cover browser smoke for the resent edited row link.

## Out of Scope

- Persisting plaintext tokens.
- Showing token links after reload.
- Removing the existing token-link summary list.

## Validation

- `pnpm validate`
