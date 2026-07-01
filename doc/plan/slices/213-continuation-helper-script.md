# 213 Continuation Helper Script

Goal: Add a small continuation helper for long-running plan resumption.

Scope:
- Add a script that reads `doc/plan/STATE.md` and prints the current status, next command, active/next slice path, and a copy-ready resume prompt.
- Add an npm script for the helper.
- Add smoke coverage so `pnpm validate` proves the helper keeps working.
- Keep it local and non-mutating.

Out of scope:
- Shell-driven Codex auto-restart.
- Network calls.
- Background daemons.

Validation: pnpm validate
