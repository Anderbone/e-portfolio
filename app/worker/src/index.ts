import { workerJobs } from "./jobs.js";

export function createWorker() {
  return { jobs: workerJobs };
}
