# 017 Role Worklist Rows

Source: runtime gap after `016-role-work-queues`.

Scope:

- Add row-level role worklists for current runtime workflow records.
- Keep worklist shaping in `package/feature/src/platform/service`.
- Expose the rows through a thin API adapter.
- Render role-specific rows below queue counts in the web app.

Validation:

```bash
pnpm validate
```

Done when:

- Supervisor, ARCP reviewer, admin, and hospital role pages show worklist rows after their workflow commands.
- Browser smoke proves rows appear from the API, not only local result messages.
