# 231 PDP Review Summary Snapshot Runtime

Goal: Freeze PDP review summaries into review artifacts.

Scope:
- Persist the current PDP review summary into the submitted supervisor report or ARCP evidence package metadata using existing storage.
- Expose the frozen PDP summary in API/browser output.
- Add API/browser smoke coverage.

Out of scope:
- New database tables.
- PDF export changes.
- Full report form pre-fill.

Validation: pnpm validate
