import { describe, expect, it } from "vitest";
import { evidenceFeatureName } from "../types/index.js";

describe("evidence vertical slice", () => {
  it("exposes its type name", () => {
    expect(evidenceFeatureName).toBe("evidence");
  });
});
