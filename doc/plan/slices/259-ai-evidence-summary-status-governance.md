# 259 AI Evidence Summary Status Governance

Goal: Expose AI evidence summary review status metadata beyond accepted summaries.

Scope:
- Extend AI evidence summary governance rows to include draft/rejected status and review metadata.
- Preserve accepted summary behavior while allowing rejected AI summary outcomes to appear in the dedicated summary surface.
- Render summary status/review details on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- Replaying or regenerating AI summaries.
- Mutating ARCP notes from rejected summaries.
- New external model integrations.

Validation: pnpm validate
