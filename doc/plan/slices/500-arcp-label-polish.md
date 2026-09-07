# 500 ARCP Label Polish

## Goal

Make ARCP rows read like review workflow UI instead of exposing reviewer IDs, status keys, package keys, preparation check keys, and visibility keys.

## Changes

- Format ARCP event, assignment, access-window, preparation-check, package, outcome, note, appeal, action-item, and profile-prompt rows with shared labels.
- Add ARCP-specific labels for reviewer/admin demo users, required-form and MSF checks, and ARCP outcome resources.
- Keep browser smoke coverage on the human-readable ARCP rows across trainee, reviewer, admin, package, detail, appeal, action, and profile-prompt pages.

## Validation

- `pnpm validate`
