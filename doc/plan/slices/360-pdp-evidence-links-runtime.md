# 360 - PDP Evidence Links Runtime

## Goal

Expose blueprint `pdp_evidence_links` as first-class runtime records while preserving the existing PDP item evidence summary count.

## Scope

- Add a PDP evidence link feature type and service helper for `pdpItemId`, `activityId`, `linkReason`, and `linkedByUserId`.
- Persist and hydrate PDP evidence links through runtime and DB-backed evidence repository paths using the table's unique PDP item/activity relationship.
- Extend PDP API list responses with `evidenceLinks`.
- Update the existing PDP activity-link API to save both the PDP item evidence summary and the first-class evidence link record.
- Send link reason/user metadata from the learner evidence flow.
- Extend service/repo tests and API smoke coverage for PDP evidence links.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
