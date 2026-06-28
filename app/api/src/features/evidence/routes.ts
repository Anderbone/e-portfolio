import type { Hono } from "hono";

export function registerEvidenceApi(_api: Hono) {
  // ponytail: app/api owns HTTP adapters; feature logic lands in package/feature.
}
