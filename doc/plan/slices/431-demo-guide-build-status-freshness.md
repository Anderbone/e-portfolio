# 431 - Demo Guide Build Status Freshness

## Goal

Keep the Demo Guide from showing stale slice-specific build status.

## Scope

- Replace the hardcoded completed-slice value with stable source-of-truth references.
- Add browser smoke coverage that fails if the old stale slice id returns.
- Keep the Demo Guide as the first review surface.

## Non-Goals

- Do not add a build-status API.
- Do not parse plan files at runtime.
- Do not add another UI library.

## Validation

- `pnpm validate`
