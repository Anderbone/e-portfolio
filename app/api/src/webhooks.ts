import type { Hono } from "hono";
import { demoIntegrationIds, createIntegrationRepo } from "@eportfolio/feature/integration/repo";
import { createWebhookEvent } from "@eportfolio/feature/integration/service";
import { runtimeStore } from "./runtime-store.js";

const integrationRepo = createIntegrationRepo({
  mcpInvocations: runtimeStore.mcpInvocations,
  caseTransfers: runtimeStore.caseTransfers,
  importedCases: runtimeStore.importedCases,
  webhookEvents: runtimeStore.webhookEvents,
});

export function registerWebhookRoot(api: Hono) {
  api.post("/webhooks/:source", async (c) => {
    const source = c.req.param("source").trim();
    if (!source) {
      return c.json({ error: "webhook source is required" }, 400);
    }

    const payload = await c.req.json().catch(() => undefined);
    if (payload === undefined) {
      return c.json({ error: "webhook payload must be JSON" }, 400);
    }

    try {
      const event = createWebhookEvent({
        integrationConnectionId: demoIntegrationIds.connectionId,
        eventType: eventTypeFromPayload(payload, source),
        externalEventId: externalEventIdFromPayload(payload, c.req.header("x-event-id")),
        payload,
        source,
      });
      const saved = await integrationRepo.saveWebhookEvent(event);

      return c.json(
        { event: saved },
        saved.processingStatus === "duplicate" ? 200 : 201,
      );
    } catch (error) {
      return c.json(
        { error: error instanceof Error ? error.message : "webhook intake failed" },
        400,
      );
    }
  });

  api.get("/webhooks/events", async (c) =>
    c.json({ events: await integrationRepo.listWebhookEvents() }),
  );
}

function eventTypeFromPayload(payload: unknown, source: string) {
  if (
    payload &&
    typeof payload === "object" &&
    typeof (payload as { eventType?: unknown }).eventType === "string" &&
    (payload as { eventType: string }).eventType.trim()
  ) {
    return (payload as { eventType: string }).eventType.trim();
  }

  return `${source}.event`;
}

function externalEventIdFromPayload(payload: unknown, headerValue: string | undefined) {
  if (headerValue?.trim()) return headerValue.trim();
  if (
    payload &&
    typeof payload === "object" &&
    typeof (payload as { externalEventId?: unknown }).externalEventId === "string" &&
    (payload as { externalEventId: string }).externalEventId.trim()
  ) {
    return (payload as { externalEventId: string }).externalEventId.trim();
  }

  return undefined;
}
