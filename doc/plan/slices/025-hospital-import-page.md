# 025 Hospital Import Page

Source: product gap after `024-admin-export-page` and pasted platform spec sections 19 and Phase 10.

Scope:

- Add a hospital-facing case transfer page.
- List imported de-identified case evidence and MCP approval requests through the API.
- Let hospital users run the existing de-identified case import and MCP approval request flows from the route.
- Keep route behavior in the app shell and hospital/MCP state in the integration repo/API path.

Validation:

```bash
pnpm validate
```

Done when:

- `/app/hospital/case-transfers` renders import/MCP actions and lists.
- The page can import a de-identified case and request MCP approval through API routes.
- Browser smoke proves imported case provenance and pending MCP approval render.
