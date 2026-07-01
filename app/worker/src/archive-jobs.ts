import type { PgBoss } from "pg-boss";
import type { JobRegistration } from "./types.js";

export const archiveJobName = "compliance.archive-jobs.queue";
export const archiveJobCron = "0 2 * * 0";

type Fetcher = typeof fetch;

export async function runArchiveJob(input: {
  apiBaseUrl?: string;
  fetcher?: Fetcher;
} = {}) {
  const apiBaseUrl =
    input.apiBaseUrl ?? process.env.API_BASE_URL ?? "http://127.0.0.1:3000";
  const url = new URL("/api/v1/archive-jobs/demo", apiBaseUrl);
  const response = await (input.fetcher ?? fetch)(url, { method: "POST" });

  if (!response.ok) {
    throw new Error(`Archive job queueing failed: ${response.status}`);
  }

  return response.json() as Promise<{ job: { id?: string; status?: string } }>;
}

export function createArchiveJob(input: {
  apiBaseUrl?: string;
  fetcher?: Fetcher;
} = {}): JobRegistration {
  return {
    name: archiveJobName,
    async register(boss: PgBoss) {
      await boss.schedule(archiveJobName, archiveJobCron);
      await boss.work(archiveJobName, async () => runArchiveJob(input));
    },
  };
}
