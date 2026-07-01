# 239 AI ARCP Summary Edit Runtime

Goal: Let reviewers edit AI ARCP summary draft text before accepting it into ARCP panel notes.

Scope:
- Add an API path that updates the draft text for a pending AI ARCP summary suggestion.
- Preserve original AI text, edited text, reviewer identity, and edit rationale in governance output.
- Ensure accepting an edited summary into a reviewer note uses the edited text while retaining AI provenance.
- Add API/browser smoke coverage.

Out of scope:
- Rich text editing.
- Multiple concurrent edit versions.
- Making edited AI summaries final ARCP outcome judgement.

Validation: pnpm validate
