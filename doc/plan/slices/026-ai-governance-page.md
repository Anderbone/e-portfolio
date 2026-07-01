# 026 AI Governance Page

Source: product gap after `025-hospital-import-page` and pasted platform spec sections 17 and Phase 9.

Scope:

- Add an admin-facing AI governance page.
- List AI suggestions, model run summaries, and AI audit events through the API.
- Let admin create and accept the existing AI mapping suggestion flow from the route.
- Keep route behavior in the app shell and AI state in the AI repo/API path.

Validation:

```bash
pnpm validate
```

Done when:

- `/app/admin/ai` renders AI actions, suggestions, model runs, and audit events.
- The page can create and accept an AI suggestion through API routes.
- Browser smoke proves the AI-generated label, accepted status, and AI audit event render.
