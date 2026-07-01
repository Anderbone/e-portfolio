const {
  createWorker,
  startWorker,
} = await import("../app/worker/dist/app/worker/src/index.js");
const {
  runScheduledReminderJob,
} = await import("../app/worker/dist/app/worker/src/reminders.js");
const {
  runNotificationDeliveryJob,
} = await import("../app/worker/dist/app/worker/src/notification-delivery.js");
const {
  runDashboardSnapshotJob,
} = await import("../app/worker/dist/app/worker/src/dashboard-snapshots.js");
const {
  runArchiveJob,
} = await import("../app/worker/dist/app/worker/src/archive-jobs.js");

const worker = createWorker();
if (!worker.jobs.some((job) => job.name === "notifications.reminders.generate")) {
  throw new Error("Worker smoke did not find scheduled reminder job.");
}
if (!worker.jobs.some((job) => job.name === "notifications.delivery.deliver")) {
  throw new Error("Worker smoke did not find notification delivery job.");
}
if (
  !worker.jobs.some(
    (job) => job.name === "reporting.dashboard-snapshots.generate",
  )
) {
  throw new Error("Worker smoke did not find dashboard snapshot job.");
}
if (!worker.jobs.some((job) => job.name === "compliance.archive-jobs.queue")) {
  throw new Error("Worker smoke did not find archive job.");
}

const result = await runScheduledReminderJob({
  apiBaseUrl: "http://api.test",
  fetcher: async (url, init) => {
    if (
      String(url) !== "http://api.test/api/v1/notifications/reminders" ||
      init?.method !== "POST"
    ) {
      throw new Error("Worker smoke called the wrong reminder endpoint.");
    }

    return new Response(
      JSON.stringify({
        notifications: [{ notificationType: "assessment.reminder" }],
      }),
      { status: 201 },
    );
  },
});

if (result.notifications[0]?.notificationType !== "assessment.reminder") {
  throw new Error("Worker smoke did not parse reminder response.");
}

const deliveryResult = await runNotificationDeliveryJob({
  apiBaseUrl: "http://api.test",
  fetcher: async (url, init) => {
    if (
      String(url) !== "http://api.test/api/v1/notifications/deliver" ||
      init?.method !== "POST"
    ) {
      throw new Error("Worker smoke called the wrong delivery endpoint.");
    }

    return new Response(
      JSON.stringify({
        notifications: [{ status: "sent", sentAt: "2026-06-29T12:00:00.000Z" }],
      }),
      { status: 200 },
    );
  },
});

if (deliveryResult.notifications[0]?.status !== "sent") {
  throw new Error("Worker smoke did not parse delivery response.");
}

const snapshotResult = await runDashboardSnapshotJob({
  apiBaseUrl: "http://api.test",
  fetcher: async (url, init) => {
    if (
      String(url) !== "http://api.test/api/v1/dashboard-snapshots/generate" ||
      init?.method !== "POST"
    ) {
      throw new Error("Worker smoke called the wrong dashboard snapshot endpoint.");
    }

    return new Response(
      JSON.stringify({
        snapshots: {
          organisation: {
            id: "organisation_snapshot_1",
            metrics: {
              traineesByArcpReadiness: { notStarted: 1 },
              dataAccessAudit: { workflowEvents: 2 },
            },
          },
          programme: {
            id: "programme_snapshot_1",
            metrics: {
              traineesByArcpReadiness: { notStarted: 1 },
              dataAccessAudit: { workflowEvents: 2 },
            },
          },
          portfolio: {
            id: "portfolio_snapshot_1",
            metrics: {
              traineesByArcpReadiness: { notStarted: 1 },
              dataAccessAudit: { workflowEvents: 2 },
            },
          },
        },
      }),
      { status: 201 },
    );
  },
});

if (
  snapshotResult.snapshots.portfolio?.id !== "portfolio_snapshot_1" ||
  snapshotResult.snapshots.organisation?.metrics?.dataAccessAudit
    ?.workflowEvents !== 2 ||
  snapshotResult.snapshots.programme?.metrics?.traineesByArcpReadiness
    ?.notStarted !== 1 ||
  snapshotResult.snapshots.portfolio?.metrics?.dataAccessAudit
    ?.workflowEvents !== 2
) {
  throw new Error("Worker smoke did not parse dashboard snapshot response.");
}

const archiveResult = await runArchiveJob({
  apiBaseUrl: "http://api.test",
  fetcher: async (url, init) => {
    if (
      String(url) !== "http://api.test/api/v1/archive-jobs/demo" ||
      init?.method !== "POST"
    ) {
      throw new Error("Worker smoke called the wrong archive job endpoint.");
    }

    return new Response(
      JSON.stringify({ job: { id: "archive_job_1", status: "queued" } }),
      { status: 201 },
    );
  },
});

if (archiveResult.job.status !== "queued") {
  throw new Error("Worker smoke did not parse archive job response.");
}

const calls = [];
const runtime = await startWorker({
  boss: {
    async start() {
      calls.push("start");
    },
    async stop() {
      calls.push("stop");
    },
  },
  jobs: [
    {
      name: "smoke.job",
      async register() {
        calls.push("register");
      },
    },
  ],
});
await runtime.stop();

if (calls.join(",") !== "start,register,stop") {
  throw new Error("Worker smoke did not start/register/stop the runtime.");
}

console.log("Worker smoke: notification adapters and runtime passed.");
