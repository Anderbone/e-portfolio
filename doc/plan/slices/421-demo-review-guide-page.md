# 421 - Demo Review Guide Page

## Goal

Make the runnable demo easier to review by adding a first-stop guide page inside the web app.

## Scope

- Add a `/app/demo-guide` route.
- Add a top sidebar link for the guide.
- Render the recommended review path through portfolio, evidence, assessments, patient feedback, ARCP, imports/exports, and form builder.
- Add browser smoke coverage for the guide and key route links.

## Validation

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
