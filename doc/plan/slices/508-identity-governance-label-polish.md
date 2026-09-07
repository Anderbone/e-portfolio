# 508 Identity Governance Label Polish

## Goal

Make identity governance rows use readable user, permission, scope, source, and status labels instead of raw internal keys.

## Changes

- Format identity profile, role binding, permission default, registration, programme, cohort, audit, access grant, delegation, and support-access rows with shared labels.
- Add labels for seeded dotted permission keys used by the identity governance surface.
- Update browser smoke coverage for the identity governance rows.

## Validation

- `pnpm validate`
