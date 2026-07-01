import type { MsfCycle, MsfReport } from "../types/index.js";

export function createMsfView(input: { cycle: MsfCycle; reports: readonly MsfReport[] }) {
  return {
    status: input.cycle.status,
    releasedReports: input.reports.filter((report) => report.releaseStatus === "released_to_trainee")
      .length
  };
}
