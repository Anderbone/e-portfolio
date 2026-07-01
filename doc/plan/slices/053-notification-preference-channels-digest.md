# 053 Notification Preference Channels Digest

## Goal

Bring notification preferences up to the blueprint by supporting SMS enablement and digest frequency.

## Scope

- Add `sms_enabled` and `digest_frequency` to notification preferences.
- Carry the new fields through platform types, service helpers, runtime/DB repo, and API.
- Extend the existing notification settings page with SMS/digest visibility and a demo update action.
- Extend unit/API/browser smoke coverage.

## Out of Scope

- Real SMS delivery.
- Digest worker scheduling.
- Per-template preference editing UI.

## Validation

- `pnpm validate`
