import { describe, expect, it } from "vitest";
import {
  createScheduledReminderJob,
  runScheduledReminderJob,
  scheduledReminderCron,
  scheduledReminderJobName,
} from "./reminders.js";

describe("scheduled reminder worker", () => {
  it("posts to the reminder generation API", async () => {
    const calls: { url: string; method?: string }[] = [];
    const result = await runScheduledReminderJob({
      apiBaseUrl: "http://api.test",
      fetcher: async (url, init) => {
        calls.push({ url: String(url), method: init?.method });
        return new Response(
          JSON.stringify({
            notifications: [{ notificationType: "assessment.reminder" }],
          }),
          { status: 201 },
        );
      },
    });

    expect(calls).toEqual([
      {
        url: "http://api.test/api/v1/notifications/reminders",
        method: "POST",
      },
    ]);
    expect(result.notifications[0]).toMatchObject({
      notificationType: "assessment.reminder",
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
    const job = createScheduledReminderJob({
      apiBaseUrl: "http://api.test",
      fetcher: async () =>
        new Response(JSON.stringify({ notifications: [] }), { status: 201 }),
    });

    await job.register(boss as never);
    await handler?.();

    expect(boss.schedules).toEqual([
      { name: scheduledReminderJobName, cron: scheduledReminderCron },
    ]);
    expect(boss.workers).toEqual([scheduledReminderJobName]);
  });
});
