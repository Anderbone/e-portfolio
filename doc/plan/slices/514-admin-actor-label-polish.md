# 514 Admin Actor Label Polish

## Goal

Make admin actor labels readable in activity revision history and data-sharing agreement review rows.

## Changes

- Format activity revision `changedByUserId` values with the shared label helper.
- Format data-sharing agreement review actor metadata with the shared label helper.
- Update browser smoke coverage for both admin actor labels.
- Update evidence and integration knowledge pages for the actor-label UI expectation.

## Validation

- `pnpm validate`
