# 322 Integration Webhook Intake Runtime

## Goal

Replace the placeholder webhook endpoint with a real integration webhook intake path backed by `integration_webhook_events`.

## Scope

- Add integration `WebhookEvent` domain type.
- Add a service helper that validates event type, derives stable external ids when needed, and hashes webhook payloads.
- Add runtime and DB-backed repository support for saving/listing webhook events.
- Implement `POST /api/v1/webhooks/:source` for JSON webhook intake.
- Mark duplicate external event replays as `duplicate`.
- Add `GET /api/v1/webhooks/events` for recent intake visibility.
- Cover service, repository, API shell, and API smoke paths.

## Non-goals

- Provider-specific signature verification.
- Asynchronous downstream processing fanout.
- Mapping webhook payloads into imported case activities.

## Validation

- `pnpm typecheck`
- `pnpm test package/feature/src/integration/tests/integration.service.test.ts package/feature/src/integration/tests/integration.repo.test.ts app/api/src/index.test.ts`
- `pnpm build`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm validate`
