# 018 Local Dev API Proxy

Source: runtime gap after `017-role-worklist-rows`.

Scope:

- Make the API app runnable as a local HTTP server without adding dependencies.
- Proxy web `/api/**` requests to the local API server during Vite development.
- Add a smoke check that proves the browser dev server can reach `/api/v1/health` through the proxy.

Validation:

```bash
pnpm validate
```

Done when:

- `pnpm dev:api` starts a listening API server.
- `pnpm dev:web` proxies same-origin `/api/v1/*` requests to that server.
- Validation catches a broken local API/proxy setup.
