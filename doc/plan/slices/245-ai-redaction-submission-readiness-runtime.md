# 245 AI Redaction Submission Readiness Runtime

Goal: Use activity redaction status in demo submission/readiness decisions.

Scope:
- Treat activities with warning or blocked redaction status as not redaction-ready in existing evidence readiness output.
- Keep passed and human-approved activities eligible for the demo workflow.
- Expose the redaction readiness decision through existing activity/compliance API or browser output.
- Add API/browser smoke coverage.

Out of scope:
- Automatically editing evidence text.
- Real PHI/NLP model integration.
- Building a full pre-submit redaction queue.

Validation: pnpm validate
