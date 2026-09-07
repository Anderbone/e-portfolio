# 607-integration-webhook-event-id-label-polish

Goal: Make integration governance webhook event identifiers readable.

Scope:
- Label external event identifiers in the integration governance webhook audit rows.
- Keep the existing governance audit layout and data flow.
- Update browser smoke assertions for the labelled webhook metadata.
- Update Integration knowledge and build state.

Validation:
- `pnpm validate`
