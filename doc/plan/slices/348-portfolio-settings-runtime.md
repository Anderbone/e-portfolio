# 348 - Portfolio Settings Runtime

## Goal

Expose the blueprint `portfolio_settings` controls as a runtime portfolio administration surface.

## Scope

- Add a `PortfolioSettings` evidence feature type and service helpers for default creation and settings updates.
- Add runtime fallback and DB-backed evidence repo get/save adapters for `portfolio_settings`.
- Seed default runtime portfolio settings.
- Add portfolio API routes to read settings and idempotently enable strict submission governance.
- Add a Portfolio settings web route/page with summary metrics, setting rows, and disabled strict-action state.
- Extend OpenAPI metadata, evidence service/repo tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
