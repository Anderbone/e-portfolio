# 253 AI Case Log De-identification Runtime

Goal: Add AI-generated case log de-identification suggestions.

Scope:
- Add a demo AI de-identification path for case-log style evidence.
- Use existing activity evidence as the source context.
- Persist a suggested de-identified case-log draft as a governed AI suggestion with model run, usage ledger, and audit output.
- Expose de-identification output through existing AI governance API/browser output.
- Keep de-identification suggestion-first; do not rewrite or submit the case log automatically.
- Add API/browser smoke coverage.

Out of scope:
- Real NLP model integration.
- Automatically mutating submitted activities.
- Full case-log editor workflow changes.

Validation: pnpm validate
