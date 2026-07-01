# 248 AI PDP Suggestion Runtime

Goal: Add AI-generated PDP goal suggestions from existing gap and feedback context.

Scope:
- Add a demo AI PDP suggestion path for the current portfolio.
- Use existing PDP items plus AI gap/evidence feedback context where available.
- Persist the suggestion as a governed AI suggestion with model run, usage ledger, and audit output.
- Expose the suggestion through existing AI governance API/browser output.
- Add API/browser smoke coverage.

Out of scope:
- Automatically creating PDP items from the suggestion.
- Supervisor-authored PDP review or approval.
- Real NLP model integration.

Validation: pnpm validate
