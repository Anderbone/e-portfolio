# 351 - Activity Record Linkage Runtime

## Goal

Expose blueprint activity record linkage fields through the evidence runtime instead of keeping activities as only loose `body_jsonb` records.

## Scope

- Extend the `Activity` feature type and draft activity service helper with template version, folder, training stage, review period, placement, occurred date, and source fields.
- Persist and hydrate those fields through the DB-backed evidence repository for activity list/save and redaction-status update paths.
- Default API-created case-log activities to the published Case Log template, current folder/stage/review/placement, occurred date, and manual source metadata.
- Send `occurredOn` and `sourceType` from the web evidence form.
- Prefer top-level `occurredOn` in the portfolio timeline view.
- Extend evidence service/repo tests, API smoke, and browser smoke for the new linkage fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
