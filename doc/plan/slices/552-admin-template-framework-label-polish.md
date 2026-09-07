# 552 Admin Template Framework Label Polish

## Goal

Make admin template and framework rows read like product UI by replacing raw form-type and status keys with shared labels.

## Scope

- Add the shared `wpba` acronym label.
- Render admin form-template `formType` and `status` through `labelFromKey`.
- Render admin framework requirement-set `status` through `labelFromKey`.
- Add browser smoke assertions for readable admin template and framework rows.
- Update curriculum knowledge and plan records.

## Verification

- `git diff --check -- app/web/src/main.tsx scripts/web-smoke.mjs knowledge/e-portfolio/features/curriculum.md doc/plan/REVIEW_FEEDBACK.md doc/plan/STATE.md doc/plan/slices/552-admin-template-framework-label-polish.md`
- `node scripts/plan-status-smoke.mjs`
- `pnpm exec tsc -p app/web/tsconfig.json --noEmit`
- `pnpm validate`
