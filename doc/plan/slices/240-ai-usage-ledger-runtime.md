# 240 AI Usage Ledger Runtime

Goal: Populate and expose AI usage ledger rows so AI governance includes token and cost accounting.

Scope:
- Create usage ledger entries when demo AI suggestions/model runs are created.
- Read usage ledger rows through the existing AI governance API.
- Render usage ledger rows on the AI governance browser page.
- Add API/browser smoke coverage for AI usage purpose, token count, estimated cost, and billable status.

Out of scope:
- Real provider billing integration.
- Per-tenant budget enforcement.
- Historical backfill for older demo runs.

Validation: pnpm validate
