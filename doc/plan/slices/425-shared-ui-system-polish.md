# 425 - Shared UI System Polish

## Goal

Make the existing app shell and page primitives feel like one finished product without adding a new UI dependency.

## Scope

- Use the installed `lucide-react` package for primary navigation icons.
- Add shared CSS tokens for surfaces, text, lines, accent, nav, and focus states.
- Polish the primary sidebar, panels, queue summaries, forms, buttons, lists, and mobile navigation.
- Keep the seven-link primary navigation and all deep routes stable.

## Validation

- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
