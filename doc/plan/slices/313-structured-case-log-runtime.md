# 313 Structured Case Log Runtime

## Goal

Add runtime support for the blueprint `case_logs` structured educational fields without introducing patient identifiers or a new app shell path.

## Scope

- Normalize structured case log context in the evidence feature service.
- Persist structured case log fields through the activity create API.
- Expose case-log-only form controls in the trainee Add Activity flow.
- Render structured case log context in timeline rows and date filtering.
- Cover the flow with service, API, and browser smoke checks.

## Non-goals

- Dedicated `case_logs` table runtime adapter.
- AI PHI scan workflow.
- Hospital import approval or supervisor attestation.

## Validation

- `pnpm --filter @eportfolio/feature test -- evidence`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm build`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
