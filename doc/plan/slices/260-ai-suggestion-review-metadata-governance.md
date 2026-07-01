# 260 AI Suggestion Review Metadata Governance

Goal: Expose AI suggestion review actor and timestamp metadata.

Scope:
- Extend AI suggestion governance rows with reviewed-by user id and reviewed timestamp.
- Populate runtime and DB-backed governance views when suggestions are accepted or rejected.
- Render review metadata on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- Changing AI review decisions or approval policy.
- Prompt/body disclosure beyond the existing suggestion payload.
- Reviewer assignment workflows.

Validation: pnpm validate
