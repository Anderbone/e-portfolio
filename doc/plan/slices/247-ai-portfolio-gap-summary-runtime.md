# 247 AI Portfolio Gap Summary Runtime

Goal: Add AI-generated portfolio gap summary using existing compliance and readiness state.

Scope:
- Add a demo AI portfolio gap summary path for the current portfolio.
- Use existing compliance passport and ARCP readiness output as the source of truth.
- Persist the summary as a governed AI suggestion with model run, usage ledger, and audit output.
- Expose the summary through existing AI governance API/browser output.
- Add API/browser smoke coverage.

Out of scope:
- Replacing the deterministic compliance/readiness calculators.
- Automatically creating tasks, notifications, or PDP goals from the summary.
- Real NLP model integration.

Validation: pnpm validate
