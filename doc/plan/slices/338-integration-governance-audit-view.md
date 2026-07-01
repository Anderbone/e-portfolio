# 338 - Integration Governance Audit View

## Goal

Give governance and audit users a single runtime view of integration controls across data sharing, provenance, sync/webhook health, MCP approvals, revoked imports, and security trail evidence.

## Scope

- Add an integration governance audit API endpoint that composes existing integration, MCP, webhook, provenance, and security data.
- Record an audit security event and platform event when the integration governance audit view is read.
- Wire the platform integration repo to the shared webhook runtime store so webhook intake appears in integration audit reads.
- Add an Integration audit web page with governance dashboard metrics, findings, MCP governance details, sync/webhook audit rows, provenance controls, and security trail rows.
- Refresh the audit page on navigation so late MCP/import/sync actions are reflected.
- Extend API and browser smoke coverage for the governance audit endpoint and page.

## Validation

- `pnpm typecheck`
- `pnpm exec tsx scripts/api-smoke.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
