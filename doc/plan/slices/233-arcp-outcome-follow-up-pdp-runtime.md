# 233 ARCP Outcome Follow-Up PDP Runtime

Goal: Generate trainee PDP follow-up items from ARCP outcomes.

Scope:
- When an ARCP outcome is acknowledged or follow-up is requested, create a trainee PDP goal/action using existing PDP storage.
- Link the generated PDP item/action to the ARCP event through existing metadata where possible.
- Expose the generated follow-up in API/browser PDP output.
- Add API/browser smoke coverage.

Out of scope:
- New database tables.
- Complex outcome-code-specific PDP templates.
- AI-generated PDP drafting.

Validation: pnpm validate
