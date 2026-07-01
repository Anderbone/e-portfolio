# 016 Role Work Queues

Source: runtime gap after `015-api-backed-learner-evidence`.

Scope:

- Turn role pages from command-only panels into simple work queues backed by the API runtime state.
- Reuse `/api/v1/runtime-state`; do not add record-detail APIs until the UI needs row-level records.
- Refresh queue counts after browser workflow commands.
- Extend browser smoke to prove queue counts move after role actions.

Validation:

```bash
pnpm validate
```

Done when:

- Supervisor, ARCP reviewer, admin, and hospital pages show API-backed queue summaries.
- Queue summaries update after workflow commands complete.
- Playwright smoke fails if runtime-state stops feeding the role pages.
