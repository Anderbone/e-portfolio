# 246 AI Evidence Quality Feedback Runtime

Goal: Add AI-generated evidence quality feedback for trainee activities.

Scope:
- Add a demo AI evidence-quality feedback path for an activity.
- Persist feedback as a governed AI suggestion with model run, usage ledger, and audit output.
- Expose the feedback through existing AI governance API/browser output.
- Keep feedback suggestion-first and labelled as AI-generated.
- Add API/browser smoke coverage.

Out of scope:
- Automatically editing trainee evidence text.
- Real NLP model integration.
- Requirement gap analysis or supervisor judgement generation.

Validation: pnpm validate
