# 256 AI Policy Prompt Governance Page

Goal: Expose AI policy, model profile, and prompt version governance state.

Scope:
- Add an API read model for active AI policy, model profile, and prompt template configuration.
- Include allowed purposes, human-review requirement, model/provider metadata, data-region flags, and prompt version metadata.
- Add a browser page for `Admin > AI Policy` / prompt governance using the existing app shell.
- Link the page from existing navigation/route registration.
- Add API/browser smoke coverage.

Out of scope:
- Editing AI policies or prompts.
- External model routing.
- Prompt version publishing workflows.

Validation: pnpm validate
