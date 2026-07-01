import type { ReviewRequest, SupervisorReport } from "../types/index.js";

export function createSupervisorDashboardView(input: {
  requests: readonly ReviewRequest[];
  reports: readonly SupervisorReport[];
}) {
  return {
    pendingRequests: input.requests.filter((request) => request.status === "sent").length,
    submittedReports: input.reports.filter((report) => report.status === "submitted").length
  };
}
