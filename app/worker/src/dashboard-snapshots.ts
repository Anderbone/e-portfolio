import type { PgBoss } from "pg-boss";
import type { JobRegistration } from "./types.js";

export const dashboardSnapshotJobName = "reporting.dashboard-snapshots.generate";
export const dashboardSnapshotCron = "0 1 * * *";

type Fetcher = typeof fetch;
type DashboardSnapshotJobResponse = {
  snapshots: {
    organisation?: { id?: string; metrics?: Record<string, unknown> };
    programme?: { id?: string; metrics?: Record<string, unknown> };
    portfolio?: { id?: string; metrics?: Record<string, unknown> };
  };
};

export async function runDashboardSnapshotJob(input: {
  apiBaseUrl?: string;
  fetcher?: Fetcher;
} = {}) {
  const apiBaseUrl =
    input.apiBaseUrl ?? process.env.API_BASE_URL ?? "http://127.0.0.1:3000";
  const url = new URL("/api/v1/dashboard-snapshots/generate", apiBaseUrl);
  const response = await (input.fetcher ?? fetch)(url, { method: "POST" });

  if (!response.ok) {
    throw new Error(`Dashboard snapshot generation failed: ${response.status}`);
  }

  return response.json() as Promise<DashboardSnapshotJobResponse>;
}

export function createDashboardSnapshotJob(input: {
  apiBaseUrl?: string;
  fetcher?: Fetcher;
} = {}): JobRegistration {
  return {
    name: dashboardSnapshotJobName,
    async register(boss: PgBoss) {
      await boss.schedule(dashboardSnapshotJobName, dashboardSnapshotCron);
      await boss.work(dashboardSnapshotJobName, async () =>
        runDashboardSnapshotJob(input),
      );
    },
  };
}
