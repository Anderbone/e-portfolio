# 392 - Exam Type Description Runtime

## Goal

Carry the blueprint `exam_types.description` field through the compliance feature runtime.

## Scope

- Add optional exam type description to compliance types and demo service defaults.
- Persist and hydrate description in runtime and DB-backed exam admin state.
- Prove description in service/repo/API smoke coverage.

## Validation

- `pnpm exec tsc -p package/feature/tsconfig.json --noEmit`
- `pnpm exec vitest run package/feature/src/compliance/tests/compliance.service.test.ts package/feature/src/compliance/tests/compliance.repo.test.ts`
- `pnpm --filter @eportfolio/feature build`
- `pnpm exec tsc -p app/api/tsconfig.json --noEmit`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
