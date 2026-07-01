import type { CaseTransferRequest, McpInvocation } from "../types/index.js";

export function createIntegrationAuditView(input: {
  invocations: readonly McpInvocation[];
  transfers: readonly CaseTransferRequest[];
}) {
  return {
    pendingApprovals: input.invocations.filter((invocation) => invocation.humanApprovalRequired).length,
    awaitingHumanReview: input.transfers.filter(
      (transfer) => transfer.status === "awaiting_human_review"
    ).length
  };
}
