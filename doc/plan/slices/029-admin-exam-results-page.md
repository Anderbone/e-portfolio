# 029 Admin Exam Results Page

## Goal

Expose an admin exam results route that imports and lists exam results, and proves imported results feed the trainee compliance passport.

## Scope

- Add exam result state types and service helper in `package/feature/src/compliance`.
- Add compliance repo reads/writes for exam types, diets, and results.
- Add API routes for exam result state and demo import.
- Add an admin web route at `/app/admin/exams`.
- Extend API and browser smoke coverage.

## Out of Scope

- Bulk upload UI.
- Exam scheduling CRUD.
- Final CCT workflow.

## Validation

- `pnpm validate`
