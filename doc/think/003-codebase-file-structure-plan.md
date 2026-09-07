status: done
created_at: 2026-07-01T15:08:46+01:00
updated_at: 2026-07-01T15:40:38+01:00
done_at: 2026-07-01T15:40:38+01:00
independent: yes
dependencies: none

# Codebase File Structure Plan

## Open Questions

- None.

## Goal

Make the codebase navigable by feature and responsibility. `index.ts` should be a small export surface, not the place where feature behavior lives.

## Evidence

- `package/feature/src` has 59 `index.ts` files.
- Large behavior files include:
  - `package/feature/src/evidence/repo/index.ts` at about 3,802 lines.
  - `package/feature/src/integration/repo/index.ts` at about 2,863 lines.
  - `package/feature/src/arcp/repo/index.ts` at about 2,205 lines.
  - `package/feature/src/compliance/service/index.ts` at about 953 lines.
  - `app/web/src/main.tsx` at about 17,037 lines.
- The Cable Flow reference uses feature-named files such as `repo.attribute.server.ts`, `service.attribute-rename.server.ts`, `type.attribute.ts`, and `index.attribute.server.ts`.

## Scope

- Adopt feature-named files for new and refactored modules:
  - `type.<feature>.ts`
  - `repo.<feature-workflow>.ts`
  - `service.<feature-workflow>.ts`
  - `ui.<feature-workflow>.tsx` or route/component-specific names
  - `index.<feature>.ts` as the public barrel
- Split the largest files by aggregate/workflow, starting with web and the biggest feature repos.
- Keep public import paths stable where practical by re-exporting from the old `index.ts` during the transition.
- Add a small dependency-cruiser or script check later only if naming drift returns.

## Non-Goals

- Do not refactor all features in one slice.
- Do not change behavior while moving code unless a compile error exposes a real bug.
- Do not introduce a generic feature framework.

## Implementation Tasks

- Done: started with `compliance` service by moving behavior into `service.compliance.ts` and leaving `service/index.ts` as an export barrel.
- Done: added `scripts/feature-structure-check.mjs` and wired it into `pnpm validate` so new non-barrel feature `index.ts` files fail validation unless intentionally grandfathered.
- Done: updated `doc/architecture/example-feature-slice.md` so future feature work starts from feature-named files.
- Remaining: continue splitting the largest legacy files by aggregate/workflow in later cleanup slices.
- Update imports in tests and app adapters only where needed.
- Split `app/web/src/main.tsx` after navigation is shortened:
  - navigation model/rendering
  - API client helpers
  - page components by route group
  - shared form/status primitives only if reused
- Add one focused smoke or unit check per moved behavior group if existing coverage is weak.

## Guardrails

- Preserve architecture direction: `types -> repo -> service -> app adapter`.
- UI may import types and service, not repo.
- Avoid moving code across feature ownership just to reduce line count.
- No barrel chains deeper than one level.

## Verification

- `pnpm exec tsc --noEmit`
- `pnpm validate`
