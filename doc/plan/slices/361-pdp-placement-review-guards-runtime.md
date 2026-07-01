# 361 - PDP Placement Review Guards Runtime

## Goal

Enforce PDP placement and review-period reference integrity so placement-scoped PDP items cannot be created with missing placement or review records.

## Scope

- Normalize PDP item `placementId` and `reviewPeriodId` inputs in the evidence service.
- Reject PDP creation when a supplied placement id is not an existing non-archived placement for the portfolio.
- Reject PDP creation when a supplied review period id is not present for the portfolio.
- Keep valid placement/review-period-linked PDP creation working for the learner PDP flow.
- Extend service and API smoke coverage for normalized and invalid PDP scope references.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
