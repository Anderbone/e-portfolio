# 315 Case Log Supervisor Attestation Runtime

## Goal

Add a runtime supervisor attestation workflow for case logs, using the blueprint `case_log_safety_checks` `supervisor_attestation` check type.

## Scope

- Add an evidence API action to attest a case log without patient identifiers.
- Store the attestation as a `supervisor_attestation` safety check with `approved` result.
- Expose the action from trainee timeline case-log rows.
- Refresh timeline safety state immediately after attestation.
- Cover the API and browser runtime flow in smoke tests.

## Non-goals

- Full supervisor role assignment and relationship-date authorization.
- Dedicated supervisor dashboard.
- Case-log table migration.

## Validation

- `pnpm typecheck`
- `pnpm --filter @eportfolio/feature test -- evidence`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm build`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
