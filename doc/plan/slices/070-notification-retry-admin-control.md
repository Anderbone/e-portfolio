# 070 Notification Retry Admin Control

## Goal

Expose failed notification retry from the admin notification centre.

## Scope

- Add an admin notification retry action using the existing retry API.
- Refresh admin notification rows and workflow events after retry.
- Cover retry from the admin page in browser smoke.

## Out of Scope

- Automatic retry scheduling.
- Retry attempt counters.
- Provider-specific failure dashboards.

## Validation

- `pnpm validate`
