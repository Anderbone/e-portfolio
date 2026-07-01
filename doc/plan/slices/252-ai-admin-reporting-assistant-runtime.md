# 252 AI Admin Reporting Assistant Runtime

Goal: Add AI-generated admin reporting query suggestions.

Scope:
- Add a demo AI admin reporting assistant path for a natural-language reporting request.
- Use existing reporting/dashboard state as source context.
- Persist the suggested report/query as a governed AI suggestion with model run, usage ledger, and audit output.
- Expose reporting assistant output through existing AI governance API/browser output.
- Keep reporting assistant suggestion-first; do not run privileged exports or mutate report definitions automatically.
- Add API/browser smoke coverage.

Out of scope:
- Real SQL generation against production data.
- Executing generated report queries automatically.
- Full report builder UI changes.

Validation: pnpm validate
