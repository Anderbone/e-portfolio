# 238 AI ARCP Summary Reject Runtime

Goal: Let reviewers reject unsuitable AI ARCP summary drafts with an auditable rationale.

Scope:
- Add an API path that rejects a pending AI ARCP summary suggestion with reviewer-supplied or default rationale.
- Preserve rejection rationale in existing AI governance or audit output visible through the API/browser.
- Keep rejection explicit and prevent rejected summaries from being accepted into ARCP notes.
- Add API/browser smoke coverage.

Out of scope:
- Editing the AI summary before rejection.
- Creating replacement summary drafts automatically.
- Calling a real external model.

Validation: pnpm validate
