# 337 - Admin MCP Management Page

## Goal

Give administrators a runtime management surface for MCP clients, tool definitions, and scoped tool permissions.

## Scope

- Add typed MCP client, tool definition, and tool permission models.
- Add integration service helpers for creating/disabling clients and tools and granting scoped tool permissions.
- Add runtime and DB-backed integration repo paths for MCP management state.
- Add API routes to list MCP management state, create/disable MCP clients, create/disable MCP tools, and grant scoped tool permissions.
- Add an admin MCP management page with governance dashboard metrics, client/tool/permission lists, and management actions.
- Extend service, API smoke, and browser smoke coverage.

## Validation

- `pnpm exec vitest run package/feature/src/integration/tests/integration.service.test.ts`
- `pnpm typecheck`
- `pnpm build`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
