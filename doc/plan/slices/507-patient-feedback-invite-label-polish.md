# 507 Patient Feedback Invite Label Polish

## Goal

Make patient feedback invitation rows use readable invite, resend, and delivery-history labels instead of raw status and notification keys.

## Changes

- Format patient invite status values with shared labels.
- Format resend notification channel/status pairs with shared labels.
- Format resend delivery-history event type and channel values with shared labels.
- Update browser smoke coverage for patient feedback invitation rows.

## Validation

- `pnpm validate`
