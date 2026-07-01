# 024 Admin Export Page

Source: product gap after `023-supervision-review-page` and pasted platform spec sections 20 and Phase 8.

Scope:

- Add an admin-facing exports page.
- List export jobs and export audit events through the API.
- Let admin request the existing portfolio PDF export flow from the route.
- Keep route behavior in the app shell and export/audit state in the compliance repo/API path.

Validation:

```bash
pnpm validate
```

Done when:

- `/app/admin/exports` renders an export action, queued jobs, and audit events.
- The page can request a portfolio export through API routes.
- Browser smoke proves the queued export and export audit event render.
