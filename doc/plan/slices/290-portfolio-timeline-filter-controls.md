# 290 Portfolio Timeline Filter Controls

Goal: Add blueprint-aligned portfolio timeline filters to the trainee portfolio page.

Scope:
- Add portfolio timeline filters for activity type, submission/status, curriculum mapping, tag/folder text, and date range where the existing activity data supports them.
- Keep the filter state local to the web page and preserve the existing timeline display.
- Add browser smoke coverage proving filtered timeline rows update predictably.

Out of scope:
- New persistence tables for saved filters.
- Server-side search indexing.
- New activity metadata fields beyond the current model.

Validation: pnpm validate
