# 236 AI ARCP Summary Frozen Package Runtime

Goal: Generate AI ARCP summary drafts from frozen ARCP package evidence only.

Scope:
- Add an API path that creates an AI ARCP summary draft for the latest frozen ARCP package.
- Ensure summary inputs are derived from package metadata, included activities, and PDP snapshot only.
- Persist or expose the AI summary through existing AI governance/browser output.
- Add API/browser smoke coverage proving citations come from the frozen package.

Out of scope:
- Calling a real external model.
- Free-text prompt management UI.
- Editing or accepting the summary as final panel judgement.

Validation: pnpm validate
