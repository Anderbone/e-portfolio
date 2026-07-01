import { randomUUID } from "node:crypto";
import {
  canAccessResource,
  type AccessGrant,
  type RolePermission,
  type ScopedRoleBinding
} from "../../shared/permissions/index.js";
import { aiAssistFeatureName, type AiAuditEvent, type AiPurpose, type AiSuggestion } from "../types/index.js";

export function createAiAssistService() {
  return {
    feature: aiAssistFeatureName,
    createAiSuggestion,
    createArcpSummarySuggestion,
    acceptAiSuggestion,
    rejectAiSuggestion
  };
}

export type FrozenArcpPackageInput = {
  arcpEventId: string;
  portfolioId: string;
  generatedAt: string;
  packageStatus: "frozen";
  includedActivityIds: string[];
  includedActivities: {
    id: string;
    title: string;
    activityType: string;
    submissionStatus: string;
  }[];
  pdpSummary?: {
    generatedAt: string;
    items: {
      id: string;
      title: string;
      status: string;
      evidenceCount: number;
      openActionCount: number;
      reviewCount: number;
    }[];
  };
};

export type AiPolicyPurposeConfig = {
  policyKey?: string;
  allowedPurposes: readonly AiPurpose[];
};

export function createAiSuggestion(input: {
  actorUserId: string;
  portfolioId: string;
  resourceType: AiSuggestion["resourceType"];
  resourceId: string;
  purpose: AiPurpose;
  suggestion: Record<string, unknown>;
  confidence: number;
  bindings: readonly ScopedRoleBinding[];
  grants: readonly AccessGrant[];
  rolePermissions?: readonly RolePermission[];
  policy?: AiPolicyPurposeConfig;
}): { suggestion: AiSuggestion; auditEvent: AiAuditEvent } {
  assertAiPurposeAllowed(input.purpose, input.policy);

  const allowed = canAccessResource(
    {
      userId: input.actorUserId,
      permissionKey: "portfolio.read",
      resourceType: "portfolio",
      resourceId: input.portfolioId
    },
    input.bindings,
    input.grants,
    input.rolePermissions
  );

  if (!allowed) {
    throw new Error("AI input requires portfolio read permission.");
  }

  return {
    suggestion: {
      id: randomUUID(),
      portfolioId: input.portfolioId,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      suggestionType: input.purpose,
      suggestion: input.suggestion,
      confidence: input.confidence,
      status: "pending",
      label: "AI generated"
    },
    auditEvent: {
      actorUserId: input.actorUserId,
      action: "ai_run",
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      afterJsonb: {
        status: "pending",
        suggestionType: input.purpose,
        confidence: input.confidence,
      },
    }
  };
}

export function createArcpSummarySuggestion(input: {
  actorUserId: string;
  evidencePackage: FrozenArcpPackageInput;
  bindings: readonly ScopedRoleBinding[];
  grants: readonly AccessGrant[];
  rolePermissions?: readonly RolePermission[];
  policy?: AiPolicyPurposeConfig;
}): { suggestion: AiSuggestion; auditEvent: AiAuditEvent } {
  const includedActivityIds = [...input.evidencePackage.includedActivityIds];
  const activities = input.evidencePackage.includedActivities.filter((activity) =>
    includedActivityIds.includes(activity.id),
  );
  const pdpItems = input.evidencePackage.pdpSummary?.items ?? [];
  const activitySummary = activities
    .map((activity) => `${activity.title} (${activity.activityType})`)
    .join("; ");
  const pdpSummary =
    pdpItems.length > 0
      ? `${pdpItems.length} PDP item(s), ${pdpItems.reduce(
          (sum, item) => sum + item.openActionCount,
          0,
        )} open action(s), ${pdpItems.reduce(
          (sum, item) => sum + item.reviewCount,
          0,
        )} review(s)`
      : "no PDP snapshot";

  return createAiSuggestion({
    actorUserId: input.actorUserId,
    portfolioId: input.evidencePackage.portfolioId,
    resourceType: "arcp_event",
    resourceId: input.evidencePackage.arcpEventId,
    purpose: "arcp_summary",
    suggestion: {
      summaryText: `ARCP draft summary from frozen package ${input.evidencePackage.arcpEventId}: ${activitySummary}. PDP: ${pdpSummary}.`,
      citedActivityIds: activities.map((activity) => activity.id),
      sourceIncludedActivityIds: includedActivityIds,
      packageGeneratedAt: input.evidencePackage.generatedAt,
      source: "frozen_arcp_evidence_package",
    },
    confidence: 88,
    bindings: input.bindings,
    grants: input.grants,
    rolePermissions: input.rolePermissions,
    policy: input.policy,
  });
}

function assertAiPurposeAllowed(
  purpose: AiPurpose,
  policy?: AiPolicyPurposeConfig,
) {
  if (!policy || policy.allowedPurposes.length === 0) return;
  if (policy.allowedPurposes.includes(purpose)) return;

  throw new Error(
    `AI purpose "${purpose}" is not allowed by policy "${policy.policyKey ?? "configured AI policy"}".`,
  );
}

export function acceptAiSuggestion(input: {
  actorUserId: string;
  suggestion: AiSuggestion;
}): { suggestion: AiSuggestion; auditEvent: AiAuditEvent } {
  return reviewSuggestion(input.actorUserId, input.suggestion, "accepted", "ai_accept");
}

export function rejectAiSuggestion(input: {
  actorUserId: string;
  suggestion: AiSuggestion;
  rationale?: string;
}): { suggestion: AiSuggestion; auditEvent: AiAuditEvent } {
  const reviewed = reviewSuggestion(
    input.actorUserId,
    input.suggestion,
    "rejected",
    "ai_reject",
  );
  const rationale = input.rationale?.trim();

  return {
    ...reviewed,
    suggestion: {
      ...reviewed.suggestion,
      suggestion: {
        ...reviewed.suggestion.suggestion,
        review: {
          decision: "rejected",
          reviewerUserId: input.actorUserId,
          rationale: rationale || "Rejected by reviewer.",
        },
      },
    },
  };
}

function reviewSuggestion(
  actorUserId: string,
  suggestion: AiSuggestion,
  status: "accepted" | "rejected",
  action: AiAuditEvent["action"]
) {
  if (suggestion.status !== "pending") {
    throw new Error("Only pending AI suggestions can be reviewed.");
  }

  return {
    suggestion: { ...suggestion, status },
    auditEvent: {
      actorUserId,
      action,
      resourceType: suggestion.resourceType,
      resourceId: suggestion.resourceId,
      beforeJsonb: {
        status: suggestion.status,
        suggestionType: suggestion.suggestionType,
      },
      afterJsonb: {
        status,
        suggestionType: suggestion.suggestionType,
      },
    }
  };
}
