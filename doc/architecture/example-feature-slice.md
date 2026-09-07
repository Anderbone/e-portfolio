# Example Feature Slice

Use the `evidence` feature as the current scaffold example.

```txt
package/feature/src/evidence/
  types/
    type.evidence.ts
    index.ts
  repo/
    repo.evidence.ts
    index.ts
  service/
    service.evidence.ts
    index.ts
  ui/
    ui.evidence.tsx
    index.ts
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

`index.ts` files are barrels only. Put behavior in feature-named files such as `type.evidence.ts`, `repo.evidence.ts`, `service.evidence.ts`, and `ui.evidence.tsx`.

Do not create a generic feature framework. Copy the boring folder shape and wire only what the feature needs.
