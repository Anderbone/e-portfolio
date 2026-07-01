import { createArchiveJob } from "./archive-jobs.js";
import { createDashboardSnapshotJob } from "./dashboard-snapshots.js";
import { createNotificationDeliveryJob } from "./notification-delivery.js";
import { createScheduledReminderJob } from "./reminders.js";
import type { JobRegistration } from "./types.js";

export const workerJobs: JobRegistration[] = [
  createScheduledReminderJob(),
  createNotificationDeliveryJob(),
  createDashboardSnapshotJob(),
  createArchiveJob(),
];
