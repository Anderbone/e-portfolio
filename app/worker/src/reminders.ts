import type { PgBoss } from "pg-boss";
import type { JobRegistration } from "./types.js";

export const scheduledReminderJobName = "notifications.reminders.generate";
export const scheduledReminderCron = "0 8 * * *";

type Fetcher = typeof fetch;

export async function runScheduledReminderJob(input: {
  apiBaseUrl?: string;
  fetcher?: Fetcher;
} = {}) {
  const apiBaseUrl =
    input.apiBaseUrl ?? process.env.API_BASE_URL ?? "http://127.0.0.1:3000";
  const url = new URL("/api/v1/notifications/reminders", apiBaseUrl);
  const response = await (input.fetcher ?? fetch)(url, { method: "POST" });

  if (!response.ok) {
    throw new Error(`Reminder generation failed: ${response.status}`);
  }

  return response.json() as Promise<{
    notifications: { id?: string; notificationType?: string }[];
  }>;
}

export function createScheduledReminderJob(input: {
  apiBaseUrl?: string;
  fetcher?: Fetcher;
} = {}): JobRegistration {
  return {
    name: scheduledReminderJobName,
    async register(boss: PgBoss) {
      await boss.schedule(scheduledReminderJobName, scheduledReminderCron);
      await boss.work(scheduledReminderJobName, async () =>
        runScheduledReminderJob(input),
      );
    },
  };
}
