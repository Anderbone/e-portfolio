import {
  curriculumFeatureName,
  type RequirementEvidence,
  type RequirementProgressItem,
  type RequirementProgressSnapshot,
  type RequirementResult,
  type RequirementRule,
  type RequirementSet,
  type VersionedRecord
} from "../types/index.js";

export function createCurriculumService() {
  return {
    feature: curriculumFeatureName,
    assertEditableVersion,
    publishVersion,
    evaluateRequirementRule,
    createRequirementProgressSnapshot
  };
}

export function assertEditableVersion(version: VersionedRecord) {
  if (version.publicationStatus === "published" || version.publicationStatus === "retired") {
    throw new Error("Published or retired versions are immutable.");
  }
}

export function publishVersion<T extends VersionedRecord>(
  version: T,
  publishedByUserId: string,
  publishedAt = new Date()
): T {
  assertEditableVersion(version);

  return {
    ...version,
    publicationStatus: "published",
    publishedAt,
    publishedByUserId
  };
}

export function evaluateRequirementRule(
  rule: RequirementRule,
  evidence: readonly RequirementEvidence[]
): RequirementResult {
  const required = rule.minimumCount ?? 1;
  const count = evidence.filter((item) => evidenceMatchesRule(item, rule)).length;

  return {
    ruleKey: rule.ruleKey,
    title: rule.title,
    met: count >= required,
    count,
    required,
    severity: rule.severity
  };
}

export function createRequirementProgressSnapshot(input: {
  portfolioId: string;
  requirementSet: RequirementSet;
  rules: readonly RequirementRule[];
  evidence: readonly RequirementEvidence[];
  reviewPeriodId?: string;
  generatedAt?: string;
  metadata?: Record<string, unknown>;
}): RequirementProgressSnapshot {
  if (!input.portfolioId.trim()) {
    throw new Error("Requirement progress snapshot portfolio id is required.");
  }
  if (!input.requirementSet.id.trim()) {
    throw new Error("Requirement progress snapshot requirement set id is required.");
  }

  const activeRules = input.rules.filter((rule) => rule.status !== "archived");
  const results = activeRules.map((rule) => evaluateRequirementRule(rule, input.evidence));
  const missingItems: RequirementProgressItem[] = results
    .filter((result) => !result.met)
    .map((result) => ({
      ruleKey: result.ruleKey,
      title:
        result.title ??
        activeRules.find((rule) => rule.ruleKey === result.ruleKey)?.title ??
        result.ruleKey,
      severity: result.severity,
      count: result.count,
      required: result.required,
    }));
  const blockingItems = missingItems.filter((item) => item.severity === "blocking");

  return {
    id: randomId(),
    portfolioId: input.portfolioId,
    requirementSetId: input.requirementSet.id,
    reviewPeriodId: input.reviewPeriodId,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    progress: {
      totalRules: results.length,
      metRules: results.filter((result) => result.met).length,
      unmetRules: missingItems.length,
      blockingUnmetRules: blockingItems.length,
      results,
    },
    missingItems,
    blockingItems,
    metadata: input.metadata ?? {},
  };
}

function evidenceMatchesRule(evidence: RequirementEvidence, rule: RequirementRule) {
  const evidenceTypeMatches = rule.evidenceType == null || evidence.evidenceType === rule.evidenceType;
  const curriculumMatches =
    rule.curriculumNodeId == null || evidence.curriculumNodeIds.includes(rule.curriculumNodeId);

  return evidenceTypeMatches && curriculumMatches;
}

function randomId() {
  return globalThis.crypto?.randomUUID?.() ?? `id_${Math.random().toString(36).slice(2)}`;
}
