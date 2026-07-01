# Long Running Build Harness

Use this when the feature plan is bigger than one Codex session.

## Start Command

Run a goal in chat, not a shell auto-runner:

```txt
/goal Execute the e-portfolio platform plan by working one doc/plan slice at a time. Keep doc/plan/STATE.md current, run pnpm validate before handoff, and turn product feedback into the next slice.
```

Then paste the full feature plan. If the plan is not sliced yet, the first task is to create numbered files in `doc/plan/slices/`.

Use the shell command only to resume context:

```bash
pnpm plan:status
```

## Loop

1. Read `doc/plan/STATE.md`.
2. Read the active slice in `doc/plan/slices/`.
3. Implement only that slice.
4. Run `pnpm validate`.
5. Do a product pass: what is confusing, missing, risky, or weak for the user?
6. Put feedback into `doc/plan/STATE.md`.
7. Convert accepted feedback into the next slice, not random extra work.
8. Update `doc/plan/STATE.md` with the exact resume command.

## State Contract

`doc/plan/STATE.md` must always answer:

- What is the current slice?
- What was completed?
- What validation last ran?
- What product feedback is open?
- What is blocked?
- What exact command/message starts the next session?

## Session Limits

At a normal auto-continue boundary, continue from `doc/plan/STATE.md`.

Before a long hard stop, update `doc/plan/STATE.md` even if the slice is unfinished. Mark the slice `in-progress` or `blocked`, list touched files, and write the next action as one sentence.

## Done Per Slice

A slice is done only when code, tests, validation, product feedback, and state update are complete.

Skipped: automatic shell restart. Add it only if Codex cannot auto-continue reliably and we have a safe non-interactive CLI contract.
