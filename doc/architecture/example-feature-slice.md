# Example Feature Slice

Use the `evidence` feature as the current scaffold example.

```txt
package/feature/src/evidence/
  types/
  repo/
  service/
  ui/
  tests/
```

## Minimal Slice Flow

1. Define names and payload types in `types`.
2. Add Drizzle-facing persistence in `repo`.
3. Add business logic in `service`.
4. Add feature-specific components in `ui`.
5. Register HTTP endpoints in `app/api`.
6. Register web routes in `app/web`.
7. Register worker adapters in `app/worker` only when needed.
8. Add one focused test in `tests`.

## Rule

Do not create a generic feature framework. Copy the boring folder shape and wire only what the feature needs.
