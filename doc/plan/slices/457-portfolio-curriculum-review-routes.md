# 457 Portfolio Curriculum Review Routes

## Goal

Make the registered trainee portfolio curriculum, curriculum coverage, and review routes render useful portfolio dashboards instead of falling through to the generic evidence form.

## Scope

- Add portfolio curriculum, portfolio coverage, and review period links to the trainee hub model.
- Render dedicated route branches using already-loaded coverage, requirement, review-period, supervision, PDP, and ARCP state.
- Extend browser smoke coverage for the new route behavior.
- Update plan state and knowledge pages for the user-facing route change.

## Validation

- `node scripts/web-smoke.mjs`
- `pnpm validate`
- `node scripts/plan-status-smoke.mjs`
