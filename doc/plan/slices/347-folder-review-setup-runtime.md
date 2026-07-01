# 347 - Folder Review Setup Runtime

## Goal

Make the blueprint training-stage, portfolio-folder, and review-period model usable at runtime for placement review setup.

## Scope

- Extend evidence feature types for `training_stages`, `portfolio_folders`, and `review_periods`.
- Add service constructors with title/code, date-range, LTFT, and active parent validation.
- Add runtime fallback and DB-backed evidence repo list/save adapters for training stages, portfolio folders, and review periods.
- Seed a CT1 training stage, general adult psychiatry placement folder, and open placement review period.
- Add portfolio API routes to list folder review setup and idempotently create a liaison placement folder plus review period.
- Add a Folder review setup web route/page with summary metrics, stage/folder/review rows, and disabled create-control state.
- Extend OpenAPI metadata, evidence service/repo tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
