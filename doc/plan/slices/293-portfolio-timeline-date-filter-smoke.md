# 293 Portfolio Timeline Date Filter Smoke

Goal: Prove portfolio timeline date filters work against activity context dates.

Scope:
- Add browser smoke coverage that creates an activity with a context date and filters it using the timeline date range controls.
- Verify out-of-range filters show the empty state and clearing restores the activity.
- Keep the existing local filtering implementation and activity body payload shape.

Out of scope:
- New saved filter presets.
- Server-side date filtering.
- Activity table schema changes.

Validation: pnpm validate
