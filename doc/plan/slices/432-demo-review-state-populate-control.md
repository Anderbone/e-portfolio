# 432 - Demo Review State Populate Control

## Goal

Make it easy for reviewers to create representative workflow state from the Demo Guide.

## Scope

- Add a Demo Guide control that runs the existing high-level workflow actions in sequence.
- Reuse the existing web workflow executor and result ledger.
- Keep reset separate so reviewers can clear polluted in-memory state.
- Add smoke coverage that the populate control is visible and ready.

## Non-Goals

- Do not duplicate workflow logic in a new backend endpoint.
- Do not click the populate action in the full browser smoke sequence.
- Do not add a new UI library.

## Validation

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
