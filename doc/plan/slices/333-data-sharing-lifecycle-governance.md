# 333 - Data-Sharing Lifecycle Governance

## Goal

Add lifecycle governance to the data-sharing agreement registry so agreements can expire, revoke governed imported evidence, and be renewed as successor agreements.

## Scope

- Add service helpers for expiring and renewing data-sharing agreements.
- Validate agreement date ranges during creation and renewal.
- Add API routes for agreement expiry and renewal.
- Reuse existing imported-evidence revocation when an agreement expires.
- Add hospital integration UI controls for expiry and renewal.
- Show effective end dates, review actor metadata, and renewal predecessor metadata in the agreement registry.
- Extend service/API/browser smoke coverage for lifecycle governance.

## Validation

- `pnpm typecheck`
- `pnpm --filter @eportfolio/feature test -- integration.service.test.ts`
- `pnpm smoke`
- `pnpm validate`
