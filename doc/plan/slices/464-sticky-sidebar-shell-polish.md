# 464 Sticky Sidebar Shell Polish

## Goal

Keep primary navigation available on long operational pages without changing route or page behavior.

## Changes

- Make the desktop sidebar sticky, viewport-height bounded, and independently scrollable.
- Preserve the existing mobile horizontal sidebar behavior with a mobile override.
- Keep the local CSS system as the UI library choice for this slice.

## Validation

- `pnpm validate`
