# 237 AI ARCP Summary Reviewer Note Runtime

Goal: Let reviewers accept AI ARCP summary drafts into ARCP panel notes with provenance.

Scope:
- Add an API path that accepts a pending AI ARCP summary suggestion and creates an ARCP reviewer note from the draft text.
- Preserve AI provenance in the note text or metadata available through existing browser/API output.
- Keep acceptance explicit and auditable through existing AI governance events.
- Add API/browser smoke coverage.

Out of scope:
- Editing the AI summary before acceptance.
- Making the AI summary a final outcome judgement.
- Calling a real external model.

Validation: pnpm validate
