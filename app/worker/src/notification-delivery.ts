import type { PgBoss } from "pg-boss";
import type { JobRegistration } from "./types.js";

export const notificationDeliveryJobName = "notifications.delivery.deliver";
export const notificationDeliveryCron = "*/15 * * * *";

type Fetcher = typeof fetch;

export async function runNotificationDeliveryJob(input: {
  apiBaseUrl?: string;
  fetcher?: Fetcher;
} = {}) {
  const apiBaseUrl =
    input.apiBaseUrl ?? process.env.API_BASE_URL ?? "http://127.0.0.1:3000";
  const url = new URL("/api/v1/notifications/deliver", apiBaseUrl);
  const response = await (input.fetcher ?? fetch)(url, { method: "POST" });

  if (!response.ok) {
    throw new Error(`Notification delivery failed: ${response.status}`);
  }

  return response.json() as Promise<{
    notifications: { id?: string; status?: string; sentAt?: string }[];
  }>;
}

export function createNotificationDeliveryJob(input: {
  apiBaseUrl?: string;
  fetcher?: Fetcher;
} = {}): JobRegistration {
  return {
    name: notificationDeliveryJobName,
    async register(boss: PgBoss) {
      await boss.schedule(notificationDeliveryJobName, notificationDeliveryCron);
      await boss.work(notificationDeliveryJobName, async () =>
        runNotificationDeliveryJob(input),
      );
    },
  };
}
