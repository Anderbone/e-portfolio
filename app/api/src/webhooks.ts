import type { Hono } from "hono";

export function registerWebhookRoot(api: Hono) {
  api.post("/webhooks/:source", (c) =>
    c.json({ error: "webhooks are not implemented yet" }, 501)
  );
}
