import { randomUUID } from "node:crypto";
import type { Hono } from "hono";
import {
  createAssessmentCaseLink,
  createAssessmentReminder,
  createAssessmentRequest,
  createAssessmentRequestEvent,
  createFormCurriculumMapping,
  createFormSignature,
  createFormSubmissionRevision,
  markAssessmentReminderSent,
  submitExternalAssessment,
} from "@eportfolio/feature/assessment/service";
import {
  createAssessmentRepo,
  demoAssessmentIds,
} from "@eportfolio/feature/assessment/repo";
import { createEvidenceRepository } from "@eportfolio/feature/evidence/repo";
import {
  createPdpAction,
  createCaseLogSafetyCheck,
  createPdpItem,
  createPdpReviewSummary,
  updatePdpItemStatus,
} from "@eportfolio/feature/evidence/service";
import type { Activity, ActivityRedactionStatus } from "@eportfolio/feature/evidence/types";
import {
  acknowledgeOutcome,
  appealOutcome,
  createArcpPanel,
  createArcpPanelMember,
  createArcpReleaseEvent,
  createArcpSignoff,
  completeActionItem,
  createActionItem,
  createProfileUpdatePrompts,
  createAppeal,
  createPreparationChecks,
  createReviewerAccessWindow,
  createReviewerAssignment,
  createReviewerNote,
  isProfileUpdatePrompt,
  recordOutcome,
  releaseOutcome,
  revokeReviewerAccessWindow,
  resolveAppeal,
  scheduleArcp,
  signOutcome,
} from "@eportfolio/feature/arcp/service";
import { createArcpRepo } from "@eportfolio/feature/arcp/repo";
import {
  acceptAiSuggestion,
  createArcpSummarySuggestion,
  createAiSuggestion,
  rejectAiSuggestion,
} from "@eportfolio/feature/ai-assist/service";
import { createAiAssistRepo } from "@eportfolio/feature/ai-assist/repo";
import type { AiPurpose } from "@eportfolio/feature/ai-assist/types";
import {
  createArcpReadinessDashboard,
  completeArchiveJob,
  completeExportJob,
  completeImportBatch,
  completeImportValidation,
  createDemoArchiveJob,
  createDemoExamResult,
  createExportFileArtifact,
  createDemoMandatoryEvidence,
  createDemoRetentionPolicy,
  createDemoTrainingTimeRecord,
  createFailedLegacyImportBatch,
  createImportMappingTemplate,
  createUploadedLegacyImportBatch,
  failExportJob,
  failArchiveJob,
  createLegacyImportBatch,
  createPortfolioRetentionPolicy,
  retryExportJob,
  retryArchiveJob,
  requestExport,
  rollbackImportBatch,
  startImportBatch,
  startImportValidation,
} from "@eportfolio/feature/compliance/service";
import { createComplianceRepo } from "@eportfolio/feature/compliance/repo";
import { createRequirementProgressRepository } from "@eportfolio/feature/curriculum/repo";
import { createRequirementProgressSnapshot } from "@eportfolio/feature/curriculum/service";
import {
  buildDeidentifiedCaseSummary,
  authorizeSmartLaunch,
  canViewPortfolioProvenance,
  completeIntegrationSyncRun,
  createMcpClient,
  createMcpToolDefinition,
  createMcpToolPermission,
  createCaseTransferRequest,
  createDataSharingAgreement,
  createExternalIdentityLink,
  createIntegrationConnection,
  createIntegrationServiceAccount,
  createIntegrationSyncRun,
  createSmartLaunchSession,
  createSmartSourceResourceReference,
  disableDataSharingAgreement,
  expireDataSharingAgreement,
  findActiveDataSharingAgreement,
  importHrPlacement,
  importApprovedCase,
  importLmsAttendance,
  invokeMcpTool,
  disableMcpClient,
  disableMcpToolDefinition,
  reviewImportedCaseEvidence,
  rotateIntegrationServiceAccount,
  renewDataSharingAgreement,
  verifyExternalIdentityLink,
} from "@eportfolio/feature/integration/service";
import type {
  RolePermission,
  ScopedRoleBinding,
} from "@eportfolio/feature/shared/permissions";
import {
  createIntegrationRepo,
  demoIntegrationIds,
} from "@eportfolio/feature/integration/repo";
import { createOrganisationRepo } from "@eportfolio/feature/organisation/repo";
import {
  createDepartment,
  createOrganisationMembership,
  createOrganisationPlacement,
  createPlacementOpportunity,
  createTrainingSite,
  endOrganisationMembership,
} from "@eportfolio/feature/organisation/service";
import { createIdentityRepo } from "@eportfolio/feature/identity/repo";
import {
  approveSupportAccessSession,
  createCohortMembership,
  createDelegation,
  createPermissionAuditReport,
  createRoleBinding as createIdentityRoleBinding,
  createSupportAccessSession,
  leaveCohortMembership,
  revokeDelegation,
  revokeSupportAccessSession,
} from "@eportfolio/feature/identity/service";
import {
  createMsfReleaseEvent,
  createMsfCycle,
  generateMsfReport,
  hashMsfToken,
  inviteRater,
  releaseMsfReport,
  submitMsfResponse,
} from "@eportfolio/feature/msf/service";
import { createMsfRepo } from "@eportfolio/feature/msf/repo";
import type { MsfReport } from "@eportfolio/feature/msf/types";
import {
  acceptSupervisorRelationship,
  changeSupervisorRelationshipRole,
  createReviewRequestEvent,
  createSupervisionAction,
  createSupervisionMeeting,
  createSupervisionMeetingAttendee,
  endSupervisorRelationship,
  extendSupervisorRelationship,
  nominateSupervisor,
  requestReview,
  submitSupervisorReport,
} from "@eportfolio/feature/supervision/service";
import { createSupervisionRepo } from "@eportfolio/feature/supervision/repo";
import { createReportingRepo } from "@eportfolio/feature/reporting/repo";
import {
  createOrganisationDashboardSnapshot,
  createPortfolioDashboardSnapshot,
  createProgrammeDashboardSnapshot,
} from "@eportfolio/feature/reporting/service";
import {
  createNotificationRepo,
  createPlatformEventRepo,
  createSecurityEventRepo,
  createTaskRepo,
  createWorkflowRepo,
} from "@eportfolio/feature/platform/repo";
import {
  applyNotificationTemplates,
  createArcpPromptNotifications,
  createDefaultNotificationTemplates,
  createDefaultWorkflowRules,
  createPatientFeedbackResendNotification,
  deliverDueNotifications,
  fanOutNotificationChannels,
  createReminderNotifications,
  createRoleWorklists,
  createSecurityEvent,
  createSupervisorRelationshipNotifications,
  createTasksFromWorkflowEvents,
  createWorklistDetail,
  completeWorkflowTask,
  createWorkflowEventsFromDeliveredNotifications,
  createWorkflowEventsFromFailedNotifications,
  createWorkflowEventsFromRetriedNotifications,
  createWorkflowEventsFromNotifications,
  markNotificationDeliveryFailed,
  markNotificationRead,
  retryNotificationDelivery,
  saveNotificationPreference,
  type RoleKey,
} from "@eportfolio/feature/platform/service";
import { resetRuntimeStore, runtimeStore } from "../../runtime-store.js";

const platformEvents = createPlatformEventRepo({
  counts: () => ({
    activities: runtimeStore.activities.length,
    assessmentRequests: runtimeStore.assessmentRequests.length,
    reviewRequests: runtimeStore.reviewRequests.length,
    supervisorReports: runtimeStore.supervisorReports.length,
    msfReports: runtimeStore.msfReports.length,
    arcpEvents: runtimeStore.arcpEvents.length,
    aiSuggestions: runtimeStore.aiSuggestions.length,
    exportJobs: runtimeStore.exportJobs.length,
    importedCases: runtimeStore.importedCases.length,
    mcpInvocations: runtimeStore.mcpInvocations.length,
    workflowEvents: runtimeStore.workflowEvents.length,
    workflowRules: runtimeStore.workflowRules.length,
  }),
});
const notificationRepo = createNotificationRepo({
  notifications: runtimeStore.notifications,
  templates: runtimeStore.notificationTemplates,
  preferences: runtimeStore.notificationPreferences,
});
const taskRepo = createTaskRepo({
  tasks: runtimeStore.tasks,
});
const workflowRepo = createWorkflowRepo({
  events: runtimeStore.workflowEvents,
  rules: runtimeStore.workflowRules,
});
const securityEventRepo = createSecurityEventRepo({
  events: runtimeStore.securityEvents,
});

const evidenceRepo = createEvidenceRepository({
  fallback: {
    portfolio: runtimeStore.portfolio,
    activities: runtimeStore.activities,
    activityAttachments: runtimeStore.activityAttachments,
    fileContents: runtimeStore.fileContents,
    activityComments: runtimeStore.activityComments,
    activityRevisions: runtimeStore.activityRevisions,
    activityCurriculumMappings: runtimeStore.activityCurriculumMappings,
    activityFlags: runtimeStore.activityFlags,
    activityLinks: runtimeStore.activityLinks,
    caseLogSafetyChecks: runtimeStore.caseLogSafetyChecks,
    portfolioSettings: runtimeStore.portfolioSettings,
    trainingStages: runtimeStore.trainingStages,
    portfolioFolders: runtimeStore.portfolioFolders,
    reviewPeriods: runtimeStore.reviewPeriods,
    careerEntries: runtimeStore.careerEntries,
    portfolioTypes: runtimeStore.portfolioTypes,
    portfolioTypeVersions: runtimeStore.portfolioTypeVersions,
    activityTemplates: runtimeStore.activityTemplates,
    activityTemplateVersions: runtimeStore.activityTemplateVersions,
    activityTemplateVisibilityRules: runtimeStore.activityTemplateVisibilityRules,
    pdpItems: runtimeStore.pdpItems,
    pdpEvidenceLinks: runtimeStore.pdpEvidenceLinks,
    pdpCurriculumMappings: runtimeStore.pdpCurriculumMappings,
    pdpActions: runtimeStore.pdpActions,
    pdpReviews: runtimeStore.pdpReviews,
  },
});
const requirementProgressRepo = createRequirementProgressRepository({
  fallback: {
    requirementSets: runtimeStore.requirementSets,
    requirementRules: runtimeStore.requirementRules,
    requirementProgressSnapshots: runtimeStore.requirementProgressSnapshots,
  },
});

async function createCurrentPdpReviewSummary(portfolioId: string) {
  const items = await evidenceRepo.listPdpItems(portfolioId);
  const [actions, reviews] = await Promise.all([
    Promise.all(items.map((item) => evidenceRepo.listPdpActions(item.id))),
    Promise.all(items.map((item) => evidenceRepo.listPdpReviews(item.id))),
  ]);

  return createPdpReviewSummary({
    items,
    actions: actions.flat(),
    reviews: reviews.flat(),
  });
}

async function createArcpOutcomeFollowUpPdp(input: {
  portfolioId: string;
  arcpEventId: string;
  outcomeLabel: string;
}) {
  const items = await evidenceRepo.listPdpItems(input.portfolioId);
  const existingItem = items.find(
    (item) =>
      item.sourceType === "arcp_outcome" && item.sourceId === input.arcpEventId,
  );
  if (existingItem) {
    const actions = await evidenceRepo.listPdpActions(existingItem.id);
    const existingAction = actions.find(
      (action) =>
        action.sourceType === "arcp_outcome" &&
        action.sourceId === input.arcpEventId,
    );
    return { item: existingItem, action: existingAction ?? actions[0] };
  }

  const item = await evidenceRepo.savePdpItem(
    updatePdpItemStatus(
      createPdpItem({
        portfolioId: input.portfolioId,
        title: "ARCP outcome follow-up",
        objective: `Address follow-up actions from ARCP outcome: ${input.outcomeLabel}.`,
        sourceType: "arcp_outcome",
        sourceId: input.arcpEventId,
      }),
      "in_progress",
    ),
  );
  const action = await evidenceRepo.savePdpAction(
    createPdpAction({
      pdpItemId: item.id,
      title: "Plan ARCP outcome follow-up",
      description: `Agree evidence and actions for ${input.outcomeLabel}.`,
      assignedToUserId: runtimeStore.portfolio.ownerUserId,
      sourceType: "arcp_outcome",
      sourceId: input.arcpEventId,
    }),
  );

  return { item, action };
}

const assessmentRepo = createAssessmentRepo({
  requests: runtimeStore.assessmentRequests,
  requestEvents: runtimeStore.assessmentRequestEvents,
  reminders: runtimeStore.assessmentReminders,
  caseLinks: runtimeStore.assessmentCaseLinks,
  submissions: runtimeStore.formSubmissions,
  formCurriculumMappings: runtimeStore.formCurriculumMappings,
  formSubmissionRevisions: runtimeStore.formSubmissionRevisions,
  formSignatures: runtimeStore.formSignatures,
  activities: runtimeStore.activities,
});
const supervisionRepo = createSupervisionRepo({
  reviewRequests: runtimeStore.reviewRequests,
  reviewRequestEvents: runtimeStore.reviewRequestEvents,
  supervisionMeetings: runtimeStore.supervisionMeetings,
  supervisionMeetingAttendees: runtimeStore.supervisionMeetingAttendees,
  supervisionActions: runtimeStore.supervisionActions,
  supervisorRelationships: runtimeStore.supervisorRelationships,
  supervisorRelationshipEvents: runtimeStore.supervisorRelationshipEvents,
  supervisorReports: runtimeStore.supervisorReports,
  activities: runtimeStore.activities,
});
const msfRepo = createMsfRepo({
  reports: runtimeStore.msfReports,
  releaseEvents: runtimeStore.msfReleaseEvents,
  activities: runtimeStore.activities,
  cycles: runtimeStore.patientFeedbackCycles,
  nominations: runtimeStore.patientFeedbackNominations,
  responses: runtimeStore.patientFeedbackResponses,
  responseFormSubmissionIds:
    runtimeStore.patientFeedbackResponseFormSubmissionIds,
  responseAnswerMetadata: runtimeStore.patientFeedbackResponseAnswers,
});
const arcpRepo = createArcpRepo({
  events: runtimeStore.arcpEvents,
  panels: runtimeStore.arcpPanels,
  panelMembers: runtimeStore.arcpPanelMembers,
  packages: runtimeStore.arcpEvidencePackages,
  outcomes: runtimeStore.arcpOutcomes,
  signoffs: runtimeStore.arcpSignoffs,
  releaseEvents: runtimeStore.arcpReleaseEvents,
  reviewerNotes: runtimeStore.arcpReviewerNotes,
  appeals: runtimeStore.arcpAppeals,
  actionItems: runtimeStore.arcpActionItems,
  reviewerAssignments: runtimeStore.arcpReviewerAssignments,
  accessWindows: runtimeStore.arcpAccessWindows,
  preparationChecks: runtimeStore.arcpPreparationChecks,
  activities: runtimeStore.activities,
});

async function revokeActiveArcpAccessWindows(portfolioId: string) {
  const windows = await arcpRepo.listAccessWindows(portfolioId);
  const activeWindows = windows.filter((window) => window.status === "active");

  return Promise.all(
    activeWindows.map((window) =>
      arcpRepo.revokeAccessWindow(revokeReviewerAccessWindow(window)),
    ),
  );
}

function arcpPackExportFilters(evidencePackage: {
  arcpEventId: string;
  generatedAt: string;
  packageStatus: string;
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
}) {
  return {
    arcpEventId: evidencePackage.arcpEventId,
    packageGeneratedAt: evidencePackage.generatedAt,
    packageStatus: evidencePackage.packageStatus,
    includedActivityIds: evidencePackage.includedActivityIds,
    includedActivityCount: evidencePackage.includedActivityIds.length,
    includedActivities: evidencePackage.includedActivities.map((activity) => ({
      id: activity.id,
      title: activity.title,
      activityType: activity.activityType,
      submissionStatus: activity.submissionStatus,
    })),
    pdpSummary: evidencePackage.pdpSummary
      ? {
          generatedAt: evidencePackage.pdpSummary.generatedAt,
          itemCount: evidencePackage.pdpSummary.items.length,
          openActionCount: evidencePackage.pdpSummary.items.reduce(
            (sum, item) => sum + item.openActionCount,
            0,
          ),
          reviewCount: evidencePackage.pdpSummary.items.reduce(
            (sum, item) => sum + item.reviewCount,
            0,
          ),
        }
      : undefined,
  };
}

const complianceRepo = createComplianceRepo({
  exportJobs: runtimeStore.exportJobs,
  auditEvents: runtimeStore.auditEvents,
  importBatches: runtimeStore.importBatches,
  importRows: runtimeStore.importRows,
  importTemplates: runtimeStore.importTemplates,
  retentionPolicies: runtimeStore.retentionPolicies,
  archiveJobs: runtimeStore.archiveJobs,
  examTypes: runtimeStore.examTypes,
  examDiets: runtimeStore.examDiets,
  examResults: runtimeStore.examResults,
  mandatoryEvidenceItems: runtimeStore.mandatoryEvidenceItems,
  certificationRecords: runtimeStore.certificationRecords,
  trainingTimeRecords: runtimeStore.trainingTimeRecords,
  activities: runtimeStore.activities,
});
const aiRepo = createAiAssistRepo({
  suggestions: runtimeStore.aiSuggestions,
  organisationId: "10000000-0000-0000-0000-000000000002",
  ipAddress: "127.0.0.1",
  userAgent: "e-portfolio-runtime",
});
const demoAiAllowedPurposes = [
  "redaction",
  "mapping",
  "evidence_quality",
  "portfolio_gap_summary",
  "supervisor_summary",
  "arcp_summary",
  "pdp_suggestion",
  "certificate_extraction",
  "form_prefill",
  "curriculum_crosswalk",
  "admin_reporting",
  "case_log_deidentification",
] as const satisfies readonly AiPurpose[];
const demoAiPolicy = {
  policyKey: "demo-ai-policy",
  allowedPurposes: demoAiAllowedPurposes,
};
const integrationRepo = createIntegrationRepo({
  mcpInvocations: runtimeStore.mcpInvocations,
  mcpClients: runtimeStore.mcpClients,
  mcpToolDefinitions: runtimeStore.mcpToolDefinitions,
  mcpToolPermissions: runtimeStore.mcpToolPermissions,
  caseTransfers: runtimeStore.caseTransfers,
  importedCases: runtimeStore.importedCases,
  lmsAttendanceImports: runtimeStore.lmsAttendanceImports,
  hrPlacementImports: runtimeStore.hrPlacementImports,
  integrationConnections: runtimeStore.integrationConnections,
  smartLaunchSessions: runtimeStore.smartLaunchSessions,
  sourceResourceReferences: runtimeStore.sourceResourceReferences,
  dataSharingAgreements: runtimeStore.dataSharingAgreements,
  externalIdentityLinks: runtimeStore.externalIdentityLinks,
  serviceAccounts: runtimeStore.serviceAccounts,
  syncRuns: runtimeStore.syncRuns,
  webhookEvents: runtimeStore.webhookEvents,
});
const identityRepo = createIdentityRepo({
  userProfiles: runtimeStore.userProfiles,
  userIdentifiers: runtimeStore.userIdentifiers,
  professionalRegistrations: runtimeStore.professionalRegistrations,
  programmes: runtimeStore.programmes,
  cohorts: runtimeStore.cohorts,
  cohortMemberships: runtimeStore.cohortMemberships,
  roleDefinitions: runtimeStore.roleDefinitions,
  permissionDefinitions: runtimeStore.permissionDefinitions,
  rolePermissionDefaults: runtimeStore.rolePermissionDefaults,
  roleBindings: runtimeStore.roleBindings,
  accessGrants: runtimeStore.accessGrants,
  accessGrantEvents: runtimeStore.accessGrantEvents,
  delegations: runtimeStore.delegations,
  supportAccessSessions: runtimeStore.supportAccessSessions,
});
const organisationRepo = createOrganisationRepo({
  organisations: runtimeStore.organisations,
  organisationEdges: runtimeStore.organisationEdges,
  organisationMemberships: runtimeStore.organisationMemberships,
  trainingSites: runtimeStore.trainingSites,
  departments: runtimeStore.departments,
  placements: runtimeStore.placements,
  placementOpportunities: runtimeStore.placementOpportunities,
});
const demoProvenanceRolePermissions: readonly RolePermission[] = [
  {
    roleKey: "portfolio_owner",
    permissionKey: "portfolio.provenance.read",
    allowed: true,
  },
  {
    roleKey: "educational_supervisor",
    permissionKey: "portfolio.provenance.read",
    allowed: true,
  },
  {
    roleKey: "arcp_reviewer",
    permissionKey: "portfolio.provenance.read",
    allowed: true,
  },
];
const reportingRepo = createReportingRepo({
  portfolioDashboardSnapshots: runtimeStore.portfolioDashboardSnapshots,
  programmeDashboardSnapshots: runtimeStore.programmeDashboardSnapshots,
  organisationDashboardSnapshots: runtimeStore.organisationDashboardSnapshots,
});

function demoProvenanceRoleBindings(): ScopedRoleBinding[] {
  return [
    {
      userId: runtimeStore.portfolio.ownerUserId,
      roleKey: "portfolio_owner",
      scopeType: "portfolio",
      scopeId: runtimeStore.portfolio.id,
      status: "active",
    },
    {
      userId: "supervisor_1",
      roleKey: "educational_supervisor",
      scopeType: "portfolio",
      scopeId: runtimeStore.portfolio.id,
      status: "active",
    },
    {
      userId: "reviewer_1",
      roleKey: "arcp_reviewer",
      scopeType: "portfolio",
      scopeId: runtimeStore.portfolio.id,
      status: "active",
    },
  ];
}

function actorUserIdForProvenance(queryValue: string | undefined) {
  return queryValue ?? runtimeStore.portfolio.ownerUserId;
}

function canReadDemoPortfolioProvenance(actorUserId: string) {
  return canViewPortfolioProvenance({
    userId: actorUserId,
    portfolioId: runtimeStore.portfolio.id,
    bindings: demoProvenanceRoleBindings(),
    grants: [],
    rolePermissions: demoProvenanceRolePermissions,
  });
}

function createPolicyGovernedAiSuggestion(
  input: Parameters<typeof createAiSuggestion>[0],
) {
  return createAiSuggestion({
    ...input,
    policy: demoAiPolicy,
  });
}

function createPolicyGovernedArcpSummarySuggestion(
  input: Parameters<typeof createArcpSummarySuggestion>[0],
) {
  return createArcpSummarySuggestion({
    ...input,
    policy: demoAiPolicy,
  });
}

function parseAllowedDemoAiPurpose(purpose: unknown): AiPurpose | undefined {
  if (typeof purpose !== "string") return undefined;
  return demoAiAllowedPurposes.includes(purpose as AiPurpose)
    ? (purpose as AiPurpose)
    : undefined;
}

function aiPurposePolicyError(purpose: unknown) {
  return {
    error: `AI purpose "${String(purpose)}" is not allowed by policy "${demoAiPolicy.policyKey}".`,
  };
}

export function registerPlatformApi(api: Hono) {
  api.post("/demo/reset", (c) => {
    resetRuntimeStore();
    return c.json({ status: "reset" }, 200);
  });

  api.post("/dashboard-snapshots/generate", async (c) => {
    return c.json({ snapshots: await generateDemoDashboardSnapshots() }, 201);
  });

  api.get("/organisations/governance", async (c) =>
    c.json(
      await organisationRepo.listGovernanceState({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
    ),
  );

  api.post("/organisations/memberships/auditor", async (c) => {
    const state = await organisationRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const organisation =
      state.organisations.find((item) => item.slug === "demo-school") ??
      state.organisations[0];
    if (!organisation) {
      return c.json({ error: "active organisation required" }, 409);
    }
    const existingMembership = state.organisationMemberships.find(
      (membership) =>
        membership.userId === "auditor_1" &&
        membership.organisationId === organisation.id &&
        membership.membershipType === "auditor" &&
        membership.status === "active",
    );
    if (existingMembership) return c.json({ membership: existingMembership }, 200);

    const membership = createOrganisationMembership({
      tenantId: runtimeStore.portfolio.tenantId,
      organisation,
      userId: "auditor_1",
      membershipType: "auditor",
      jobTitle: "Read-only governance auditor",
      startsAt: "2026-06-30T09:00:00.000Z",
      sourceType: "manual",
      sourceReference: "ORG-1001",
      metadata: { source: "organisation_governance_dashboard" },
    });
    const savedMembership =
      await organisationRepo.saveOrganisationMembership(membership);

    await platformEvents.record({
      action: "organisation_membership.created",
      resourceType: "organisationMemberships",
      resourceId: savedMembership.id,
      after: savedMembership,
    });

    return c.json({ membership: savedMembership }, 201);
  });

  api.post(
    "/organisations/memberships/:membershipId/end",
    async (c) => {
      const state = await organisationRepo.listGovernanceState({
        tenantId: runtimeStore.portfolio.tenantId,
      });
      const membership = state.organisationMemberships.find(
        (item) => item.id === c.req.param("membershipId"),
      );
      if (!membership) {
        return c.json({ error: "organisation membership not found" }, 404);
      }

      const endedMembership = endOrganisationMembership(membership, {
        endsAt: "2026-07-01T09:00:00.000Z",
        reason: "organisation_governance_lifecycle_test",
      });
      const savedMembership =
        await organisationRepo.saveOrganisationMembership(endedMembership);

      await platformEvents.record({
        action: "organisation_membership.ended",
        resourceType: "organisationMemberships",
        resourceId: savedMembership.id,
        after: savedMembership,
      });

      return c.json({ membership: savedMembership }, 200);
    },
  );

  api.post("/organisations/training-sites/simulation-centre", async (c) => {
    const state = await organisationRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const organisation =
      state.organisations.find((item) => item.slug === "demo-training-hospital") ??
      state.organisations.find((item) => item.status === "active");
    if (!organisation) {
      return c.json({ error: "active organisation required" }, 409);
    }

    const existingSite = state.trainingSites.find(
      (site) =>
        site.organisationId === organisation.id &&
        site.name === "Demo Simulation Centre" &&
        site.status === "active",
    );
    if (existingSite) return c.json({ trainingSite: existingSite }, 200);

    const trainingSite = createTrainingSite({
      tenantId: runtimeStore.portfolio.tenantId,
      organisation,
      name: "Demo Simulation Centre",
      siteType: "simulation_centre",
      address: { city: "London", line1: "Simulation suite" },
      contactUserId: "admin_1",
      metadata: { source: "organisation_governance_dashboard" },
    });
    const savedTrainingSite =
      await organisationRepo.saveTrainingSite(trainingSite);

    await platformEvents.record({
      action: "organisation_training_site.created",
      resourceType: "trainingSites",
      resourceId: savedTrainingSite.id,
      after: savedTrainingSite,
    });

    return c.json({ trainingSite: savedTrainingSite }, 201);
  });

  api.post("/organisations/departments/liaison-psychiatry", async (c) => {
    const state = await organisationRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const trainingSite =
      state.trainingSites.find(
        (site) =>
          site.name === "Demo Training Hospital Main Site" &&
          site.status === "active",
      ) ?? state.trainingSites.find((site) => site.status === "active");
    if (!trainingSite) {
      return c.json({ error: "active training site required" }, 409);
    }
    const organisation = state.organisations.find(
      (item) => item.id === trainingSite.organisationId,
    );
    if (!organisation) {
      return c.json({ error: "organisation not found" }, 409);
    }

    const existingDepartment = state.departments.find(
      (department) =>
        department.organisationId === organisation.id &&
        department.code === "LIAISON" &&
        department.status === "active",
    );
    if (existingDepartment) return c.json({ department: existingDepartment }, 200);

    const department = createDepartment({
      tenantId: runtimeStore.portfolio.tenantId,
      organisation,
      trainingSite,
      name: "Liaison Psychiatry",
      specialty: "Psychiatry",
      code: "LIAISON",
      metadata: { source: "organisation_governance_dashboard" },
    });
    const savedDepartment = await organisationRepo.saveDepartment(department);

    await platformEvents.record({
      action: "organisation_department.created",
      resourceType: "departments",
      resourceId: savedDepartment.id,
      after: savedDepartment,
    });

    return c.json({ department: savedDepartment }, 201);
  });

  api.post("/organisations/placements/community-capacity", async (c) => {
    const state = await organisationRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const organisation =
      state.organisations.find((item) => item.slug === "demo-training-hospital") ??
      state.organisations.find((item) => item.status === "active");
    if (!organisation) {
      return c.json({ error: "active organisation required" }, 409);
    }
    const trainingSite =
      state.trainingSites.find(
        (site) =>
          site.organisationId === organisation.id &&
          site.name === "Demo Simulation Centre" &&
          site.status === "active",
      ) ??
      state.trainingSites.find(
        (site) => site.organisationId === organisation.id && site.status === "active",
      );
    const department =
      state.departments.find(
        (item) =>
          item.organisationId === organisation.id &&
          item.code === "LIAISON" &&
          item.status === "active",
      ) ??
      state.departments.find(
        (item) => item.organisationId === organisation.id && item.status === "active",
      );

    const existingPlacement = state.placements.find(
      (placement) =>
        placement.placementTitle === "Community liaison placement capacity" &&
        placement.status === "active",
    );
    if (existingPlacement) return c.json({ placement: existingPlacement }, 200);

    const placement = createOrganisationPlacement({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      programmeId: runtimeStore.portfolio.programmeId,
      organisation,
      trainingSite,
      department,
      placementTitle: "Community liaison placement capacity",
      specialty: "Liaison psychiatry",
      placementType: "community",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      ltftPercent: 80,
      supervisorUserId: "supervisor_1",
      educationalSupervisorUserId: "supervisor_1",
      metadata: { source: "organisation_governance_dashboard" },
    });
    const savedPlacement =
      await organisationRepo.saveOrganisationPlacement(placement);
    const opportunity = createPlacementOpportunity({
      placement: savedPlacement,
      opportunityType: "teaching",
      description: "Community liaison teaching and multidisciplinary review.",
      expectedExposureLevel: "regular",
      metadata: { source: "organisation_governance_dashboard" },
    });
    const savedOpportunity =
      await organisationRepo.savePlacementOpportunity(opportunity);

    await platformEvents.record({
      action: "organisation_placement_capacity.created",
      resourceType: "placements",
      resourceId: savedPlacement.id,
      after: {
        placement: savedPlacement,
        opportunity: savedOpportunity,
      },
    });

    return c.json(
      { placement: savedPlacement, opportunity: savedOpportunity },
      201,
    );
  });

  api.get("/organisations/:id/dashboard-snapshots", async (c) => {
    return c.json({
      snapshots: await reportingRepo.listOrganisationSnapshots(
        demoOrganisationId(c.req.param("id")),
      ),
    });
  });

  api.post("/organisations/:id/dashboard-snapshots", async (c) => {
    const snapshot = createOrganisationDashboardSnapshot({
      tenantId: runtimeStore.portfolio.tenantId,
      organisationId: demoOrganisationId(c.req.param("id")),
      metrics: await organisationDashboardMetrics(),
    });

    return c.json(
      { snapshot: await reportingRepo.saveOrganisationSnapshot(snapshot) },
      201,
    );
  });

  api.get("/programmes/:id/dashboard-snapshots", async (c) => {
    return c.json({
      snapshots: await reportingRepo.listProgrammeSnapshots(
        demoProgrammeId(c.req.param("id")),
      ),
    });
  });

  api.post("/programmes/:id/dashboard-snapshots", async (c) => {
    const snapshot = createProgrammeDashboardSnapshot({
      tenantId: runtimeStore.portfolio.tenantId,
      programmeId: demoProgrammeId(c.req.param("id")),
      metrics: await programmeDashboardMetrics(),
    });

    return c.json(
      { snapshot: await reportingRepo.saveProgrammeSnapshot(snapshot) },
      201,
    );
  });

  api.get("/portfolios/:id/dashboard-snapshots", async (c) => {
    return c.json({
      snapshots: await reportingRepo.listPortfolioSnapshots(
        demoPortfolioId(c.req.param("id")),
      ),
    });
  });

  api.post("/portfolios/:id/dashboard-snapshots", async (c) => {
    const snapshot = createPortfolioDashboardSnapshot({
      portfolioId: demoPortfolioId(c.req.param("id")),
      metrics: await portfolioDashboardMetrics(),
    });

    return c.json(
      { snapshot: await reportingRepo.savePortfolioSnapshot(snapshot) },
      201,
    );
  });

  api.get("/portfolios/:id/assessment-requests", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    return c.json({ requests: await assessmentRepo.listRequests(portfolioId) });
  });

  api.get("/assessment-requests/:id/events", async (c) => {
    return c.json({
      events: await assessmentRepo.listRequestEvents(c.req.param("id")),
    });
  });

  api.get("/assessment-requests/:id/reminders", async (c) => {
    return c.json({
      reminders: await assessmentRepo.listReminders(c.req.param("id")),
    });
  });

  api.get("/assessment-requests/:id/case-links", async (c) => {
    return c.json({
      caseLinks: await assessmentRepo.listCaseLinks(c.req.param("id")),
    });
  });

  api.post("/assessment-requests/:id/reminders", async (c) => {
    const request = await assessmentRepo.findRequest(c.req.param("id"));
    if (!request) return c.json({ error: "assessment request not found" }, 404);

    const body = (await c.req.json().catch(() => ({}))) as {
      reminderType?: "automatic" | "manual";
      scheduledAt?: string;
      metadata?: Record<string, unknown>;
    };
    const reminder = createAssessmentReminder({
      assessmentRequestId: request.id,
      reminderType: body.reminderType ?? "manual",
      scheduledAt: body.scheduledAt
        ? new Date(body.scheduledAt)
        : new Date("2026-08-25T09:00:00.000Z"),
      metadata: body.metadata ?? { source: "manual_api" },
    });

    return c.json({ reminder: await assessmentRepo.saveReminder(reminder) }, 201);
  });

  api.post("/assessment-requests/:id/reminders/:reminderId/send", async (c) => {
    const reminder = (await assessmentRepo.listReminders(c.req.param("id"))).find(
      (item) => item.id === c.req.param("reminderId"),
    );
    if (!reminder) return c.json({ error: "assessment reminder not found" }, 404);

    const sent = markAssessmentReminderSent({
      reminder,
      sentAt: new Date("2026-08-25T10:00:00.000Z"),
      sentByUserId: runtimeStore.portfolio.ownerUserId,
    });
    await assessmentRepo.saveReminder(sent);
    await assessmentRepo.saveRequestEvent(
      createAssessmentRequestEvent({
        assessmentRequestId: sent.assessmentRequestId,
        eventType: "reminder_sent",
        actorUserId: sent.sentByUserId,
        eventAt: sent.sentAt,
        metadata: { reminderId: sent.id, reminderType: sent.reminderType },
      }),
    );

    return c.json({ reminder: sent });
  });

  api.get("/assessment-types", async (c) => {
    const types = await assessmentRepo.listAssessmentTypes(
      runtimeStore.portfolio.tenantId,
    );
    const versions = (
      await Promise.all(
        types.map((type) =>
          assessmentRepo.listAssessmentTypeVersions(type.id),
        ),
      )
    ).flat();

    return c.json({ types, versions });
  });

  api.get("/form-templates", async (c) => {
    const templates = await assessmentRepo.listFormTemplates(
      runtimeStore.portfolio.tenantId,
    );
    const versions = (
      await Promise.all(
        templates.map((template) =>
          assessmentRepo.listFormTemplateVersions(template.id),
        ),
      )
    ).flat();
    const [sections, fields, options, calculationRules] = await Promise.all([
      Promise.all(
        versions.map((version) =>
          assessmentRepo.listFormSections(version.id),
        ),
      ).then((items) => items.flat()),
      Promise.all(
        versions.map((version) => assessmentRepo.listFormFields(version.id)),
      ).then((items) => items.flat()),
      Promise.all(
        versions.map((version) =>
          assessmentRepo.listFormFieldOptions(version.id),
        ),
      ).then((items) => items.flat()),
      Promise.all(
        versions.map((version) =>
          assessmentRepo.listFormCalculationRules(version.id),
        ),
      ).then((items) => items.flat()),
    ]);

    return c.json({ templates, versions, sections, fields, options, calculationRules });
  });

  api.get("/portfolios/:id/requirement-progress-snapshots", async (c) => {
    const portfolioId = demoPortfolioId(c.req.param("id"));
    const requirementSets = await requirementProgressRepo.listRequirementSets({
      tenantId: runtimeStore.portfolio.tenantId,
    });

    return c.json({
      requirementSets,
      snapshots:
        await requirementProgressRepo.listRequirementProgressSnapshots(portfolioId),
    });
  });

  api.post("/portfolios/:id/requirement-progress-snapshots", async (c) => {
    const portfolioId = demoPortfolioId(c.req.param("id"));
    const body = (await c.req.json().catch(() => ({}))) as {
      requirementSetId?: string;
      reviewPeriodId?: string;
      metadata?: Record<string, unknown>;
    };
    const requirementSets = await requirementProgressRepo.listRequirementSets({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const requirementSet =
      requirementSets.find((set) => set.id === body.requirementSetId) ??
      requirementSets[0];
    if (!requirementSet) {
      return c.json({ error: "requirement set not found" }, 404);
    }

    const rules = await requirementProgressRepo.listRequirementRules(
      requirementSet.id,
    );
    const activities = await evidenceRepo.listActivities(portfolioId);
    const snapshot = createRequirementProgressSnapshot({
      portfolioId,
      requirementSet,
      rules,
      evidence: activities
        .filter(isRequirementProgressEvidenceActivity)
        .map((activity) => ({
          evidenceType: activity.activityType,
          curriculumNodeIds: activity.curriculumNodeIds,
        })),
      reviewPeriodId: body.reviewPeriodId,
      metadata: body.metadata,
    });

    return c.json({
      snapshot:
        await requirementProgressRepo.saveRequirementProgressSnapshot(snapshot),
    }, 201);
  });

  api.get(
    "/portfolios/:id/form-submissions/:formSubmissionId/curriculum-mappings",
    async (c) => {
      const portfolioId = demoPortfolioId(c.req.param("id"));
      const formSubmissionId = c.req.param("formSubmissionId");
      const submissionPortfolioId =
        await assessmentRepo.getFormSubmissionPortfolioId(formSubmissionId);
      if (submissionPortfolioId !== portfolioId) {
        return c.json({ error: "form submission not found" }, 404);
      }

      return c.json({
        mappings:
          await assessmentRepo.listFormCurriculumMappings(formSubmissionId),
      });
    },
  );

  api.get(
    "/portfolios/:id/form-submissions/:formSubmissionId/revisions",
    async (c) => {
      const portfolioId = demoPortfolioId(c.req.param("id"));
      const formSubmissionId = c.req.param("formSubmissionId");
      const submissionPortfolioId =
        await assessmentRepo.getFormSubmissionPortfolioId(formSubmissionId);
      if (submissionPortfolioId !== portfolioId) {
        return c.json({ error: "form submission not found" }, 404);
      }

      return c.json({
        revisions:
          await assessmentRepo.listFormSubmissionRevisions(formSubmissionId),
      });
    },
  );

  api.get(
    "/portfolios/:id/form-submissions/:formSubmissionId/signatures",
    async (c) => {
      const portfolioId = demoPortfolioId(c.req.param("id"));
      const formSubmissionId = c.req.param("formSubmissionId");
      const submissionPortfolioId =
        await assessmentRepo.getFormSubmissionPortfolioId(formSubmissionId);
      if (submissionPortfolioId !== portfolioId) {
        return c.json({ error: "form submission not found" }, 404);
      }

      return c.json({
        signatures: await assessmentRepo.listFormSignatures(formSubmissionId),
      });
    },
  );

  api.post(
    "/portfolios/:id/form-submissions/:formSubmissionId/curriculum-mappings",
    async (c) => {
      const portfolioId = demoPortfolioId(c.req.param("id"));
      const formSubmissionId = c.req.param("formSubmissionId");
      const submissionPortfolioId =
        await assessmentRepo.getFormSubmissionPortfolioId(formSubmissionId);
      if (submissionPortfolioId !== portfolioId) {
        return c.json({ error: "form submission not found" }, 404);
      }

      const body = (await c.req.json().catch(() => ({}))) as {
        curriculumNodeId?: string;
        mappedByUserId?: string;
        status?: string;
        metadata?: Record<string, unknown>;
      };
      if (!body.curriculumNodeId?.trim()) {
        return c.json({ error: "curriculum node id is required" }, 400);
      }
      if (body.status !== undefined && !isFormCurriculumMappingStatus(body.status)) {
        return c.json({ error: "valid form curriculum mapping status is required" }, 400);
      }

      const mapping = await assessmentRepo.saveFormCurriculumMapping(
        createFormCurriculumMapping({
          formSubmissionId,
          curriculumNodeId: body.curriculumNodeId,
          mappedByUserId: body.mappedByUserId ?? runtimeStore.portfolio.ownerUserId,
          status: body.status,
          metadata: body.metadata,
        }),
      );

      return c.json({ mapping }, 201);
    },
  );

  api.get("/portfolios/:id/msf/reports", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    return c.json({
      reports: await msfRepo.listReleasedReports(portfolioId, "360_feedback"),
    });
  });

  api.get("/portfolios/:id/msf/detail", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");

    return c.json(await msfRepo.getPortfolioDetail(portfolioId, "360_feedback"));
  });

  api.get("/msf-reports/:id/release-events", async (c) =>
    c.json({
      events: await msfRepo.listReleaseEvents(c.req.param("id")),
    }),
  );

  api.get("/portfolios/:id/patient-feedback/reports", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    return c.json({
      reports: await msfRepo.listReleasedReports(
        portfolioId,
        "patient_feedback",
      ),
    });
  });

  api.get("/portfolios/:id/patient-feedback/invitations", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    const nominations =
      await msfRepo.listOutstandingPatientFeedbackNominations(portfolioId);

    return c.json({
      nominations: nominations.map(patientFeedbackNominationView),
    });
  });

  api.post("/portfolios/:id/patient-feedback/invite", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      expiresAt?: unknown;
      contacts?: unknown;
    };
    const expiresAt =
      typeof body.expiresAt === "string"
        ? body.expiresAt
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    if (Number.isNaN(Date.parse(expiresAt))) {
      return c.json({ error: "Patient feedback expiry is invalid." }, 400);
    }
    const contacts = parsePatientFeedbackContacts(body.contacts);
    if ("error" in contacts) {
      return c.json({ error: contacts.error }, 400);
    }
    const caseLogActivity = runtimeStore.activities.find(
      (activity) => activity.activityType === "case_log",
    );
    const cycle = createMsfCycle({
      portfolio: runtimeStore.portfolio,
      placementId: caseLogActivity?.placementId ?? runtimeStore.placements[0]?.id,
      reviewPeriodId:
        caseLogActivity?.reviewPeriodId ?? runtimeStore.reviewPeriods[0]?.id,
      msfType: "patient_feedback",
      targetResponseCount: Math.max(contacts.length, 5),
      minimumResponseCount: 2,
    });
    const tokens = contacts.map(() => `patient-${randomUUID()}`);
    const nominations = tokens.map((token, index) =>
      inviteRater({
        cycle,
        raterRoleLabel: "Patient",
        raterEmail: contacts[index].email,
        raterName: contacts[index].name,
        raterPhone: contacts[index].phone,
        raterGroup: "patient",
        token,
        expiresAt,
      }),
    );

    await msfRepo.saveOpenCycle({ cycle, nominations });
    await platformEvents.record({
      action: "patient_feedback.invited",
      resourceType: "patientFeedbackCycles",
      resourceId: cycle.id,
      after: { cycle, nominationCount: nominations.length },
    });

    return c.json(
      {
        cycle,
        nominations: nominations.map((nomination, index) => ({
          ...patientFeedbackNominationView(nomination),
          token: tokens[index],
        })),
      },
      201,
    );
  });

  api.post("/portfolios/:id/patient-feedback/invitations", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      contact?: unknown;
      expiresAt?: unknown;
    };
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    const cycle = await msfRepo.getLatestOpenPatientFeedbackCycle(portfolioId);
    if (!cycle) {
      return c.json({ error: "No open patient feedback cycle found." }, 404);
    }
    const contact = parsePatientFeedbackContact(body.contact);
    if ("error" in contact) {
      return c.json({ error: contact.error }, 400);
    }
    const expiresAt =
      typeof body.expiresAt === "string"
        ? body.expiresAt
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    if (Number.isNaN(Date.parse(expiresAt))) {
      return c.json({ error: "Patient feedback expiry is invalid." }, 400);
    }

    const token = `patient-${randomUUID()}`;
    const nomination = inviteRater({
      cycle,
      raterEmail: contact.email,
      raterName: contact.name,
      raterRoleLabel: "Patient",
      raterPhone: contact.phone,
      raterGroup: "patient",
      token,
      expiresAt,
    });
    await msfRepo.addPatientFeedbackNomination(nomination);
    await platformEvents.record({
      action: "patient_feedback.nomination_added",
      resourceType: "patientFeedbackNominations",
      resourceId: nomination.id,
      after: { nomination },
    });

    return c.json(
      { nomination: { ...patientFeedbackNominationView(nomination), token } },
      201,
    );
  });

  api.post("/portfolios/:id/patient-feedback/cancel", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    const cycle = await msfRepo.cancelLatestPatientFeedbackCycle(portfolioId);
    if (!cycle) {
      return c.json({ error: "No open patient feedback cycle found." }, 404);
    }

    await platformEvents.record({
      action: "patient_feedback.cancelled",
      resourceType: "patientFeedbackCycles",
      resourceId: cycle.id,
      after: { cycle },
    });

    return c.json({ cycle }, 200);
  });

  api.post(
    "/portfolios/:id/patient-feedback/nominations/:nominationId/contact",
    async (c) => {
      const body = (await c.req.json().catch(() => ({}))) as {
        contact?: unknown;
      };
      const contact = parsePatientFeedbackContact(body.contact);
      if ("error" in contact) {
        return c.json({ error: contact.error }, 400);
      }
      const nomination = await msfRepo.updatePatientFeedbackNominationContact({
        nominationId: c.req.param("nominationId"),
        raterEmail: contact.email,
        raterName: contact.name,
        raterPhone: contact.phone,
      });
      if (!nomination) {
        return c.json(
          { error: "No outstanding patient feedback nomination found." },
          404,
        );
      }

      await platformEvents.record({
        action: "patient_feedback.nomination_contact_updated",
        resourceType: "patientFeedbackNominations",
        resourceId: nomination.id,
        after: { nomination },
      });

      return c.json(
        { nomination: patientFeedbackNominationView(nomination) },
        200,
      );
    },
  );

  api.post(
    "/portfolios/:id/patient-feedback/nominations/:nominationId/cancel",
    async (c) => {
      const nomination = await msfRepo.cancelPatientFeedbackNomination(
        c.req.param("nominationId"),
      );
      if (!nomination) {
        return c.json(
          { error: "No outstanding patient feedback nomination found." },
          404,
        );
      }

      await platformEvents.record({
        action: "patient_feedback.nomination_cancelled",
        resourceType: "patientFeedbackNominations",
        resourceId: nomination.id,
        after: { nomination },
      });

      return c.json(
        { nomination: patientFeedbackNominationView(nomination) },
        200,
      );
    },
  );

  api.post(
    "/portfolios/:id/patient-feedback/nominations/:nominationId/resend",
    async (c) => {
      const body = (await c.req.json().catch(() => ({}))) as {
        expiresAt?: unknown;
      };
      const expiresAt =
        typeof body.expiresAt === "string"
          ? body.expiresAt
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      if (Number.isNaN(Date.parse(expiresAt))) {
        return c.json({ error: "Patient feedback expiry is invalid." }, 400);
      }

      const token = `patient-${randomUUID()}`;
      const nomination = await msfRepo.reissuePatientFeedbackNomination({
        nominationId: c.req.param("nominationId"),
        tokenHash: hashMsfToken(token),
        expiresAt,
      });
      if (!nomination) {
        return c.json(
          { error: "No outstanding patient feedback nomination found." },
          404,
        );
      }

      await platformEvents.record({
        action: "patient_feedback.resent",
        resourceType: "patientFeedbackNominations",
        resourceId: nomination.id,
        after: { nomination },
      });

      const preferences =
        (await notificationRepo.listPreferencesForUser(
          runtimeStore.portfolio.ownerUserId,
        )) ?? [];
      const templates = await ensureNotificationTemplates();
      const feedbackUrl = `/patient-feedback/${encodeURIComponent(token)}`;
      const notifications = applyNotificationTemplates({
        templates,
        notifications: fanOutNotificationChannels({
          preferences,
          notifications: [
            createPatientFeedbackResendNotification({
              tenantId: runtimeStore.portfolio.tenantId,
              traineeUserId: runtimeStore.portfolio.ownerUserId,
              nominationId: nomination.id,
              raterEmail: nomination.raterEmail,
              raterName: nomination.raterName,
              raterPhone: nomination.raterPhone,
              feedbackUrl,
              expiresAt: nomination.expiresAt,
            }),
          ],
        }),
      });
      await notificationRepo.saveMany(notifications);

      return c.json(
        {
          nomination: {
            ...patientFeedbackNominationView(nomination),
            token,
          },
          notifications,
        },
        200,
      );
    },
  );

  api.post("/patient-feedback/:token/submit", async (c) => {
    const token = c.req.param("token");
    const answers = await parsePatientFeedbackAnswers(c);
    if (answers.error) {
      return c.json({ error: answers.error }, 400);
    }
    const submission = await submitPatientFeedbackToken(
      token,
      answers.metadata,
    );
    if (!submission) {
      return c.json({ error: "Patient feedback token is invalid." }, 404);
    }
    if (submission.error) {
      return c.json(
        { error: submission.error },
        submission.status === 410 ? 410 : 409,
      );
    }

    return c.json(
      {
        response: submission.response,
        report: submission.report,
      },
      201,
    );
  });

  api.get("/portfolios/:id/arcp/outcomes", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    return c.json({
      outcomes: await arcpRepo.listOutcomeSummaries(portfolioId),
    });
  });

  api.get("/notifications", async (c) =>
    c.json({
      notifications:
        (await notificationRepo.listForUser(
          runtimeStore.portfolio.ownerUserId,
        )) ?? [],
    }),
  );

  api.get("/admin/notifications", async (c) =>
    c.json({
      notifications: (await notificationRepo.listForUser("admin_1")) ?? [],
    }),
  );

  api.get("/notification-templates", async (c) => {
    const templates = await ensureNotificationTemplates();
    return c.json({ templates });
  });

  api.post("/admin/notification-templates", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      key?: string;
      channel?: string;
      subjectTemplate?: string;
      bodyTemplate?: string;
      status?: string;
    };
    const key = body.key?.trim();
    const channel = body.channel;
    const status = body.status ?? "active";
    if (
      !key ||
      !["in_app", "email", "sms"].includes(channel ?? "") ||
      !body.subjectTemplate?.trim() ||
      !body.bodyTemplate?.trim() ||
      !["active", "inactive"].includes(status)
    ) {
      return c.json({ error: "Invalid notification template." }, 400);
    }

    const templates = await ensureNotificationTemplates();
    const existing = templates.find(
      (template) => template.key === key && template.channel === channel,
    );
    const template = {
      id: existing?.id ?? randomUUID(),
      tenantId: runtimeStore.portfolio.tenantId,
      key,
      channel: channel as "in_app" | "email" | "sms",
      subjectTemplate: body.subjectTemplate.trim(),
      bodyTemplate: body.bodyTemplate.trim(),
      status: status as "active" | "inactive",
    };
    await notificationRepo.saveTemplates([template]);

    return c.json({ template }, 200);
  });

  api.get("/tasks", async (c) =>
    c.json({
      tasks: (await taskRepo.listForPortfolio(runtimeStore.portfolio.id)) ?? [],
    }),
  );

  api.get("/workflow/events", async (c) =>
    c.json({
      events:
        (await workflowRepo.listEvents(runtimeStore.portfolio.tenantId)) ?? [],
    }),
  );

  api.get("/workflow/rules", async (c) => {
    const rules = await ensureWorkflowRules();
    return c.json({ rules });
  });

  api.get("/notification-preferences", async (c) =>
    c.json({
      preferences:
        (await notificationRepo.listPreferencesForUser(
          runtimeStore.portfolio.ownerUserId,
        )) ?? [],
    }),
  );

  api.get("/admin/notification-preferences", async (c) =>
    c.json({
      preferences:
        (await notificationRepo.listPreferencesForUser("admin_1")) ?? [],
    }),
  );

  api.get("/arcp/events", async (c) =>
    c.json({
      events: await arcpRepo.listEvents(runtimeStore.portfolio.id),
    }),
  );

  api.post("/arcp/events", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      organisationId?: string;
      reviewPeriodId?: string;
      arcpType?: "annual" | "interim" | "final" | "triggered" | "appeal" | "extension";
      reviewDate?: string;
      reviewPeriodStart?: string;
      reviewPeriodEnd?: string;
      scheduledByUserId?: string;
    };
    const event = scheduleArcp({
      portfolio: runtimeStore.portfolio,
      organisationId: body.organisationId ?? runtimeStore.organisations[0]?.id,
      reviewPeriodId: body.reviewPeriodId ?? runtimeStore.reviewPeriods[0]?.id,
      arcpType: body.arcpType,
      reviewDate: new Date(`${body.reviewDate ?? "2026-10-01"}T09:00:00Z`),
      reviewPeriodStart: new Date(
        `${body.reviewPeriodStart ?? "2025-10-01"}T00:00:00Z`,
      ),
      reviewPeriodEnd: new Date(
        `${body.reviewPeriodEnd ?? "2026-09-30"}T23:59:59Z`,
      ),
      scheduledByUserId: body.scheduledByUserId ?? "admin_1",
    });
    await arcpRepo.saveEvent(event);

    return c.json({ event }, 201);
  });

  api.get("/arcp/panels", async (c) =>
    c.json({
      panels: await arcpRepo.listPanels(runtimeStore.portfolio.programmeId),
    }),
  );

  api.post("/arcp/panels", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      organisationId?: string;
      programmeId?: string;
      panelDate?: string;
      name?: string;
      chairUserId?: string;
      status?: "planned" | "active" | "completed" | "cancelled";
    };
    const panel = createArcpPanel({
      tenantId: runtimeStore.portfolio.tenantId,
      organisationId: body.organisationId ?? runtimeStore.organisations[0]?.id,
      programmeId: body.programmeId ?? runtimeStore.portfolio.programmeId,
      panelDate: new Date(`${body.panelDate ?? "2026-10-01"}T09:00:00Z`),
      name: body.name ?? "Autumn ARCP panel",
      chairUserId: body.chairUserId ?? "reviewer_1",
      status: body.status,
    });
    await arcpRepo.savePanel(panel);

    return c.json({ panel }, 201);
  });

  api.get("/arcp/panels/:id/members", async (c) =>
    c.json({
      members: await arcpRepo.listPanelMembers(c.req.param("id")),
    }),
  );

  api.post("/arcp/panels/:id/members", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      userId?: string;
      panelRole?: "reviewer" | "chair" | "head_of_school" | "lay_rep" | "admin" | "external";
      attendanceStatus?: "expected" | "attended" | "apology" | "absent";
      canSign?: boolean;
    };
    const member = createArcpPanelMember({
      arcpPanelId: c.req.param("id"),
      userId: body.userId ?? "reviewer_1",
      panelRole: body.panelRole ?? "reviewer",
      attendanceStatus: body.attendanceStatus,
      canSign: body.canSign,
    });
    await arcpRepo.savePanelMember(member);

    return c.json({ member }, 201);
  });

  api.get("/arcp/evidence-package", async (c) =>
    c.json({
      package: await arcpRepo.getEvidencePackage(runtimeStore.portfolio.id),
    }),
  );

  api.post("/arcp/evidence-package/export", async (c) => {
    const evidencePackage = await arcpRepo.getEvidencePackage(
      runtimeStore.portfolio.id,
    );
    if (!evidencePackage || evidencePackage.packageStatus !== "frozen") {
      return c.json({ error: "No frozen ARCP evidence package found." }, 409);
    }

    const result = requestExport({
      request: {
        tenantId: runtimeStore.portfolio.tenantId,
        requestedByUserId: "admin_1",
        exportType: "arcp_pack",
        resourceType: "arcp_event",
        resourceId: evidencePackage.arcpEventId,
        filters: arcpPackExportFilters(evidencePackage),
      },
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "arcp_event",
          resourceId: evidencePackage.arcpEventId,
          permissionKey: "arcp_event.export",
          status: "active",
        },
      ],
    });

    await complianceRepo.saveExport(result);
    await platformEvents.record({
      action: "export.requested",
      resourceType: "exportJobs",
      resourceId: result.job.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.get("/arcp/outcome-form", async (c) =>
    c.json({
      outcomeForm: await arcpRepo.getOutcomeForm(runtimeStore.portfolio.id),
    }),
  );

  api.get("/arcp/reviewer-notes", async (c) =>
    c.json({
      notes: await arcpRepo.listReviewerNotes(runtimeStore.portfolio.id),
    }),
  );

  api.get("/arcp/appeals", async (c) =>
    c.json({
      appeals: await arcpRepo.listAppeals(runtimeStore.portfolio.id),
    }),
  );

  api.get("/arcp/action-items", async (c) =>
    c.json({
      actionItems: await arcpRepo.listActionItems(runtimeStore.portfolio.id),
    }),
  );

  api.get("/arcp/profile-prompts", async (c) =>
    c.json({
      prompts: (
        await arcpRepo.listActionItems(runtimeStore.portfolio.id)
      ).filter(isProfileUpdatePrompt),
    }),
  );

  api.get("/arcp/reviewer-assignments", async (c) =>
    c.json({
      assignments: await arcpRepo.listReviewerAssignments(
        runtimeStore.portfolio.id,
      ),
    }),
  );

  api.get("/arcp/access-windows", async (c) =>
    c.json({
      windows: await arcpRepo.listAccessWindows(runtimeStore.portfolio.id),
    }),
  );

  api.get("/arcp/preparation-checks", async (c) =>
    c.json({
      checks: await arcpRepo.listPreparationChecks(runtimeStore.portfolio.id),
    }),
  );

  api.post("/arcp/appeals", async (c) => {
    const latest = latestArcpRuntimeState();
    if (
      !latest.event ||
      (latest.event.status !== "released" &&
        latest.event.status !== "acknowledged")
    ) {
      return c.json({ error: "No released ARCP outcome found." }, 409);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      appealReason?: string;
    };
    const event = appealOutcome(latest.event);
    const appeal = createAppeal({
      event,
      raisedByUserId: runtimeStore.portfolio.ownerUserId,
      appealReason: body.appealReason ?? "I want this ARCP outcome reviewed.",
    });
    await arcpRepo.saveAppeal({ event, appeal });

    return c.json({ appeal }, 201);
  });

  api.post("/arcp/appeals/:appealId/resolve", async (c) => {
    const appeals = await arcpRepo.listAppeals(runtimeStore.portfolio.id);
    const appeal = appeals.find((item) => item.id === c.req.param("appealId"));
    if (!appeal) {
      return c.json({ error: "ARCP appeal not found." }, 404);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      status?: "upheld" | "rejected";
      outcomeNotes?: string;
    };
    const resolved = resolveAppeal({
      appeal,
      status: body.status ?? "upheld",
      outcomeNotes: body.outcomeNotes ?? "Appeal reviewed and upheld.",
    });
    await arcpRepo.resolveAppeal(resolved);

    return c.json({ appeal: resolved }, 200);
  });

  api.post("/arcp/reviewer-notes", async (c) => {
    const arcpEventId = await arcpRepo.getLatestEventId(
      runtimeStore.portfolio.id,
    );
    if (!arcpEventId) {
      return c.json({ error: "No ARCP event found." }, 409);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      noteText?: string;
      visibility?: "private_to_reviewer" | "panel" | "admin";
    };
    const note = createReviewerNote({
      arcpEventId,
      reviewerUserId: "reviewer_1",
      noteText: body.noteText ?? "Panel discussion note captured.",
      visibility: body.visibility ?? "panel",
    });
    await arcpRepo.saveReviewerNote(note);

    return c.json({ note }, 201);
  });

  api.post("/arcp/reviewer-assignments", async (c) => {
    const events = await arcpRepo.listEvents(runtimeStore.portfolio.id);
    const event = [...events].sort(
      (left, right) => right.reviewDate.getTime() - left.reviewDate.getTime(),
    )[0];
    if (!event) {
      return c.json({ error: "No ARCP event found." }, 409);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      reviewerUserId?: string;
      assignedByUserId?: string;
    };
    const assignment = createReviewerAssignment({
      arcpEventId: event.id,
      reviewerUserId: body.reviewerUserId ?? "reviewer_1",
      assignedByUserId: body.assignedByUserId ?? "admin_1",
    });
    await arcpRepo.saveReviewerAssignment(assignment);

    return c.json({ assignment }, 201);
  });

  api.post("/arcp/access-windows", async (c) => {
    const events = await arcpRepo.listEvents(runtimeStore.portfolio.id);
    const event = [...events].sort(
      (left, right) => right.reviewDate.getTime() - left.reviewDate.getTime(),
    )[0];
    if (!event) {
      return c.json({ error: "No ARCP event found." }, 409);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      reviewerUserId?: string;
      startsAt?: string;
      endsAt?: string;
      permissions?: Record<string, unknown>;
      grantedByUserId?: string;
    };
    const window = createReviewerAccessWindow({
      event,
      reviewerUserId: body.reviewerUserId ?? "reviewer_1",
      startsAt: new Date(body.startsAt ?? "2026-09-24T00:00:00Z"),
      endsAt: new Date(body.endsAt ?? "2026-10-02T00:00:00Z"),
      permissions: body.permissions,
      grantedByUserId: body.grantedByUserId ?? "admin_1",
    });
    await arcpRepo.saveAccessWindow(window);

    return c.json({ window }, 201);
  });

  api.post("/arcp/access-windows/:windowId/revoke", async (c) => {
    const windows = await arcpRepo.listAccessWindows(runtimeStore.portfolio.id);
    const window = windows.find((item) => item.id === c.req.param("windowId"));
    if (!window) {
      return c.json({ error: "ARCP access window not found." }, 404);
    }

    const revoked = revokeReviewerAccessWindow(window);
    await arcpRepo.revokeAccessWindow(revoked);

    return c.json({ window: revoked }, 200);
  });

  api.post("/arcp/preparation-checks", async (c) => {
    const events = await arcpRepo.listEvents(runtimeStore.portfolio.id);
    const event = [...events].sort(
      (left, right) => right.reviewDate.getTime() - left.reviewDate.getTime(),
    )[0];
    if (!event) {
      return c.json({ error: "No ARCP event found." }, 409);
    }

    const checks = createPreparationChecks({
      event,
      submittedActivityCount: runtimeStore.activities.filter(
        (activity) => activity.submissionStatus !== "draft",
      ).length,
      msfReportCount: runtimeStore.msfReports.length,
    });
    await arcpRepo.savePreparationChecks(checks);

    return c.json({ checks }, 201);
  });

  api.post("/arcp/action-items", async (c) => {
    const arcpEventId = await arcpRepo.getLatestEventId(
      runtimeStore.portfolio.id,
    );
    if (!arcpEventId) {
      return c.json({ error: "No ARCP event found." }, 409);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      assignedToUserId?: string;
      title?: string;
      description?: string;
      dueDate?: string;
    };
    const actionItem = createActionItem({
      arcpEventId,
      assignedToUserId:
        body.assignedToUserId ?? runtimeStore.portfolio.ownerUserId,
      title: body.title ?? "Upload updated PDP evidence",
      description: body.description ?? "Complete before the next ARCP review.",
      dueDate: body.dueDate ?? "2026-09-01",
    });
    await arcpRepo.saveActionItem(actionItem);

    return c.json({ actionItem }, 201);
  });

  api.post("/arcp/profile-prompts", async (c) => {
    const arcpEventId = await arcpRepo.getLatestEventId(
      runtimeStore.portfolio.id,
    );
    if (!arcpEventId) {
      return c.json({ error: "No ARCP event found." }, 409);
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      assignedToUserId?: string;
      dueDate?: string;
    };
    const prompts = createProfileUpdatePrompts({
      arcpEventId,
      assignedToUserId:
        body.assignedToUserId ?? runtimeStore.portfolio.ownerUserId,
      dueDate: body.dueDate,
    });
    await Promise.all(prompts.map((prompt) => arcpRepo.saveActionItem(prompt)));

    return c.json({ prompts }, 201);
  });

  api.post("/notifications/arcp-prompts", async (c) => {
    const preferences =
      (await notificationRepo.listPreferencesForUser(
        runtimeStore.portfolio.ownerUserId,
      )) ?? [];

    const prompts = (
      await arcpRepo.listActionItems(runtimeStore.portfolio.id)
    ).filter(isProfileUpdatePrompt);
    const existing =
      (await notificationRepo.listForUser(
        runtimeStore.portfolio.ownerUserId,
      )) ?? [];
    const existingKeys = new Set(existing.map(notificationChannelKey));
    const templates = await ensureNotificationTemplates();
    const notifications = applyNotificationTemplates({
      templates,
      notifications: fanOutNotificationChannels({
        preferences,
        notifications: createArcpPromptNotifications({
          tenantId: runtimeStore.portfolio.tenantId,
          prompts,
        }),
      }).filter(
        (notification) =>
          !existingKeys.has(notificationChannelKey(notification)),
      ),
    });
    await notificationRepo.saveMany(notifications);

    return c.json({ notifications }, 201);
  });

  api.post("/notifications/reminders", async (c) => {
    const [
      preferences,
      adminPreferences,
      existing,
      existingAdmin,
      events,
      actionItems,
      patientFeedbackNominations,
      pdpItems,
    ] = await Promise.all([
      notificationRepo.listPreferencesForUser(
        runtimeStore.portfolio.ownerUserId,
      ),
      notificationRepo.listPreferencesForUser("admin_1"),
      notificationRepo.listForUser(runtimeStore.portfolio.ownerUserId),
      notificationRepo.listForUser("admin_1"),
      arcpRepo.listEvents(runtimeStore.portfolio.id),
      arcpRepo.listActionItems(runtimeStore.portfolio.id),
      msfRepo.listOutstandingPatientFeedbackNominations(
        runtimeStore.portfolio.id,
      ),
      evidenceRepo.listPdpItems(runtimeStore.portfolio.id),
    ]);
    const pdpActions = (
      await Promise.all(
        pdpItems.map((item) => evidenceRepo.listPdpActions(item.id)),
      )
    ).flat();
    const existingKeys = new Set(
      [...(existing ?? []), ...(existingAdmin ?? [])].map(
        notificationChannelKey,
      ),
    );
    const templates = await ensureNotificationTemplates();
    const notifications = applyNotificationTemplates({
      templates,
      notifications: fanOutNotificationChannels({
        preferences: [...(preferences ?? []), ...(adminPreferences ?? [])],
        notifications: createReminderNotifications({
          tenantId: runtimeStore.portfolio.tenantId,
          portfolioId: runtimeStore.portfolio.id,
          traineeUserId: runtimeStore.portfolio.ownerUserId,
          adminUserId: "admin_1",
          assessmentRequests: runtimeStore.assessmentRequests,
          reviewRequests: runtimeStore.reviewRequests,
          msfReports: runtimeStore.msfReports,
          patientFeedbackNominations,
          pdpActions,
          certificationRecords: runtimeStore.certificationRecords,
          arcpEvents: events,
          arcpPrompts: actionItems.filter(isProfileUpdatePrompt),
        }),
      }).filter(
        (notification) =>
          !existingKeys.has(notificationChannelKey(notification)),
      ),
    });
    await notificationRepo.saveMany(notifications);

    return c.json({ notifications }, 201);
  });

  api.post("/tasks/reminders", async (c) => {
    const [notifications, existingTasks, rules] = await Promise.all([
      notificationRepo.listForUser(runtimeStore.portfolio.ownerUserId),
      taskRepo.listForPortfolio(runtimeStore.portfolio.id),
      ensureWorkflowRules(),
    ]);
    const existingKeys = new Set(
      (existingTasks ?? []).map(
        (task) => `${task.taskType}:${task.resourceType}:${task.resourceId}`,
      ),
    );
    const events = createWorkflowEventsFromNotifications({
      tenantId: runtimeStore.portfolio.tenantId,
      actorUserId: runtimeStore.portfolio.ownerUserId,
      notifications: notifications ?? [],
    }).filter(
      (event) =>
        !existingKeys.has(
          `${String(event.payload.taskType)}:${event.resourceType}:${event.resourceId}`,
        ),
    );
    const tasks = createTasksFromWorkflowEvents({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      createdByUserId: runtimeStore.portfolio.ownerUserId,
      events,
      rules,
    });
    await Promise.all([
      workflowRepo.saveEvents(events),
      taskRepo.saveMany(tasks),
    ]);

    return c.json({ events, rules, tasks }, 201);
  });

  async function ensureWorkflowRules() {
    const existing =
      (await workflowRepo.listRules(runtimeStore.portfolio.tenantId)) ?? [];
    const existingKeys = new Set(existing.map((rule) => rule.ruleKey));
    const missing = createDefaultWorkflowRules(
      runtimeStore.portfolio.tenantId,
    ).filter((rule) => !existingKeys.has(rule.ruleKey));
    if (missing.length > 0) await workflowRepo.saveRules(missing);
    return [...existing, ...missing].sort((left, right) =>
      left.ruleKey.localeCompare(right.ruleKey),
    );
  }

  async function ensureNotificationTemplates() {
    const existing =
      (await notificationRepo.listTemplates(runtimeStore.portfolio.tenantId)) ??
      [];
    const existingKeys = new Set(
      existing.map((template) => `${template.key}:${template.channel}`),
    );
    const missing = createDefaultNotificationTemplates(
      runtimeStore.portfolio.tenantId,
    ).filter(
      (template) => !existingKeys.has(`${template.key}:${template.channel}`),
    );
    if (missing.length > 0) await notificationRepo.saveTemplates(missing);
    return [...existing, ...missing].sort((left, right) =>
      `${left.key}:${left.channel}`.localeCompare(
        `${right.key}:${right.channel}`,
      ),
    );
  }

  api.post("/notification-preferences", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      notificationType?: string;
      emailEnabled?: boolean;
      inAppEnabled?: boolean;
      smsEnabled?: boolean;
      digestFrequency?: "instant" | "daily" | "weekly" | "off";
    };
    const notificationType = body.notificationType ?? "arcp.profile_prompt";
    const preferences =
      (await notificationRepo.listPreferencesForUser(
        runtimeStore.portfolio.ownerUserId,
      )) ?? [];
    const preference = saveNotificationPreference({
      existing: preferences.find(
        (item) => item.notificationType === notificationType,
      ),
      userId: runtimeStore.portfolio.ownerUserId,
      notificationType,
      emailEnabled: body.emailEnabled ?? true,
      inAppEnabled: body.inAppEnabled ?? true,
      smsEnabled: body.smsEnabled,
      digestFrequency: body.digestFrequency,
    });
    await notificationRepo.savePreference(preference);

    return c.json({ preference }, 200);
  });

  api.post("/admin/notification-preferences", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      notificationType?: string;
      emailEnabled?: boolean;
      inAppEnabled?: boolean;
      smsEnabled?: boolean;
      digestFrequency?: "instant" | "daily" | "weekly" | "off";
    };
    const notificationType = body.notificationType ?? "arcp.blocker_escalation";
    const preferences =
      (await notificationRepo.listPreferencesForUser("admin_1")) ?? [];
    const preference = saveNotificationPreference({
      existing: preferences.find(
        (item) => item.notificationType === notificationType,
      ),
      userId: "admin_1",
      notificationType,
      emailEnabled: body.emailEnabled ?? true,
      inAppEnabled: body.inAppEnabled ?? true,
      smsEnabled: body.smsEnabled,
      digestFrequency: body.digestFrequency,
    });
    await notificationRepo.savePreference(preference);

    return c.json({ preference }, 200);
  });

  api.post("/arcp/action-items/:actionItemId/complete", async (c) => {
    const actionItems = await arcpRepo.listActionItems(
      runtimeStore.portfolio.id,
    );
    const actionItem = actionItems.find(
      (item) => item.id === c.req.param("actionItemId"),
    );
    if (!actionItem) {
      return c.json({ error: "ARCP action item not found." }, 404);
    }

    const completed = completeActionItem(actionItem);
    await arcpRepo.completeActionItem(completed);

    return c.json({ actionItem: completed }, 200);
  });

  api.post("/arcp/profile-prompts/:promptId/complete", async (c) => {
    const prompts = (
      await arcpRepo.listActionItems(runtimeStore.portfolio.id)
    ).filter(isProfileUpdatePrompt);
    const prompt = prompts.find((item) => item.id === c.req.param("promptId"));
    if (!prompt) {
      return c.json({ error: "ARCP profile prompt not found." }, 404);
    }

    const completed = completeActionItem(prompt);
    await arcpRepo.completeActionItem(completed);

    return c.json({ prompt: completed }, 200);
  });

  api.post("/notifications/:notificationId/read", async (c) => {
    const notifications =
      (await notificationRepo.listForUser(
        runtimeStore.portfolio.ownerUserId,
      )) ?? [];
    const notification = notifications.find(
      (item) => item.id === c.req.param("notificationId"),
    );
    if (!notification) {
      return c.json({ error: "Notification not found." }, 404);
    }

    const read = markNotificationRead(notification);
    await notificationRepo.markRead(read);

    return c.json({ notification: read }, 200);
  });

  api.post("/admin/notifications/:notificationId/read", async (c) => {
    const notifications = (await notificationRepo.listForUser("admin_1")) ?? [];
    const notification = notifications.find(
      (item) => item.id === c.req.param("notificationId"),
    );
    if (!notification) {
      return c.json({ error: "Admin notification not found." }, 404);
    }

    const read = markNotificationRead(notification);
    await notificationRepo.markRead(read);

    return c.json({ notification: read }, 200);
  });

  api.post("/notifications/:notificationId/fail", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as { reason?: string };
    const userId = runtimeStore.portfolio.ownerUserId;
    const [notifications, adminNotifications] = await Promise.all([
      notificationRepo.listForUser(userId),
      notificationRepo.listForUser("admin_1"),
    ]);
    const notification = [
      ...(notifications ?? []),
      ...(adminNotifications ?? []),
    ].find((item) => item.id === c.req.param("notificationId"));
    if (!notification) {
      return c.json({ error: "Notification not found." }, 404);
    }

    const failed = markNotificationDeliveryFailed(notification);
    const events = createWorkflowEventsFromFailedNotifications({
      tenantId: runtimeStore.portfolio.tenantId,
      notifications: [failed],
      reason: body.reason,
    });
    await Promise.all([
      notificationRepo.markFailed(failed),
      workflowRepo.saveEvents(events),
    ]);

    return c.json({ notification: failed, events }, 200);
  });

  api.post("/notifications/:notificationId/retry", async (c) => {
    const userId = runtimeStore.portfolio.ownerUserId;
    const [notifications, adminNotifications] = await Promise.all([
      notificationRepo.listForUser(userId),
      notificationRepo.listForUser("admin_1"),
    ]);
    const notification = [
      ...(notifications ?? []),
      ...(adminNotifications ?? []),
    ].find((item) => item.id === c.req.param("notificationId"));
    if (!notification) {
      return c.json({ error: "Notification not found." }, 404);
    }
    if (notification.status !== "failed") {
      return c.json(
        { error: "Only failed notifications can be retried." },
        409,
      );
    }

    const retried = retryNotificationDelivery(notification);
    const events = createWorkflowEventsFromRetriedNotifications({
      tenantId: runtimeStore.portfolio.tenantId,
      notifications: [retried],
    });
    await Promise.all([
      notificationRepo.markRetried(retried),
      workflowRepo.saveEvents(events),
    ]);

    return c.json({ notification: retried, events }, 200);
  });

  api.post("/notifications/deliver", async (c) => {
    const userId = runtimeStore.portfolio.ownerUserId;
    const [notifications, adminNotifications, preferences, adminPreferences] =
      await Promise.all([
        notificationRepo.listForUser(userId),
        notificationRepo.listForUser("admin_1"),
        notificationRepo.listPreferencesForUser(userId),
        notificationRepo.listPreferencesForUser("admin_1"),
      ]);
    const delivered = deliverDueNotifications({
      notifications: [...(notifications ?? []), ...(adminNotifications ?? [])],
      preferences: [...(preferences ?? []), ...(adminPreferences ?? [])],
    });
    const events = createWorkflowEventsFromDeliveredNotifications({
      tenantId: runtimeStore.portfolio.tenantId,
      notifications: delivered,
    });
    await Promise.all([
      ...delivered.map((notification) =>
        notificationRepo.markDelivered(notification),
      ),
      workflowRepo.saveEvents(events),
    ]);

    return c.json({ notifications: delivered, events }, 200);
  });

  api.post("/tasks/:taskId/complete", async (c) => {
    const tasks =
      (await taskRepo.listForPortfolio(runtimeStore.portfolio.id)) ?? [];
    const task = tasks.find((item) => item.id === c.req.param("taskId"));
    if (!task) {
      return c.json({ error: "Task not found." }, 404);
    }

    const completed = completeWorkflowTask(task);
    await taskRepo.complete(completed);

    return c.json({ task: completed }, 200);
  });

  api.get("/portfolios/:id/supervision", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    const [
      reviewRequests,
      reports,
      supervisionMeetings,
      supervisorRelationships,
      supervisorRelationshipEvents,
    ] = await Promise.all([
      supervisionRepo.listReviewRequests(portfolioId),
      supervisionRepo.listSupervisorReports(portfolioId),
      supervisionRepo.listSupervisionMeetings(portfolioId),
      supervisionRepo.listSupervisorRelationships(portfolioId),
      supervisionRepo.listSupervisorRelationshipEvents(portfolioId),
    ]);

    return c.json({
      reviewRequests,
      reports,
      supervisionMeetings,
      supervisorRelationships,
      supervisorRelationshipEvents,
    });
  });

  api.get("/review-requests/:id/events", async (c) => {
    return c.json({
      events: await supervisionRepo.listReviewRequestEvents(c.req.param("id")),
    });
  });

  api.get("/supervision-meetings/:id/attendees", async (c) => {
    return c.json({
      attendees: await supervisionRepo.listSupervisionMeetingAttendees(
        c.req.param("id"),
      ),
    });
  });

  api.get("/supervision-meetings/:id/actions", async (c) => {
    return c.json({
      actions: await supervisionRepo.listSupervisionActions(c.req.param("id")),
    });
  });

  api.post("/portfolios/:id/supervisor-relationships", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      supervisorUserId?: unknown;
      supervisorRole?: unknown;
      startsOn?: unknown;
      endsOn?: unknown;
    };
    const supervisorRole = parseSupervisorRole(body.supervisorRole);
    const nomination = nominateSupervisor({
      portfolio: runtimeStore.portfolio,
      supervisorUserId:
        typeof body.supervisorUserId === "string" &&
        body.supervisorUserId.trim()
          ? body.supervisorUserId.trim()
          : "supervisor_2",
      supervisorRole,
      nominatedByUserId: runtimeStore.portfolio.ownerUserId,
      startsOn:
        typeof body.startsOn === "string" && body.startsOn.trim()
          ? body.startsOn.trim().slice(0, 10)
          : new Date().toISOString().slice(0, 10),
      endsOn:
        typeof body.endsOn === "string" && body.endsOn.trim()
          ? body.endsOn.trim().slice(0, 10)
          : undefined,
    });

    await supervisionRepo.saveSupervisorRelationship(nomination.relationship);
    await supervisionRepo.saveSupervisorRelationshipEvent(nomination.event);
    const notifications = createSupervisorRelationshipNotifications({
      tenantId: runtimeStore.portfolio.tenantId,
      traineeUserId: runtimeStore.portfolio.ownerUserId,
      relationship: nomination.relationship,
    });
    const workflowEvents = createWorkflowEventsFromNotifications({
      tenantId: runtimeStore.portfolio.tenantId,
      actorUserId: runtimeStore.portfolio.ownerUserId,
      notifications,
    });
    const tasks = createTasksFromWorkflowEvents({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      createdByUserId: runtimeStore.portfolio.ownerUserId,
      events: workflowEvents,
      rules: createDefaultWorkflowRules(runtimeStore.portfolio.tenantId),
    });
    await Promise.all([
      notificationRepo.saveMany(notifications),
      workflowRepo.saveEvents(workflowEvents),
      taskRepo.saveMany(tasks),
    ]);
    await platformEvents.record({
      action: "supervisor_relationship.nominated",
      resourceType: "supervisorRelationships",
      resourceId: nomination.relationship.id,
      after: { ...nomination, notifications, workflowEvents, tasks },
    });

    return c.json({ ...nomination, notifications, workflowEvents, tasks }, 201);
  });

  api.post(
    "/portfolios/:id/supervisor-relationships/:relationshipId/accept",
    async (c) => {
      const portfolioId =
        c.req.param("id") === "demo"
          ? runtimeStore.portfolio.id
          : c.req.param("id");
      const relationship = (
        await supervisionRepo.listSupervisorRelationships(portfolioId)
      ).find((item) => item.id === c.req.param("relationshipId"));
      if (!relationship) {
        return c.json({ error: "supervisor relationship not found" }, 404);
      }
      const relationshipId = relationship.id;
      const supervisorUserId = relationship.supervisorUserId;

      const accepted = acceptSupervisorRelationship({
        relationship,
        actorUserId: supervisorUserId,
      });
      const openNominationTasks = (
        (await taskRepo.listForPortfolio(runtimeStore.portfolio.id)) ?? []
      ).filter(
        (task) =>
          task.resourceType === "supervisor_relationship" &&
          task.resourceId === relationshipId &&
          task.assignedToUserId === supervisorUserId &&
          task.status === "open",
      );
      const completedTasks = openNominationTasks.map(completeWorkflowTask);
      await supervisionRepo.saveSupervisorRelationship(accepted.relationship);
      await supervisionRepo.saveSupervisorRelationshipEvent(accepted.event);
      await Promise.all(completedTasks.map((task) => taskRepo.complete(task)));
      await platformEvents.record({
        action: "supervisor_relationship.accepted",
        resourceType: "supervisorRelationships",
        resourceId: accepted.relationship.id,
        after: { ...accepted, completedTasks },
      });

      return c.json({ ...accepted, completedTasks });
    },
  );

  api.post(
    "/portfolios/:id/supervisor-relationships/:relationshipId/extend",
    async (c) => {
      const portfolioId =
        c.req.param("id") === "demo"
          ? runtimeStore.portfolio.id
          : c.req.param("id");
      const relationship = (
        await supervisionRepo.listSupervisorRelationships(portfolioId)
      ).find((item) => item.id === c.req.param("relationshipId"));
      if (!relationship) {
        return c.json({ error: "supervisor relationship not found" }, 404);
      }
      if (relationship.status !== "active") {
        return c.json(
          { error: "active supervisor relationship is required" },
          409,
        );
      }

      const body = (await c.req.json().catch(() => ({}))) as {
        endsOn?: unknown;
      };
      const extended = extendSupervisorRelationship({
        relationship,
        actorUserId: runtimeStore.portfolio.ownerUserId,
        endsOn:
          typeof body.endsOn === "string" && body.endsOn.trim()
            ? body.endsOn.trim().slice(0, 10)
            : "2026-12-31",
      });
      await supervisionRepo.saveSupervisorRelationship(extended.relationship);
      await supervisionRepo.saveSupervisorRelationshipEvent(extended.event);
      await platformEvents.record({
        action: "supervisor_relationship.extended",
        resourceType: "supervisorRelationships",
        resourceId: extended.relationship.id,
        after: extended,
      });

      return c.json(extended);
    },
  );

  api.post(
    "/portfolios/:id/supervisor-relationships/:relationshipId/role",
    async (c) => {
      const portfolioId =
        c.req.param("id") === "demo"
          ? runtimeStore.portfolio.id
          : c.req.param("id");
      const relationship = (
        await supervisionRepo.listSupervisorRelationships(portfolioId)
      ).find((item) => item.id === c.req.param("relationshipId"));
      if (!relationship) {
        return c.json({ error: "supervisor relationship not found" }, 404);
      }
      if (relationship.status !== "active") {
        return c.json(
          { error: "active supervisor relationship is required" },
          409,
        );
      }

      const body = (await c.req.json().catch(() => ({}))) as {
        supervisorRole?: unknown;
      };
      const changed = changeSupervisorRelationshipRole({
        relationship,
        actorUserId: runtimeStore.portfolio.ownerUserId,
        supervisorRole: parseSupervisorRole(body.supervisorRole),
      });
      await supervisionRepo.saveSupervisorRelationship(changed.relationship);
      await supervisionRepo.saveSupervisorRelationshipEvent(changed.event);
      await platformEvents.record({
        action: "supervisor_relationship.role_changed",
        resourceType: "supervisorRelationships",
        resourceId: changed.relationship.id,
        after: changed,
      });

      return c.json(changed);
    },
  );

  api.post(
    "/portfolios/:id/supervisor-relationships/:relationshipId/end",
    async (c) => {
      const portfolioId =
        c.req.param("id") === "demo"
          ? runtimeStore.portfolio.id
          : c.req.param("id");
      const relationship = (
        await supervisionRepo.listSupervisorRelationships(portfolioId)
      ).find((item) => item.id === c.req.param("relationshipId"));
      if (!relationship) {
        return c.json({ error: "supervisor relationship not found" }, 404);
      }

      const ended = endSupervisorRelationship({
        relationship,
        actorUserId: runtimeStore.portfolio.ownerUserId,
      });
      await supervisionRepo.saveSupervisorRelationship(ended.relationship);
      await supervisionRepo.saveSupervisorRelationshipEvent(ended.event);
      await platformEvents.record({
        action: "supervisor_relationship.ended",
        resourceType: "supervisorRelationships",
        resourceId: ended.relationship.id,
        after: ended,
      });

      return c.json(ended);
    },
  );

  api.post("/assessment-requests", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      assessorEmail?: string;
      assessorName?: string;
      assessorRoleLabel?: string;
      assessorUserId?: string;
      requestMessage?: string;
      placementId?: string;
      caseLogActivityId?: string;
      dueAt?: string;
    };
    const token = "assessment-token";
    const caseLogActivity = runtimeStore.activities.find(
      (activity) => activity.activityType === "case_log",
    );
    const request = createAssessmentRequest({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolio: runtimeStore.portfolio,
      assessmentTypeId: demoAssessmentIds.assessmentTypeId,
      placementId: body.placementId ?? runtimeStore.placements[0]?.id,
      caseLogActivityId: body.caseLogActivityId ?? caseLogActivity?.id,
      requestedByUserId: runtimeStore.portfolio.ownerUserId,
      assessorUserId: body.assessorUserId,
      assessorEmail: body.assessorEmail ?? "assessor@example.com",
      assessorName: body.assessorName ?? "Dr Assessor",
      assessorRoleLabel: body.assessorRoleLabel ?? "External assessor",
      requestMessage:
        body.requestMessage ??
        "Please complete the linked case based discussion WPBA.",
      dueAt: body.dueAt ? new Date(body.dueAt) : new Date("2026-09-01T00:00:00.000Z"),
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    await assessmentRepo.saveRequest(request);
    if (request.caseLogActivityId) {
      await assessmentRepo.saveCaseLink(
        createAssessmentCaseLink({
          assessmentRequestId: request.id,
          caseLogActivityId: request.caseLogActivityId,
          linkedByUserId: request.requestedByUserId,
          metadata: {
            source: "assessment_request",
            assessmentTypeId: request.assessmentTypeId,
          },
        }),
      );
    }
    await assessmentRepo.saveReminder(
      createAssessmentReminder({
        assessmentRequestId: request.id,
        reminderType: "automatic",
        scheduledAt:
          request.dueAt ?? new Date("2026-09-01T00:00:00.000Z"),
        metadata: { source: "assessment_request_due" },
      }),
    );
    await assessmentRepo.saveRequestEvent(
      createAssessmentRequestEvent({
        assessmentRequestId: request.id,
        eventType: "created",
        actorUserId: request.requestedByUserId,
        metadata: {
          status: request.status,
          assessmentTypeId: request.assessmentTypeId,
          placementId: request.placementId,
          caseLogActivityId: request.caseLogActivityId,
        },
      }),
    );
    await platformEvents.record({
      action: "assessment_request.created",
      resourceType: "assessmentRequests",
      resourceId: request.id,
      after: { request },
    });

    return c.json({ request, token }, 201);
  });

  api.post("/assessment-requests/:id/submit", async (c) => {
    const request = await assessmentRepo.findRequest(c.req.param("id"));
    if (!request) return c.json({ error: "assessment request not found" }, 404);

    const body = (await c.req.json().catch(() => ({}))) as { token?: string };
    const result = submitExternalAssessment({
      request,
      token: body.token ?? "",
      formTemplateVersionId: demoAssessmentIds.formTemplateVersionId,
      answers: [{ fieldKey: "rating", value: { value: "meets_expectations" } }],
    });

    await assessmentRepo.saveSubmitted(result);
    const requestIndex = runtimeStore.assessmentRequests.findIndex(
      (item) => item.id === result.request.id,
    );
    if (requestIndex === -1) {
      runtimeStore.assessmentRequests.unshift(result.request);
    } else {
      runtimeStore.assessmentRequests[requestIndex] = result.request;
    }
    if (!runtimeStore.formSubmissions.some((item) => item.id === result.submission.id)) {
      runtimeStore.formSubmissions.unshift(result.submission);
    }
    if (!runtimeStore.activities.some((item) => item.id === result.activity.id)) {
      runtimeStore.activities.unshift(result.activity);
    }
    await assessmentRepo.saveFormSubmissionRevision(
      createFormSubmissionRevision({
        formSubmissionId: result.submission.id,
        revisionNumber: 1,
        changedByUserId:
          result.submission.lockedByUserId ?? request.requestedByUserId,
        changeType: "submit",
        after: {
          status: result.submission.status,
          activityId: result.activity.id,
          answerFieldKeys: result.submission.answers.map(
            (answer) => answer.fieldKey,
          ),
        },
        reason: "External assessment submitted.",
        createdAt: result.submission.submittedAt,
        metadata: {
          assessmentRequestId: result.request.id,
          source: "assessment_submit",
        },
      }),
    );
    await assessmentRepo.saveFormSignature(
      createFormSignature({
        formSubmissionId: result.submission.id,
        signerUserId: result.submission.lockedByUserId,
        signerRole: result.submission.completedByUserId
          ? "assessor"
          : "trainee",
        signatureMeaning: "author",
        signedAt: result.submission.submittedAt,
        metadata: {
          assessmentRequestId: result.request.id,
          source: "assessment_submit",
        },
      }),
    );
    await assessmentRepo.saveRequestEvent(
      createAssessmentRequestEvent({
        assessmentRequestId: result.request.id,
        eventType: "submitted",
        actorUserId: result.submission.completedByUserId,
        eventAt: result.submission.submittedAt,
        metadata: {
          formSubmissionId: result.submission.id,
          activityId: result.activity.id,
          status: result.request.status,
        },
      }),
    );
    await platformEvents.record({
      action: "assessment_request.submitted",
      resourceType: "assessmentRequests",
      resourceId: request.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/portfolios/:id/review-requests", async (c) => {
    const caseLogActivity = runtimeStore.activities.find(
      (activity) => activity.activityType === "case_log",
    );
    const request = requestReview({
      portfolio: runtimeStore.portfolio,
      requestedByUserId: runtimeStore.portfolio.ownerUserId,
      reviewerUserId: "supervisor_1",
      reviewType: "esr",
      placementId: caseLogActivity?.placementId ?? runtimeStore.placements[0]?.id,
      reviewPeriodId:
        caseLogActivity?.reviewPeriodId ?? runtimeStore.reviewPeriods[0]?.id,
      message: "Please review my submitted evidence.",
      dueAt: new Date("2026-09-10T00:00:00.000Z"),
      formSubmissionId:
        runtimeStore.formSubmissions.find(
          (submission) => submission.assessmentRequestId,
        )?.id,
    });

    await supervisionRepo.saveReviewRequest(request);
    await supervisionRepo.saveReviewRequestEvent(
      createReviewRequestEvent({
        reviewRequestId: request.id,
        eventType: "sent",
        actorUserId: request.requestedByUserId,
        metadata: {
          reviewType: request.reviewType,
          placementId: request.placementId,
          reviewPeriodId: request.reviewPeriodId,
          formSubmissionId: request.formSubmissionId,
        },
      }),
    );
    await platformEvents.record({
      action: "review_request.created",
      resourceType: "reviewRequests",
      resourceId: request.id,
      after: { request },
    });

    return c.json({ request }, 201);
  });

  api.post("/portfolios/:id/supervision-meetings", async (c) => {
    const caseLogActivity = runtimeStore.activities.find(
      (activity) => activity.activityType === "case_log",
    );
    const meeting = createSupervisionMeeting({
      portfolio: runtimeStore.portfolio,
      supervisorUserId: "supervisor_1",
      meetingType: "regular",
      placementId: caseLogActivity?.placementId ?? runtimeStore.placements[0]?.id,
      scheduledAt: new Date("2026-09-15T09:00:00.000Z"),
      occurredAt: new Date("2026-09-15T09:30:00.000Z"),
      location: "Demo Training Hospital",
      status: "completed",
      summary: "Reviewed case-log evidence and assessment progress.",
      agreedActions: "Trainee to add one reflective PDP action.",
      metadata: { source: "api_demo" },
    });

    await supervisionRepo.saveSupervisionMeeting(meeting);
    const attendees = [
      createSupervisionMeetingAttendee({
        supervisionMeetingId: meeting.id,
        userId: runtimeStore.portfolio.ownerUserId,
        attendeeRole: "trainee",
        attendanceStatus: "attended",
        metadata: { source: "api_demo" },
      }),
      createSupervisionMeetingAttendee({
        supervisionMeetingId: meeting.id,
        userId: meeting.supervisorUserId,
        attendeeRole: "supervisor",
        attendanceStatus: "attended",
        metadata: { source: "api_demo" },
      }),
    ];
    await Promise.all(
      attendees.map((attendee) =>
        supervisionRepo.saveSupervisionMeetingAttendee(attendee),
      ),
    );
    const actions = [
      createSupervisionAction({
        supervisionMeetingId: meeting.id,
        title: "Add reflective PDP action",
        description: "Create a PDP action from the supervision discussion.",
        assignedToUserId: runtimeStore.portfolio.ownerUserId,
        dueDate: "2026-09-30",
        linkedPdpItemId: runtimeStore.pdpItems[0]?.id,
        metadata: { source: "api_demo" },
      }),
    ];
    await Promise.all(
      actions.map((action) => supervisionRepo.saveSupervisionAction(action)),
    );
    await platformEvents.record({
      action: "supervision_meeting.completed",
      resourceType: "supervisionMeetings",
      resourceId: meeting.id,
      after: { meeting, attendees, actions },
    });

    return c.json({ meeting, activity: meeting.activity, attendees, actions }, 201);
  });

  api.post("/portfolios/:id/supervisor-reports", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");
    const caseLogActivity = runtimeStore.activities.find(
      (activity) => activity.activityType === "case_log",
    );
    const pdpSummary = await createCurrentPdpReviewSummary(portfolioId);
    const report = submitSupervisorReport({
      portfolio: runtimeStore.portfolio,
      placementId: caseLogActivity?.placementId ?? runtimeStore.placements[0]?.id,
      reviewPeriodId:
        caseLogActivity?.reviewPeriodId ?? runtimeStore.reviewPeriods[0]?.id,
      reportType: "educational_supervisor_report",
      supervisorUserId: "supervisor_1",
      formSubmissionId: randomUUID(),
      pdpSummary,
    });

    await supervisionRepo.saveSupervisorReport(report);
    await platformEvents.record({
      action: "supervisor_report.submitted",
      resourceType: "supervisorReports",
      resourceId: report.id,
      after: { report },
    });

    return c.json({ report }, 201);
  });

  api.post("/portfolios/:id/msf/release", async (c) => {
    const caseLogActivity = runtimeStore.activities.find(
      (activity) => activity.activityType === "case_log",
    );
    const cycle = createMsfCycle({
      portfolio: runtimeStore.portfolio,
      placementId: caseLogActivity?.placementId ?? runtimeStore.placements[0]?.id,
      reviewPeriodId:
        caseLogActivity?.reviewPeriodId ?? runtimeStore.reviewPeriods[0]?.id,
      msfType: "360_feedback",
      targetResponseCount: 4,
      minimumResponseCount: 2,
    });
    const raterA = inviteRater({
      cycle,
      raterEmail: "a@example.com",
      raterName: "Dr Peer A",
      raterRoleLabel: "Peer reviewer",
      raterGroup: "peer",
      token: "a",
    });
    const raterB = inviteRater({
      cycle,
      raterEmail: "b@example.com",
      raterName: "Dr Peer B",
      raterRoleLabel: "Peer reviewer",
      raterGroup: "peer",
      token: "b",
    });
    const responseFormSubmissionIds = [randomUUID(), randomUUID()];
    const responses = [
      submitMsfResponse({
        cycle,
        nomination: raterA,
        token: "a",
        formSubmissionId: responseFormSubmissionIds[0],
      }),
      submitMsfResponse({
        cycle,
        nomination: raterB,
        token: "b",
        formSubmissionId: responseFormSubmissionIds[1],
      }),
    ];
    const report = releaseMsfReport({
      portfolio: runtimeStore.portfolio,
      releasedByUserId: "supervisor_1",
      report: generateMsfReport({
        cycle,
        responses,
      }),
    });
    const releaseEvents = createMsfReportReleaseEvents(report, "supervisor_1");

    await msfRepo.saveReleasedReport({
      tenantId: runtimeStore.portfolio.tenantId,
      cycle,
      nominations: [raterA, raterB],
      responses,
      responseFormSubmissionIds,
      report,
      releaseEvents,
    });
    await platformEvents.record({
      action: "msf_report.released",
      resourceType: "msfReports",
      resourceId: report.id,
      after: { report },
    });

    return c.json({ cycle, report }, 201);
  });

  api.post("/portfolios/:id/patient-feedback/release", async (c) => {
    const caseLogActivity = runtimeStore.activities.find(
      (activity) => activity.activityType === "case_log",
    );
    const cycle = createMsfCycle({
      portfolio: runtimeStore.portfolio,
      placementId: caseLogActivity?.placementId ?? runtimeStore.placements[0]?.id,
      reviewPeriodId:
        caseLogActivity?.reviewPeriodId ?? runtimeStore.reviewPeriods[0]?.id,
      msfType: "patient_feedback",
      targetResponseCount: 5,
      minimumResponseCount: 2,
    });
    const raterA = inviteRater({
      cycle,
      raterEmail: "patient-a@example.com",
      raterRoleLabel: "Patient",
      raterGroup: "patient",
      token: "patient-a",
    });
    const raterB = inviteRater({
      cycle,
      raterEmail: "patient-b@example.com",
      raterRoleLabel: "Patient",
      raterGroup: "patient",
      token: "patient-b",
    });
    const responseFormSubmissionIds = [randomUUID(), randomUUID()];
    const responses = [
      submitMsfResponse({
        cycle,
        nomination: raterA,
        token: "patient-a",
        formSubmissionId: responseFormSubmissionIds[0],
      }),
      submitMsfResponse({
        cycle,
        nomination: raterB,
        token: "patient-b",
        formSubmissionId: responseFormSubmissionIds[1],
      }),
    ];
    const report = releaseMsfReport({
      portfolio: runtimeStore.portfolio,
      releasedByUserId: "supervisor_1",
      report: generateMsfReport({
        cycle,
        responses,
      }),
    });
    const releaseEvents = createMsfReportReleaseEvents(report, "supervisor_1");

    await msfRepo.saveReleasedReport({
      tenantId: runtimeStore.portfolio.tenantId,
      cycle,
      nominations: [raterA, raterB],
      responses,
      responseFormSubmissionIds,
      report,
      releaseEvents,
    });
    await platformEvents.record({
      action: "patient_feedback.released",
      resourceType: "patientFeedbackReports",
      resourceId: report.id,
      after: { report },
    });

    return c.json({ cycle, report }, 201);
  });

  api.post("/portfolios/:id/arcp/acknowledge", async (c) => {
    const latest = latestArcpRuntimeState();
    const pdpSummary = await createCurrentPdpReviewSummary(
      runtimeStore.portfolio.id,
    );
    const existingRelease =
      latest.event?.status === "released" &&
      latest.outcome?.status === "released"
        ? { event: latest.event, outcome: latest.outcome }
        : undefined;
    const shortcut = existingRelease ? undefined : createReleasedArcpShortcut();
    const released = existingRelease ?? shortcut!;
    const acknowledged = acknowledgeOutcome({
      event: released.event,
      traineeUserId: runtimeStore.portfolio.ownerUserId,
      acknowledgementText: "I understand this outcome.",
    });

    if (latest.event?.id === released.event.id) {
      await arcpRepo.saveAcknowledgement({
        event: acknowledged.event,
        outcome: released.outcome,
        acknowledgement: acknowledged.acknowledgement,
      });
    } else {
      const signoffFormSubmissionId = randomUUID();
      const signoff = createArcpSignoff({
        event: acknowledged.event,
        formSubmissionId: signoffFormSubmissionId,
        signatureHash: shortcut!.signatureHash,
      });
      const releaseEvent = createArcpReleaseEvent({
        event: acknowledged.event,
        releaseNote: "Released to trainee",
      });
      await arcpRepo.saveAcknowledgedOutcome({
        event: acknowledged.event,
        outcome: released.outcome,
        acknowledgement: acknowledged.acknowledgement,
        signoffFormSubmissionId,
        signatureHash: shortcut!.signatureHash,
        signoff,
        releaseEvent,
        includedActivityIds: submittedActivityIds(),
        pdpSummary,
      });
    }
    const followUp = await createArcpOutcomeFollowUpPdp({
      portfolioId: runtimeStore.portfolio.id,
      arcpEventId: acknowledged.event.id,
      outcomeLabel: released.outcome.outcomeLabel,
    });
    const expiredAccessWindows = await revokeActiveArcpAccessWindows(
      runtimeStore.portfolio.id,
    );
    await platformEvents.record({
      action: "arcp_outcome.acknowledged",
      resourceType: "arcpEvents",
      resourceId: acknowledged.event.id,
      after: { ...acknowledged, followUp, expiredAccessWindows },
    });

    return c.json({ ...acknowledged, followUp, expiredAccessWindows }, 201);
  });

  api.post("/arcp/outcome-form/submit", async (c) => {
    const pdpSummary = await createCurrentPdpReviewSummary(
      runtimeStore.portfolio.id,
    );
    const event = scheduleArcp({
      portfolio: runtimeStore.portfolio,
      reviewDate: new Date("2026-08-01T09:00:00Z"),
      reviewPeriodStart: new Date("2025-08-01T00:00:00Z"),
      reviewPeriodEnd: new Date("2026-07-31T23:59:59Z"),
    });
    const submitted = recordOutcome({
      event,
      outcomeCode: "1",
      outcomeLabel: "Satisfactory progress",
      recommendations: "Continue current training plan.",
      conditions: "Complete reflection follow-up.",
      nextReviewDate: new Date("2027-08-01T09:00:00Z"),
      extensionRequired: true,
      additionalTrainingTime: "3 months",
    });

    await arcpRepo.saveSubmittedOutcome({
      event: submitted.event,
      outcome: submitted.outcome,
      signoffFormSubmissionId: submitted.event.id,
      includedActivityIds: submittedActivityIds(),
      pdpSummary,
    });

    return c.json(submitted, 201);
  });

  api.post("/arcp/outcome-form/sign", async (c) => {
    const latest = latestArcpRuntimeState();
    if (!latest.event || !latest.outcome) {
      return c.json({ error: "No submitted ARCP outcome found." }, 409);
    }

    const signed = signOutcome(latest.event, latest.outcome);
    const signoff = createArcpSignoff({
      event: signed.event,
      formSubmissionId: latest.event.id,
      signatureHash: signed.signatureHash,
    });
    await arcpRepo.saveSignedOutcome({
      ...signed,
      signoffFormSubmissionId: latest.event.id,
      signoff,
    });

    return c.json({ ...signed, signoff }, 201);
  });

  api.post("/arcp/outcome-form/release", async (c) => {
    const latest = latestArcpRuntimeState();
    if (!latest.event || !latest.outcome) {
      return c.json({ error: "No signed ARCP outcome found." }, 409);
    }

    const released = releaseOutcome(latest.event, latest.outcome);
    const releaseEvent = createArcpReleaseEvent({
      event: released.event,
      releaseNote: "Released to trainee",
    });
    await arcpRepo.saveReleasedOutcome({ ...released, releaseEvent });

    return c.json({ ...released, releaseEvent }, 201);
  });

  api.get("/ai/governance", async (c) => {
    await aiRepo.recordGovernanceRead({
      actorUserId: "admin_1",
      portfolioId: runtimeStore.portfolio.id,
      reason: "ai_governance_view",
      ipAddress: "127.0.0.1",
    });

    return c.json(await aiRepo.listGovernance(runtimeStore.portfolio.id));
  });

  api.get("/ai/policy-governance", async (c) =>
    c.json(await aiRepo.getPolicyGovernance()),
  );

  api.get("/identity/governance", async (c) =>
    c.json(
      await identityRepo.listGovernanceState({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
    ),
  );

  api.get("/identity/permission-audit", async (c) => {
    const state = await identityRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    return c.json(
      createPermissionAuditReport(state, {
        generatedAt: "2026-06-30T16:59:00.000Z",
      }),
    );
  });

  api.post("/identity/role-bindings/auditor", async (c) => {
    const state = await identityRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const user = state.userProfiles.find((profile) => profile.userId === "auditor_1");
    const roleDefinition = state.roleDefinitions.find(
      (role) => role.key === "auditor",
    );
    if (!user || !roleDefinition) {
      return c.json({ error: "auditor user and role definition are required" }, 409);
    }

    const existingBinding = state.roleBindings.find(
      (binding) =>
        binding.userId === user.userId &&
        binding.roleDefinitionId === roleDefinition.id &&
        binding.scopeType === "tenant" &&
        binding.scopeId === runtimeStore.portfolio.tenantId &&
        binding.status === "active",
    );
    if (existingBinding) return c.json({ binding: existingBinding }, 200);

    const binding = createIdentityRoleBinding({
      user,
      roleDefinition,
      scopeType: "tenant",
      scopeId: runtimeStore.portfolio.tenantId,
      assignedByUserId: "admin_1",
      assignmentReason: "identity_governance_audit_coverage",
      metadata: {
        source: "identity_governance_dashboard",
        readOnly: true,
      },
    });
    const savedBinding = await identityRepo.saveRoleBinding(binding);

    await platformEvents.record({
      action: "identity_role_binding.created",
      resourceType: "roleBindings",
      resourceId: savedBinding.id,
      after: savedBinding,
    });

    return c.json({ binding: savedBinding }, 201);
  });

  api.post("/identity/cohort-memberships/trainee", async (c) => {
    const state = await identityRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const user = state.userProfiles.find((profile) => profile.userId === "trainee_1");
    const cohort =
      state.cohorts.find((item) => item.programmeId === runtimeStore.portfolio.programmeId) ??
      state.cohorts[0];
    if (!user || !cohort) {
      return c.json({ error: "trainee user and active cohort are required" }, 409);
    }

    const existingMembership = state.cohortMemberships.find(
      (membership) =>
        membership.userId === user.userId &&
        membership.cohortId === cohort.id &&
        membership.status === "active",
    );
    if (existingMembership) return c.json({ membership: existingMembership }, 200);

    const membership = createCohortMembership({
      user,
      cohort,
      portfolioId: runtimeStore.portfolio.id,
      joinedAt: "2026-08-01T09:00:00.000Z",
      metadata: {
        source: "identity_governance_dashboard",
        programmeId: cohort.programmeId,
      },
    });
    const savedMembership = await identityRepo.saveCohortMembership(membership);

    await platformEvents.record({
      action: "identity_cohort_membership.created",
      resourceType: "cohortMemberships",
      resourceId: savedMembership.id,
      after: savedMembership,
    });

    return c.json({ membership: savedMembership }, 201);
  });

  api.post("/identity/cohort-memberships/:membershipId/leave", async (c) => {
    const state = await identityRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const membership = state.cohortMemberships.find(
      (item) => item.id === c.req.param("membershipId"),
    );
    if (!membership) return c.json({ error: "cohort membership not found" }, 404);

    const endedMembership = leaveCohortMembership(membership, {
      leftAt: "2026-09-01T09:00:00.000Z",
      reason: "identity_governance_membership_lifecycle_test",
    });
    const savedMembership =
      await identityRepo.saveCohortMembership(endedMembership);

    await platformEvents.record({
      action: "identity_cohort_membership.left",
      resourceType: "cohortMemberships",
      resourceId: savedMembership.id,
      after: savedMembership,
    });

    return c.json({ membership: savedMembership }, 200);
  });

  api.post("/identity/delegations", async (c) => {
    const state = await identityRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const existingDelegation = state.delegations.find(
      (delegation) =>
        delegation.fromUserId === "admin_1" &&
        delegation.toUserId === "reviewer_1" &&
        delegation.scopeType === "portfolio" &&
        delegation.scopeId === runtimeStore.portfolio.id &&
        delegation.permissionKey === "portfolio.read" &&
        delegation.status === "active",
    );
    if (existingDelegation) return c.json({ delegation: existingDelegation }, 200);

    const delegation = createDelegation({
      fromUserId: "admin_1",
      toUserId: "reviewer_1",
      scopeType: "portfolio",
      scopeId: runtimeStore.portfolio.id,
      permissionKey: "portfolio.read",
      startsAt: "2026-06-30T09:00:00.000Z",
      endsAt: "2026-07-30T09:00:00.000Z",
      reason: "ARCP reviewer cover",
      approvedByUserId: "admin_1",
      metadata: { source: "identity_governance_dashboard" },
    });
    const savedDelegation = await identityRepo.saveDelegation(delegation);

    await platformEvents.record({
      action: "identity_delegation.created",
      resourceType: "delegations",
      resourceId: savedDelegation.id,
      after: savedDelegation,
    });

    return c.json({ delegation: savedDelegation }, 201);
  });

  api.post("/identity/delegations/:delegationId/revoke", async (c) => {
    const state = await identityRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const delegation = state.delegations.find(
      (item) => item.id === c.req.param("delegationId"),
    );
    if (!delegation) return c.json({ error: "delegation not found" }, 404);

    const revokedDelegation = revokeDelegation(delegation, {
      revokedByUserId: "admin_1",
      revokeReason: "identity_governance_lifecycle_test",
      revokedAt: "2026-06-30T10:00:00.000Z",
    });
    const savedDelegation = await identityRepo.saveDelegation(revokedDelegation);

    await platformEvents.record({
      action: "identity_delegation.revoked",
      resourceType: "delegations",
      resourceId: savedDelegation.id,
      after: savedDelegation,
    });

    return c.json({ delegation: savedDelegation }, 200);
  });

  api.post("/identity/support-access-sessions", async (c) => {
    const state = await identityRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const activeSession = state.supportAccessSessions.find(
      (session) =>
        session.supportUserId === "support_1" &&
        session.targetUserId === "trainee_1" &&
        session.status === "active",
    );
    if (activeSession) {
      return c.json({ error: "active support access session exists" }, 409);
    }
    const existingPendingSession = state.supportAccessSessions.find(
      (session) =>
        session.supportUserId === "support_1" &&
        session.targetUserId === "trainee_1" &&
        session.status === "pending",
    );
    if (existingPendingSession) {
      return c.json({ session: existingPendingSession }, 200);
    }

    const session = createSupportAccessSession({
      supportUserId: "support_1",
      targetUserId: "trainee_1",
      reason: "Troubleshoot evidence upload issue",
      ticketReference: "SUP-1002",
      startsAt: "2026-06-30T10:00:00.000Z",
      endsAt: "2026-06-30T12:00:00.000Z",
      readOnly: true,
      metadata: { source: "identity_governance_dashboard" },
    });
    const savedSession = await identityRepo.saveSupportAccessSession(session);

    await platformEvents.record({
      action: "support_access_session.requested",
      resourceType: "supportAccessSessions",
      resourceId: savedSession.id,
      after: savedSession,
    });

    return c.json({ session: savedSession }, 201);
  });

  api.post(
    "/identity/support-access-sessions/:sessionId/approve",
    async (c) => {
      const state = await identityRepo.listGovernanceState({
        tenantId: runtimeStore.portfolio.tenantId,
      });
      const session = state.supportAccessSessions.find(
        (item) => item.id === c.req.param("sessionId"),
      );
      if (!session) return c.json({ error: "support session not found" }, 404);

      const approvedSession = approveSupportAccessSession(session, {
        approvedByUserId: "admin_1",
        approvedAt: "2026-06-30T10:05:00.000Z",
      });
      const savedSession =
        await identityRepo.saveSupportAccessSession(approvedSession);

      await platformEvents.record({
        action: "support_access_session.approved",
        resourceType: "supportAccessSessions",
        resourceId: savedSession.id,
        after: savedSession,
      });

      return c.json({ session: savedSession }, 200);
    },
  );

  api.post("/identity/support-access-sessions/:sessionId/revoke", async (c) => {
    const state = await identityRepo.listGovernanceState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const session = state.supportAccessSessions.find(
      (item) => item.id === c.req.param("sessionId"),
    );
    if (!session) return c.json({ error: "support session not found" }, 404);

    const revokedSession = revokeSupportAccessSession(session, {
      revokedByUserId: "admin_1",
      revokeReason: "identity_governance_lifecycle_test",
      revokedAt: "2026-06-30T11:00:00.000Z",
    });
    const savedSession =
      await identityRepo.saveSupportAccessSession(revokedSession);

    await platformEvents.record({
      action: "support_access_session.revoked",
      resourceType: "supportAccessSessions",
      resourceId: savedSession.id,
      after: savedSession,
    });

    return c.json({ session: savedSession }, 200);
  });

  api.post("/ai/redaction-scan", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      activityId?: string;
    };
    const activities = await evidenceRepo.listActivities(
      runtimeStore.portfolio.id,
    );
    const activity =
      activities.find((item) => item.id === body.activityId) ?? activities[0];
    if (!activity) {
      return c.json({ error: "No activity found for redaction scan." }, 409);
    }

    const result = await aiRepo.saveRedactionScan({
      portfolioId: runtimeStore.portfolio.id,
      activityId: activity.id,
      actorUserId: runtimeStore.portfolio.ownerUserId,
      textSpan: [activity.title, activity.summary].filter(Boolean).join(" - "),
      findingType: "rare_identifier",
      severity: "low",
      suggestedReplacement: "Generalise clinical setting before submission.",
      status: "open",
    });
    const updatedActivity = await evidenceRepo.updateActivityRedactionStatus(
      activity.id,
      "warning",
    );
    const safetyCheck = await evidenceRepo.saveCaseLogSafetyCheck(
      createCaseLogSafetyCheck({
        caseLogActivityId: activity.id,
        checkType: "ai_phi_scan",
        result: "warning",
        findings: {
          findingId: result.finding.id,
          findingType: result.finding.findingType,
          severity: result.finding.severity,
        },
        checkedByUserId: runtimeStore.portfolio.ownerUserId,
      }),
    );

    await platformEvents.record({
      action: "ai_redaction_finding.created",
      resourceType: "aiRedactionFindings",
      resourceId: result.finding.id,
      after: { ...result, activity: updatedActivity, safetyCheck },
    });

    return c.json({ ...result, activity: updatedActivity, safetyCheck }, 201);
  });

  api.post("/ai/redaction-findings/:id/review", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      status?: string;
    };
    const status = body.status;
    if (
      status !== "accepted" &&
      status !== "false_positive" &&
      status !== "human_approved"
    ) {
      return c.json(
        { error: "Valid redaction finding review status is required." },
        422,
      );
    }

    const finding = await aiRepo.reviewRedactionFinding({
      id: c.req.param("id"),
      status,
      reviewedByUserId: runtimeStore.portfolio.ownerUserId,
    });
    if (!finding) {
      return c.json({ error: "Open AI redaction finding not found." }, 404);
    }
    const redactionStatus: ActivityRedactionStatus =
      status === "human_approved" ? "human_approved" : "passed";
    const updatedActivity = await evidenceRepo.updateActivityRedactionStatus(
      finding.activityId,
      redactionStatus,
    );
    const safetyCheck = await evidenceRepo.saveCaseLogSafetyCheck(
      createCaseLogSafetyCheck({
        caseLogActivityId: finding.activityId,
        checkType: "human_review",
        result: status === "human_approved" ? "approved" : "passed",
        findings: {
          findingId: finding.id,
          reviewStatus: finding.status,
        },
        checkedByUserId: runtimeStore.portfolio.ownerUserId,
      }),
    );

    await platformEvents.record({
      action: "ai_redaction_finding.reviewed",
      resourceType: "aiRedactionFindings",
      resourceId: finding.id,
      after: { finding, activity: updatedActivity, safetyCheck },
    });

    return c.json({ finding, activity: updatedActivity, safetyCheck });
  });

  api.post("/ai/suggestions", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      purpose?: unknown;
    };
    const purpose =
      body.purpose === undefined
        ? "mapping"
        : parseAllowedDemoAiPurpose(body.purpose);
    if (!purpose) {
      return c.json(aiPurposePolicyError(body.purpose), 403);
    }

    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "activity",
      resourceId: runtimeStore.activities[0]?.id ?? runtimeStore.portfolio.id,
      purpose,
      suggestion: { curriculumNodeId: "hlo1" },
      confidence: 82,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_suggestion.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/evidence-quality-feedback", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      activityId?: string;
    };
    const activities = await evidenceRepo.listActivities(
      runtimeStore.portfolio.id,
    );
    const activity =
      activities.find((item) => item.id === body.activityId) ?? activities[0];
    if (!activity) {
      return c.json(
        { error: "No activity found for AI evidence feedback." },
        409,
      );
    }

    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "activity",
      resourceId: activity.id,
      purpose: "evidence_quality",
      suggestion: {
        feedbackText:
          "AI-generated evidence feedback: add a clearer reflection on learning impact and link the case to the most relevant capability before review.",
        strengths: ["Submitted evidence is concise and de-identified."],
        improvements: [
          "Describe the clinical reasoning learning point.",
          "Add curriculum mapping before ARCP review.",
        ],
        source: "demo_evidence_quality_feedback",
        activityTitle: activity.title,
      },
      confidence: 76,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_evidence_quality_feedback.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/portfolio-gap-summary", async (c) => {
    const passport = await complianceRepo.getCompliancePassport({
      portfolioId: runtimeStore.portfolio.id,
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const readiness = createArcpReadinessDashboard(passport);
    const missingMandatoryLabels = passport.mandatoryItems
      .filter((item) => item.status !== "complete")
      .map((item) => item.label);
    const gapSummaryText =
      readiness.status === "ready"
        ? "AI-generated portfolio gap summary: no blocking ARCP readiness gaps are currently detected."
        : `AI-generated portfolio gap summary: ${readiness.blockers.length} blocker(s), ${readiness.warnings.length} warning(s), and ${missingMandatoryLabels.length} mandatory evidence gap(s) need review.`;

    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "portfolio",
      resourceId: runtimeStore.portfolio.id,
      purpose: "portfolio_gap_summary",
      suggestion: {
        gapSummaryText,
        readinessStatus: readiness.status,
        complianceStatus: passport.readinessStatus,
        missingMandatoryLabels,
        blockers: readiness.blockers,
        warnings: readiness.warnings,
        source: "compliance_passport_arcp_readiness",
        generatedAt: readiness.generatedAt,
      },
      confidence: readiness.status === "ready" ? 84 : 72,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_portfolio_gap_summary.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/pdp-suggestion", async (c) => {
    const [pdpItems, governance] = await Promise.all([
      evidenceRepo.listPdpItems(runtimeStore.portfolio.id),
      aiRepo.listGovernance(runtimeStore.portfolio.id),
    ]);
    const gapSuggestion = governance.suggestions.find(
      (item) => item.suggestionType === "portfolio_gap_summary",
    );
    const feedbackSuggestion = governance.suggestions.find(
      (item) => item.suggestionType === "evidence_quality",
    );
    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "portfolio",
      resourceId: runtimeStore.portfolio.id,
      purpose: "pdp_suggestion",
      suggestion: {
        pdpTitle: "Strengthen ARCP evidence reflection",
        objective:
          "Use feedback and portfolio gap review to add one focused reflective case note before the next ARCP review.",
        actionPlan:
          "Review AI evidence feedback, update the linked reflection, and discuss progress with the educational supervisor.",
        source: "ai_gap_feedback_context",
        existingPdpCount: pdpItems.length,
        sourceSuggestionIds: [gapSuggestion?.id, feedbackSuggestion?.id].filter(
          (id): id is string => typeof id === "string",
        ),
      },
      confidence: 78,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_pdp_suggestion.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/certificate-extraction", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      activityId?: string;
    };
    const activities = await evidenceRepo.listActivities(
      runtimeStore.portfolio.id,
    );
    const activity =
      activities.find((item) => item.id === body.activityId) ??
      activities.find(
        (item) =>
          item.activityType === "certificate" ||
          `${item.title} ${item.summary ?? ""}`
            .toLowerCase()
            .includes("certificate"),
      ) ??
      activities[0];
    if (!activity) {
      return c.json(
        { error: "No activity found for AI certificate extraction." },
        409,
      );
    }

    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "activity",
      resourceId: activity.id,
      purpose: "certificate_extraction",
      suggestion: {
        certificateName: "Basic Life Support",
        provider: "Demo Training Provider",
        issuedOn: "2026-01-15",
        expiresOn: "2027-01-15",
        verificationStatus: "pending",
        source: "demo_certificate_metadata_extraction",
        sourceActivityTitle: activity.title,
      },
      confidence: 81,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_certificate_extraction.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/form-prefill", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      activityId?: string;
      formType?: string;
    };
    const activities = await evidenceRepo.listActivities(
      runtimeStore.portfolio.id,
    );
    const activity =
      activities.find((item) => item.id === body.activityId) ??
      activities.find((item) => item.submissionStatus === "submitted") ??
      activities[0];
    if (!activity) {
      return c.json({ error: "No activity found for AI form pre-fill." }, 409);
    }

    const targetFormType = body.formType ?? "supervisor_review";
    const curriculumContext =
      activity.curriculumNodeIds.length > 0
        ? activity.curriculumNodeIds.join(", ")
        : "No mapped curriculum nodes";

    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "activity",
      resourceId: activity.id,
      purpose: "form_prefill",
      suggestion: {
        targetFormType,
        suggestedAnswers: [
          {
            fieldKey: "evidence_summary",
            value: `Pre-fill from ${activity.title}: ${activity.summary ?? "No summary provided."}`,
          },
          {
            fieldKey: "learning_impact",
            value:
              "Discuss the learning impact, supervision feedback, and next portfolio action.",
          },
          {
            fieldKey: "curriculum_context",
            value: curriculumContext,
          },
        ],
        citedActivityIds: [activity.id],
        source: "demo_form_prefill_from_evidence",
        sourceActivityTitle: activity.title,
      },
      confidence: 79,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_form_prefill.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/curriculum-crosswalk-suggestion", async (c) => {
    const activities = await evidenceRepo.listActivities(
      runtimeStore.portfolio.id,
    );
    const mappedActivities = activities.filter(
      (activity) => activity.curriculumNodeIds.length > 0,
    );
    const sourceNodeIds = [
      ...new Set(
        mappedActivities.flatMap((activity) => activity.curriculumNodeIds),
      ),
    ];
    const oldNodeIds =
      sourceNodeIds.length > 0 ? sourceNodeIds.slice(0, 2) : ["hlo1"];
    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "curriculum_crosswalk",
      resourceId: "demo-curriculum-crosswalk-2026",
      purpose: "curriculum_crosswalk",
      suggestion: {
        crosswalkName: "Demo 2026 curriculum migration crosswalk",
        oldCurriculumVersionId:
          runtimeStore.portfolio.currentCurriculumVersionId ?? "curriculum-v1",
        newCurriculumVersionId: "curriculum-2026",
        crosswalkItems: oldNodeIds.map((oldNodeId) => ({
          oldNodeId,
          newNodeId: `${oldNodeId}-2026`,
          mappingStrength: "suggested",
          rationale:
            "Preserves current portfolio coverage while flagging committee review before migration.",
        })),
        sourceCoverageNodeIds: sourceNodeIds,
        citedActivityIds: mappedActivities.map((activity) => activity.id),
        source: "demo_curriculum_migration_crosswalk",
      },
      confidence: sourceNodeIds.length > 0 ? 77 : 68,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_curriculum_crosswalk.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/admin-reporting-assistant", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      prompt?: string;
    };
    const [portfolioSnapshots, programmeSnapshots, organisationSnapshots] =
      await Promise.all([
        reportingRepo.listPortfolioSnapshots(runtimeStore.portfolio.id),
        reportingRepo.listProgrammeSnapshots(
          runtimeStore.portfolio.programmeId,
        ),
        reportingRepo.listOrganisationSnapshots(demoOrganisationId("demo")),
      ]);
    const reportingQuestion =
      body.prompt ??
      "Find portfolios with ARCP readiness blockers and missing mandatory evidence.";

    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "report_query",
      resourceId: "demo-admin-reporting-query",
      purpose: "admin_reporting",
      suggestion: {
        reportingQuestion,
        reportTitle: "ARCP readiness blockers by portfolio",
        queryPlan: [
          "Use the latest compliance passport and ARCP readiness dashboard state.",
          "Filter portfolios where blocker count is greater than zero or mandatory evidence is incomplete.",
          "Return portfolio, readiness status, blocker count, warning count, and missing evidence labels for admin review.",
        ],
        safeSqlPreview:
          "select portfolio_id, readiness_status, blocker_count, warning_count from reporting_arcp_readiness where blocker_count > 0;",
        sourceSnapshotCounts: {
          portfolio: portfolioSnapshots.length,
          programme: programmeSnapshots.length,
          organisation: organisationSnapshots.length,
        },
        guardrails: [
          "Review query scope before execution.",
          "Do not export learner-identifiable data without an approved export job.",
        ],
        source: "demo_admin_reporting_context",
      },
      confidence: portfolioSnapshots.length > 0 ? 80 : 70,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_admin_reporting.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/case-log-deidentification", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as {
      activityId?: string;
    };
    const activities = await evidenceRepo.listActivities(
      runtimeStore.portfolio.id,
    );
    const activity =
      activities.find((item) => item.id === body.activityId) ??
      activities.find((item) => item.activityType === "case_log") ??
      activities[0];
    if (!activity) {
      return c.json(
        { error: "No activity found for AI case log de-identification." },
        409,
      );
    }

    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "activity",
      resourceId: activity.id,
      purpose: "case_log_deidentification",
      suggestion: {
        deidentifiedTitle: `De-identified ${activity.title}`,
        deidentifiedSummary:
          "Adult patient encounter with dates, location, and uncommon identifiers generalised for educational review.",
        redactionActions: [
          "Replace exact dates with relative timeframe.",
          "Generalise clinical location and team names.",
          "Remove uncommon identifiers while preserving learning points.",
        ],
        sensitiveDataRemoved: [
          "exact_date",
          "specific_location",
          "rare_identifier",
        ],
        citedActivityIds: [activity.id],
        source: "demo_case_log_deidentification",
        sourceActivityTitle: activity.title,
      },
      confidence: 83,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_case_log_deidentification.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/supervisor-summary", async (c) => {
    const [activities, reports, pdpSummary] = await Promise.all([
      evidenceRepo.listActivities(runtimeStore.portfolio.id),
      supervisionRepo.listSupervisorReports(runtimeStore.portfolio.id),
      createCurrentPdpReviewSummary(runtimeStore.portfolio.id),
    ]);
    const submittedActivities = activities.filter(
      (activity) =>
        activity.submissionStatus === "submitted" ||
        activity.submissionStatus === "verified",
    );
    const citedActivityIds = [...submittedActivities]
      .sort((left, right) => {
        const priority = (activityType: string) =>
          activityType === "case_log"
            ? 0
            : activityType === "reflection"
              ? 1
              : 2;
        const priorityOrder =
          priority(left.activityType) - priority(right.activityType);
        return priorityOrder === 0
          ? left.title.localeCompare(right.title)
          : priorityOrder;
      })
      .slice(0, 3)
      .map((activity) => activity.id);

    const result = createPolicyGovernedAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      portfolioId: runtimeStore.portfolio.id,
      resourceType: "portfolio",
      resourceId: runtimeStore.portfolio.id,
      purpose: "supervisor_summary",
      suggestion: {
        supervisorSummaryTitle: "Educational supervisor review draft",
        summaryText:
          "AI-generated supervisor summary draft: evidence and PDP progress are ready for supervisor review, with outstanding actions to confirm learning impact and next objectives.",
        strengths: [
          "Submitted evidence demonstrates active portfolio engagement.",
          "PDP context is available for review discussion.",
        ],
        developmentNeeds: [
          "Confirm learning impact across recent case evidence.",
          "Agree next PDP action and document supervisor feedback.",
        ],
        sourceReportIds: reports.map((report) => report.id),
        pdpItemCount: pdpSummary.items.length,
        citedActivityIds,
        source: "supervision_pdp_evidence_context",
      },
      confidence: reports.length > 0 ? 82 : 72,
      bindings: [],
      grants: [
        {
          granteeUserId: runtimeStore.portfolio.ownerUserId,
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_supervisor_summary.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/arcp-summary", async (c) => {
    const evidencePackage = await arcpRepo.getEvidencePackage(
      runtimeStore.portfolio.id,
    );
    if (!evidencePackage || evidencePackage.packageStatus !== "frozen") {
      return c.json({ error: "No frozen ARCP evidence package found." }, 409);
    }

    const result = createPolicyGovernedArcpSummarySuggestion({
      actorUserId: "reviewer_1",
      evidencePackage: {
        ...evidencePackage,
        portfolioId: runtimeStore.portfolio.id,
        packageStatus: "frozen",
      },
      bindings: [],
      grants: [
        {
          granteeUserId: "reviewer_1",
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    await aiRepo.saveCreated({ ...result, actorUserId: "reviewer_1" });
    await platformEvents.record({
      action: "ai_arcp_summary.created",
      resourceType: "aiSuggestions",
      resourceId: result.suggestion.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/ai/arcp-summary/:id/accept-note", async (c) => {
    const suggestion = await aiRepo.findSuggestion(c.req.param("id"));
    if (!suggestion) return c.json({ error: "suggestion not found" }, 404);
    if (
      suggestion.status !== "pending" ||
      suggestion.suggestionType !== "arcp_summary" ||
      suggestion.resourceType !== "arcp_event"
    ) {
      return c.json(
        { error: "Only pending AI ARCP summary suggestions can become notes." },
        409,
      );
    }

    const summaryText = suggestion.suggestion.summaryText;
    if (typeof summaryText !== "string" || !summaryText.trim()) {
      return c.json({ error: "AI ARCP summary text is required." }, 422);
    }

    const citedActivityIds = Array.isArray(
      suggestion.suggestion.citedActivityIds,
    )
      ? suggestion.suggestion.citedActivityIds.filter(
          (item): item is string => typeof item === "string",
        )
      : [];
    const source =
      typeof suggestion.suggestion.source === "string"
        ? suggestion.suggestion.source
        : "ai_arcp_summary";
    const packageGeneratedAt =
      typeof suggestion.suggestion.packageGeneratedAt === "string"
        ? suggestion.suggestion.packageGeneratedAt
        : "unknown package timestamp";
    const edit =
      suggestion.suggestion.edit &&
      typeof suggestion.suggestion.edit === "object" &&
      "rationale" in suggestion.suggestion.edit
        ? (suggestion.suggestion.edit as { rationale?: unknown })
        : undefined;

    const accepted = acceptAiSuggestion({
      actorUserId: "reviewer_1",
      suggestion,
    });
    await aiRepo.saveReviewed({ ...accepted, actorUserId: "reviewer_1" });

    const citationSummary =
      citedActivityIds.length > 0
        ? citedActivityIds.join(", ")
        : "no cited activities";
    const note = createReviewerNote({
      arcpEventId: suggestion.resourceId,
      reviewerUserId: "reviewer_1",
      noteText: [
        `AI ARCP summary accepted by reviewer_1 from ${source}.`,
        `Frozen package generated at ${packageGeneratedAt}.`,
        `Cited activities: ${citationSummary}.`,
        typeof edit?.rationale === "string"
          ? `Reviewer edit rationale: ${edit.rationale}.`
          : "",
        summaryText,
      ]
        .filter(Boolean)
        .join(" "),
      visibility: "panel",
    });
    await arcpRepo.saveReviewerNote(note);
    const evidenceSummary = await aiRepo.saveEvidenceSummary({
      portfolioId: runtimeStore.portfolio.id,
      summaryType: "arcp_panel",
      summaryText: summaryText.trim(),
      citedActivityIds,
      citedFormSubmissionIds: [],
      status: "accepted",
      sourceSuggestionId: suggestion.id,
      reviewedByUserId: "reviewer_1",
      reviewedAt: new Date().toISOString(),
      reviewRationale:
        typeof edit?.rationale === "string"
          ? edit.rationale
          : "Accepted into ARCP reviewer notes.",
    });

    await platformEvents.record({
      action: "ai_arcp_summary.accepted_note",
      resourceType: "arcpReviewerNotes",
      resourceId: note.id,
      after: { ...accepted, note, evidenceSummary },
    });

    return c.json({ ...accepted, note, evidenceSummary }, 201);
  });

  api.patch("/ai/arcp-summary/:id", async (c) => {
    const suggestion = await aiRepo.findSuggestion(c.req.param("id"));
    if (!suggestion) return c.json({ error: "suggestion not found" }, 404);
    if (
      suggestion.status !== "pending" ||
      suggestion.suggestionType !== "arcp_summary" ||
      suggestion.resourceType !== "arcp_event"
    ) {
      return c.json(
        { error: "Only pending AI ARCP summary suggestions can be edited." },
        409,
      );
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      summaryText?: string;
      rationale?: string;
    };
    const editedSummaryText = body.summaryText?.trim();
    if (!editedSummaryText) {
      return c.json({ error: "Edited AI ARCP summary text is required." }, 422);
    }

    const currentSummaryText = suggestion.suggestion.summaryText;
    const existingEdit =
      suggestion.suggestion.edit &&
      typeof suggestion.suggestion.edit === "object"
        ? (suggestion.suggestion.edit as { originalSummaryText?: unknown })
        : undefined;
    const originalSummaryText =
      typeof existingEdit?.originalSummaryText === "string"
        ? existingEdit.originalSummaryText
        : typeof currentSummaryText === "string"
          ? currentSummaryText
          : "";
    const rationale =
      body.rationale?.trim() || "Reviewer edited the AI ARCP summary draft.";
    const edited = {
      ...suggestion,
      suggestion: {
        ...suggestion.suggestion,
        summaryText: editedSummaryText,
        edit: {
          originalSummaryText,
          editedSummaryText,
          reviewerUserId: "reviewer_1",
          rationale,
        },
      },
    };

    await aiRepo.saveSuggestionUpdate(edited);
    await platformEvents.record({
      action: "ai_arcp_summary.edited",
      resourceType: "aiSuggestions",
      resourceId: suggestion.id,
      after: { suggestion: edited },
    });

    return c.json({ suggestion: edited });
  });

  api.post("/ai/arcp-summary/:id/reject", async (c) => {
    const suggestion = await aiRepo.findSuggestion(c.req.param("id"));
    if (!suggestion) return c.json({ error: "suggestion not found" }, 404);
    if (
      suggestion.status !== "pending" ||
      suggestion.suggestionType !== "arcp_summary" ||
      suggestion.resourceType !== "arcp_event"
    ) {
      return c.json(
        { error: "Only pending AI ARCP summary suggestions can be rejected." },
        409,
      );
    }

    const body = (await c.req.json().catch(() => ({}))) as {
      rationale?: string;
    };
    const result = rejectAiSuggestion({
      actorUserId: "reviewer_1",
      suggestion,
      rationale:
        body.rationale ??
        "Reviewer rejected this AI summary because it needs panel discussion.",
    });

    await aiRepo.saveReviewed({ ...result, actorUserId: "reviewer_1" });
    const summaryText =
      typeof suggestion.suggestion.summaryText === "string"
        ? suggestion.suggestion.summaryText.trim()
        : "Rejected AI ARCP summary draft.";
    const citedActivityIds = Array.isArray(
      suggestion.suggestion.citedActivityIds,
    )
      ? suggestion.suggestion.citedActivityIds.filter(
          (item): item is string => typeof item === "string",
        )
      : [];
    const review =
      result.suggestion.suggestion.review &&
      typeof result.suggestion.suggestion.review === "object"
        ? (result.suggestion.suggestion.review as {
            reviewerUserId?: unknown;
            rationale?: unknown;
          })
        : undefined;
    const evidenceSummary = await aiRepo.saveEvidenceSummary({
      portfolioId: runtimeStore.portfolio.id,
      summaryType: "arcp_panel",
      summaryText,
      citedActivityIds,
      citedFormSubmissionIds: [],
      status: "rejected",
      sourceSuggestionId: suggestion.id,
      reviewedByUserId:
        typeof review?.reviewerUserId === "string"
          ? review.reviewerUserId
          : "reviewer_1",
      reviewedAt: new Date().toISOString(),
      reviewRationale:
        typeof review?.rationale === "string" ? review.rationale : undefined,
    });
    await platformEvents.record({
      action: "ai_arcp_summary.rejected",
      resourceType: "aiSuggestions",
      resourceId: suggestion.id,
      after: { ...result, evidenceSummary },
    });

    return c.json({ ...result, evidenceSummary });
  });

  api.patch("/ai/suggestions/:id", async (c) => {
    const suggestion = await aiRepo.findSuggestion(c.req.param("id"));
    if (!suggestion) return c.json({ error: "suggestion not found" }, 404);
    if (suggestion.suggestionType === "arcp_summary") {
      return c.json(
        { error: "Use the ARCP summary note acceptance path." },
        409,
      );
    }

    const result = acceptAiSuggestion({
      actorUserId: runtimeStore.portfolio.ownerUserId,
      suggestion,
    });

    await aiRepo.saveReviewed({
      ...result,
      actorUserId: runtimeStore.portfolio.ownerUserId,
    });
    await platformEvents.record({
      action: "ai_suggestion.accepted",
      resourceType: "aiSuggestions",
      resourceId: suggestion.id,
      after: result,
    });

    return c.json(result);
  });

  api.get("/exports", async (c) =>
    c.json(await complianceRepo.listExports(runtimeStore.portfolio.tenantId)),
  );

  api.get("/imports", async (c) =>
    c.json(
      await complianceRepo.listImportAdminState({
        tenantId: runtimeStore.portfolio.tenantId,
        portfolioId: runtimeStore.portfolio.id,
        portfolioStatus: runtimeStore.portfolio.status,
      }),
    ),
  );

  api.get("/archive-jobs", async (c) =>
    c.json({
      jobs: await complianceRepo.listArchiveJobs(
        runtimeStore.portfolio.tenantId,
      ),
    }),
  );

  api.get("/exams", async (c) =>
    c.json(
      await complianceRepo.listExamAdminState({
        tenantId: runtimeStore.portfolio.tenantId,
        portfolioId: runtimeStore.portfolio.id,
      }),
    ),
  );

  api.get("/mandatory-evidence", async (c) =>
    c.json(
      await complianceRepo.listMandatoryEvidenceAdminState({
        tenantId: runtimeStore.portfolio.tenantId,
        portfolioId: runtimeStore.portfolio.id,
      }),
    ),
  );

  api.get("/training-time", async (c) =>
    c.json(
      await complianceRepo.listTrainingTimeState(runtimeStore.portfolio.id),
    ),
  );

  api.post("/training-time/demo", async (c) => {
    const record = createDemoTrainingTimeRecord({
      portfolioId: runtimeStore.portfolio.id,
      approvedByUserId: "admin_1",
    });

    await complianceRepo.saveTrainingTimeRecord(record);
    await platformEvents.record({
      action: "training_time.recorded",
      resourceType: "trainingTimeRecords",
      resourceId: record.id,
      after: { record },
    });

    return c.json({ record }, 201);
  });

  api.post("/mandatory-evidence/demo", async (c) => {
    const result = createDemoMandatoryEvidence({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      verifiedByUserId: "admin_1",
    });

    await complianceRepo.saveMandatoryEvidence(result);
    await platformEvents.record({
      action: "mandatory_evidence.certificate_verified",
      resourceType: "certificationRecords",
      resourceId: result.certificationRecord.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/exams/results/import", async (c) => {
    const result = createDemoExamResult({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      importedByUserId: "admin_1",
    });

    await complianceRepo.saveExamResult(result);
    await platformEvents.record({
      action: "exam_result.imported",
      resourceType: "examResults",
      resourceId: result.examResult.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/imports/legacy", async (c) => {
    const result = createLegacyImportBatch({
      tenantId: runtimeStore.portfolio.tenantId,
      startedByUserId: "admin_1",
      sourceSystem: "legacy_portfolio",
      sourceReferenceColumn: "legacy_id",
      csv: "legacy_id,title,result\nlegacy-001,Legacy CBD evidence,pass",
      columnMapping: {
        legacy_id: "sourceReference",
        title: "title",
        result: "resultStatus",
      },
    });

    await complianceRepo.saveImport(result);
    await platformEvents.record({
      action: "import.completed",
      resourceType: "importBatches",
      resourceId: result.batch.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/imports/templates/demo", async (c) => {
    const template = createImportMappingTemplate({
      id: "10000000-0000-0000-0000-000000000403",
      tenantId: runtimeStore.portfolio.tenantId,
      name: "Activities CSV v2",
      importType: "activities",
      columnMapping: {
        legacy_id: "sourceReference",
        activity_title: "title",
        result: "resultStatus",
      },
      validationRules: { require: ["legacy_id", "activity_title"] },
    });

    await complianceRepo.saveImportMappingTemplate(template);
    await platformEvents.record({
      action: "import_mapping_template.saved",
      resourceType: "importMappingTemplates",
      resourceId: template.id,
      after: { template },
    });

    return c.json({ template }, 200);
  });

  api.post("/imports/legacy/upload", async (c) => {
    const result = createUploadedLegacyImportBatch({
      tenantId: runtimeStore.portfolio.tenantId,
      startedByUserId: "admin_1",
      sourceSystem: "legacy_portfolio",
      sourceReferenceColumn: "legacy_id",
      csv: "legacy_id,title,result\nlegacy-staged-001,Staged CBD evidence,pass",
      columnMapping: {
        legacy_id: "sourceReference",
        title: "title",
        result: "resultStatus",
      },
    });

    await complianceRepo.saveImport(result);
    await platformEvents.record({
      action: "import.uploaded",
      resourceType: "importBatches",
      resourceId: result.batch.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/imports/legacy/validate", async (c) => {
    const state = await complianceRepo.listImportAdminState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      portfolioStatus: runtimeStore.portfolio.status,
    });
    const batch = state.batches.find((item) => item.status === "uploaded");
    if (!batch) {
      return c.json({ error: "No uploaded import batch found." }, 404);
    }

    const rows = state.rows.filter((row) => row.importBatchId === batch.id);
    const validating = startImportValidation({ batch, rows });
    await complianceRepo.saveImport(validating);
    const result = completeImportValidation({
      ...validating,
      requiredMappedFields: ["sourceReference", "title"],
    });
    await complianceRepo.saveImport(result);
    await platformEvents.record({
      action: "import.validated",
      resourceType: "importBatches",
      resourceId: result.batch.id,
      after: result,
    });

    return c.json(result, 200);
  });

  api.post("/imports/legacy/import", async (c) => {
    const state = await complianceRepo.listImportAdminState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      portfolioStatus: runtimeStore.portfolio.status,
    });
    const batch = state.batches.find((item) => item.status === "ready");
    if (!batch) {
      return c.json({ error: "No ready import batch found." }, 404);
    }

    const rows = state.rows.filter((row) => row.importBatchId === batch.id);
    const importing = startImportBatch({ batch, rows });
    await complianceRepo.saveImport(importing);
    const result = completeImportBatch(importing);
    await complianceRepo.saveImport(result);
    await platformEvents.record({
      action: "import.completed",
      resourceType: "importBatches",
      resourceId: result.batch.id,
      after: result,
    });

    return c.json(result, 200);
  });

  api.post("/imports/legacy/failed", async (c) => {
    const result = createFailedLegacyImportBatch({
      tenantId: runtimeStore.portfolio.tenantId,
      startedByUserId: "admin_1",
      sourceSystem: "legacy_portfolio",
      sourceReferenceColumn: "legacy_id",
      csv: "legacy_id,title,result\nlegacy-err-001,,pass",
      columnMapping: {
        legacy_id: "sourceReference",
        title: "title",
        result: "resultStatus",
      },
    });

    await complianceRepo.saveImport(result);
    await platformEvents.record({
      action: "import.failed",
      resourceType: "importBatches",
      resourceId: result.batch.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/imports/legacy/rollback", async (c) => {
    const state = await complianceRepo.listImportAdminState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      portfolioStatus: runtimeStore.portfolio.status,
    });
    const batch = state.batches.find((item) => item.status === "completed");
    if (!batch) {
      return c.json({ error: "No completed import batch found." }, 404);
    }

    const result = rollbackImportBatch({
      batch,
      rows: state.rows.filter((row) => row.importBatchId === batch.id),
    });
    await complianceRepo.saveImport(result);
    await platformEvents.record({
      action: "import.rolled_back",
      resourceType: "importBatches",
      resourceId: result.batch.id,
      after: result,
    });

    return c.json(result, 200);
  });

  api.post("/retention-policies/demo", async (c) => {
    const current = await complianceRepo.listImportAdminState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      portfolioStatus: runtimeStore.portfolio.status,
    });
    const existing = current.retentionPolicies.find(
      (policy) => policy.resourceType === "activity",
    );
    const policy = createDemoRetentionPolicy({
      id: existing?.id,
      tenantId: runtimeStore.portfolio.tenantId,
    });

    await complianceRepo.saveRetentionPolicy(policy);
    await platformEvents.record({
      action: "retention_policy.updated",
      resourceType: "dataRetentionPolicies",
      resourceId: policy.id,
      after: { policy },
    });

    return c.json({ policy }, 200);
  });

  api.post("/migration/read-only", async (c) => {
    await complianceRepo.setPortfolioReadOnly(runtimeStore.portfolio.id);
    runtimeStore.portfolio.status = "read_only";
    await platformEvents.record({
      action: "migration.read_only_enabled",
      resourceType: "portfolio",
      resourceId: runtimeStore.portfolio.id,
      after: { status: runtimeStore.portfolio.status },
    });

    return c.json({ portfolioStatus: runtimeStore.portfolio.status });
  });

  api.post("/archive-jobs/demo", async (c) => {
    const current = await complianceRepo.listImportAdminState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      portfolioStatus: runtimeStore.portfolio.status,
    });
    const existingPolicy = current.retentionPolicies.find(
      (policy) => policy.resourceType === "portfolio",
    );
    const policy = createPortfolioRetentionPolicy({
      id: existingPolicy?.id,
      tenantId: runtimeStore.portfolio.tenantId,
    });
    await complianceRepo.saveRetentionPolicy(policy);

    const job = createDemoArchiveJob({
      tenantId: runtimeStore.portfolio.tenantId,
      resourceType: "portfolio",
      resourceId: runtimeStore.portfolio.id,
      policyId: policy.id,
    });

    await complianceRepo.saveArchiveJob(job);
    await platformEvents.record({
      action: "archive_job.queued",
      resourceType: "archiveJobs",
      resourceId: job.id,
      after: { job, policy },
    });

    return c.json({ job }, 201);
  });

  api.post("/archive-jobs/demo/complete", async (c) => {
    const job = (
      await complianceRepo.listArchiveJobs(runtimeStore.portfolio.tenantId)
    ).find((item) => item.status === "queued" || item.status === "running");
    if (!job) return c.json({ error: "No queued archive job found." }, 404);

    const completed = completeArchiveJob(job);
    await complianceRepo.saveArchiveJob(completed);
    await platformEvents.record({
      action: "archive_job.completed",
      resourceType: "archiveJobs",
      resourceId: completed.id,
      after: { job: completed },
    });

    return c.json({ job: completed });
  });

  api.post("/archive-jobs/demo/fail", async (c) => {
    const job = (
      await complianceRepo.listArchiveJobs(runtimeStore.portfolio.tenantId)
    ).find((item) => item.status === "queued" || item.status === "running");
    if (!job) return c.json({ error: "No queued archive job found." }, 404);

    const failed = failArchiveJob(job);
    await complianceRepo.saveArchiveJob(failed);
    await platformEvents.record({
      action: "archive_job.failed",
      resourceType: "archiveJobs",
      resourceId: failed.id,
      after: { job: failed },
    });

    return c.json({ job: failed });
  });

  api.post("/archive-jobs/demo/retry", async (c) => {
    const job = (
      await complianceRepo.listArchiveJobs(runtimeStore.portfolio.tenantId)
    ).find((item) => item.status === "failed");
    if (!job) return c.json({ error: "No failed archive job found." }, 404);

    const retried = retryArchiveJob(job);
    await complianceRepo.saveArchiveJob(retried);
    await platformEvents.record({
      action: "archive_job.retried",
      resourceType: "archiveJobs",
      resourceId: retried.id,
      after: { job: retried },
    });

    return c.json({ job: retried });
  });

  api.get("/portfolios/:id/compliance-passport", async (c) => {
    const portfolioId =
      c.req.param("id") === "demo"
        ? runtimeStore.portfolio.id
        : c.req.param("id");

    return c.json({
      passport: await complianceRepo.getCompliancePassport({
        portfolioId,
        tenantId: runtimeStore.portfolio.tenantId,
      }),
    });
  });

  api.get("/arcp/readiness", async (c) => {
    const passport = await complianceRepo.getCompliancePassport({
      portfolioId: runtimeStore.portfolio.id,
      tenantId: runtimeStore.portfolio.tenantId,
    });

    return c.json({ readiness: createArcpReadinessDashboard(passport) });
  });

  api.post("/exports", async (c) => {
    const result = requestExport({
      request: {
        tenantId: runtimeStore.portfolio.tenantId,
        requestedByUserId: "admin_1",
        exportType: "portfolio_pdf",
        resourceType: "portfolio",
        resourceId: runtimeStore.portfolio.id,
      },
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.export",
          status: "active",
        },
      ],
    });

    await complianceRepo.saveExport(result);
    await platformEvents.record({
      action: "export.requested",
      resourceType: "exportJobs",
      resourceId: result.job.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/exports/audit-log", async (c) => {
    const result = requestExport({
      request: {
        tenantId: runtimeStore.portfolio.tenantId,
        requestedByUserId: "admin_1",
        exportType: "audit_log",
        resourceType: "audit_log",
        resourceId: runtimeStore.portfolio.tenantId,
        filters: {
          actions: ["export", "read", "ai_run", "mcp_invoke"],
        },
      },
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "tenant",
          resourceId: runtimeStore.portfolio.tenantId,
          permissionKey: "audit_log.export",
          status: "active",
        },
      ],
    });

    await complianceRepo.saveExport(result);
    await platformEvents.record({
      action: "export.requested",
      resourceType: "exportJobs",
      resourceId: result.job.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/exports/portfolio-zip", async (c) => {
    const result = requestExport({
      request: {
        tenantId: runtimeStore.portfolio.tenantId,
        requestedByUserId: "admin_1",
        exportType: "portfolio_zip",
        resourceType: "portfolio",
        resourceId: runtimeStore.portfolio.id,
        filters: {
          includeAttachments: true,
          includeAuditTrail: true,
        },
      },
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.export",
          status: "active",
        },
      ],
    });

    await complianceRepo.saveExport(result);
    await platformEvents.record({
      action: "export.requested",
      resourceType: "exportJobs",
      resourceId: result.job.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/exports/csv-report", async (c) => {
    const result = requestExport({
      request: {
        tenantId: runtimeStore.portfolio.tenantId,
        requestedByUserId: "admin_1",
        exportType: "csv_report",
        resourceType: "portfolio",
        resourceId: runtimeStore.portfolio.id,
        filters: {
          reportKey: "portfolio_activity_summary",
          includeHeaders: true,
        },
      },
      bindings: [],
      grants: [
        {
          granteeUserId: "admin_1",
          resourceType: "portfolio",
          resourceId: runtimeStore.portfolio.id,
          permissionKey: "portfolio.export",
          status: "active",
        },
      ],
    });

    await complianceRepo.saveExport(result);
    await platformEvents.record({
      action: "export.requested",
      resourceType: "exportJobs",
      resourceId: result.job.id,
      after: result,
    });

    return c.json(result, 201);
  });

  api.post("/exports/demo/complete", async (c) => {
    const state = await complianceRepo.listExports(
      runtimeStore.portfolio.tenantId,
    );
    const job = state.jobs.find(
      (item) => item.status === "queued" && item.exportType === "portfolio_pdf",
    );
    if (!job) return c.json({ error: "No queued export job found." }, 404);

    const file = createExportFileArtifact({
      tenantId: runtimeStore.portfolio.tenantId,
      exportJobId: job.id,
      exportType: job.exportType,
      createdByUserId: "admin_1",
      originalFilename: `${job.exportType}-${job.resourceId}.pdf`,
      mimeType: "application/pdf",
      content: JSON.stringify({
        exportJobId: job.id,
        exportType: job.exportType,
        resourceType: job.resourceType,
        resourceId: job.resourceId,
      }),
    });
    const completed = completeExportJob({
      job,
      file,
    });
    await complianceRepo.saveExportJob(completed);
    await platformEvents.record({
      action: "export.completed",
      resourceType: "exportJobs",
      resourceId: completed.id,
      after: { job: completed },
    });

    return c.json({ job: completed });
  });

  api.post("/exports/demo/complete-zip", async (c) => {
    const state = await complianceRepo.listExports(
      runtimeStore.portfolio.tenantId,
    );
    const job = state.jobs.find(
      (item) => item.status === "queued" && item.exportType === "portfolio_zip",
    );
    if (!job) {
      return c.json({ error: "No queued portfolio ZIP export job found." }, 404);
    }

    const file = createExportFileArtifact({
      tenantId: runtimeStore.portfolio.tenantId,
      exportJobId: job.id,
      exportType: job.exportType,
      createdByUserId: "admin_1",
      originalFilename: `${job.exportType}-${job.resourceId}.zip`,
      mimeType: "application/zip",
      content: JSON.stringify({
        exportJobId: job.id,
        exportType: job.exportType,
        resourceType: job.resourceType,
        resourceId: job.resourceId,
        filters: job.filters ?? {},
      }),
    });
    const completed = completeExportJob({
      job,
      file,
    });
    await complianceRepo.saveExportJob(completed);
    await platformEvents.record({
      action: "export.completed",
      resourceType: "exportJobs",
      resourceId: completed.id,
      after: { job: completed },
    });

    return c.json({ job: completed });
  });

  api.post("/exports/demo/complete-csv", async (c) => {
    const state = await complianceRepo.listExports(
      runtimeStore.portfolio.tenantId,
    );
    const job = state.jobs.find(
      (item) => item.status === "queued" && item.exportType === "csv_report",
    );
    if (!job) {
      return c.json({ error: "No queued CSV report export job found." }, 404);
    }

    const content = [
      "export_job_id,export_type,resource_type,resource_id",
      `${job.id},${job.exportType},${job.resourceType},${job.resourceId}`,
    ].join("\n");
    const file = createExportFileArtifact({
      tenantId: runtimeStore.portfolio.tenantId,
      exportJobId: job.id,
      exportType: job.exportType,
      createdByUserId: "admin_1",
      originalFilename: `${job.exportType}-${job.resourceId}.csv`,
      mimeType: "text/csv",
      content,
    });
    const completed = completeExportJob({
      job,
      file,
    });
    await complianceRepo.saveExportJob(completed);
    await platformEvents.record({
      action: "export.completed",
      resourceType: "exportJobs",
      resourceId: completed.id,
      after: { job: completed },
    });

    return c.json({ job: completed });
  });

  api.post("/exports/demo/complete-arcp-pack", async (c) => {
    const state = await complianceRepo.listExports(
      runtimeStore.portfolio.tenantId,
    );
    const job = state.jobs.find(
      (item) => item.status === "queued" && item.exportType === "arcp_pack",
    );
    if (!job) {
      return c.json({ error: "No queued ARCP pack export job found." }, 404);
    }

    const file = createExportFileArtifact({
      tenantId: runtimeStore.portfolio.tenantId,
      exportJobId: job.id,
      exportType: job.exportType,
      createdByUserId: "admin_1",
      originalFilename: `${job.exportType}-${job.resourceId}.json`,
      mimeType: "application/json",
      content: JSON.stringify({
        exportJobId: job.id,
        exportType: job.exportType,
        resourceType: job.resourceType,
        resourceId: job.resourceId,
        filters: job.filters ?? {},
      }),
    });
    const completed = completeExportJob({
      job,
      file,
    });
    await complianceRepo.saveExportJob(completed);
    await platformEvents.record({
      action: "export.completed",
      resourceType: "exportJobs",
      resourceId: completed.id,
      after: { job: completed },
    });

    return c.json({ job: completed });
  });

  api.post("/exports/demo/fail", async (c) => {
    const state = await complianceRepo.listExports(
      runtimeStore.portfolio.tenantId,
    );
    const job = state.jobs.find(
      (item) => item.status === "queued" && item.exportType === "arcp_pack",
    );
    if (!job) return c.json({ error: "No queued export job found." }, 404);

    const failed = failExportJob(job);
    await complianceRepo.saveExportJob(failed);
    await platformEvents.record({
      action: "export.failed",
      resourceType: "exportJobs",
      resourceId: failed.id,
      after: { job: failed },
    });

    return c.json({ job: failed });
  });

  api.post("/exports/demo/retry", async (c) => {
    const state = await complianceRepo.listExports(
      runtimeStore.portfolio.tenantId,
    );
    const job = state.jobs.find((item) => item.status === "failed");
    if (!job) return c.json({ error: "No failed export job found." }, 404);

    const retried = retryExportJob(job);
    await complianceRepo.saveExportJob(retried);
    await platformEvents.record({
      action: "export.retried",
      resourceType: "exportJobs",
      resourceId: retried.id,
      after: { job: retried },
    });

    return c.json({ job: retried });
  });

  api.get("/hospital/case-transfers", async (c) =>
    c.json(
      await integrationRepo.listIntegrationState({
        tenantId: runtimeStore.portfolio.tenantId,
        portfolioId: runtimeStore.portfolio.id,
      }),
    ),
  );

  api.get("/portfolios/:id/imported-cases", async (c) => {
    const state = await integrationRepo.listIntegrationState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
    });

    return c.json({ importedCases: state.importedCases });
  });

  api.post("/portfolios/:id/imported-cases/:activityId/review", async (c) => {
    const state = await integrationRepo.listIntegrationState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
    });
    const imported = state.importedCases.find(
      (item) => item.activity.id === c.req.param("activityId"),
    );

    if (!imported) return c.json({ error: "imported case not found" }, 404);

    let reviewed;
    try {
      reviewed = reviewImportedCaseEvidence(imported, {
        reviewedByUserId: runtimeStore.portfolio.ownerUserId,
      });
    } catch (error) {
      return c.json({ error: (error as Error).message }, 409);
    }

    const saved = await integrationRepo.saveImportedCaseReview({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
      imported: reviewed,
    });
    const activityIndex = runtimeStore.activities.findIndex(
      (activity) => activity.id === saved.activity.id,
    );
    if (activityIndex >= 0) {
      runtimeStore.activities[activityIndex] = saved.activity;
    }

    await platformEvents.record({
      action: "imported_case.trainee_reviewed",
      resourceType: "importedCases",
      resourceId: saved.activity.id,
      after: saved,
    });

    return c.json({ importedCase: saved }, 201);
  });

  api.get("/portfolios/:id/provenance", async (c) => {
    const actorUserId = actorUserIdForProvenance(c.req.query("actorUserId"));
    if (!canReadDemoPortfolioProvenance(actorUserId)) {
      return c.json({ error: "Provenance access denied." }, 403);
    }

    return c.json({
      records: await integrationRepo.listProvenanceRecords({
        tenantId: runtimeStore.portfolio.tenantId,
        portfolioId: runtimeStore.portfolio.id,
      }),
    });
  });

  api.get("/portfolios/:id/activities/:activityId/provenance", async (c) => {
    const actorUserId = actorUserIdForProvenance(c.req.query("actorUserId"));
    if (!canReadDemoPortfolioProvenance(actorUserId)) {
      return c.json({ error: "Provenance access denied." }, 403);
    }

    return c.json({
      records: await integrationRepo.listProvenanceRecords({
        tenantId: runtimeStore.portfolio.tenantId,
        portfolioId: runtimeStore.portfolio.id,
        targetResourceId: c.req.param("activityId"),
      }),
    });
  });

  api.get("/integrations/service-accounts", async (c) =>
    c.json({
      accounts: await integrationRepo.listServiceAccounts({
        integrationConnectionId: demoIntegrationIds.connectionId,
      }),
    }),
  );

  api.get("/integrations/connections", async (c) =>
    c.json({
      connections: await integrationRepo.listIntegrationConnections({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
    }),
  );

  api.get("/integrations/external-identity-links", async (c) =>
    c.json({
      links: await integrationRepo.listExternalIdentityLinks({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
    }),
  );

  api.get("/integrations/data-sharing-agreements", async (c) =>
    c.json({
      agreements: await integrationRepo.listDataSharingAgreements({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
    }),
  );

  api.post("/integrations/data-sharing-agreements", async (c) => {
    const agreement = createDataSharingAgreement({
      tenantId: runtimeStore.portfolio.tenantId,
      sourceOrganisationId: "10000000-0000-0000-0000-000000000002",
      targetOrganisationId: "10000000-0000-0000-0000-000000000003",
      agreementType: "ehr_to_portfolio",
      allowedDataCategories: [
        "deidentified_case_summary",
        "case_date_bucket",
        "learning_points",
      ],
      prohibitedDataCategories: [
        "patient_name",
        "nhs_number",
        "exact_birth_date",
      ],
      effectiveFrom: "2026-01-01",
      metadata: {
        sourceSystem: "hospital_ehr",
        createdByUserId: "admin_1",
      },
    });
    const savedAgreement =
      await integrationRepo.saveDataSharingAgreement(agreement);

    await platformEvents.record({
      action: "data_sharing_agreement.created",
      resourceType: "dataSharingAgreements",
      resourceId: savedAgreement.id,
      after: savedAgreement,
    });

    return c.json({ agreement: savedAgreement }, 201);
  });

  api.post("/integrations/data-sharing-agreements/lms", async (c) => {
    const agreement = createDataSharingAgreement({
      tenantId: runtimeStore.portfolio.tenantId,
      sourceOrganisationId: "10000000-0000-0000-0000-000000000002",
      targetOrganisationId: "10000000-0000-0000-0000-000000000003",
      agreementType: "lms_to_portfolio",
      allowedDataCategories: [
        "teaching_attendance",
        "session_metadata",
        "attendance_status",
      ],
      prohibitedDataCategories: ["patient_name", "clinical_record"],
      effectiveFrom: "2026-01-01",
      metadata: {
        sourceSystem: "demo_lms",
        createdByUserId: "admin_1",
      },
    });
    const savedAgreement =
      await integrationRepo.saveDataSharingAgreement(agreement);

    await platformEvents.record({
      action: "data_sharing_agreement.created",
      resourceType: "dataSharingAgreements",
      resourceId: savedAgreement.id,
      after: savedAgreement,
    });

    return c.json({ agreement: savedAgreement }, 201);
  });

  api.post("/integrations/data-sharing-agreements/hr", async (c) => {
    const agreement = createDataSharingAgreement({
      tenantId: runtimeStore.portfolio.tenantId,
      sourceOrganisationId: "10000000-0000-0000-0000-000000000002",
      targetOrganisationId: "10000000-0000-0000-0000-000000000003",
      agreementType: "hr_to_portfolio",
      allowedDataCategories: [
        "placement_assignment",
        "placement_dates",
        "supervisor_assignment",
      ],
      prohibitedDataCategories: ["payroll", "national_insurance_number"],
      effectiveFrom: "2026-01-01",
      metadata: {
        sourceSystem: "demo_hr",
        createdByUserId: "admin_1",
      },
    });
    const savedAgreement =
      await integrationRepo.saveDataSharingAgreement(agreement);

    await platformEvents.record({
      action: "data_sharing_agreement.created",
      resourceType: "dataSharingAgreements",
      resourceId: savedAgreement.id,
      after: savedAgreement,
    });

    return c.json({ agreement: savedAgreement }, 201);
  });

  api.post(
    "/integrations/data-sharing-agreements/:agreementId/disable",
    async (c) => {
      const agreementId = c.req.param("agreementId");
      const agreement = (
        await integrationRepo.listDataSharingAgreements({
          tenantId: runtimeStore.portfolio.tenantId,
        })
      ).find((item) => item.id === agreementId);

      if (!agreement)
        return c.json({ error: "data sharing agreement not found" }, 404);

      const disabledAt = new Date().toISOString();
      const disabledAgreement = disableDataSharingAgreement(agreement, {
        disabledAt,
      });
      const savedAgreement =
        await integrationRepo.saveDataSharingAgreement(disabledAgreement);
      const revokedCases =
        await integrationRepo.revokeImportedCasesForDataSharingAgreement({
          tenantId: runtimeStore.portfolio.tenantId,
          portfolioId: runtimeStore.portfolio.id,
          agreementId: savedAgreement.id,
          revokedAt: disabledAt,
          reason: "data_sharing_agreement_disabled",
        });

      for (const revokedCase of revokedCases) {
        const activityIndex = runtimeStore.activities.findIndex(
          (activity) => activity.id === revokedCase.activity.id,
        );
        if (activityIndex >= 0) {
          runtimeStore.activities[activityIndex] = revokedCase.activity;
        }
      }

      await platformEvents.record({
        action: "data_sharing_agreement.disabled",
        resourceType: "dataSharingAgreements",
        resourceId: savedAgreement.id,
        after: {
          agreement: savedAgreement,
          revokedImportedCaseIds: revokedCases.map((item) => item.activity.id),
        },
      });

      return c.json({ agreement: savedAgreement, revokedCases }, 201);
    },
  );

  api.post(
    "/integrations/data-sharing-agreements/:agreementId/expire",
    async (c) => {
      const agreementId = c.req.param("agreementId");
      const agreement = (
        await integrationRepo.listDataSharingAgreements({
          tenantId: runtimeStore.portfolio.tenantId,
        })
      ).find((item) => item.id === agreementId);

      if (!agreement)
        return c.json({ error: "data sharing agreement not found" }, 404);

      const expiredOn = "2026-06-30";
      const expiredAgreement = expireDataSharingAgreement(agreement, {
        expiredOn,
        reviewedByUserId: "admin_1",
        reason: "scheduled_lifecycle_review",
      });
      const savedAgreement =
        await integrationRepo.saveDataSharingAgreement(expiredAgreement);
      const revokedCases =
        await integrationRepo.revokeImportedCasesForDataSharingAgreement({
          tenantId: runtimeStore.portfolio.tenantId,
          portfolioId: runtimeStore.portfolio.id,
          agreementId: savedAgreement.id,
          revokedAt: `${expiredOn}T23:59:59.000Z`,
          reason: "data_sharing_agreement_expired",
        });

      for (const revokedCase of revokedCases) {
        const activityIndex = runtimeStore.activities.findIndex(
          (activity) => activity.id === revokedCase.activity.id,
        );
        if (activityIndex >= 0) {
          runtimeStore.activities[activityIndex] = revokedCase.activity;
        }
      }

      await platformEvents.record({
        action: "data_sharing_agreement.expired",
        resourceType: "dataSharingAgreements",
        resourceId: savedAgreement.id,
        after: {
          agreement: savedAgreement,
          revokedImportedCaseIds: revokedCases.map((item) => item.activity.id),
        },
      });

      return c.json({ agreement: savedAgreement, revokedCases }, 201);
    },
  );

  api.post(
    "/integrations/data-sharing-agreements/:agreementId/renew",
    async (c) => {
      const agreementId = c.req.param("agreementId");
      const agreement = (
        await integrationRepo.listDataSharingAgreements({
          tenantId: runtimeStore.portfolio.tenantId,
        })
      ).find((item) => item.id === agreementId);

      if (!agreement)
        return c.json({ error: "data sharing agreement not found" }, 404);

      const renewedAgreement = renewDataSharingAgreement(agreement, {
        effectiveFrom: "2026-07-01",
        effectiveTo: "2027-06-30",
        reviewedByUserId: "admin_1",
        reason: "annual_lifecycle_review",
      });
      const savedAgreement =
        await integrationRepo.saveDataSharingAgreement(renewedAgreement);

      await platformEvents.record({
        action: "data_sharing_agreement.renewed",
        resourceType: "dataSharingAgreements",
        resourceId: savedAgreement.id,
        after: {
          agreement: savedAgreement,
          renewedFromAgreementId: agreement.id,
        },
      });

      return c.json({ agreement: savedAgreement }, 201);
    },
  );

  api.post("/integrations/lms/attendance/import", async (c) => {
    const requiredCategories = [
      "teaching_attendance",
      "session_metadata",
      "attendance_status",
    ];
    const dataSharingAgreement = findActiveDataSharingAgreement(
      await integrationRepo.listDataSharingAgreements({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
      {
        categories: requiredCategories,
        onDate: "2026-06-30",
      },
    );
    if (!dataSharingAgreement) {
      return c.json(
        {
          error: "active LMS data sharing agreement required",
          requiredCategories,
        },
        409,
      );
    }

    const imported = importLmsAttendance({
      portfolio: runtimeStore.portfolio,
      sourceSystem: "demo_lms",
      rawSourceReference: "lms-session-2026-06-24-trainee-1",
      sessionTitle: "Balint group teaching",
      sessionType: "department_teaching",
      scheduledStartAt: "2026-06-24T09:00:00.000Z",
      scheduledEndAt: "2026-06-24T10:30:00.000Z",
      attendanceStatus: "attended",
      recordedByUserId: "admin_1",
      location: "Education centre",
      dataSharingAgreementId: dataSharingAgreement.id,
    });
    const savedImport = await integrationRepo.saveLmsAttendanceImport(imported);
    runtimeStore.activities.unshift(savedImport.activity);

    const startedRun = createIntegrationSyncRun({
      integrationConnectionId: demoIntegrationIds.lmsConnectionId,
      syncType: "teaching_attendance",
      metadata: {
        sourceSystem: "demo_lms",
        requestedByUserId: "admin_1",
      },
    });
    const completedRun = completeIntegrationSyncRun(startedRun, {
      recordsProcessed: 1,
      recordsFailed: 0,
    });
    const savedRun = await integrationRepo.saveSyncRun(completedRun);

    await platformEvents.record({
      action: "lms_attendance.imported",
      resourceType: "lmsAttendanceImports",
      resourceId: savedImport.activity.id,
      after: { import: savedImport, syncRun: savedRun },
    });

    return c.json({ import: savedImport, syncRun: savedRun }, 201);
  });

  api.post("/integrations/hr/placements/import", async (c) => {
    const requiredCategories = [
      "placement_assignment",
      "placement_dates",
      "supervisor_assignment",
    ];
    const dataSharingAgreement = findActiveDataSharingAgreement(
      await integrationRepo.listDataSharingAgreements({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
      {
        categories: requiredCategories,
        onDate: "2026-06-30",
      },
    );
    if (!dataSharingAgreement) {
      return c.json(
        {
          error: "active HR data sharing agreement required",
          requiredCategories,
        },
        409,
      );
    }

    const imported = importHrPlacement({
      portfolio: runtimeStore.portfolio,
      sourceSystem: "demo_hr",
      rawSourceReference: "hr-placement-2026-08-general-adult",
      placementTitle: "General adult psychiatry placement",
      specialty: "General adult psychiatry",
      placementType: "hospital",
      startsOn: "2026-08-05",
      endsOn: "2027-02-03",
      ltftPercent: 100,
      supervisorUserId: "supervisor_1",
      educationalSupervisorUserId: "supervisor_1",
      organisationId: "10000000-0000-0000-0000-000000000002",
      dataSharingAgreementId: dataSharingAgreement.id,
    });
    const savedImport = await integrationRepo.saveHrPlacementImport(imported);

    const startedRun = createIntegrationSyncRun({
      integrationConnectionId: demoIntegrationIds.hrConnectionId,
      syncType: "placements",
      metadata: {
        sourceSystem: "demo_hr",
        requestedByUserId: "admin_1",
      },
    });
    const completedRun = completeIntegrationSyncRun(startedRun, {
      recordsProcessed: 1,
      recordsFailed: 0,
    });
    const savedRun = await integrationRepo.saveSyncRun(completedRun);

    await platformEvents.record({
      action: "hr_placement.imported",
      resourceType: "hrPlacementImports",
      resourceId: savedImport.placement.id,
      after: { import: savedImport, syncRun: savedRun },
    });

    return c.json({ import: savedImport, syncRun: savedRun }, 201);
  });

  api.post("/integrations/identity-provider/connections", async (c) => {
    const connection = {
      ...createIntegrationConnection({
        tenantId: runtimeStore.portfolio.tenantId,
        organisationId: "10000000-0000-0000-0000-000000000002",
        connectionType: "identity_provider",
        vendorName: "Demo College OIDC",
        protocol: "oidc",
        baseUrl: "https://idp.example.invalid",
        config: {
          issuer: "https://idp.example.invalid",
          scopes: ["openid", "profile", "email"],
          subjectClaim: "sub",
          emailClaim: "email",
        },
        createdByUserId: "admin_1",
        metadata: {
          sourceSystem: "demo_idp",
          createdByUserId: "admin_1",
        },
      }),
      id: demoIntegrationIds.identityProviderConnectionId,
    };
    const savedConnection =
      await integrationRepo.saveIntegrationConnection(connection);

    await platformEvents.record({
      action: "identity_provider_connection.created",
      resourceType: "integrationConnections",
      resourceId: savedConnection.id,
      after: savedConnection,
    });

    return c.json({ connection: savedConnection }, 201);
  });

  api.post("/integrations/identity-provider/links", async (c) => {
    const connection = (
      await integrationRepo.listIntegrationConnections({
        tenantId: runtimeStore.portfolio.tenantId,
        connectionType: "identity_provider",
      })
    ).find((item) => item.status === "active");
    if (!connection) {
      return c.json(
        { error: "active identity provider connection required" },
        409,
      );
    }

    const link = createExternalIdentityLink({
      tenantId: runtimeStore.portfolio.tenantId,
      userId: runtimeStore.portfolio.ownerUserId,
      integrationConnectionId: connection.id,
      externalUserId: "oidc-sub-trainee-1",
      externalIdentifierType: "oidc_sub",
      externalIdentifierValue: "oidc-sub-trainee-1",
      verifiedAt: "2026-06-30T12:00:00.000Z",
      metadata: {
        sourceSystem: "demo_idp",
        issuer: connection.config.issuer,
        email: "trainee_1@example.com",
        matchedBy: "primary_email",
      },
    });
    const savedLink = await integrationRepo.saveExternalIdentityLink(link);

    await platformEvents.record({
      action: "identity_provider_link.verified",
      resourceType: "externalIdentityLinks",
      resourceId: savedLink.id,
      after: savedLink,
    });

    return c.json({ link: savedLink }, 201);
  });

  api.post("/integrations/identity-provider/sync", async (c) => {
    const connection = (
      await integrationRepo.listIntegrationConnections({
        tenantId: runtimeStore.portfolio.tenantId,
        connectionType: "identity_provider",
      })
    ).find((item) => item.status === "active");
    if (!connection) {
      return c.json(
        { error: "active identity provider connection required" },
        409,
      );
    }

    const startedRun = createIntegrationSyncRun({
      integrationConnectionId: connection.id,
      syncType: "users",
      metadata: {
        sourceSystem: "demo_idp",
        requestedByUserId: "admin_1",
      },
    });
    const completedRun = completeIntegrationSyncRun(startedRun, {
      recordsProcessed: 1,
      recordsFailed: 0,
    });
    const savedRun = await integrationRepo.saveSyncRun(completedRun);

    await platformEvents.record({
      action: "identity_provider_sync.completed",
      resourceType: "integrationSyncRuns",
      resourceId: savedRun.id,
      after: savedRun,
    });

    return c.json({ syncRun: savedRun }, 201);
  });

  api.post("/integrations/smart/connections", async (c) => {
    const connection = {
      ...createIntegrationConnection({
        tenantId: runtimeStore.portfolio.tenantId,
        organisationId: "10000000-0000-0000-0000-000000000002",
        connectionType: "ehr",
        vendorName: "Demo SMART EHR",
        protocol: "smart_on_fhir",
        baseUrl: "https://fhir.example.invalid",
        config: {
          issuer: "https://ehr.example.invalid",
          authorizationEndpoint: "https://ehr.example.invalid/authorize",
          tokenEndpoint: "https://ehr.example.invalid/token",
          fhirBaseUrl: "https://fhir.example.invalid",
          clientId: "demo-smart-client",
          redirectUri:
            "https://portfolio.example.invalid/api/v1/integrations/smart/callback",
          scopes: [
            "launch",
            "openid",
            "fhirUser",
            "patient/*.read",
            "DocumentReference.read",
            "Provenance.read",
          ],
        },
        createdByUserId: "hospital_1",
        metadata: {
          sourceSystem: "demo_smart_ehr",
          patientRecordCopyingAllowed: false,
        },
      }),
      id: demoIntegrationIds.smartConnectionId,
    };
    const savedConnection =
      await integrationRepo.saveIntegrationConnection(connection);

    await platformEvents.record({
      action: "smart_connection.created",
      resourceType: "integrationConnections",
      resourceId: savedConnection.id,
      after: savedConnection,
    });

    return c.json({ connection: savedConnection }, 201);
  });

  api.post("/integrations/smart/launch", async (c) => {
    const connection = (
      await integrationRepo.listIntegrationConnections({
        tenantId: runtimeStore.portfolio.tenantId,
        connectionType: "ehr",
      })
    ).find(
      (item) => item.protocol === "smart_on_fhir" && item.status === "active",
    );
    if (!connection) {
      return c.json({ error: "active SMART-on-FHIR connection required" }, 409);
    }

    const session = createSmartLaunchSession({
      connection,
      portfolio: runtimeStore.portfolio,
      userId: runtimeStore.portfolio.ownerUserId,
      launchContext: "launch-demo-case-1",
      metadata: {
        initiatedByUserId: "hospital_1",
        workflow: "provider_launch",
      },
    });
    const savedSession = await integrationRepo.saveSmartLaunchSession(session);

    await platformEvents.record({
      action: "smart_launch.started",
      resourceType: "smartLaunchSessions",
      resourceId: savedSession.id,
      after: savedSession,
    });

    return c.json({ session: savedSession }, 201);
  });

  api.post("/integrations/smart/callback", async (c) => {
    const state = await integrationRepo.listIntegrationState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
    });
    const session = state.smartLaunchSessions.find(
      (item) => item.status === "launch_started",
    );
    if (!session) {
      return c.json({ error: "started SMART launch session required" }, 409);
    }

    const authorizedSession = authorizeSmartLaunch(session, {
      authorizationCode: "smart-demo-code",
      authorizedAt: "2026-06-30T12:02:00.000Z",
    });
    const savedSession =
      await integrationRepo.saveSmartLaunchSession(authorizedSession);

    await platformEvents.record({
      action: "smart_launch.authorized",
      resourceType: "smartLaunchSessions",
      resourceId: savedSession.id,
      after: savedSession,
    });

    return c.json({ session: savedSession }, 201);
  });

  api.post("/integrations/smart/source-resource-reference", async (c) => {
    const state = await integrationRepo.listIntegrationState({
      tenantId: runtimeStore.portfolio.tenantId,
      portfolioId: runtimeStore.portfolio.id,
    });
    const session = state.smartLaunchSessions.find(
      (item) => item.status === "authorized",
    );
    if (!session) {
      return c.json({ error: "authorized SMART launch session required" }, 409);
    }

    const transfer = createCaseTransferRequest({
      portfolio: runtimeStore.portfolio,
      sourceSystem: "smart_on_fhir",
      rawSourceCaseReference: "FHIR-DocumentReference/doc-demo-1",
    });
    const savedTransfer = await integrationRepo.saveCaseTransferRequest({
      transfer,
      requestedByUserId: "hospital_1",
      integrationConnectionId: session.integrationConnectionId,
    });
    const reference = createSmartSourceResourceReference({
      caseTransferRequestId: savedTransfer.id,
      resourceType: "FHIR_DocumentReference",
      externalResourceId: "DocumentReference/doc-demo-1",
      resourceVersion: "v1",
      resourceTimestamp: "2026-06-30T12:05:00.000Z",
      metadata: {
        smartLaunchSessionId: session.id,
        provenanceResource: "Provenance/prov-demo-1",
        fhirUser: "Practitioner/demo",
        documentReferenceStatus: "current",
      },
    });
    const savedReference =
      await integrationRepo.saveSourceResourceReference(reference);

    await platformEvents.record({
      action: "smart_source_resource_reference.captured",
      resourceType: "sourceResourceReferences",
      resourceId: savedReference.id,
      after: { transfer: savedTransfer, reference: savedReference },
    });

    return c.json({ transfer: savedTransfer, reference: savedReference }, 201);
  });

  api.post("/integrations/external-identity-links", async (c) => {
    const link = createExternalIdentityLink({
      tenantId: runtimeStore.portfolio.tenantId,
      userId: runtimeStore.portfolio.ownerUserId,
      integrationConnectionId: demoIntegrationIds.connectionId,
      externalUserId: "hospital-patient-demo-001",
      externalIdentifierType: "hospital_patient_hash",
      externalIdentifierValue: "hp-demo-001",
      metadata: {
        sourceSystem: "hospital_ehr",
        createdByUserId: "admin_1",
      },
    });
    const savedLink = await integrationRepo.saveExternalIdentityLink(link);

    await platformEvents.record({
      action: "external_identity_link.created",
      resourceType: "externalIdentityLinks",
      resourceId: savedLink.id,
      after: savedLink,
    });

    return c.json({ link: savedLink }, 201);
  });

  api.post(
    "/integrations/external-identity-links/:linkId/verify",
    async (c) => {
      const linkId = c.req.param("linkId");
      const link = (
        await integrationRepo.listExternalIdentityLinks({
          tenantId: runtimeStore.portfolio.tenantId,
        })
      ).find((item) => item.id === linkId);

      if (!link)
        return c.json({ error: "external identity link not found" }, 404);

      const verifiedLink = verifyExternalIdentityLink(link, {});
      const savedLink =
        await integrationRepo.saveExternalIdentityLink(verifiedLink);

      await platformEvents.record({
        action: "external_identity_link.verified",
        resourceType: "externalIdentityLinks",
        resourceId: savedLink.id,
        after: savedLink,
      });

      return c.json({ link: savedLink }, 201);
    },
  );

  api.post("/integrations/service-accounts", async (c) => {
    const account = createIntegrationServiceAccount({
      integrationConnectionId: demoIntegrationIds.connectionId,
      name: "Hospital FHIR service account",
      externalClientId: "hospital-fhir-demo-client",
      scopes: [
        "patient/*.read",
        "observation/*.read",
        "documentreference/*.read",
      ],
      metadata: {
        vendorName: "Demo Hospital EHR",
        protocol: "fhir",
        createdByUserId: "admin_1",
      },
    });
    const savedAccount = await integrationRepo.saveServiceAccount(account);

    await platformEvents.record({
      action: "integration_service_account.created",
      resourceType: "integrationServiceAccounts",
      resourceId: savedAccount.id,
      after: savedAccount,
    });

    return c.json({ account: savedAccount }, 201);
  });

  api.post("/integrations/service-accounts/:accountId/rotate", async (c) => {
    const accountId = c.req.param("accountId");
    const account = (
      await integrationRepo.listServiceAccounts({
        integrationConnectionId: demoIntegrationIds.connectionId,
      })
    ).find((item) => item.id === accountId);

    if (!account) return c.json({ error: "service account not found" }, 404);

    const rotatedAccount = rotateIntegrationServiceAccount(account, {});
    const savedAccount =
      await integrationRepo.saveServiceAccount(rotatedAccount);

    await platformEvents.record({
      action: "integration_service_account.rotated",
      resourceType: "integrationServiceAccounts",
      resourceId: savedAccount.id,
      after: savedAccount,
    });

    return c.json({ account: savedAccount }, 201);
  });

  api.get("/mcp/management", async (c) =>
    c.json(
      await integrationRepo.listMcpManagementState({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
    ),
  );

  api.post("/mcp/clients", async (c) => {
    const existing = await integrationRepo.listMcpManagementState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const existingClient = existing.clients.find(
      (client) => client.name === "Hospital case import agent",
    );
    if (existingClient) return c.json({ client: existingClient }, 200);

    const client = createMcpClient({
      tenantId: runtimeStore.portfolio.tenantId,
      name: "Hospital case import agent",
      clientType: "service_account",
      ownerUserId: "hospital_1",
      allowedScopes: ["portfolio.update", "portfolio.provenance.read"],
      metadata: {
        createdByUserId: "admin_1",
        sourceSystem: "hospital_ehr",
        dataAccessMode: "deidentified_only",
      },
    });
    const savedClient = await integrationRepo.saveMcpClient(client);

    await platformEvents.record({
      action: "mcp_client.created",
      resourceType: "mcpClients",
      resourceId: savedClient.id,
      after: savedClient,
    });

    return c.json({ client: savedClient }, 201);
  });

  api.post("/mcp/clients/:clientId/disable", async (c) => {
    const client = (
      await integrationRepo.listMcpManagementState({
        tenantId: runtimeStore.portfolio.tenantId,
      })
    ).clients.find((item) => item.id === c.req.param("clientId"));

    if (!client) return c.json({ error: "mcp client not found" }, 404);

    const disabledClient = disableMcpClient(client, {});
    const savedClient = await integrationRepo.saveMcpClient(disabledClient);

    await platformEvents.record({
      action: "mcp_client.disabled",
      resourceType: "mcpClients",
      resourceId: savedClient.id,
      after: savedClient,
    });

    return c.json({ client: savedClient }, 201);
  });

  api.post("/mcp/tools", async (c) => {
    const existing = await integrationRepo.listMcpManagementState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const existingTool = existing.tools.find(
      (tool) => tool.toolName === "import_deidentified_case",
    );
    if (existingTool) return c.json({ tool: existingTool }, 200);

    const tool = createMcpToolDefinition({
      tenantId: runtimeStore.portfolio.tenantId,
      toolName: "import_deidentified_case",
      description: "Import a de-identified hospital case into a portfolio.",
      riskLevel: "high",
      requiresHumanApproval: true,
      inputSchema: {
        type: "object",
        required: ["portfolioId", "sourceCaseReferenceHash"],
      },
      outputSchema: {
        type: "object",
        required: ["activityId", "provenanceId"],
      },
      metadata: {
        createdByUserId: "admin_1",
        patientIdentifiersAllowed: false,
      },
    });
    const savedTool = await integrationRepo.saveMcpToolDefinition(tool);

    await platformEvents.record({
      action: "mcp_tool.created",
      resourceType: "mcpToolDefinitions",
      resourceId: savedTool.id,
      after: savedTool,
    });

    return c.json({ tool: savedTool }, 201);
  });

  api.post("/mcp/tools/:toolId/disable", async (c) => {
    const tool = (
      await integrationRepo.listMcpManagementState({
        tenantId: runtimeStore.portfolio.tenantId,
      })
    ).tools.find((item) => item.id === c.req.param("toolId"));

    if (!tool) return c.json({ error: "mcp tool not found" }, 404);

    const disabledTool = disableMcpToolDefinition(tool, {});
    const savedTool = await integrationRepo.saveMcpToolDefinition(disabledTool);

    await platformEvents.record({
      action: "mcp_tool.disabled",
      resourceType: "mcpToolDefinitions",
      resourceId: savedTool.id,
      after: savedTool,
    });

    return c.json({ tool: savedTool }, 201);
  });

  api.post("/mcp/tool-permissions", async (c) => {
    const state = await integrationRepo.listMcpManagementState({
      tenantId: runtimeStore.portfolio.tenantId,
    });
    const client = state.clients.find(
      (item) => item.name === "Hospital case import agent",
    );
    const tool = state.tools.find(
      (item) => item.toolName === "import_deidentified_case",
    );
    if (!client || !tool) {
      return c.json({ error: "mcp client and tool are required" }, 409);
    }

    const existingPermission = state.permissions.find(
      (permission) =>
        permission.mcpClientId === client.id &&
        permission.mcpToolDefinitionId === tool.id &&
        permission.permissionKey === "portfolio.update",
    );
    if (existingPermission)
      return c.json({ permission: existingPermission }, 200);

    const permission = createMcpToolPermission({
      tenantId: runtimeStore.portfolio.tenantId,
      client,
      tool,
      permissionKey: "portfolio.update",
      scopeType: "portfolio",
      scopeId: runtimeStore.portfolio.id,
      metadata: {
        grantedByUserId: "admin_1",
        humanApprovalRequired: tool.requiresHumanApproval,
      },
    });
    const savedPermission =
      await integrationRepo.saveMcpToolPermission(permission);

    await platformEvents.record({
      action: "mcp_tool_permission.created",
      resourceType: "mcpToolPermissions",
      resourceId: savedPermission.id,
      after: savedPermission,
    });

    return c.json({ permission: savedPermission }, 201);
  });

  api.get("/integrations/governance-audit", async (c) => {
    const tenantId = runtimeStore.portfolio.tenantId;
    const portfolioId = runtimeStore.portfolio.id;
    const [integrationState, mcpState, webhookEvents, provenanceRecords] =
      await Promise.all([
        integrationRepo.listIntegrationState({
          tenantId,
          portfolioId,
        }),
        integrationRepo.listMcpManagementState({ tenantId }),
        integrationRepo.listWebhookEvents(),
        integrationRepo.listProvenanceRecords({
          tenantId,
          portfolioId,
        }),
      ]);

    const revokedImportedCases = integrationState.importedCases.filter(
      (item) =>
        item.activity.body.dataSharingAgreementStatus === "disabled" ||
        Boolean(item.activity.body.revokedAt),
    );
    const rawIdentifierRecords = provenanceRecords.filter(
      (record) =>
        record.metadata.rawPatientIdentifiersStored === true ||
        record.provenance.rawPatientIdentifiersStored === true,
    );
    const failedSyncRuns = integrationState.syncRuns.filter(
      (run) => run.status === "failed" || run.recordsFailed > 0,
    );
    const failedWebhookEvents = webhookEvents.filter(
      (event) => event.processingStatus === "failed",
    );
    const highRiskMcpTools = mcpState.tools.filter(
      (tool) => tool.riskLevel === "high" || tool.riskLevel === "restricted",
    );
    const activeHighRiskToolsWithoutApproval = highRiskMcpTools.filter(
      (tool) => tool.status === "active" && !tool.requiresHumanApproval,
    );

    const summary = {
      integrationConnections: integrationState.integrationConnections.length,
      activeConnections: integrationState.integrationConnections.filter(
        (connection) => connection.status === "active",
      ).length,
      dataSharingAgreements: integrationState.dataSharingAgreements.length,
      activeDataSharingAgreements:
        integrationState.dataSharingAgreements.filter(
          (agreement) => agreement.status === "active",
        ).length,
      revokedImportedCases: revokedImportedCases.length,
      provenanceRecords: provenanceRecords.length,
      rawIdentifierRecords: rawIdentifierRecords.length,
      webhookEvents: webhookEvents.length,
      failedWebhookEvents: failedWebhookEvents.length,
      syncRuns: integrationState.syncRuns.length,
      failedSyncRuns: failedSyncRuns.length,
      mcpClients: mcpState.clients.length,
      activeMcpClients: mcpState.clients.filter(
        (client) => client.status === "active",
      ).length,
      mcpTools: mcpState.tools.length,
      highRiskMcpTools: highRiskMcpTools.length,
      mcpToolPermissions: mcpState.permissions.length,
      mcpApprovalRequests: integrationState.mcpInvocations.filter(
        (invocation) => invocation.humanApprovalRequired,
      ).length,
      securityEvents: runtimeStore.securityEvents.length,
    };

    const findings = [
      {
        key: "active_data_sharing",
        severity:
          summary.activeDataSharingAgreements > 0 ? "info" : "warning",
        message:
          summary.activeDataSharingAgreements > 0
            ? "Active data sharing agreements are available for governed imports."
            : "No active data sharing agreement is available for governed imports.",
        resourceType: "dataSharingAgreement",
      },
      {
        key: "raw_identifier_storage_clear",
        severity: summary.rawIdentifierRecords === 0 ? "info" : "critical",
        message:
          summary.rawIdentifierRecords === 0
            ? "No provenance record reports raw patient identifier storage."
            : "At least one provenance record reports raw patient identifier storage.",
        resourceType: "provenanceRecord",
      },
      {
        key: "mcp_high_risk_approval",
        severity:
          activeHighRiskToolsWithoutApproval.length === 0 ? "info" : "critical",
        message:
          activeHighRiskToolsWithoutApproval.length === 0
            ? "High risk MCP tools require human approval."
            : "An active high risk MCP tool does not require human approval.",
        resourceType: "mcpToolDefinition",
      },
      {
        key: "sync_failures",
        severity: summary.failedSyncRuns === 0 ? "info" : "warning",
        message:
          summary.failedSyncRuns === 0
            ? "Integration sync runs have no recorded failures."
            : "One or more integration sync runs recorded failures.",
        resourceType: "integrationSyncRun",
      },
      {
        key: "webhook_failures",
        severity: summary.failedWebhookEvents === 0 ? "info" : "warning",
        message:
          summary.failedWebhookEvents === 0
            ? "Webhook intake has no failed events."
            : "Webhook intake has failed events that need review.",
        resourceType: "webhookEvent",
      },
      {
        key: "revoked_imports",
        severity: summary.revokedImportedCases === 0 ? "info" : "warning",
        message:
          summary.revokedImportedCases === 0
            ? "No imported cases are currently revoked by agreement controls."
            : "Imported cases have been revoked by agreement controls.",
        resourceType: "importedCase",
      },
    ];

    await securityEventRepo.save(
      createSecurityEvent({
        tenantId,
        userId: "admin_1",
        eventType: "suspicious_access",
        severity: "low",
        metadata: {
          source: "integration_governance_audit_dashboard",
          resourceType: "governance_dashboard",
          resourceId: "integration-governance-audit",
          summary,
          findingKeys: findings.map((finding) => finding.key),
        },
        ipAddress: "127.0.0.1",
        userAgent: "e-portfolio-runtime",
      }),
    );
    await platformEvents.record({
      action: "integration_governance_audit.viewed",
      resourceType: "integrationGovernanceAudit",
      resourceId: portfolioId,
      after: { summary, findings },
    });

    return c.json({
      summary: {
        ...summary,
        securityEvents: runtimeStore.securityEvents.length,
      },
      findings,
      dataSharingAgreements: integrationState.dataSharingAgreements,
      provenanceRecords,
      syncRuns: integrationState.syncRuns,
      webhookEvents,
      mcp: {
        clients: mcpState.clients,
        tools: mcpState.tools,
        permissions: mcpState.permissions,
        invocations: integrationState.mcpInvocations,
      },
      securityEvents:
        (await securityEventRepo.listForTenant(tenantId))?.slice(0, 10) ?? [],
    });
  });

  api.post("/hospital/sync-runs", async (c) => {
    const startedRun = createIntegrationSyncRun({
      integrationConnectionId: demoIntegrationIds.connectionId,
      syncType: "hospital_cases",
      metadata: {
        sourceSystem: "hospital_ehr",
        requestedByUserId: "hospital_1",
      },
    });
    const completedRun = completeIntegrationSyncRun(startedRun, {
      recordsProcessed: Math.max(1, runtimeStore.importedCases.length),
      recordsFailed: 0,
    });

    const savedRun = await integrationRepo.saveSyncRun(completedRun);
    await platformEvents.record({
      action: "integration_sync.completed",
      resourceType: "integrationSyncRuns",
      resourceId: savedRun.id,
      after: savedRun,
    });

    return c.json({ run: savedRun }, 201);
  });

  api.post("/hospital/case-transfers/import", async (c) => {
    const requiredCategories = [
      "deidentified_case_summary",
      "case_date_bucket",
      "learning_points",
    ];
    const dataSharingAgreement = findActiveDataSharingAgreement(
      await integrationRepo.listDataSharingAgreements({
        tenantId: runtimeStore.portfolio.tenantId,
      }),
      {
        categories: requiredCategories,
        onDate: "2026-06-30",
      },
    );
    if (!dataSharingAgreement) {
      return c.json(
        {
          error: "active data sharing agreement required",
          requiredCategories,
        },
        409,
      );
    }

    const transfer = createCaseTransferRequest({
      portfolio: runtimeStore.portfolio,
      sourceSystem: "hospital_ehr",
      rawSourceCaseReference: "patient-123",
    });
    const excludedIdentifiers = ["name", "nhs_number", "exact_date"];
    const caseDateBucket = "2026-Q2";
    const imported = importApprovedCase({
      request: transfer,
      summary: buildDeidentifiedCaseSummary({
        request: transfer,
        educationalSummary:
          "Adult outpatient assessment with de-identified learning points.",
        caseDateBucket,
        excludedIdentifiers,
      }),
      approvedByUserId: "supervisor_1",
    });
    const importedWithAgreement = {
      ...imported,
      activity: {
        ...imported.activity,
        body: {
          ...imported.activity.body,
          dataSharingAgreementId: dataSharingAgreement.id,
          dataSharingAgreementStatus: "active",
        },
      },
    };

    await integrationRepo.saveImportedCase({
      transfer,
      imported: importedWithAgreement,
      approvedByUserId: "supervisor_1",
      excludedIdentifiers,
      caseDateBucket,
    });
    runtimeStore.activities.unshift(importedWithAgreement.activity);
    await platformEvents.record({
      action: "case_transfer.imported",
      resourceType: "importedCases",
      resourceId: importedWithAgreement.activity.id,
      after: importedWithAgreement,
    });

    return c.json(importedWithAgreement, 201);
  });

  api.post("/mcp/invocations", async (c) => {
    const userId = "hospital_1";
    const invocation = invokeMcpTool({
      userId,
      tool: {
        id: "import_deidentified_case",
        name: "import_deidentified_case",
        riskLevel: "high",
        requiresHumanApproval: true,
        permissionKey: "portfolio.update",
      },
      resourceType: "portfolio",
      resourceId: runtimeStore.portfolio.id,
      bindings: [],
      grants: [],
    });

    await integrationRepo.saveMcpInvocation({
      tenantId: runtimeStore.portfolio.tenantId,
      userId,
      resourceType: "portfolio",
      resourceId: runtimeStore.portfolio.id,
      invocation,
    });
    await platformEvents.record({
      action: "mcp_invocation.requested",
      resourceType: "mcpInvocations",
      resourceId: runtimeStore.portfolio.id,
      after: { invocation },
    });

    return c.json({ invocation }, 201);
  });

  api.get("/runtime-state", async (c) => c.json(await platformEvents.counts()));
  api.get("/security-events", async (c) => {
    await securityEventRepo.save(
      createSecurityEvent({
        tenantId: runtimeStore.portfolio.tenantId,
        userId: "admin_1",
        eventType: "suspicious_access",
        severity: "medium",
        metadata: {
          source: "data_access_audit_dashboard",
          resourceType: "governance_dashboard",
          resourceId: "data-access-audit",
        },
        ipAddress: "127.0.0.1",
        userAgent: "e-portfolio-runtime",
      }),
    );

    return c.json({
      securityEvents:
        (await securityEventRepo.listForTenant(
          runtimeStore.portfolio.tenantId,
        )) ?? [],
    });
  });
  api.get("/work-queues", (c) => c.json(runtimeWorklists()));
  api.get("/work-queues/:role/:id", (c) => {
    const role = c.req.param("role");
    if (!isRoleKey(role)) return c.json({ error: "role not found" }, 404);

    const detail = createWorklistDetail({
      worklists: runtimeWorklists(),
      role,
      rowId: c.req.param("id"),
    });

    return detail
      ? c.json({ detail })
      : c.json({ error: "work item not found" }, 404);
  });
}

function runtimeWorklists() {
  return createRoleWorklists({
    assessmentRequests: runtimeStore.assessmentRequests,
    reviewRequests: runtimeStore.reviewRequests,
    supervisorReports: runtimeStore.supervisorReports,
    msfReports: runtimeStore.msfReports,
    arcpEvents: runtimeStore.arcpEvents,
    aiSuggestions: runtimeStore.aiSuggestions,
    exportJobs: runtimeStore.exportJobs,
    importedCases: runtimeStore.importedCases,
    mcpInvocations: runtimeStore.mcpInvocations,
  });
}

async function submitPatientFeedbackToken(
  token: string,
  answerMetadata: Record<string, unknown> = {},
) {
  const collection = await msfRepo.findPatientFeedbackCollectionByTokenHash(
    hashMsfToken(token),
  );
  if (!collection) return null;
  if (collection.cycle.status !== "collecting") {
    return { error: "Patient feedback collection is closed.", status: 409 };
  }
  if (collection.nomination.status === "cancelled") {
    return { error: "Patient feedback token has been cancelled.", status: 409 };
  }
  if (
    collection.nomination.expiresAt &&
    Date.parse(collection.nomination.expiresAt) < Date.now()
  ) {
    return { error: "Patient feedback token has expired.", status: 410 };
  }

  try {
    const formSubmissionId = randomUUID();
    const response = submitMsfResponse({
      cycle: collection.cycle,
      nomination: collection.nomination,
      token,
      formSubmissionId,
    });
    await msfRepo.saveResponse({
      tenantId: runtimeStore.portfolio.tenantId,
      cycle: collection.cycle,
      nomination: collection.nomination,
      response,
      answerMetadata,
    });
    await platformEvents.record({
      action: "patient_feedback.submitted",
      resourceType: "patientFeedbackResponses",
      resourceId: response.id,
      after: { response },
    });

    const responses = [...collection.responses, response];
    const responseFormSubmissionIds = [
      ...collection.responseFormSubmissionIds,
      formSubmissionId,
    ];
    const responseAnswerMetadata = [
      ...collection.responseAnswerMetadata,
      answerMetadata,
    ];
    if (responses.length < collection.cycle.minimumResponseCount) {
      return { response };
    }

    const nominations = runtimeStore.patientFeedbackNominations.filter(
      (item) => item.msfCycleId === collection.cycle.id,
    );
    const report = releaseMsfReport({
      portfolio: runtimeStore.portfolio,
      releasedByUserId: collection.cycle.openedByUserId,
      report: {
        ...generateMsfReport({
          cycle: collection.cycle,
          responses,
        }),
        narrativeSummary: patientFeedbackReportSummary(
          responses.length,
          responseAnswerMetadata,
        ),
      },
    });
    const releaseEvents = createMsfReportReleaseEvents(
      report,
      collection.cycle.openedByUserId,
    );
    collection.cycle.status = "released";

    await msfRepo.saveReleasedReport({
      tenantId: runtimeStore.portfolio.tenantId,
      cycle: collection.cycle,
      nominations:
        nominations.length > 0 ? nominations : [collection.nomination],
      responses,
      responseFormSubmissionIds,
      report,
      releaseEvents,
    });
    await platformEvents.record({
      action: "patient_feedback.released",
      resourceType: "patientFeedbackReports",
      resourceId: report.id,
      after: { report },
    });

    return { response, report };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "MSF response has already been submitted."
    ) {
      return {
        error: "Patient feedback response has already been submitted.",
        status: 409,
      };
    }
  }

  return null;
}

function patientFeedbackReportSummary(
  responseCount: number,
  metadata: readonly Record<string, unknown>[],
) {
  const ratings = metadata
    .map((item) => Number(item.communicationRating))
    .filter((rating) => Number.isFinite(rating));
  const comments = metadata
    .map((item) =>
      typeof item.comment === "string" ? item.comment.trim() : "",
    )
    .filter(Boolean);
  const parts = [`${responseCount} anonymous responses included.`];

  if (ratings.length > 0) {
    const average =
      ratings.reduce((total, rating) => total + rating, 0) / ratings.length;
    parts.push(`Average communication rating: ${average.toFixed(1)}/5.`);
  }
  if (comments.length > 0) {
    parts.push(`Anonymised comments: ${comments.join("; ")}`);
  }

  return parts.join(" ");
}

async function parsePatientFeedbackAnswers(c: {
  req: { json(): Promise<unknown> };
}) {
  const body = (await c.req.json().catch(() => ({}))) as {
    communicationRating?: unknown;
    comment?: unknown;
  };
  if (body.communicationRating === undefined && body.comment === undefined) {
    return { metadata: {} };
  }

  const rating = Number(body.communicationRating);
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Patient feedback rating must be between 1 and 5." };
  }

  return {
    metadata: {
      communicationRating: rating,
      comment,
    },
  };
}

function patientFeedbackNominationView(nomination: {
  id: string;
  nominatedByUserId?: string;
  raterUserId?: string;
  raterEmail?: string;
  raterName?: string;
  raterRoleLabel?: string;
  raterPhone?: string;
  raterGroup: string;
  status: string;
  invitedAt?: Date;
  respondedAt?: Date;
  expiresAt?: string;
}) {
  return {
    id: nomination.id,
    nominatedByUserId: nomination.nominatedByUserId,
    raterUserId: nomination.raterUserId,
    raterEmail: nomination.raterEmail,
    raterName: nomination.raterName,
    raterRoleLabel: nomination.raterRoleLabel,
    raterPhone: nomination.raterPhone,
    raterGroup: nomination.raterGroup,
    status: nomination.status,
    invitedAt: nomination.invitedAt?.toISOString(),
    respondedAt: nomination.respondedAt?.toISOString(),
    expiresAt: nomination.expiresAt,
  };
}

function parsePatientFeedbackContacts(
  value: unknown,
): { email: string; name?: string; phone?: string }[] | { error: string } {
  if (value === undefined) {
    return [
      { email: "patient-1@example.com", phone: "+447700900001" },
      { email: "patient-2@example.com", phone: "+447700900002" },
    ];
  }
  if (!Array.isArray(value) || value.length < 2) {
    return { error: "At least two patient feedback contacts are required." };
  }

  const contacts = value.map((item) => {
    const contact = parsePatientFeedbackContact(item);
    return "error" in contact ? { email: "" } : contact;
  });
  if (contacts.some((contact) => !contact.email.includes("@"))) {
    return { error: "Patient feedback contact email is invalid." };
  }

  return contacts;
}

function parsePatientFeedbackContact(
  value: unknown,
): { email: string; name?: string; phone?: string } | { error: string } {
  const contact = value as {
    email?: unknown;
    name?: unknown;
    phone?: unknown;
  };
  const parsed = {
    email: typeof contact.email === "string" ? contact.email.trim() : "",
    name: typeof contact.name === "string" ? contact.name.trim() : undefined,
    phone: typeof contact.phone === "string" ? contact.phone.trim() : undefined,
  };
  if (!parsed.email.includes("@")) {
    return { error: "Patient feedback contact email is invalid." };
  }

  return parsed;
}

function latestArcpRuntimeState() {
  const event = runtimeStore.arcpEvents.at(-1);
  return {
    event,
    outcome: event
      ? runtimeStore.arcpOutcomes.find((item) => item.arcpEventId === event.id)
      : undefined,
  };
}

function createReleasedArcpShortcut() {
  const event = scheduleArcp({
    portfolio: runtimeStore.portfolio,
    reviewDate: new Date("2026-08-01T09:00:00Z"),
    reviewPeriodStart: new Date("2025-08-01T00:00:00Z"),
    reviewPeriodEnd: new Date("2026-07-31T23:59:59Z"),
  });
  const submitted = recordOutcome({
    event,
    outcomeCode: "1",
    outcomeLabel: "Satisfactory progress",
  });
  const signed = signOutcome(submitted.event, submitted.outcome);

  return {
    ...releaseOutcome(signed.event, signed.outcome),
    signatureHash: signed.signatureHash,
  };
}

function submittedActivityIds() {
  return runtimeStore.activities
    .filter((activity) => activity.submissionStatus !== "draft")
    .map((activity) => activity.id);
}

function demoPortfolioId(id: string) {
  return id === "demo" ? runtimeStore.portfolio.id : id;
}

function demoProgrammeId(id: string) {
  return id === "demo" ? (runtimeStore.portfolio.programmeId ?? id) : id;
}

function demoOrganisationId(id: string) {
  return id === "demo" ? "10000000-0000-0000-0000-000000000002" : id;
}

async function portfolioDashboardMetrics() {
  return {
    activities: runtimeStore.activities.length,
    assessmentRequests: runtimeStore.assessmentRequests.length,
    reviewRequests: runtimeStore.reviewRequests.length,
    supervisorReports: runtimeStore.supervisorReports.length,
    msfReports: runtimeStore.msfReports.length,
    arcpEvents: runtimeStore.arcpEvents.length,
    arcpOutcomes: runtimeStore.arcpOutcomes.length,
    exportJobs: runtimeStore.exportJobs.length,
    aiSuggestions: runtimeStore.aiSuggestions.length,
    importedCases: runtimeStore.importedCases.length,
    mcpInvocations: runtimeStore.mcpInvocations.length,
    workflowTasks: runtimeStore.tasks.length,
    ...(await reportingDashboardMetricBundle()),
  };
}

async function programmeDashboardMetrics() {
  return {
    arcpEvents: runtimeStore.arcpEvents.length,
    arcpOutcomes: runtimeStore.arcpOutcomes.length,
    ...(await reportingDashboardMetricBundle()),
    releasedOutcomes: runtimeStore.arcpOutcomes.filter(
      (outcome) => outcome.status === "released",
    ).length,
    appeals: runtimeStore.arcpAppeals.length,
    actionItems: runtimeStore.arcpActionItems.length,
    preparationChecks: runtimeStore.arcpPreparationChecks.length,
    readinessWarnings: runtimeStore.arcpPreparationChecks.filter(
      (check) => check.checkStatus === "warning",
    ).length,
    supervisorReports: runtimeStore.supervisorReports.length,
    msfReports: runtimeStore.msfReports.length,
    workflowTasks: runtimeStore.tasks.length,
  };
}

async function organisationDashboardMetrics() {
  return {
    programmes: runtimeStore.portfolio.programmeId ? 1 : 0,
    activePortfolios: 1,
    ...(await reportingDashboardMetricBundle()),
    activities: runtimeStore.activities.length,
    assessmentRequests: runtimeStore.assessmentRequests.length,
    supervisorReports: runtimeStore.supervisorReports.length,
    msfReports: runtimeStore.msfReports.length,
    arcpEvents: runtimeStore.arcpEvents.length,
    exportJobs: runtimeStore.exportJobs.length,
    importedCases: runtimeStore.importedCases.length,
    workflowEvents: runtimeStore.workflowEvents.length,
    workflowTasks: runtimeStore.tasks.length,
  };
}

async function reportingDashboardMetricBundle() {
  const { dataAccessAudit, aiUsageAcceptance } =
    await reportingSnapshotGovernanceMetrics();

  return {
    traineesByArcpReadiness: arcpReadinessDistribution(),
    missingEsrPsr: missingEsrPsrMetrics(),
    missingMsf: missingMsfMetrics(),
    wpbaCounts: wpbaCountsByTypeAndLevel(),
    curriculumCoverageGaps: curriculumCoverageGapMetrics(),
    supervisorWorkload: supervisorWorkloadMetrics(),
    assessorResponseTimes: assessorResponseTimeMetrics(),
    placementQualitySignals: placementQualitySignalMetrics(),
    certificateExpiry: certificateExpiryMetrics(),
    ltftProgression: ltftProgressionMetrics(),
    outcomeDistribution: outcomeDistributionMetrics(),
    appealsFollowUp: appealsFollowUpMetrics(),
    dataAccessAudit,
    aiUsageAcceptance,
  };
}

async function reportingSnapshotGovernanceMetrics() {
  const [aiGovernance, securityEvents] = await Promise.all([
    aiRepo.listGovernance(runtimeStore.portfolio.id),
    securityEventRepo.listForTenant(runtimeStore.portfolio.tenantId),
  ]);

  return {
    dataAccessAudit: dataAccessAuditMetrics(aiGovernance, securityEvents),
    aiUsageAcceptance: aiUsageAcceptanceMetrics(aiGovernance),
  };
}

function dataAccessAuditMetrics(
  aiGovernance: Awaited<ReturnType<typeof aiRepo.listGovernance>>,
  securityEvents: Awaited<ReturnType<typeof securityEventRepo.listForTenant>>,
) {
  return {
    exportJobs: runtimeStore.exportJobs.length,
    exportAuditEvents: runtimeStore.auditEvents.length,
    aiAuditEvents: aiGovernance.auditEvents.length,
    aiAuditReadEvents: aiGovernance.auditReadEvents.length,
    securityEvents: securityEvents?.length ?? 0,
    workflowEvents: runtimeStore.workflowEvents.length,
    notificationDeliveryEvents: runtimeStore.workflowEvents.filter(
      (event) => event.workflowKey === "notification_delivery",
    ).length,
    mcpInvocations: runtimeStore.mcpInvocations.length,
  };
}

function aiUsageAcceptanceMetrics(
  aiGovernance: Awaited<ReturnType<typeof aiRepo.listGovernance>>,
) {
  const acceptedSuggestions = aiGovernance.suggestions.filter(
    (suggestion) => suggestion.status === "accepted",
  ).length;
  const rejectedSuggestions = aiGovernance.suggestions.filter(
    (suggestion) => suggestion.status === "rejected",
  ).length;
  const reviewedSuggestions = acceptedSuggestions + rejectedSuggestions;
  const totalUsageCost = aiGovernance.usageLedger.reduce(
    (total, usage) => total + Number(usage.estimatedCost),
    0,
  );

  return {
    suggestions: aiGovernance.suggestions.length,
    pendingSuggestions: aiGovernance.suggestions.filter(
      (suggestion) => suggestion.status === "pending",
    ).length,
    acceptedSuggestions,
    rejectedSuggestions,
    editedSuggestions: aiGovernance.suggestions.filter(
      (suggestion) => suggestion.status === "edited",
    ).length,
    reviewedSuggestions,
    acceptanceRatePercent:
      reviewedSuggestions === 0
        ? 0
        : Math.round((acceptedSuggestions / reviewedSuggestions) * 100),
    usageLedgerRows: aiGovernance.usageLedger.length,
    billableUsageRows: aiGovernance.usageLedger.filter(
      (usage) => usage.billable,
    ).length,
    totalTokens: aiGovernance.usageLedger.reduce(
      (total, usage) => total + usage.tokenCount,
      0,
    ),
    estimatedCost: Number(totalUsageCost.toFixed(4)),
    modelRuns: aiGovernance.modelRuns.length,
    auditEvents: aiGovernance.auditEvents.length,
    acceptanceAuditEvents: aiGovernance.auditEvents.filter(
      (event) => event.action === "ai_accept",
    ).length,
    rejectionAuditEvents: aiGovernance.auditEvents.filter(
      (event) => event.action === "ai_reject",
    ).length,
  };
}

function appealsFollowUpMetrics() {
  return {
    totalAppeals: runtimeStore.arcpAppeals.length,
    submittedAppeals: runtimeStore.arcpAppeals.filter(
      (appeal) => appeal.status === "submitted",
    ).length,
    resolvedAppeals: runtimeStore.arcpAppeals.filter((appeal) =>
      Boolean(appeal.resolvedAt),
    ).length,
    upheldAppeals: runtimeStore.arcpAppeals.filter(
      (appeal) => appeal.status === "upheld",
    ).length,
    actionItems: runtimeStore.arcpActionItems.length,
    openActionItems: runtimeStore.arcpActionItems.filter(
      (item) => item.status === "open",
    ).length,
    completedActionItems: runtimeStore.arcpActionItems.filter(
      (item) => item.status === "complete",
    ).length,
  };
}

function outcomeDistributionMetrics() {
  const byCode: Record<string, number> = {};
  const byStatus: Record<string, number> = {};

  for (const outcome of runtimeStore.arcpOutcomes) {
    byCode[outcome.outcomeCode] = (byCode[outcome.outcomeCode] ?? 0) + 1;
    byStatus[outcome.status] = (byStatus[outcome.status] ?? 0) + 1;
  }

  return {
    totalOutcomes: runtimeStore.arcpOutcomes.length,
    releasedOutcomes: runtimeStore.arcpOutcomes.filter(
      (outcome) => outcome.status === "released",
    ).length,
    acknowledgedOutcomes: runtimeStore.arcpOutcomes.filter((outcome) =>
      runtimeStore.arcpEvents.some(
        (event) =>
          event.id === outcome.arcpEventId && event.status === "acknowledged",
      ),
    ).length,
    outcome1: byCode["1"] ?? 0,
    byCode,
    byStatus,
  };
}

function ltftProgressionMetrics() {
  const records = runtimeStore.trainingTimeRecords;
  const ltftRecords = records.filter((record) => record.recordType === "ltft");

  return {
    totalTrainingTimeRecords: records.length,
    ltftRecords: ltftRecords.length,
    activeLtftRecords: ltftRecords.filter(
      (record) => record.status === "active",
    ).length,
    averageTrainingPercentage: averageMetric(
      ltftRecords.map((record) => record.percentage),
    ),
    adjustedProgressionRecords: records.filter(
      (record) => record.percentage !== 100,
    ).length,
  };
}

function certificateExpiryMetrics() {
  const now = new Date();
  const expiringWindowDays = 365;
  const records = runtimeStore.certificationRecords;
  const verified = records.filter(
    (record) => record.verificationStatus === "verified",
  );

  return {
    totalCertificates: records.length,
    verifiedCertificates: verified.length,
    expiredCertificates: records.filter(
      (record) =>
        record.verificationStatus === "expired" ||
        isPastDate(record.expiresOn, now),
    ).length,
    expiringWithin365Days: records.filter((record) =>
      isWithinDays(record.expiresOn, now, expiringWindowDays),
    ).length,
    missingRequiredCertificates: Math.max(
      0,
      runtimeStore.mandatoryEvidenceItems.length - verified.length,
    ),
  };
}

function isPastDate(value: string | undefined, now: Date) {
  return Boolean(value && new Date(`${value}T00:00:00Z`) < now);
}

function isWithinDays(value: string | undefined, now: Date, days: number) {
  if (!value) return false;
  const expiresAt = new Date(`${value}T00:00:00Z`);
  const diffDays = Math.ceil(
    (expiresAt.getTime() - now.getTime()) / 86_400_000,
  );
  return diffDays >= 0 && diffDays <= days;
}

function placementQualitySignalMetrics() {
  const msfReports = runtimeStore.msfReports.filter(
    (report) => report.msfType !== "patient_feedback",
  ).length;
  const patientFeedbackReports = runtimeStore.msfReports.filter(
    (report) => report.msfType === "patient_feedback",
  ).length;
  const openActionItems = runtimeStore.arcpActionItems.filter(
    (item) => item.status === "open",
  ).length;

  return {
    evidenceItems: runtimeStore.activities.length,
    reviewRequests: runtimeStore.reviewRequests.length,
    supervisorReports: runtimeStore.supervisorReports.length,
    msfReports,
    patientFeedbackReports,
    openActionItems,
    qualitySignalCount:
      runtimeStore.activities.length +
      runtimeStore.supervisorReports.length +
      msfReports +
      patientFeedbackReports,
  };
}

function assessorResponseTimeMetrics() {
  const submitted = runtimeStore.assessmentRequests.filter(
    (request) => request.status === "submitted",
  );
  const responseDays = submitted
    .map((request) => {
      const submission = runtimeStore.formSubmissions.find(
        (item) => item.id === request.submittedFormSubmissionId,
      );
      if (!submission?.submittedAt) return undefined;
      const daysBeforeExpiry = Math.max(
        0,
        Math.round(
          (request.expiresAt.getTime() - submission.submittedAt.getTime()) /
            86_400_000,
        ),
      );
      return {
        estimatedResponseDays: Math.max(0, 7 - daysBeforeExpiry),
        daysBeforeExpiry,
      };
    })
    .filter(
      (
        item,
      ): item is { estimatedResponseDays: number; daysBeforeExpiry: number } =>
        Boolean(item),
    );

  return {
    submittedAssessments: submitted.length,
    pendingAssessments: runtimeStore.assessmentRequests.filter((request) =>
      ["sent", "opened", "in_progress"].includes(request.status),
    ).length,
    averageEstimatedResponseDays: averageMetric(
      responseDays.map((item) => item.estimatedResponseDays),
    ),
    averageDaysBeforeExpiry: averageMetric(
      responseDays.map((item) => item.daysBeforeExpiry),
    ),
  };
}

function averageMetric(values: number[]) {
  if (values.length === 0) return 0;
  return (
    Math.round(
      (values.reduce((total, value) => total + value, 0) / values.length) * 10,
    ) / 10
  );
}

function supervisorWorkloadMetrics() {
  return {
    reviewRequests: runtimeStore.reviewRequests.length,
    submittedReports: runtimeStore.supervisorReports.filter(
      (report) => report.status === "submitted",
    ).length,
    releasedReports: runtimeStore.supervisorReports.filter(
      (report) => report.status === "released",
    ).length,
    supervisorWorklistRows: runtimeWorklists().supervisor.length,
    openTasks: runtimeStore.tasks.filter((task) => task.status === "open")
      .length,
    overdueTasks: runtimeStore.tasks.filter((task) => task.status === "overdue")
      .length,
  };
}

function curriculumCoverageGapMetrics() {
  const requiredNodeIds = ["hlo1", "gpc2"];
  const submitted = runtimeStore.activities.filter(
    (activity) => activity.submissionStatus !== "draft",
  );
  const mappedNodeIds = [
    ...new Set(submitted.flatMap((activity) => activity.curriculumNodeIds)),
  ].sort();
  const missingNodeIds = requiredNodeIds.filter(
    (nodeId) => !mappedNodeIds.includes(nodeId),
  );

  return {
    submittedActivities: submitted.length,
    mappedSubmittedActivities: submitted.filter(
      (activity) => activity.curriculumNodeIds.length > 0,
    ).length,
    mappedNodeCount: mappedNodeIds.length,
    requiredNodeCount: requiredNodeIds.length,
    gapCount: missingNodeIds.length,
    missingNodeIds: missingNodeIds.join(",") || "none",
  };
}

function wpbaCountsByTypeAndLevel() {
  const counts: Record<string, Record<string, number>> = {};
  const add = (assessmentTypeId: string) => {
    const typeKey =
      assessmentTypeId === demoAssessmentIds.assessmentTypeId
        ? "mini_cex"
        : assessmentTypeId;
    counts[typeKey] = counts[typeKey] ?? {};
    counts[typeKey].unspecified = (counts[typeKey].unspecified ?? 0) + 1;
  };

  for (const request of runtimeStore.assessmentRequests) {
    add(request.assessmentTypeId);
  }

  return {
    totalRequests: runtimeStore.assessmentRequests.length,
    submittedRequests: runtimeStore.assessmentRequests.filter(
      (request) => request.status === "submitted",
    ).length,
    pendingRequests: runtimeStore.assessmentRequests.filter((request) =>
      ["sent", "opened"].includes(request.status),
    ).length,
    byTypeAndLevel: counts,
  };
}

function missingMsfMetrics() {
  const releasedRequiredMsf = runtimeStore.msfReports.filter(
    (report) =>
      report.msfType !== "patient_feedback" &&
      report.releaseStatus === "released_to_trainee",
  ).length;
  const releasedPatientFeedback = runtimeStore.msfReports.filter(
    (report) =>
      report.msfType === "patient_feedback" &&
      report.releaseStatus === "released_to_trainee",
  ).length;

  return {
    releasedRequiredMsf,
    missingRequiredMsf: Math.max(0, 1 - releasedRequiredMsf),
    releasedPatientFeedback,
    missingPatientFeedback: Math.max(0, 1 - releasedPatientFeedback),
    totalMissing:
      Math.max(0, 1 - releasedRequiredMsf) +
      Math.max(0, 1 - releasedPatientFeedback),
  };
}

function missingEsrPsrMetrics() {
  const submittedEsr = runtimeStore.supervisorReports.filter(
    (report) =>
      report.reportType === "educational_supervisor_report" &&
      ["submitted", "signed", "released"].includes(report.status),
  ).length;
  const submittedPsr = runtimeStore.supervisorReports.filter(
    (report) =>
      report.reportType === "psychiatric_supervision_report" &&
      ["submitted", "signed", "released"].includes(report.status),
  ).length;

  return {
    requestedEsr: runtimeStore.reviewRequests.filter(
      (request) => request.reviewType === "esr",
    ).length,
    submittedEsr,
    missingEsr: Math.max(0, 1 - submittedEsr),
    requestedPsr: runtimeStore.reviewRequests.filter(
      (request) => request.reviewType === "psr",
    ).length,
    submittedPsr,
    missingPsr: Math.max(0, 1 - submittedPsr),
    totalMissing: Math.max(0, 1 - submittedEsr) + Math.max(0, 1 - submittedPsr),
  };
}

function arcpReadinessDistribution() {
  const statuses = runtimeStore.arcpPreparationChecks.map(
    (check) => check.checkStatus,
  );
  const hasBlocking = statuses.includes("fail");
  const hasWarning = statuses.includes("warning");

  return {
    ready: statuses.length > 0 && !hasBlocking && !hasWarning ? 1 : 0,
    warnings: hasWarning && !hasBlocking ? 1 : 0,
    blocking: hasBlocking ? 1 : 0,
    notStarted: statuses.length === 0 ? 1 : 0,
  };
}

async function generateDemoDashboardSnapshots() {
  const [organisationMetrics, programmeMetrics, portfolioMetrics] =
    await Promise.all([
      organisationDashboardMetrics(),
      programmeDashboardMetrics(),
      portfolioDashboardMetrics(),
    ]);

  const [organisation, programme, portfolio] = await Promise.all([
    reportingRepo.saveOrganisationSnapshot(
      createOrganisationDashboardSnapshot({
        tenantId: runtimeStore.portfolio.tenantId,
        organisationId: demoOrganisationId("demo"),
        metrics: organisationMetrics,
      }),
    ),
    reportingRepo.saveProgrammeSnapshot(
      createProgrammeDashboardSnapshot({
        tenantId: runtimeStore.portfolio.tenantId,
        programmeId: demoProgrammeId("demo"),
        metrics: programmeMetrics,
      }),
    ),
    reportingRepo.savePortfolioSnapshot(
      createPortfolioDashboardSnapshot({
        portfolioId: demoPortfolioId("demo"),
        metrics: portfolioMetrics,
      }),
    ),
  ]);

  return { organisation, programme, portfolio };
}

function createMsfReportReleaseEvents(report: MsfReport, actorUserId: string) {
  return [
    createMsfReleaseEvent({
      report,
      eventType: "generated",
      actorUserId,
      eventAt: report.generatedAt,
      metadata: {
        responseCount: report.responseCount,
        releaseStatus: report.releaseStatus,
      },
    }),
    createMsfReleaseEvent({
      report,
      eventType: "released",
      actorUserId,
      eventAt: report.releasedAt ?? new Date(),
      metadata: {
        responseCount: report.responseCount,
        releaseStatus: report.releaseStatus,
      },
    }),
  ];
}

function isRoleKey(value: string): value is RoleKey {
  return (
    value === "supervisor" ||
    value === "reviewer" ||
    value === "admin" ||
    value === "hospital"
  );
}

function parseSupervisorRole(value: unknown) {
  return value === "clinical_supervisor" ||
    value === "educational_supervisor" ||
    value === "mentor" ||
    value === "appraiser" ||
    value === "tpd"
    ? value
    : "clinical_supervisor";
}

function isRequirementProgressEvidenceActivity(activity: Activity) {
  return ["submitted", "verified", "locked"].includes(activity.submissionStatus);
}

function isFormCurriculumMappingStatus(
  value: unknown,
): value is "suggested" | "accepted" | "rejected" | "verified" | "retired" {
  return (
    value === "suggested" ||
    value === "accepted" ||
    value === "rejected" ||
    value === "verified" ||
    value === "retired"
  );
}

function notificationChannelKey(notification: {
  notificationType: string;
  resourceType?: string;
  resourceId?: string;
  channel: string;
}) {
  return `${notification.notificationType}:${notification.resourceType}:${notification.resourceId}:${notification.channel}`;
}
