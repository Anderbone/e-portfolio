export const curriculumFeatureName = "curriculum" as const;

export type PublicationStatus = "draft" | "consultation" | "pilot" | "published" | "retired";

export type VersionedRecord = {
  id: string;
  publicationStatus: PublicationStatus;
  publishedAt?: Date | null;
  publishedByUserId?: string | null;
};

export type RequirementRule = {
  id?: string;
  requirementSetId?: string;
  ruleKey: string;
  title: string;
  description?: string | null;
  ruleType: "min_count" | "coverage";
  evidenceType?: string | null;
  curriculumNodeId?: string | null;
  minimumCount?: number | null;
  severity: "info" | "warning" | "blocking";
  status?: "active" | "inactive" | "archived";
  metadata?: Record<string, unknown>;
};

export type RequirementSet = {
  id: string;
  tenantId: string;
  programmeVersionId: string;
  curriculumVersionId: string;
  name: string;
  appliesToLevel: string;
  reviewPeriodType: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type RequirementEvidence = {
  evidenceType: string;
  curriculumNodeIds: readonly string[];
};

export type RequirementResult = {
  ruleKey: string;
  title?: string;
  met: boolean;
  count: number;
  required: number;
  severity: RequirementRule["severity"];
};

export type RequirementProgressItem = {
  ruleKey: string;
  title: string;
  severity: RequirementRule["severity"];
  count: number;
  required: number;
};

export type RequirementProgressSnapshot = {
  id: string;
  portfolioId: string;
  requirementSetId: string;
  reviewPeriodId?: string;
  generatedAt: string;
  progress: {
    totalRules: number;
    metRules: number;
    unmetRules: number;
    blockingUnmetRules: number;
    results: RequirementResult[];
  };
  missingItems: RequirementProgressItem[];
  blockingItems: RequirementProgressItem[];
  metadata: Record<string, unknown>;
};
