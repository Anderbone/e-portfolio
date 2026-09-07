# 435 - Panel Link UI Polish

## Goal

Make drilldown and review links inside operational panels visibly actionable.

## Scope

- Add one shared link affordance for links inside `.panel`.
- Keep sidebar navigation, route structure, and component markup unchanged.
- Preserve the local shadcn-like CSS system instead of adding another UI library.

## Non-Goals

- Do not introduce a link component abstraction.
- Do not rewrite page-level link markup.
- Do not change route or API behavior.

## Validation

- `pnpm validate`
