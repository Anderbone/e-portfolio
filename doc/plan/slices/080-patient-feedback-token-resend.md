# 080 Patient Feedback Token Resend

## Goal

Allow an outstanding patient feedback invitation to be resent with a fresh token link.

## Scope

- Reissue an invited patient feedback nomination with a new token hash and expiry.
- Return the fresh plaintext token only in the resend response.
- Add a resend API route for a specific patient feedback nomination.
- Add a trainee-page resend button that updates the current token link.
- Cover old-token invalidation, new-token submission, and browser resend status in smoke tests.

## Out of Scope

- Email/SMS transport for the resent token.
- Resend throttling.
- Resend audit history beyond the existing platform event.

## Validation

- `pnpm validate`
