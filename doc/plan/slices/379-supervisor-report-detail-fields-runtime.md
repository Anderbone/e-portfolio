# 379 - Supervisor Report Detail Fields Runtime

## Goal

Carry blueprint supervisor report placement and review-period fields through supervision types, service creation, repository persistence, API responses, and smoke coverage.

## Scope

- Add `placementId` and `reviewPeriodId` to the `SupervisorReport` feature type.
- Include placement and review-period context when creating supervisor reports and their generated locked activities.
- Extend the supervision repository DB adapter to select and insert `supervisor_reports.placement_id` and `review_period_id`.
- Merge DB-backed supervisor report reads with runtime fallback rows, matching the review request hybrid behavior.
- Populate report context in the demo supervisor-report API route.
- Extend service, repository, and API smoke coverage for report detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
