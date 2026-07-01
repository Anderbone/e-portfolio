# 413 - Activity AI Check And Mapping Pages

## Goal
Expose blueprint `Activity > AI Check` and `Activity > Suggested Mappings` as dedicated browser pages.

## Scope
- Add navigation items and routes for activity AI checks and suggested mappings.
- Reuse existing AI redaction scan/review actions and state on the Activity AI Check page.
- Reuse existing AI mapping suggestion create/accept actions and state on the Suggested Mappings page.
- Render the current activity redaction, safety, mapping count, and suggestion status context on the dedicated pages.
- Prove both dedicated pages through browser smoke coverage.

## Validation
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
