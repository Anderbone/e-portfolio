# 014 Browser Role Workflows

Source: runtime gap after `013-drizzle-backed-persistence`.

Scope:

- Add browser-visible command surfaces for the existing cross-role API workflows.
- Keep the web shell thin: browser commands call API adapters; feature behavior remains in `package/feature`.
- Extend the Playwright smoke to drive role workflow buttons and assert visible results.
- Avoid a new dev server or proxy dependency; route smoke-test API calls into the existing built Hono app.

Validation:

```bash
pnpm validate
```

Done when:

- Supervisor, ARCP, admin, hospital, AI, export, MCP, and WPBA workflow commands are reachable from the web app.
- Browser smoke proves those commands complete through the API route layer.
- The workflow result ledger shows stable status feedback without layout shifts.
