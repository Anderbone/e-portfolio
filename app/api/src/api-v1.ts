import { Hono } from "hono";
import { registerEvidenceApi } from "./features/evidence/routes.js";
import { registerWebhookRoot } from "./webhooks.js";

export function createApiV1() {
  const api = new Hono();

  api.get("/health", (c) => c.json({ ok: true }));
  registerEvidenceApi(api);
  registerWebhookRoot(api);

  return api;
}
