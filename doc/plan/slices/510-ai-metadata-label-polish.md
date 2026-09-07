# 510 AI Metadata Label Polish

## Goal

Make AI governance, usage, prompt, and audit rows use readable metadata labels instead of raw provider, hash, actor, billing, and citation keys.

## Changes

- Format AI model providers, input/output hashes, billing state, requesting users, reviewers, citations, and audit actors with readable labels.
- Apply the same labels to dedicated AI usage and prompt-version pages.
- Update browser smoke coverage for the affected AI rows.

## Validation

- `pnpm validate`
