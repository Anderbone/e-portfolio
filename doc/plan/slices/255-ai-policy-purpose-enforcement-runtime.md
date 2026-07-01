# 255 AI Policy Purpose Enforcement Runtime

Goal: Enforce AI policy allowed purposes for governed AI runs.

Scope:
- Add runtime policy enforcement for AI suggestion purposes before creating governed AI suggestions.
- Use the existing AI policy allowed-purpose model as the source of truth.
- Ensure newly added AI purposes are represented in seed/demo policy configuration.
- Return a clear API error when a purpose is not allowed.
- Add unit/API smoke coverage for allowed and disallowed purposes.

Out of scope:
- Full AI policy administration UI.
- External model routing.
- Real prohibited-data scanning beyond existing demo redaction paths.

Validation: pnpm validate
