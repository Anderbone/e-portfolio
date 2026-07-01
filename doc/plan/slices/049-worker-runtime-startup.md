# 049 Worker Runtime Startup

## Goal

Make `app/worker` start pg-boss, register jobs, and shut down cleanly when run through `pnpm dev:worker`.

## Scope

- Add a testable worker runtime startup function.
- Keep the existing job registry as the only job source.
- Use the existing shutdown handler for SIGINT/SIGTERM.
- Extend worker smoke coverage.

## Out of Scope

- New worker jobs.
- Process manager/deployment config.
- A custom scheduler beyond pg-boss.

## Validation

- `pnpm validate`
