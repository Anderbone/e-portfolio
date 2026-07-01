# 295 Portfolio Timeline Chronological Order

Goal: Order portfolio timeline rows chronologically by activity context date.

Scope:
- Sort timeline activity rows by their visible context date, newest first.
- Keep undated activities visible after dated activities with a stable title fallback.
- Extend browser smoke coverage to prove the dated reflection appears before an undated submitted activity.

Out of scope:
- Server-side timeline sorting.
- Pagination or saved sort preferences.
- Activity table schema changes.

Validation: pnpm validate
