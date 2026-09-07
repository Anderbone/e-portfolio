# 427 - MSF Detail Browser Surface

## Goal

Expose the detailed MSF lifecycle in the browser so reviewers can inspect cycles, rater nominations, anonymised responses, released reports, and release events.

## Scope

- Add a portfolio MSF detail API backed by existing MSF repo/runtime/DB state.
- Add a browser route under the demo portfolio MSF page.
- Render cycles, nominations, responses, reports, and release-event rows with stable test IDs.
- Keep the existing MSF release page and patient feedback pages intact.
- Add browser smoke coverage after the existing MSF release flow.

## Non-Goals

- Do not add new tables.
- Do not expose rater identities beyond the existing demo rater metadata.
- Do not replace patient feedback invitation management.

## Validation

- `pnpm build`
- `pnpm exec vitest run package/feature/src/msf/tests/msf.repo.test.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
