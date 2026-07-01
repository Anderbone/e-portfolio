# 011 Runtime Adapters and E2E Hardening

Source: completion gap after `doc/plan/slices/001-*.md` through `010-*.md`.

Scope:

- Replace route-model-only web entries with real runnable trainee, supervisor, admin, reviewer, and hospital pages.
- Wire thin API adapters to feature services for the main create/submit/release/import flows.
- Add seed data that exercises one complete cross-role portfolio.
- Add Playwright coverage for the first full browser flow.
- Add DB migration/apply smoke coverage against the configured local database.

Validation:

```bash
pnpm validate
```

Done when:

- A browser can run through a real learner activity flow.
- API routes call feature services instead of placeholder registration only.
- Seed data creates a usable cross-role portfolio.
- `pnpm validate` includes the new smoke/e2e checks.
