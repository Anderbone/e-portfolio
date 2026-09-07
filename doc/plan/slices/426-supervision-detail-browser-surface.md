# 426 - Supervision Detail Browser Surface

## Goal

Expose supervision lifecycle detail in the browser so reviewers can inspect ESR request events, recorded supervision meetings, attendees, actions, and supervisor report linkage.

## Scope

- Add a supervision detail route under the demo portfolio supervision area.
- Reuse existing supervision APIs for review request events, meeting attendees, and meeting actions.
- Add a browser action for the existing supervision meeting API so the no-DB smoke path has meeting detail to inspect.
- Keep the existing supervision list/action page intact.
- Add browser smoke coverage for the detail page.

## Non-Goals

- Do not add new tables or services.
- Do not replace the supervisor workspace queue.
- Do not build editable meeting management beyond the existing demo creation route.

## Validation

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/evidence/tests/evidence.ui.test.ts`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
