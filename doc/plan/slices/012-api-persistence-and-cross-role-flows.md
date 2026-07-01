# 012 API Persistence and Cross-Role Flows

Source: remaining completion gap after `011-runtime-adapters-e2e-hardening`.

Scope:

- Expand API adapters beyond evidence to assessment submission, supervisor report, MSF release, ARCP release/acknowledgement, AI suggestion review, export request, and hospital case import.
- Replace in-memory API state with a small persistence boundary that can use the generated Drizzle schema.
- Turn the seed fixture into database insert/update seed commands.
- Extend Playwright from learner-only smoke to one cross-role flow.

Validation:

```bash
pnpm validate
```

Done when:

- Cross-role API calls use feature services and persist through the configured DB boundary.
- Seed command creates a usable portfolio in the database.
- Browser/API smoke covers learner, supervisor, reviewer, admin, and hospital transitions.
