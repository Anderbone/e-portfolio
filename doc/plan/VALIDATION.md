# Validation

Run from the repository root:

```bash
pnpm install
pnpm validate
```

`pnpm validate` runs TypeScript, Vitest, build, and dependency-cruiser boundary checks.

Once the web app has a real user flow, add Playwright e2e coverage and include a short product feedback pass after validation. Validation is not complete if the feature runs but the workflow is confusing or incomplete for the target user.
