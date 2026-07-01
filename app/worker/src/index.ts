import { pathToFileURL } from "node:url";
import { PgBoss } from "pg-boss";
import { workerJobs } from "./jobs.js";
import { installShutdownHandler } from "./shutdown.js";
import type { JobRegistration } from "./types.js";

export function createWorker(input: { jobs?: JobRegistration[] } = {}) {
  return { jobs: input.jobs ?? workerJobs };
}

export async function startWorker(input: {
  boss?: PgBoss;
  connectionString?: string;
  jobs?: JobRegistration[];
} = {}) {
  const connectionString = input.connectionString ?? process.env.DATABASE_URL;
  if (!input.boss && !connectionString) {
    throw new Error("DATABASE_URL is required to start worker.");
  }

  const boss = input.boss ?? new PgBoss(connectionString as string);
  const worker = createWorker({ jobs: input.jobs });

  await boss.start();
  for (const job of worker.jobs) {
    await job.register(boss);
  }

  return {
    ...worker,
    boss,
    stop: () => boss.stop(),
  };
}

export function isMainModule(
  metaUrl = import.meta.url,
  argvEntry = process.argv[1],
) {
  return argvEntry ? metaUrl === pathToFileURL(argvEntry).href : false;
}

if (isMainModule()) {
  const runtime = await startWorker();
  installShutdownHandler(runtime.stop);
}
