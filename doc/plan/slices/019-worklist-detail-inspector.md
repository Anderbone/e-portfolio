# 019 Worklist Detail Inspector

Source: product gap after `018-local-dev-api-proxy`.

Scope:

- Let users open a worklist row and inspect its detail from the API.
- Keep detail shaping in `package/feature/src/platform/service`.
- Keep the web app as a thin fetch/render layer.
- Prove the detail inspector in browser smoke.

Validation:

```bash
pnpm validate
```

Done when:

- `/api/v1/work-queues/:role/:id` returns a detail model for a runtime worklist row.
- Role worklist rows are clickable in the browser.
- The browser shows status, resource type, resource id, detail, and next action for the selected item.
