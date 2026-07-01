import { describe, expect, it } from "vitest";
import { isMainModule, startWorker } from "./index.js";

describe("worker runtime", () => {
  it("starts pg-boss and registers jobs", async () => {
    const calls: string[] = [];
    const boss = {
      async start() {
        calls.push("start");
      },
      async stop() {
        calls.push("stop");
      },
    };
    const runtime = await startWorker({
      boss: boss as never,
      jobs: [
        {
          name: "job.one",
          async register() {
            calls.push("register");
          },
        },
      ],
    });

    await runtime.stop();

    expect(runtime.jobs).toHaveLength(1);
    expect(calls).toEqual(["start", "register", "stop"]);
  });

  it("requires DATABASE_URL when no boss is injected", async () => {
    const original = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;

    await expect(startWorker({ jobs: [] })).rejects.toThrow(
      "DATABASE_URL is required to start worker.",
    );
    if (original === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = original;
    }
  });

  it("detects direct module execution", () => {
    expect(isMainModule("file:///tmp/worker.js", "/tmp/worker.js")).toBe(true);
    expect(isMainModule("file:///tmp/worker.js", "/tmp/other.js")).toBe(false);
  });
});
