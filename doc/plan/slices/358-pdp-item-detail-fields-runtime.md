# 358 - PDP Item Detail Fields Runtime

## Goal

Expose the blueprint PDP item detail fields through runtime creation, persistence, API responses, and the learner PDP page.

## Scope

- Extend PDP item service input and status updates for placement/review links, learning need, action plan, success criteria, target date, priority, creator/reviewer users, and achieved timestamps.
- Persist and hydrate the expanded PDP item columns through runtime and DB-backed evidence repository paths.
- Accept and return PDP detail fields through the portfolio PDP API.
- Seed and create demo PDP items with placement/review-period links and detail fields.
- Render PDP priority, learning need, action plan, success criteria, target date, and achieved timestamp in the learner PDP list.
- Extend service/repo tests, API smoke, and browser smoke for the PDP detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
