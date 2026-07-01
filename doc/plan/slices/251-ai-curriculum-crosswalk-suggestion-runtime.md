# 251 AI Curriculum Crosswalk Suggestion Runtime

Goal: Add AI-generated curriculum migration crosswalk suggestions.

Scope:
- Add a demo AI crosswalk suggestion path for old-to-new curriculum mapping.
- Use existing curriculum/evidence coverage context where available.
- Persist suggested crosswalk items as a governed AI suggestion with model run, usage ledger, and audit output.
- Expose crosswalk output through existing AI governance API/browser output.
- Keep crosswalk suggestion-first; do not approve or apply curriculum migrations automatically.
- Add API/browser smoke coverage.

Out of scope:
- Full curriculum migration execution.
- Real NLP model integration.
- Curriculum committee approval workflows beyond existing AI governance surfaces.

Validation: pnpm validate
