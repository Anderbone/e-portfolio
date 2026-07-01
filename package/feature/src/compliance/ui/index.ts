import type { ExportJob } from "../types/index.js";

export function createExportQueueView(jobs: readonly ExportJob[]) {
  return {
    queued: jobs.filter((job) => job.status === "queued").length
  };
}
