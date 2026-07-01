import { describe, expect, it } from "vitest";
import {
  createNotificationDeliveryJob,
  notificationDeliveryCron,
  notificationDeliveryJobName,
  runNotificationDeliveryJob,
} from "./notification-delivery.js";

describe("notification delivery worker", () => {
  it("posts to the notification delivery API", async () => {
    const calls: { url: string; method?: string }[] = [];
    const result = await runNotificationDeliveryJob({
      apiBaseUrl: "http://api.test",
      fetcher: async (url, init) => {
        calls.push({ url: String(url), method: init?.method });
        return new Response(
          JSON.stringify({
            notifications: [{ status: "sent", sentAt: "2026-06-29T12:00:00.000Z" }],
          }),
          { status: 200 },
        );
      },
    });

    expect(calls).toEqual([
      {
        url: "http://api.test/api/v1/notifications/deliver",
        method: "POST",
      },
    ]);
    expect(result.notifications[0]).toMatchObject({
      status: "sent",
      sentAt: "2026-06-29T12:00:00.000Z",
    });
  });

  it("registers the pg-boss schedule and worker", async () => {
    let handler: (() => Promise<unknown>) | undefined;
    const boss = {
      schedules: [] as { name: string; cron: string }[],
      workers: [] as string[],
      async schedule(name: string, cron: string) {
        this.schedules.push({ name, cron });
      },
      async work(name: string, next: () => Promise<unknown>) {
        this.workers.push(name);
        handler = next;
        return "worker_1";
      },
    };
    const job = createNotificationDeliveryJob({
      apiBaseUrl: "http://api.test",
      fetcher: async () =>
        new Response(JSON.stringify({ notifications: [] }), { status: 200 }),
    });

    await job.register(boss as never);
    await handler?.();

    expect(boss.schedules).toEqual([
      { name: notificationDeliveryJobName, cron: notificationDeliveryCron },
    ]);
    expect(boss.workers).toEqual([notificationDeliveryJobName]);
  });
});
