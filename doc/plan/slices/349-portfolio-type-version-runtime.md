# 349 - Portfolio Type Version Runtime

## Goal

Expose blueprint `portfolio_types` and `portfolio_type_versions` as a runtime portfolio administration surface.

## Scope

- Add `PortfolioType` and `PortfolioTypeVersion` evidence feature types, plus service helpers for validated creation.
- Hydrate blueprint portfolio instance fields such as type/version IDs, training dates, and current training level.
- Add runtime fallback and DB-backed evidence repo list/save adapters for portfolio types and versions.
- Seed the Psychiatry Trainee portfolio type and its published 2026 default layout version.
- Add portfolio type API routes to list type/version state and idempotently publish a 2027 review layout version.
- Add a Portfolio types admin web route/page with summary metrics, type/version lists, and disabled published-action state.
- Extend OpenAPI metadata, evidence service/repo tests, API smoke, and browser smoke.

## Validation

- `pnpm typecheck`
- `pnpm validate`
