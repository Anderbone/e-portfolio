# 294 Portfolio Timeline Context Date Display

Goal: Make activity context dates visible in the portfolio timeline.

Scope:
- Add a timeline row field for the date used by local timeline date filtering.
- Render the context date beside the activity context summary when present.
- Extend browser smoke coverage to prove a reflection context date is visible after submission.

Out of scope:
- Server-side date filtering.
- Activity table schema changes.
- New saved filter presets or timeline sorting changes.

Validation: pnpm validate
