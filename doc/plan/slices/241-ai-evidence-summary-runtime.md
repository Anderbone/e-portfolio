# 241 AI Evidence Summary Runtime

Goal: Persist accepted AI ARCP summary text into the dedicated AI evidence summaries surface.

Scope:
- Create an AI evidence summary record when an AI ARCP summary is accepted into an ARCP reviewer note.
- Preserve summary type, accepted text, cited activity IDs, source suggestion ID, and accepted status in API output.
- Expose AI evidence summaries through existing AI governance or ARCP-facing API/browser output.
- Add API/browser smoke coverage.

Out of scope:
- Generating new summary text from the evidence summary table.
- Multiple historical summary version comparison.
- Making AI summaries final ARCP outcome judgement.

Validation: pnpm validate
