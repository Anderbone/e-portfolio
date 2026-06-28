import { describe, expect, it } from "vitest";
import { app } from "./index.js";

describe("api shell", () => {
  it("serves health", async () => {
    const response = await app.request("/api/v1/health");

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });
});
