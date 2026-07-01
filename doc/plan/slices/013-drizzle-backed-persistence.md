# 013 Drizzle-Backed Persistence

Source: remaining completion gap after `012-api-persistence-and-cross-role-flows`.

Scope:

- Move API runtime state behind feature repo methods backed by Drizzle.
- Make `pnpm --filter @eportfolio/db db:seed` insert the cross-role seed fixture into the configured database.
- Add a safe database smoke that applies migrations and reads back the seeded portfolio when `DATABASE_URL` is configured.
- Keep the in-process runtime store only as a test fallback.

Validation:

```bash
pnpm validate
```

Done when:

- API cross-role smoke proves persisted reads after writes.
- Seed inserts real database rows for tenant, users, programme, portfolio, and initial evidence.
- Validation remains safe when no local database is configured.
