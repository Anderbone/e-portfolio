# 057 Notification Channel Fanout

## Goal

Make notification channel preferences create the matching notification rows.

## Scope

- Fan out generated notifications to enabled `in_app`, `email`, and `sms` channels.
- Keep email/SMS rows as pending notification records; no provider send.
- Add default templates for all supported channels.
- Keep duplicate detection channel-aware so newly enabled channels can backfill.

## Out of Scope

- External email/SMS provider integration.
- Provider delivery receipts.
- Separate digest batch records.

## Validation

- `pnpm validate`
