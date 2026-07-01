# 174 Plan Status Surface Resume Command

## Goal

Surface the resume command at the top of `pnpm plan:status`.

## Scope

- Parse `doc/plan/STATE.md` for `status`, `current_slice`, `last_completed_slice`, and `next_command`.
- Print those fields before the full state dump.
- Keep the existing full state and slice listing output.
- Add a small smoke check for the summary output.

## Out of Scope

- Shell auto-running Codex.
- Changing the slice workflow.
- Adding dependencies.

## Validation

- `pnpm validate`
