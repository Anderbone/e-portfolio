import { createRequire } from "node:module";
import { app } from "../app/api/src/index.js";

const portfolioResponse = await app.request("/api/v1/portfolios/demo");
const portfolioBody = (await portfolioResponse.json()) as {
  portfolio?: { id: string };
};
if (!portfolioBody.portfolio?.id) {
  throw new Error("API smoke did not read the demo portfolio.");
}
const runtimePortfolioId = portfolioBody.portfolio.id;
const runtimeOrganisationId = "10000000-0000-0000-0000-000000000002";
const runtimeIpAddress = "127.0.0.1";
const runtimeUserAgent = "e-portfolio-runtime";

const listedActivityTemplates = (await (
  await app.request("/api/v1/activity-templates")
).json()) as {
  activityTemplates?: { name: string; activityType: string; status: string }[];
  activityTemplateVersions?: {
    versionLabel: string;
    publicationStatus: string;
    schema?: { fields?: string[] };
  }[];
  activityTemplateVisibilityRules?: {
    roleKey: string;
    canCreate: boolean;
    canMapToCurriculum: boolean;
  }[];
};
if (
  !listedActivityTemplates.activityTemplates?.some(
    (template) =>
      template.name === "Case Log" &&
      template.activityType === "case_log" &&
      template.status === "active",
  ) ||
  !listedActivityTemplates.activityTemplateVersions?.some(
    (version) =>
      version.versionLabel === "2026 case log" &&
      version.publicationStatus === "published" &&
      version.schema?.fields?.includes("deidentifiedConfirmed"),
  ) ||
  !listedActivityTemplates.activityTemplateVisibilityRules?.some(
    (rule) =>
      rule.roleKey === "trainee" &&
      rule.canCreate === true &&
      rule.canMapToCurriculum === true,
  )
) {
  throw new Error("API smoke did not list activity templates.");
}

const createdActivityTemplate = (await (
  await app.request("/api/v1/activity-templates/structured-reflection", {
    method: "POST",
  })
).json()) as {
  activityTemplate?: { name: string; activityType: string; status: string };
  activityTemplateVersion?: {
    versionLabel: string;
    publicationStatus: string;
    schema?: { fields?: string[] };
  };
  visibilityRules?: { roleKey: string; canCreate: boolean; canComment: boolean }[];
};
if (
  createdActivityTemplate.activityTemplate?.name !== "Structured Reflection" ||
  createdActivityTemplate.activityTemplate.activityType !== "reflection" ||
  createdActivityTemplate.activityTemplate.status !== "active" ||
  createdActivityTemplate.activityTemplateVersion?.versionLabel !==
    "2027 structured reflection" ||
  createdActivityTemplate.activityTemplateVersion.publicationStatus !== "published" ||
  !createdActivityTemplate.activityTemplateVersion.schema?.fields?.includes(
    "learningNeed",
  ) ||
  !createdActivityTemplate.visibilityRules?.some(
    (rule) => rule.roleKey === "educational_supervisor" && rule.canComment,
  )
) {
  throw new Error("API smoke did not publish structured reflection template.");
}

const listedPortfolioTypes = (await (
  await app.request("/api/v1/portfolio-types")
).json()) as {
  portfolioTypes?: { name: string; ownerRoleKey: string; status: string }[];
  portfolioTypeVersions?: {
    versionLabel: string;
    publicationStatus: string;
  }[];
};
if (
  !listedPortfolioTypes.portfolioTypes?.some(
    (portfolioType) =>
      portfolioType.name === "Psychiatry Trainee" &&
      portfolioType.ownerRoleKey === "trainee" &&
      portfolioType.status === "active",
  ) ||
  !listedPortfolioTypes.portfolioTypeVersions?.some(
    (version) =>
      version.versionLabel === "2026 default layout" &&
      version.publicationStatus === "published",
  )
) {
  throw new Error("API smoke did not list portfolio types and versions.");
}

const createdPortfolioTypeVersion = (await (
  await app.request("/api/v1/portfolio-types/psychiatry-trainee-review-layout", {
    method: "POST",
  })
).json()) as {
  version?: {
    versionLabel: string;
    publicationStatus: string;
    defaultFolderRules?: { requireReviewPeriodForPlacementFolders?: boolean };
  };
};
if (
  createdPortfolioTypeVersion.version?.versionLabel !== "2027 review layout" ||
  createdPortfolioTypeVersion.version.publicationStatus !== "published" ||
  createdPortfolioTypeVersion.version.defaultFolderRules
    ?.requireReviewPeriodForPlacementFolders !== true
) {
  throw new Error("API smoke did not publish portfolio type review layout.");
}

const listedPortfolioSettings = (await (
  await app.request("/api/v1/portfolios/demo/settings")
).json()) as {
  settings?: {
    allowExternalAssessors: boolean;
    requireAiRedactionBeforeSubmit: boolean;
    requireSupervisorAttestationForCaseImport: boolean;
  };
};
if (
  listedPortfolioSettings.settings?.allowExternalAssessors !== true ||
  listedPortfolioSettings.settings.requireAiRedactionBeforeSubmit !== false ||
  listedPortfolioSettings.settings.requireSupervisorAttestationForCaseImport !== true
) {
  throw new Error("API smoke did not list default portfolio settings.");
}

const strictPortfolioSettings = (await (
  await app.request("/api/v1/portfolios/demo/settings/strict-submission", {
    method: "POST",
  })
).json()) as {
  settings?: {
    allowExternalAssessors: boolean;
    requireAiRedactionBeforeSubmit: boolean;
    requireSupervisorAttestationForCaseImport: boolean;
    settings?: { submissionGovernanceProfile?: string };
  };
};
if (
  strictPortfolioSettings.settings?.allowExternalAssessors !== false ||
  strictPortfolioSettings.settings.requireAiRedactionBeforeSubmit !== true ||
  strictPortfolioSettings.settings.requireSupervisorAttestationForCaseImport !==
    true ||
  strictPortfolioSettings.settings.settings?.submissionGovernanceProfile !==
    "strict"
) {
  throw new Error("API smoke did not enable strict portfolio settings.");
}

const listedCareerHistory = (await (
  await app.request("/api/v1/portfolios/demo/career-history")
).json()) as {
  careerEntries?: {
    title: string;
    entryType: string;
    ltftPercent: number;
    status: string;
    verifiedByUserId?: string;
  }[];
};
if (
  !listedCareerHistory.careerEntries?.some(
    (entry) =>
      entry.title === "CT1 general adult psychiatry post" &&
      entry.entryType === "training_post" &&
      entry.ltftPercent === 100 &&
      entry.status === "active" &&
      entry.verifiedByUserId === "admin_1",
  )
) {
  throw new Error("API smoke did not list seeded career history.");
}

const createdCareerEntry = (await (
  await app.request("/api/v1/portfolios/demo/career-history/training-post", {
    method: "POST",
  })
).json()) as {
  careerEntry?: {
    title: string;
    entryType: string;
    ltftPercent: number;
    status: string;
    verifiedByUserId?: string;
  };
};
if (
  createdCareerEntry.careerEntry?.title !==
    "CT1 liaison psychiatry training post" ||
  createdCareerEntry.careerEntry.entryType !== "training_post" ||
  createdCareerEntry.careerEntry.ltftPercent !== 80 ||
  createdCareerEntry.careerEntry.status !== "active" ||
  createdCareerEntry.careerEntry.verifiedByUserId !== "admin_1"
) {
  throw new Error("API smoke did not create career history training post.");
}

const listedFolderReviewSetup = (await (
  await app.request("/api/v1/portfolios/demo/folder-review-setup")
).json()) as {
  trainingStages?: { code: string; title: string; status: string }[];
  portfolioFolders?: { name: string; folderType: string; status: string }[];
  reviewPeriods?: { name: string; reviewType: string; lockStatus: string }[];
};
if (
  !listedFolderReviewSetup.trainingStages?.some(
    (stage) =>
      stage.code === "CT1" &&
      stage.title === "Core Training Year 1" &&
      stage.status === "active",
  ) ||
  !listedFolderReviewSetup.portfolioFolders?.some(
    (folder) =>
      folder.name === "General adult psychiatry placement folder" &&
      folder.folderType === "placement" &&
      folder.status === "active",
  ) ||
  !listedFolderReviewSetup.reviewPeriods?.some(
    (period) =>
      period.name === "General adult placement review" &&
      period.reviewType === "placement" &&
      period.lockStatus === "open",
  )
) {
  throw new Error("API smoke did not list folder review setup.");
}

const createdFolderReviewSetup = (await (
  await app.request(
    "/api/v1/portfolios/demo/folder-review-setup/liaison-placement",
    { method: "POST" },
  )
).json()) as {
  trainingStage?: { code: string; status: string };
  portfolioFolder?: { name: string; folderType: string; status: string };
  reviewPeriod?: { name: string; reviewType: string; lockStatus: string };
};
if (
  createdFolderReviewSetup.trainingStage?.code !== "CT1" ||
  createdFolderReviewSetup.trainingStage.status !== "active" ||
  createdFolderReviewSetup.portfolioFolder?.name !==
    "Liaison psychiatry placement folder" ||
  createdFolderReviewSetup.portfolioFolder.folderType !== "placement" ||
  createdFolderReviewSetup.portfolioFolder.status !== "active" ||
  createdFolderReviewSetup.reviewPeriod?.name !== "Liaison placement review" ||
  createdFolderReviewSetup.reviewPeriod.reviewType !== "placement" ||
  createdFolderReviewSetup.reviewPeriod.lockStatus !== "open"
) {
  throw new Error("API smoke did not create folder review setup.");
}

const webhook = await app.request("/api/v1/webhooks/hospital", {
  method: "POST",
  body: JSON.stringify({
    eventType: "hospital.case.available",
    externalEventId: "api_smoke_hospital_event_1",
    caseReference: "case-123",
  }),
  headers: { "content-type": "application/json" },
});
const webhookBody = (await webhook.json()) as {
  event?: {
    eventType?: string;
    externalEventId?: string;
    processingStatus?: string;
    payloadHash?: string;
  };
};
if (
  webhook.status !== 201 ||
  webhookBody.event?.eventType !== "hospital.case.available" ||
  webhookBody.event.externalEventId !== "api_smoke_hospital_event_1" ||
  webhookBody.event.processingStatus !== "received" ||
  webhookBody.event.payloadHash?.length !== 64
) {
  throw new Error("API smoke did not record hospital webhook event.");
}
const duplicateWebhook = await app.request("/api/v1/webhooks/hospital", {
  method: "POST",
  body: JSON.stringify({
    eventType: "hospital.case.available",
    externalEventId: "api_smoke_hospital_event_1",
    caseReference: "case-123",
  }),
  headers: { "content-type": "application/json" },
});
const duplicateWebhookBody = (await duplicateWebhook.json()) as {
  event?: { processingStatus?: string };
};
if (
  duplicateWebhook.status !== 200 ||
  duplicateWebhookBody.event?.processingStatus !== "duplicate"
) {
  throw new Error("API smoke did not mark duplicate hospital webhook event.");
}

const evidence = await app.request("/api/v1/portfolios/demo/activities", {
  method: "POST",
  body: JSON.stringify({
    title: "Observed outpatient assessment",
    summary: "De-identified case note",
    context: {
      date: "2026-06-18",
      detail: "Outpatient clinic",
    },
    caseLog: {
      caseDatePrecision: "day",
      specialty: "General adult psychiatry",
      patientAgeBand: "18-25",
      diagnosisCategory: "Mood disorder",
      procedureCategory: "Risk assessment",
      traineeRole: "supervised_primary",
      deidentifiedConfirmed: true,
    },
    curriculumNodeId: "hlo1",
  }),
  headers: { "content-type": "application/json" },
});
const evidenceBody = (await evidence.json()) as {
  activity: {
    id: string;
    title: string;
    activityType?: string;
    activityTemplateVersionId?: string;
    folderId?: string;
    trainingStageId?: string;
    reviewPeriodId?: string;
    placementId?: string;
    occurredOn?: string;
    visibility?: string;
    sourceType?: string;
    tagIds?: string[];
    redactionStatus?: string;
    body?: Record<string, unknown>;
  };
};
if (
  evidence.status !== 201 ||
  !evidenceBody.activity?.id ||
  evidenceBody.activity.activityType !== "case_log" ||
  !evidenceBody.activity.activityTemplateVersionId ||
  !evidenceBody.activity.folderId ||
  !evidenceBody.activity.trainingStageId ||
  !evidenceBody.activity.reviewPeriodId ||
  !evidenceBody.activity.placementId ||
  evidenceBody.activity.occurredOn !== "2026-06-18" ||
  evidenceBody.activity.sourceType !== "manual" ||
  evidenceBody.activity.visibility !== "supervisor_visible" ||
  !evidenceBody.activity.tagIds?.includes("case_log") ||
  evidenceBody.activity.body?.caseDate !== "2026-06-18" ||
  evidenceBody.activity.body.setting !== "Outpatient clinic" ||
  evidenceBody.activity.body.specialty !== "General adult psychiatry" ||
  evidenceBody.activity.body.patientAgeBand !== "18-25" ||
  evidenceBody.activity.body.diagnosisCategory !== "Mood disorder" ||
  evidenceBody.activity.body.procedureCategory !== "Risk assessment" ||
  evidenceBody.activity.body.traineeRole !== "supervised_primary" ||
  evidenceBody.activity.body.deidentifiedConfirmed !== true
) {
  throw new Error(`Evidence create failed: ${evidence.status}`);
}
await expectStatus(
  app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/supervisor-attestation`,
    {
      method: "POST",
      body: JSON.stringify({
        attestedByUserId: "supervisor_without_relationship",
        note: "This should be rejected.",
      }),
      headers: { "content-type": "application/json" },
    },
  ),
  403,
);
const supervisorAttestation = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/supervisor-attestation`,
  {
    method: "POST",
    body: JSON.stringify({
      attestedByUserId: "supervisor_1",
      note: "Case authenticity attested without patient identifiers.",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(supervisorAttestation), 201);
const supervisorAttestationBody = (await supervisorAttestation.json()) as {
  check?: {
    caseLogActivityId?: string;
    checkType?: string;
    result?: string;
    checkedByUserId?: string;
    findings?: Record<string, unknown>;
  };
};
if (
  supervisorAttestationBody.check?.caseLogActivityId !==
    evidenceBody.activity.id ||
  supervisorAttestationBody.check.checkType !== "supervisor_attestation" ||
  supervisorAttestationBody.check.result !== "approved" ||
  supervisorAttestationBody.check.checkedByUserId !== "supervisor_1" ||
  supervisorAttestationBody.check.findings?.note !==
    "Case authenticity attested without patient identifiers."
) {
  throw new Error("API smoke did not create supervisor case log attestation.");
}
const activityComment = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/comments`,
  {
    method: "POST",
    body: JSON.stringify({
      commentText: "  Supervisor noted follow-up learning.  ",
      visibility: "supervisor_visible",
    }),
    headers: { "content-type": "application/json" },
  },
);
const activityCommentBody = (await activityComment.json()) as {
  comment?: {
    id?: string;
    activityId?: string;
    commentText?: string;
    visibility?: string;
  };
};
if (
  activityComment.status !== 201 ||
  activityCommentBody.comment?.activityId !== evidenceBody.activity.id ||
  activityCommentBody.comment.commentText !==
    "Supervisor noted follow-up learning." ||
  activityCommentBody.comment.visibility !== "supervisor_visible"
) {
  throw new Error("API smoke did not create an activity comment.");
}
const activityComments = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/comments`,
  )
).json()) as { comments?: { id: string; commentText: string }[] };
if (
  !activityComments.comments?.some(
    (comment) =>
      comment.id === activityCommentBody.comment?.id &&
      comment.commentText === "Supervisor noted follow-up learning.",
  )
) {
  throw new Error("API smoke did not list activity comments.");
}
const activityRevisionsBefore = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/revisions`,
  )
).json()) as { revisions?: { id: string }[] };
if ((activityRevisionsBefore.revisions ?? []).length !== 0) {
  throw new Error("API smoke expected no revisions before correction.");
}
const activityCorrection = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/admin-correction`,
  {
    method: "POST",
    body: JSON.stringify({
      summary: "Admin corrected de-identified case note.",
      bodyPatch: { qualityReview: "complete" },
      changeReason: "Smoke correction",
    }),
    headers: { "content-type": "application/json" },
  },
);
const activityCorrectionBody = (await activityCorrection.json()) as {
  activity?: { id?: string; summary?: string; body?: Record<string, unknown> };
  revision?: {
    activityId?: string;
    revisionNumber?: number;
    changeType?: string;
    changeReason?: string;
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
  };
};
if (
  activityCorrection.status !== 201 ||
  activityCorrectionBody.activity?.id !== evidenceBody.activity.id ||
  activityCorrectionBody.activity.summary !==
    "Admin corrected de-identified case note." ||
  activityCorrectionBody.activity.body?.qualityReview !== "complete" ||
  activityCorrectionBody.revision?.activityId !== evidenceBody.activity.id ||
  activityCorrectionBody.revision.revisionNumber !== 1 ||
  activityCorrectionBody.revision.changeType !== "admin_correction" ||
  activityCorrectionBody.revision.changeReason !== "Smoke correction" ||
  activityCorrectionBody.revision.before?.summary !== "De-identified case note" ||
  activityCorrectionBody.revision.after?.summary !==
    "Admin corrected de-identified case note."
) {
  throw new Error("API smoke did not record activity correction revision.");
}
const activityRevisionsAfter = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/revisions`,
  )
).json()) as { revisions?: { revisionNumber?: number; changeType?: string }[] };
if (
  !activityRevisionsAfter.revisions?.some(
    (revision) =>
      revision.revisionNumber === 1 &&
      revision.changeType === "admin_correction",
  )
) {
  throw new Error("API smoke did not list activity revisions.");
}
const activityCurriculumMappingsBefore = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/curriculum-mappings`,
  )
).json()) as { mappings?: { id: string }[] };
if ((activityCurriculumMappingsBefore.mappings ?? []).length !== 0) {
  throw new Error("API smoke expected no curriculum mapping rows before create.");
}
const activityCurriculumMapping = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/curriculum-mappings`,
  {
    method: "POST",
    body: JSON.stringify({
      curriculumNodeId: "hlo2",
      curriculumVersionId: "curriculum_2026",
      mappingSource: "supervisor",
      confidence: 95,
      status: "verified",
      notes: "Smoke verified mapping.",
    }),
    headers: { "content-type": "application/json" },
  },
);
const activityCurriculumMappingBody = (await activityCurriculumMapping.json()) as {
  activity?: { id?: string; curriculumNodeIds?: string[] };
  mapping?: {
    activityId?: string;
    curriculumNodeId?: string;
    curriculumVersionId?: string;
    mappingSource?: string;
    confidence?: number;
    status?: string;
    notes?: string;
  };
};
if (
  activityCurriculumMapping.status !== 201 ||
  activityCurriculumMappingBody.activity?.id !== evidenceBody.activity.id ||
  !activityCurriculumMappingBody.activity.curriculumNodeIds?.includes("hlo2") ||
  activityCurriculumMappingBody.mapping?.activityId !== evidenceBody.activity.id ||
  activityCurriculumMappingBody.mapping.curriculumNodeId !== "hlo2" ||
  activityCurriculumMappingBody.mapping.curriculumVersionId !== "curriculum_2026" ||
  activityCurriculumMappingBody.mapping.mappingSource !== "supervisor" ||
  activityCurriculumMappingBody.mapping.confidence !== 95 ||
  activityCurriculumMappingBody.mapping.status !== "verified" ||
  activityCurriculumMappingBody.mapping.notes !== "Smoke verified mapping."
) {
  throw new Error("API smoke did not create activity curriculum mapping.");
}
const activityCurriculumMappingsAfter = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/curriculum-mappings`,
  )
).json()) as {
  mappings?: { curriculumNodeId?: string; mappingSource?: string; status?: string }[];
};
if (
  !activityCurriculumMappingsAfter.mappings?.some(
    (mapping) =>
      mapping.curriculumNodeId === "hlo2" &&
      mapping.mappingSource === "supervisor" &&
      mapping.status === "verified",
  )
) {
  throw new Error("API smoke did not list activity curriculum mappings.");
}
const coverageSnapshotsBefore = (await (
  await app.request("/api/v1/portfolios/demo/coverage-snapshots")
).json()) as { coverageSnapshots?: { id?: string }[] };
const coverageSnapshot = await app.request(
  "/api/v1/portfolios/demo/coverage-snapshots",
  {
    method: "POST",
    body: JSON.stringify({
      generatedBy: "rule_engine",
      metadata: { source: "api_smoke" },
    }),
    headers: { "content-type": "application/json" },
  },
);
const coverageSnapshotBody = (await coverageSnapshot.json()) as {
  coverageSnapshot?: {
    id?: string;
    portfolioId?: string;
    generatedBy?: string;
    coverage?: {
      mappedSubmittedActivities?: number;
      curriculumNodeCounts?: Record<string, number>;
    };
    metadata?: Record<string, unknown>;
  };
};
if (
  coverageSnapshot.status !== 201 ||
  coverageSnapshotBody.coverageSnapshot?.portfolioId === undefined ||
  coverageSnapshotBody.coverageSnapshot.generatedBy !== "rule_engine" ||
  (coverageSnapshotBody.coverageSnapshot.coverage?.mappedSubmittedActivities ?? 0) < 1 ||
  coverageSnapshotBody.coverageSnapshot.coverage?.curriculumNodeCounts?.hlo2 !== 1 ||
  coverageSnapshotBody.coverageSnapshot.metadata?.source !== "api_smoke"
) {
  throw new Error("API smoke did not generate a coverage snapshot.");
}
const coverageSnapshotsAfter = (await (
  await app.request("/api/v1/portfolios/demo/coverage-snapshots")
).json()) as {
  coverageSnapshots?: {
    id?: string;
    generatedBy?: string;
    coverage?: { curriculumNodeCounts?: Record<string, number> };
  }[];
};
if (
  (coverageSnapshotsAfter.coverageSnapshots ?? []).length <
    (coverageSnapshotsBefore.coverageSnapshots ?? []).length + 1 ||
  !coverageSnapshotsAfter.coverageSnapshots?.some(
    (snapshot) =>
      snapshot.id === coverageSnapshotBody.coverageSnapshot?.id &&
      snapshot.generatedBy === "rule_engine" &&
      snapshot.coverage?.curriculumNodeCounts?.hlo2 === 1,
  )
) {
  throw new Error("API smoke did not list coverage snapshots.");
}
const activityFlag = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/flags`,
  {
    method: "POST",
    body: JSON.stringify({
      flagType: "  needs_review  ",
      severity: "warning",
      sourceType: "user",
    }),
    headers: { "content-type": "application/json" },
  },
);
const activityFlagBody = (await activityFlag.json()) as {
  flag?: {
    id?: string;
    activityId?: string;
    flagType?: string;
    severity?: string;
    sourceType?: string;
    status?: string;
  };
};
if (
  activityFlag.status !== 201 ||
  activityFlagBody.flag?.activityId !== evidenceBody.activity.id ||
  activityFlagBody.flag.flagType !== "needs_review" ||
  activityFlagBody.flag.severity !== "warning" ||
  activityFlagBody.flag.sourceType !== "user" ||
  activityFlagBody.flag.status !== "active"
) {
  throw new Error("API smoke did not create an activity flag.");
}
const activityFlags = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/flags`,
  )
).json()) as { flags?: { id: string; flagType: string; status: string }[] };
if (
  !activityFlags.flags?.some(
    (flag) =>
      flag.id === activityFlagBody.flag?.id &&
      flag.flagType === "needs_review" &&
      flag.status === "active",
  )
) {
  throw new Error("API smoke did not list activity flags.");
}
const reflectionEvidence = await app.request(
  "/api/v1/portfolios/demo/activities",
  {
    method: "POST",
    body: JSON.stringify({
      title: "Reflective learning note",
      summary: "Reflection on clinic feedback",
      activityType: "reflection",
      visibility: "reviewer_visible",
      context: {
        date: "2026-06-15",
        detail: "Clinic feedback reflection",
      },
      curriculumNodeId: "hlo1",
    }),
    headers: { "content-type": "application/json" },
  },
);
const reflectionEvidenceBody = (await reflectionEvidence.json()) as {
  activity?: {
    id?: string;
    activityType?: string;
    visibility?: string;
    tagIds?: string[];
    curriculumNodeIds?: string[];
    body?: Record<string, unknown>;
  };
};
if (
  reflectionEvidence.status !== 201 ||
  reflectionEvidenceBody.activity?.activityType !== "reflection" ||
  reflectionEvidenceBody.activity.visibility !== "reviewer_visible" ||
  !reflectionEvidenceBody.activity.tagIds?.includes("reflection") ||
  !reflectionEvidenceBody.activity.curriculumNodeIds?.includes("hlo1") ||
  reflectionEvidenceBody.activity.body?.reflectionDate !== "2026-06-15" ||
  reflectionEvidenceBody.activity.body?.reflectionFocus !==
    "Clinic feedback reflection"
) {
  throw new Error("API smoke did not create a typed reflection activity.");
}
const activityLink = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/links`,
  {
    method: "POST",
    body: JSON.stringify({
      targetActivityId: reflectionEvidenceBody.activity.id,
      linkType: "follow_up",
    }),
    headers: { "content-type": "application/json" },
  },
);
const activityLinkBody = (await activityLink.json()) as {
  link?: {
    id?: string;
    sourceActivityId?: string;
    targetActivityId?: string;
    linkType?: string;
  };
};
if (
  activityLink.status !== 201 ||
  activityLinkBody.link?.sourceActivityId !== evidenceBody.activity.id ||
  activityLinkBody.link.targetActivityId !==
    reflectionEvidenceBody.activity.id ||
  activityLinkBody.link.linkType !== "follow_up"
) {
  throw new Error("API smoke did not create an activity link.");
}
const activityLinks = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/links`,
  )
).json()) as { links?: { id: string; linkType: string }[] };
if (
  !activityLinks.links?.some(
    (link) =>
      link.id === activityLinkBody.link?.id && link.linkType === "follow_up",
  )
) {
  throw new Error("API smoke did not list activity links.");
}
const followUpActivity = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/follow-ups`,
  {
    method: "POST",
    body: JSON.stringify({
      title: "Follow-up reflection",
      summary: "Reflect on agreed next steps.",
      activityType: "reflection",
      visibility: "reviewer_visible",
      curriculumNodeId: "hlo1",
    }),
    headers: { "content-type": "application/json" },
  },
);
const followUpActivityBody = (await followUpActivity.json()) as {
  activity?: {
    id?: string;
    title?: string;
    activityType?: string;
    submissionStatus?: string;
    tagIds?: string[];
  };
  link?: {
    sourceActivityId?: string;
    targetActivityId?: string;
    linkType?: string;
  };
};
if (
  followUpActivity.status !== 201 ||
  followUpActivityBody.activity?.title !== "Follow-up reflection" ||
  followUpActivityBody.activity.activityType !== "reflection" ||
  followUpActivityBody.activity.submissionStatus !== "submitted" ||
  !followUpActivityBody.activity.tagIds?.includes("reflection") ||
  followUpActivityBody.link?.sourceActivityId !== evidenceBody.activity.id ||
  followUpActivityBody.link.targetActivityId !==
    followUpActivityBody.activity.id ||
  followUpActivityBody.link.linkType !== "follow_up"
) {
  throw new Error("API smoke did not create linked follow-up activity.");
}
const activityTag = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/tags`,
  {
    method: "POST",
    body: JSON.stringify({
      tagName: "  Priority case  ",
      tagType: "personal",
      colourKey: "blue",
    }),
    headers: { "content-type": "application/json" },
  },
);
const activityTagBody = (await activityTag.json()) as {
  tag?: { id?: string; name?: string; tagType?: string };
  assignment?: { activityId?: string; tagId?: string; sourceType?: string };
  activity?: { id?: string; tagIds?: string[] };
};
if (
  activityTag.status !== 201 ||
  activityTagBody.tag?.name !== "Priority case" ||
  activityTagBody.tag.tagType !== "personal" ||
  activityTagBody.assignment?.activityId !== evidenceBody.activity.id ||
  activityTagBody.assignment.sourceType !== "user" ||
  !activityTagBody.activity?.tagIds?.includes(activityTagBody.tag.id ?? "")
) {
  throw new Error("API smoke did not assign activity tag.");
}
const activityTags = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/tags`,
  )
).json()) as {
  tags?: { id: string; name: string }[];
  assignments?: { tagId: string }[];
};
if (
  !activityTags.tags?.some(
    (tag) => tag.id === activityTagBody.tag?.id && tag.name === "Priority case",
  ) ||
  !activityTags.assignments?.some(
    (assignment) => assignment.tagId === activityTagBody.tag?.id,
  )
) {
  throw new Error("API smoke did not list activity tag assignments.");
}
const activityAttachmentForm = new FormData();
activityAttachmentForm.append(
  "file",
  new File(
    ["Runtime supervision note attachment content."],
    "supervision-note.pdf",
    {
      type: "application/pdf",
    },
  ),
);
activityAttachmentForm.append("originalFilename", "  supervision-note.pdf  ");
activityAttachmentForm.append("attachmentType", "upload");
activityAttachmentForm.append("caption", "  Supervision note  ");
activityAttachmentForm.append("storageProvider", "s3");
activityAttachmentForm.append("storageBucket", "portfolio-evidence");
const activityAttachment = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments`,
  {
    method: "POST",
    body: activityAttachmentForm,
  },
);
const activityAttachmentBody = (await activityAttachment.json()) as {
  attachment?: {
    id?: string;
    activityId?: string;
    fileId?: string;
    attachmentType?: string;
    caption?: string;
    redactionStatus?: string;
    virusScanStatus?: string;
    file?: {
      originalFilename?: string;
      mimeType?: string;
      sizeBytes?: number;
      storageProvider?: string;
      storageBucket?: string;
      storageKey?: string;
    };
  };
};
if (
  activityAttachment.status !== 201 ||
  activityAttachmentBody.attachment?.activityId !== evidenceBody.activity.id ||
  activityAttachmentBody.attachment.attachmentType !== "upload" ||
  activityAttachmentBody.attachment.caption !== "Supervision note" ||
  activityAttachmentBody.attachment.redactionStatus !== "not_checked" ||
  activityAttachmentBody.attachment.virusScanStatus !== "pending" ||
  activityAttachmentBody.attachment.file?.originalFilename !==
    "supervision-note.pdf" ||
  activityAttachmentBody.attachment.file.mimeType !== "application/pdf" ||
  activityAttachmentBody.attachment.file.sizeBytes !==
    Buffer.byteLength("Runtime supervision note attachment content.") ||
  activityAttachmentBody.attachment.file.storageProvider !== "s3" ||
  activityAttachmentBody.attachment.file.storageBucket !==
    "portfolio-evidence" ||
  !activityAttachmentBody.attachment.file.storageKey?.startsWith(
    "s3/portfolio-evidence/",
  )
) {
  throw new Error("API smoke did not create activity attachment metadata.");
}
const activityAttachments = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments`,
  )
).json()) as {
  attachments?: {
    id: string;
    file: {
      originalFilename: string;
      storageProvider?: string;
      storageBucket?: string;
    };
  }[];
};
if (
  !activityAttachments.attachments?.some(
    (attachment) =>
      attachment.id === activityAttachmentBody.attachment?.id &&
      attachment.file.originalFilename === "supervision-note.pdf" &&
      attachment.file.storageProvider === "s3" &&
      attachment.file.storageBucket === "portfolio-evidence",
  )
) {
  throw new Error("API smoke did not list activity attachment metadata.");
}
const activityAttachmentDownload = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments/${activityAttachmentBody.attachment?.id}/download`,
);
if (
  activityAttachmentDownload.status !== 409 ||
  !(
    (await activityAttachmentDownload.json()) as { error?: string }
  ).error?.includes("blocked until virus scan is clean")
) {
  throw new Error("API smoke did not block pending attachment download.");
}
const pendingSignedUrl = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments/${activityAttachmentBody.attachment?.id}/signed-download-url`,
  { method: "POST" },
);
if (pendingSignedUrl.status !== 409) {
  throw new Error(
    "API smoke did not block pending signed attachment URL issue.",
  );
}
const activityAttachmentScan = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments/${activityAttachmentBody.attachment?.id}/virus-scan`,
  { method: "POST" },
);
const activityAttachmentScanBody = (await activityAttachmentScan.json()) as {
  attachment?: { id?: string; virusScanStatus?: string };
};
if (
  activityAttachmentScan.status !== 200 ||
  activityAttachmentScanBody.attachment?.id !==
    activityAttachmentBody.attachment?.id ||
  activityAttachmentScanBody.attachment.virusScanStatus !== "clean"
) {
  throw new Error("API smoke did not scan activity attachment content.");
}
const scannedActivityAttachments = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments`,
  )
).json()) as {
  attachments?: { id: string; virusScanStatus: string }[];
};
if (
  !scannedActivityAttachments.attachments?.some(
    (attachment) =>
      attachment.id === activityAttachmentBody.attachment?.id &&
      attachment.virusScanStatus === "clean",
  )
) {
  throw new Error("API smoke did not persist activity attachment scan status.");
}
const cleanActivityAttachmentDownload = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments/${activityAttachmentBody.attachment?.id}/download`,
);
if (
  cleanActivityAttachmentDownload.status !== 200 ||
  cleanActivityAttachmentDownload.headers.get("content-type") !==
    "application/pdf" ||
  cleanActivityAttachmentDownload.headers.get("x-content-sha256")?.length !==
    64 ||
  (await cleanActivityAttachmentDownload.text()) !==
    "Runtime supervision note attachment content."
) {
  throw new Error(
    "API smoke did not download clean activity attachment content.",
  );
}
const signedAttachmentUrl = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments/${activityAttachmentBody.attachment?.id}/signed-download-url`,
  { method: "POST" },
);
const signedAttachmentUrlBody = (await signedAttachmentUrl.json()) as {
  signedUrl?: string;
  expiresAt?: string;
};
if (
  signedAttachmentUrl.status !== 200 ||
  !signedAttachmentUrlBody.signedUrl?.includes("/signed-download") ||
  !signedAttachmentUrlBody.expiresAt
) {
  throw new Error("API smoke did not issue signed attachment download URL.");
}
const signedAttachmentDownload = await app.request(
  signedAttachmentUrlBody.signedUrl,
);
if (
  signedAttachmentDownload.status !== 200 ||
  signedAttachmentDownload.headers.get("x-signed-download") !== "true" ||
  (await signedAttachmentDownload.text()) !==
    "Runtime supervision note attachment content."
) {
  throw new Error(
    "API smoke did not download signed activity attachment content.",
  );
}
const tamperedSignedUrl = signedAttachmentUrlBody.signedUrl.replace(
  /token=[^&]+/,
  "token=tampered",
);
if ((await app.request(tamperedSignedUrl)).status !== 403) {
  throw new Error("API smoke did not reject tampered signed attachment URL.");
}
const activityAttachmentRedactionReview = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments/${activityAttachmentBody.attachment?.id}/redaction-review`,
  {
    method: "POST",
    body: JSON.stringify({ redactionStatus: "human_approved" }),
    headers: { "content-type": "application/json" },
  },
);
const activityAttachmentRedactionReviewBody =
  (await activityAttachmentRedactionReview.json()) as {
    attachment?: { id?: string; redactionStatus?: string };
  };
if (
  activityAttachmentRedactionReview.status !== 200 ||
  activityAttachmentRedactionReviewBody.attachment?.id !==
    activityAttachmentBody.attachment?.id ||
  activityAttachmentRedactionReviewBody.attachment.redactionStatus !==
    "human_approved"
) {
  throw new Error("API smoke did not review activity attachment redaction.");
}
const reviewedActivityAttachments = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments`,
  )
).json()) as {
  attachments?: { id: string; redactionStatus: string }[];
};
if (
  !reviewedActivityAttachments.attachments?.some(
    (attachment) =>
      attachment.id === activityAttachmentBody.attachment?.id &&
      attachment.redactionStatus === "human_approved",
  )
) {
  throw new Error(
    "API smoke did not persist activity attachment redaction review.",
  );
}
const infectedAttachment = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments`,
  {
    method: "POST",
    body: JSON.stringify({
      originalFilename: "eicar-note.txt",
      mimeType: "text/plain",
      attachmentType: "upload",
      contentText: "EICAR runtime virus marker.",
    }),
    headers: { "content-type": "application/json" },
  },
);
const infectedAttachmentBody = (await infectedAttachment.json()) as {
  attachment?: { id?: string };
};
const infectedAttachmentScan = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments/${infectedAttachmentBody.attachment?.id}/virus-scan`,
  { method: "POST" },
);
const infectedAttachmentScanBody = (await infectedAttachmentScan.json()) as {
  attachment?: { virusScanStatus?: string };
};
const infectedAttachmentDownload = await app.request(
  `/api/v1/portfolios/demo/activities/${evidenceBody.activity.id}/attachments/${infectedAttachmentBody.attachment?.id}/download`,
);
const infectedAttachmentDownloadBody =
  (await infectedAttachmentDownload.json()) as { error?: string };
if (
  infectedAttachment.status !== 201 ||
  infectedAttachmentScanBody.attachment?.virusScanStatus !== "infected" ||
  infectedAttachmentDownload.status !== 409 ||
  !infectedAttachmentDownloadBody.error?.includes("quarantined")
) {
  throw new Error(
    "API smoke did not quarantine infected attachment downloads.",
  );
}
const activities = (await (
  await app.request("/api/v1/portfolios/demo/activities")
).json()) as {
  activities: {
    id: string;
    title: string;
    activityType?: string;
    fileIds?: string[];
  }[];
  viewerRole?: string;
};
if (
  activities.viewerRole !== "portfolio_owner" ||
  !activities.activities.some(
    (activity) => activity.id === evidenceBody.activity.id,
  ) ||
  !activities.activities.some(
    (activity) =>
      activity.id === reflectionEvidenceBody.activity?.id &&
      activity.activityType === "reflection",
  ) ||
  !activities.activities.some(
    (activity) =>
      activity.id === evidenceBody.activity.id &&
      activity.fileIds?.includes(activityAttachmentBody.attachment!.fileId!),
  )
) {
  throw new Error("API smoke did not read back created evidence activity.");
}
const supervisorActivities = (await (
  await app.request(
    "/api/v1/portfolios/demo/activities?viewerRole=clinical_supervisor",
  )
).json()) as { activities: { id: string }[]; viewerRole?: string };
const reviewerActivities = (await (
  await app.request(
    "/api/v1/portfolios/demo/activities?viewerRole=arcp_reviewer",
  )
).json()) as { activities: { id: string }[]; viewerRole?: string };
if (
  supervisorActivities.viewerRole !== "clinical_supervisor" ||
  !supervisorActivities.activities.some(
    (activity) => activity.id === evidenceBody.activity.id,
  ) ||
  supervisorActivities.activities.some(
    (activity) => activity.id === reflectionEvidenceBody.activity?.id,
  )
) {
  throw new Error("API smoke did not scope supervisor-visible evidence.");
}
if (
  reviewerActivities.viewerRole !== "arcp_reviewer" ||
  !reviewerActivities.activities.some(
    (activity) => activity.id === reflectionEvidenceBody.activity?.id,
  ) ||
  reviewerActivities.activities.some(
    (activity) => activity.id === evidenceBody.activity.id,
  )
) {
  throw new Error("API smoke did not scope reviewer-visible evidence.");
}
const redactionScanResponse = await app.request("/api/v1/ai/redaction-scan", {
  method: "POST",
  body: JSON.stringify({ activityId: evidenceBody.activity.id }),
  headers: { "content-type": "application/json" },
});
await expectStatus(Promise.resolve(redactionScanResponse), 201);
const redactionScan = (await redactionScanResponse.json()) as {
  finding: {
    id: string;
    activityId: string;
    findingType: string;
    severity: string;
    textSpanHash: string;
    suggestedReplacement: string;
    status: string;
    reviewedByUserId?: string;
    reviewedAt?: string;
  };
  auditEvent: { action: string; resourceType: string; resourceId: string };
  activity?: { id: string; redactionStatus?: string };
  safetyCheck?: {
    caseLogActivityId?: string;
    checkType?: string;
    result?: string;
    findings?: Record<string, unknown>;
  };
};
if (
  redactionScan.finding.activityId !== evidenceBody.activity.id ||
  redactionScan.finding.findingType !== "rare_identifier" ||
  redactionScan.finding.severity !== "low" ||
  redactionScan.finding.status !== "open" ||
  redactionScan.finding.suggestedReplacement !==
    "Generalise clinical setting before submission." ||
  redactionScan.finding.textSpanHash.length !== 64 ||
  redactionScan.auditEvent.action !== "ai_run" ||
  redactionScan.auditEvent.resourceType !== "activity" ||
  redactionScan.auditEvent.resourceId !== evidenceBody.activity.id ||
  redactionScan.activity?.id !== evidenceBody.activity.id ||
  redactionScan.activity.redactionStatus !== "warning" ||
  redactionScan.safetyCheck?.caseLogActivityId !== evidenceBody.activity.id ||
  redactionScan.safetyCheck.checkType !== "ai_phi_scan" ||
  redactionScan.safetyCheck.result !== "warning" ||
  redactionScan.safetyCheck.findings?.findingId !== redactionScan.finding.id
) {
  throw new Error("API smoke did not generate AI redaction finding.");
}
const passportAfterRedactionWarning = (await (
  await app.request("/api/v1/portfolios/demo/compliance-passport")
).json()) as {
  passport: {
    readinessStatus: string;
    redactionReady?: boolean;
    redactionBlockers?: string[];
    mandatoryItems: { label: string; status: string }[];
  };
};
if (
  passportAfterRedactionWarning.passport.readinessStatus !== "gaps" ||
  passportAfterRedactionWarning.passport.redactionReady !== false ||
  !passportAfterRedactionWarning.passport.redactionBlockers?.some((blocker) =>
    blocker.includes("warning redaction status"),
  ) ||
  !passportAfterRedactionWarning.passport.mandatoryItems.some(
    (item) => item.label === "Case log evidence" && item.status === "missing",
  )
) {
  throw new Error("API smoke did not block readiness for redaction warning.");
}
const redactionReviewResponse = await app.request(
  `/api/v1/ai/redaction-findings/${redactionScan.finding.id}/review`,
  {
    method: "POST",
    body: JSON.stringify({ status: "accepted" }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(redactionReviewResponse), 200);
const redactionReview = (await redactionReviewResponse.json()) as {
  finding: {
    id: string;
    status: string;
    reviewedByUserId?: string;
    reviewedAt?: string;
  };
  activity?: { id: string; redactionStatus?: string };
  safetyCheck?: {
    caseLogActivityId?: string;
    checkType?: string;
    result?: string;
    findings?: Record<string, unknown>;
  };
};
if (
  redactionReview.finding.id !== redactionScan.finding.id ||
  redactionReview.finding.status !== "accepted" ||
  redactionReview.finding.reviewedByUserId !== "trainee_1" ||
  !redactionReview.finding.reviewedAt ||
  redactionReview.activity?.id !== evidenceBody.activity.id ||
  redactionReview.activity.redactionStatus !== "passed" ||
  redactionReview.safetyCheck?.caseLogActivityId !== evidenceBody.activity.id ||
  redactionReview.safetyCheck.checkType !== "human_review" ||
  redactionReview.safetyCheck.result !== "passed" ||
  redactionReview.safetyCheck.findings?.findingId !== redactionScan.finding.id
) {
  throw new Error("API smoke did not review AI redaction finding.");
}
const listedCaseLogSafetyChecks = (await (
  await app.request("/api/v1/portfolios/demo/case-log-safety-checks")
).json()) as {
  checks?: {
    caseLogActivityId?: string;
    checkType?: string;
    result?: string;
  }[];
};
if (
  !listedCaseLogSafetyChecks.checks?.some(
    (check) =>
      check.caseLogActivityId === evidenceBody.activity.id &&
      check.checkType === "ai_phi_scan" &&
      check.result === "warning",
  ) ||
  !listedCaseLogSafetyChecks.checks.some(
    (check) =>
      check.caseLogActivityId === evidenceBody.activity.id &&
      check.checkType === "human_review" &&
      check.result === "passed",
  ) ||
  !listedCaseLogSafetyChecks.checks.some(
    (check) =>
      check.caseLogActivityId === evidenceBody.activity.id &&
      check.checkType === "supervisor_attestation" &&
      check.result === "approved",
  )
) {
  throw new Error("API smoke did not persist case log safety checks.");
}
const listedActivitiesAfterRedaction = (await (
  await app.request("/api/v1/portfolios/demo/activities")
).json()) as { activities: { id: string; redactionStatus?: string }[] };
if (
  !listedActivitiesAfterRedaction.activities.some(
    (activity) =>
      activity.id === evidenceBody.activity.id &&
      activity.redactionStatus === "passed",
  )
) {
  throw new Error(
    "API smoke did not expose reviewed activity redaction status.",
  );
}

const listedPdp = (await (
  await app.request("/api/v1/portfolios/demo/pdp")
).json()) as {
  items?: {
    id: string;
    title: string;
    priority?: string;
    evidenceActivityIds: string[];
  }[];
};
if (
  !listedPdp.items?.some(
    (item) => item.title === "Assessment structure" && item.priority === "normal",
  )
) {
  throw new Error("API smoke did not list PDP goals.");
}
await expectStatus(
  app.request("/api/v1/portfolios/demo/pdp", {
    method: "POST",
    body: JSON.stringify({
      title: "Invalid placement PDP",
      objective: "Should be rejected when placement is missing",
      placementId: "10000000-0000-0000-0000-00000000dead",
    }),
    headers: { "content-type": "application/json" },
  }),
  400,
);
await expectStatus(
  app.request("/api/v1/portfolios/demo/pdp", {
    method: "POST",
    body: JSON.stringify({
      title: "Invalid review period PDP",
      objective: "Should be rejected when review period is missing",
      reviewPeriodId: "10000000-0000-0000-0000-00000000beef",
    }),
    headers: { "content-type": "application/json" },
  }),
  400,
);
const createdPdp = await app.request("/api/v1/portfolios/demo/pdp", {
  method: "POST",
  body: JSON.stringify({
    title: "Follow-up reflection",
    learningNeed: "Improve formulation and risk assessment structure",
    objective: "Write a focused reflection after supervision",
    actionPlan: "Discuss one complex assessment with supervisor and upload evidence.",
    successCriteria:
      "Supervisor confirms formulation and risk documentation are structured and complete.",
    targetDate: "2027-03-31",
    priority: "high",
    placementId: "10000000-0000-0000-0000-00000000012e",
    reviewPeriodId: "10000000-0000-0000-0000-000000000133",
    curriculumNodeIds: ["hlo1"],
  }),
  headers: { "content-type": "application/json" },
});
await expectStatus(Promise.resolve(createdPdp), 201);
const createdPdpBody = (await createdPdp.json()) as {
  item?: {
    id?: string;
    learningNeed?: string;
    actionPlan?: string;
    successCriteria?: string;
    targetDate?: string;
    priority?: string;
    placementId?: string;
    reviewPeriodId?: string;
  };
};
if (!createdPdpBody.item?.id) {
  throw new Error("API smoke did not create a PDP goal.");
}
if (
  createdPdpBody.item.priority !== "high" ||
  createdPdpBody.item.learningNeed !==
    "Improve formulation and risk assessment structure" ||
  createdPdpBody.item.actionPlan !==
    "Discuss one complex assessment with supervisor and upload evidence." ||
  createdPdpBody.item.successCriteria !==
    "Supervisor confirms formulation and risk documentation are structured and complete." ||
  createdPdpBody.item.targetDate !== "2027-03-31" ||
  createdPdpBody.item.placementId !==
    "10000000-0000-0000-0000-00000000012e" ||
  createdPdpBody.item.reviewPeriodId !==
    "10000000-0000-0000-0000-000000000133"
) {
  throw new Error("API smoke did not preserve PDP detail fields.");
}
const pdpMappingsBefore = (await (
  await app.request(
    `/api/v1/portfolios/demo/pdp/${createdPdpBody.item.id}/curriculum-mappings`,
  )
).json()) as { mappings?: { id: string }[] };
if ((pdpMappingsBefore.mappings ?? []).length !== 0) {
  throw new Error("API smoke expected no PDP mapping rows before create.");
}
const pdpMapping = await app.request(
  `/api/v1/portfolios/demo/pdp/${createdPdpBody.item.id}/curriculum-mappings`,
  {
    method: "POST",
    body: JSON.stringify({
      curriculumNodeId: "hlo2",
      status: "verified",
    }),
    headers: { "content-type": "application/json" },
  },
);
const pdpMappingBody = (await pdpMapping.json()) as {
  item?: { id?: string; curriculumNodeIds?: string[] };
  mapping?: {
    pdpItemId?: string;
    curriculumNodeId?: string;
    mappedByUserId?: string;
    status?: string;
  };
};
if (
  pdpMapping.status !== 201 ||
  pdpMappingBody.item?.id !== createdPdpBody.item.id ||
  !pdpMappingBody.item.curriculumNodeIds?.includes("hlo2") ||
  pdpMappingBody.mapping?.pdpItemId !== createdPdpBody.item.id ||
  pdpMappingBody.mapping.curriculumNodeId !== "hlo2" ||
  pdpMappingBody.mapping.mappedByUserId !== "trainee_1" ||
  pdpMappingBody.mapping.status !== "verified"
) {
  throw new Error("API smoke did not create a PDP curriculum mapping.");
}
const pdpMappingsAfter = (await (
  await app.request(
    `/api/v1/portfolios/demo/pdp/${createdPdpBody.item.id}/curriculum-mappings`,
  )
).json()) as { mappings?: { curriculumNodeId?: string; status?: string }[] };
if (
  !pdpMappingsAfter.mappings?.some(
    (mapping) =>
      mapping.curriculumNodeId === "hlo2" && mapping.status === "verified",
  )
) {
  throw new Error("API smoke did not list PDP curriculum mappings.");
}
const linkedPdpResponse = await app.request(
  `/api/v1/portfolios/demo/pdp/${createdPdpBody.item.id}/link-activity`,
  {
    method: "POST",
    body: JSON.stringify({
      activityId: evidenceBody.activity.id,
      linkReason: "Submitted evidence for current PDP objective",
      linkedByUserId: "trainee_1",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(linkedPdpResponse), 200);
const linkedPdpBody = (await linkedPdpResponse.json()) as {
  link?: {
    pdpItemId?: string;
    activityId?: string;
    linkReason?: string;
    linkedByUserId?: string;
  };
};
if (
  linkedPdpBody.link?.pdpItemId !== createdPdpBody.item.id ||
  linkedPdpBody.link.activityId !== evidenceBody.activity.id ||
  linkedPdpBody.link.linkReason !==
    "Submitted evidence for current PDP objective" ||
  linkedPdpBody.link.linkedByUserId !== "trainee_1"
) {
  throw new Error("API smoke did not return PDP evidence link details.");
}
const linkedPdp = (await (
  await app.request("/api/v1/portfolios/demo/pdp")
).json()) as {
  items?: { id: string; evidenceActivityIds: string[]; curriculumNodeIds?: string[] }[];
  evidenceLinks?: {
    pdpItemId?: string;
    activityId?: string;
    linkReason?: string;
    linkedByUserId?: string;
  }[];
  curriculumMappings?: { pdpItemId?: string; curriculumNodeId?: string }[];
};
if (
  !linkedPdp.items?.some(
    (item) =>
      item.id === createdPdpBody.item?.id &&
      item.evidenceActivityIds.includes(evidenceBody.activity.id) &&
      item.curriculumNodeIds?.includes("hlo2"),
  )
) {
  throw new Error("API smoke did not link PDP goal evidence.");
}
if (
  !linkedPdp.evidenceLinks?.some(
    (link) =>
      link.pdpItemId === createdPdpBody.item?.id &&
      link.activityId === evidenceBody.activity.id &&
      link.linkReason === "Submitted evidence for current PDP objective" &&
      link.linkedByUserId === "trainee_1",
  )
) {
  throw new Error("API smoke did not expose PDP evidence links in list.");
}
if (
  !linkedPdp.curriculumMappings?.some(
    (mapping) =>
      mapping.pdpItemId === createdPdpBody.item?.id &&
      mapping.curriculumNodeId === "hlo2",
  )
) {
  throw new Error("API smoke did not expose PDP curriculum mappings in list.");
}
await expectStatus(
  app.request(`/api/v1/portfolios/demo/pdp/${createdPdpBody.item.id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status: "in_progress" }),
    headers: { "content-type": "application/json" },
  }),
  200,
);
const startedPdp = (await (
  await app.request("/api/v1/portfolios/demo/pdp")
).json()) as { items?: { id: string; status: string }[] };
if (
  !startedPdp.items?.some(
    (item) =>
      item.id === createdPdpBody.item?.id && item.status === "in_progress",
  )
) {
  throw new Error("API smoke did not update PDP goal status.");
}
await expectStatus(
  app.request("/api/v1/portfolios/demo/pdp/reviews", {
    method: "POST",
    body: JSON.stringify({
      comment: "Supervisor reviewed current PDP progress",
      outcome: "continue",
    }),
    headers: { "content-type": "application/json" },
  }),
  201,
);
const reviewedPdp = (await (
  await app.request("/api/v1/portfolios/demo/pdp")
).json()) as {
  reviews?: {
    comment: string;
    outcome: string;
    createdAt?: string;
  }[];
};
if (
  !reviewedPdp.reviews?.some(
    (review) =>
      review.comment === "Supervisor reviewed current PDP progress" &&
      review.outcome === "continue" &&
      Boolean(review.createdAt),
  )
) {
  throw new Error("API smoke did not save PDP supervisor review.");
}
const createdPdpAction = await app.request(
  "/api/v1/portfolios/demo/pdp/actions",
  {
    method: "POST",
    body: JSON.stringify({
      title: "Book supervision follow-up",
      description: "Agree next PDP evidence with supervisor",
      dueDate: "2027-04-15",
      assignedToUserId: "trainee_1",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(createdPdpAction), 201);
const createdPdpActionBody = (await createdPdpAction.json()) as {
  action?: {
    id?: string;
    status?: string;
    dueDate?: string;
    assignedToUserId?: string;
  };
};
if (
  !createdPdpActionBody.action?.id ||
  createdPdpActionBody.action.status !== "open" ||
  createdPdpActionBody.action.dueDate !== "2027-04-15" ||
  createdPdpActionBody.action.assignedToUserId !== "trainee_1"
) {
  throw new Error("API smoke did not create a PDP action.");
}
await expectStatus(
  app.request("/api/v1/portfolios/demo/pdp/actions/task", { method: "POST" }),
  201,
);
const pdpActionTasks = (await (await app.request("/api/v1/tasks")).json()) as {
  tasks?: {
    title: string;
    taskType: string;
    resourceType: string;
    resourceId: string;
  }[];
};
if (
  !pdpActionTasks.tasks?.some(
    (task) =>
      task.title === "Book supervision follow-up" &&
      task.taskType === "review_pdp" &&
      task.resourceType === "pdp_action" &&
      task.resourceId === createdPdpActionBody.action?.id,
  )
) {
  throw new Error("API smoke did not create a PDP action task.");
}
await expectStatus(
  app.request("/api/v1/portfolios/demo/pdp/actions/notification", {
    method: "POST",
  }),
  201,
);
const pdpActionNotifications = (await (
  await app.request("/api/v1/notifications")
).json()) as {
  notifications?: {
    title: string;
    notificationType: string;
    resourceType?: string;
    resourceId?: string;
  }[];
};
if (
  !pdpActionNotifications.notifications?.some(
    (notification) =>
      notification.title === "Book supervision follow-up" &&
      notification.notificationType === "pdp.action" &&
      notification.resourceType === "pdp_action" &&
      notification.resourceId === createdPdpActionBody.action?.id,
  )
) {
  throw new Error("API smoke did not create a PDP action notification.");
}
const pdpReviewSummary = (await (
  await app.request("/api/v1/portfolios/demo/pdp/review-summary")
).json()) as {
  summary?: {
    items?: {
      title: string;
      status: string;
      openActionCount: number;
      reviewCount: number;
    }[];
  };
};
if (
  !pdpReviewSummary.summary?.items?.some(
    (item) =>
      item.title === "Follow-up reflection" &&
      item.status === "in_progress" &&
      item.openActionCount > 0 &&
      item.reviewCount > 0,
  )
) {
  throw new Error("API smoke did not expose PDP review summary.");
}
await expectStatus(
  app.request(
    `/api/v1/portfolios/demo/pdp/actions/${createdPdpActionBody.action.id}/complete`,
    { method: "PATCH" },
  ),
  200,
);
const completedPdpAction = (await (
  await app.request("/api/v1/portfolios/demo/pdp")
).json()) as { actions?: { id: string; status: string }[] };
if (
  !completedPdpAction.actions?.some(
    (action) =>
      action.id === createdPdpActionBody.action?.id && action.status === "done",
  )
) {
  throw new Error("API smoke did not complete PDP action.");
}

const emptyDashboardSnapshots = (await (
  await app.request("/api/v1/portfolios/demo/dashboard-snapshots")
).json()) as { snapshots?: { id: string }[] };
if (!Array.isArray(emptyDashboardSnapshots.snapshots)) {
  throw new Error("API smoke did not list portfolio dashboard snapshots.");
}
const dashboardSnapshot = await app.request(
  "/api/v1/portfolios/demo/dashboard-snapshots",
  { method: "POST" },
);
await expectStatus(Promise.resolve(dashboardSnapshot), 201);
const dashboardSnapshotBody = (await dashboardSnapshot.json()) as {
  snapshot?: {
    id?: string;
    metrics?: {
      activities?: number;
      traineesByArcpReadiness?: { notStarted?: number };
      outcomeDistribution?: { totalOutcomes?: number };
      dataAccessAudit?: { workflowEvents?: number };
      aiUsageAcceptance?: { suggestions?: number };
    };
  };
};
if (
  !dashboardSnapshotBody.snapshot?.id ||
  typeof dashboardSnapshotBody.snapshot.metrics?.activities !== "number" ||
  typeof dashboardSnapshotBody.snapshot.metrics?.traineesByArcpReadiness
    ?.notStarted !== "number" ||
  typeof dashboardSnapshotBody.snapshot.metrics?.outcomeDistribution
    ?.totalOutcomes !== "number" ||
  typeof dashboardSnapshotBody.snapshot.metrics?.dataAccessAudit
    ?.workflowEvents !== "number" ||
  typeof dashboardSnapshotBody.snapshot.metrics?.aiUsageAcceptance
    ?.suggestions !== "number"
) {
  throw new Error("API smoke did not create a portfolio dashboard snapshot.");
}
const listedDashboardSnapshots = (await (
  await app.request("/api/v1/portfolios/demo/dashboard-snapshots")
).json()) as { snapshots?: { id: string }[] };
if (
  !listedDashboardSnapshots.snapshots?.some(
    (snapshot) => snapshot.id === dashboardSnapshotBody.snapshot?.id,
  )
) {
  throw new Error("API smoke did not read back the dashboard snapshot.");
}
const emptyProgrammeSnapshots = (await (
  await app.request("/api/v1/programmes/demo/dashboard-snapshots")
).json()) as { snapshots?: { id: string }[] };
if (!Array.isArray(emptyProgrammeSnapshots.snapshots)) {
  throw new Error("API smoke did not list programme dashboard snapshots.");
}
const programmeSnapshot = await app.request(
  "/api/v1/programmes/demo/dashboard-snapshots",
  { method: "POST" },
);
await expectStatus(Promise.resolve(programmeSnapshot), 201);
const programmeSnapshotBody = (await programmeSnapshot.json()) as {
  snapshot?: {
    id?: string;
    metrics?: {
      arcpEvents?: number;
      traineesByArcpReadiness?: { notStarted?: number };
      missingEsrPsr?: { totalMissing?: number };
      missingMsf?: { missingRequiredMsf?: number };
      wpbaCounts?: {
        totalRequests?: number;
        byTypeAndLevel?: Record<string, unknown>;
      };
      curriculumCoverageGaps?: { gapCount?: number };
      supervisorWorkload?: { supervisorWorklistRows?: number };
      assessorResponseTimes?: { submittedAssessments?: number };
      placementQualitySignals?: { qualitySignalCount?: number };
      certificateExpiry?: { verifiedCertificates?: number };
      ltftProgression?: { ltftRecords?: number };
      outcomeDistribution?: { totalOutcomes?: number };
      appealsFollowUp?: { totalAppeals?: number };
      dataAccessAudit?: { workflowEvents?: number };
      aiUsageAcceptance?: {
        suggestions?: number;
        acceptedSuggestions?: number;
      };
    };
  };
};
if (
  !programmeSnapshotBody.snapshot?.id ||
  typeof programmeSnapshotBody.snapshot.metrics?.arcpEvents !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.traineesByArcpReadiness
    ?.notStarted !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.missingEsrPsr?.totalMissing !==
    "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.missingMsf
    ?.missingRequiredMsf !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.wpbaCounts?.totalRequests !==
    "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.curriculumCoverageGaps
    ?.gapCount !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.supervisorWorkload
    ?.supervisorWorklistRows !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.assessorResponseTimes
    ?.submittedAssessments !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.placementQualitySignals
    ?.qualitySignalCount !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.certificateExpiry
    ?.verifiedCertificates !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.ltftProgression
    ?.ltftRecords !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.outcomeDistribution
    ?.totalOutcomes !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.appealsFollowUp
    ?.totalAppeals !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.dataAccessAudit
    ?.workflowEvents !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.aiUsageAcceptance
    ?.suggestions !== "number" ||
  typeof programmeSnapshotBody.snapshot.metrics?.aiUsageAcceptance
    ?.acceptedSuggestions !== "number"
) {
  throw new Error("API smoke did not create a programme dashboard snapshot.");
}
const listedProgrammeSnapshots = (await (
  await app.request("/api/v1/programmes/demo/dashboard-snapshots")
).json()) as { snapshots?: { id: string }[] };
if (
  !listedProgrammeSnapshots.snapshots?.some(
    (snapshot) => snapshot.id === programmeSnapshotBody.snapshot?.id,
  )
) {
  throw new Error("API smoke did not read back the programme snapshot.");
}
const emptyOrganisationSnapshots = (await (
  await app.request("/api/v1/organisations/demo/dashboard-snapshots")
).json()) as { snapshots?: { id: string }[] };
if (!Array.isArray(emptyOrganisationSnapshots.snapshots)) {
  throw new Error("API smoke did not list organisation dashboard snapshots.");
}
const organisationSnapshot = await app.request(
  "/api/v1/organisations/demo/dashboard-snapshots",
  { method: "POST" },
);
await expectStatus(Promise.resolve(organisationSnapshot), 201);
const organisationSnapshotBody = (await organisationSnapshot.json()) as {
  snapshot?: {
    id?: string;
    metrics?: {
      activePortfolios?: number;
      traineesByArcpReadiness?: { notStarted?: number };
      missingEsrPsr?: { totalMissing?: number };
      missingMsf?: { missingRequiredMsf?: number };
      wpbaCounts?: {
        totalRequests?: number;
        byTypeAndLevel?: Record<string, unknown>;
      };
      curriculumCoverageGaps?: { gapCount?: number };
      supervisorWorkload?: { supervisorWorklistRows?: number };
      assessorResponseTimes?: { submittedAssessments?: number };
      placementQualitySignals?: { qualitySignalCount?: number };
      certificateExpiry?: { verifiedCertificates?: number };
      ltftProgression?: { ltftRecords?: number };
      outcomeDistribution?: { totalOutcomes?: number };
      appealsFollowUp?: { totalAppeals?: number };
      dataAccessAudit?: { workflowEvents?: number };
      aiUsageAcceptance?: {
        suggestions?: number;
        acceptedSuggestions?: number;
      };
    };
  };
};
if (
  !organisationSnapshotBody.snapshot?.id ||
  typeof organisationSnapshotBody.snapshot.metrics?.activePortfolios !==
    "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.traineesByArcpReadiness
    ?.notStarted !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.missingEsrPsr
    ?.totalMissing !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.missingMsf
    ?.missingRequiredMsf !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.wpbaCounts
    ?.totalRequests !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.curriculumCoverageGaps
    ?.gapCount !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.supervisorWorkload
    ?.supervisorWorklistRows !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.assessorResponseTimes
    ?.submittedAssessments !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.placementQualitySignals
    ?.qualitySignalCount !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.certificateExpiry
    ?.verifiedCertificates !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.ltftProgression
    ?.ltftRecords !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.outcomeDistribution
    ?.totalOutcomes !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.appealsFollowUp
    ?.totalAppeals !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.dataAccessAudit
    ?.workflowEvents !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.aiUsageAcceptance
    ?.suggestions !== "number" ||
  typeof organisationSnapshotBody.snapshot.metrics?.aiUsageAcceptance
    ?.acceptedSuggestions !== "number"
) {
  throw new Error(
    "API smoke did not create an organisation dashboard snapshot.",
  );
}
const listedOrganisationSnapshots = (await (
  await app.request("/api/v1/organisations/demo/dashboard-snapshots")
).json()) as { snapshots?: { id: string }[] };
if (
  !listedOrganisationSnapshots.snapshots?.some(
    (snapshot) => snapshot.id === organisationSnapshotBody.snapshot?.id,
  )
) {
  throw new Error("API smoke did not read back the organisation snapshot.");
}

const listedOrganisationGovernance = (await (
  await app.request("/api/v1/organisations/governance")
).json()) as {
  summary?: {
    organisations?: number;
    activeOrganisations?: number;
    organisationEdges?: number;
    activeOrganisationMemberships?: number;
    trainingSites?: number;
    activeTrainingSites?: number;
    departments?: number;
    activeDepartments?: number;
    placements?: number;
    activePlacements?: number;
    placementOpportunities?: number;
    activePlacementOpportunities?: number;
    placementCapacityLtft?: number;
  };
  organisations?: { name: string; organisationType: string; status: string }[];
  organisationEdges?: { relationshipType: string; status: string }[];
  organisationMemberships?: {
    id: string;
    userId: string;
    membershipType: string;
    status: string;
  }[];
  trainingSites?: { name: string; siteType: string; status: string }[];
  departments?: { name: string; specialty?: string; code?: string; status: string }[];
  placements?: {
    placementTitle: string;
    placementType: string;
    ltftPercent: number;
    status: string;
  }[];
  placementOpportunities?: {
    opportunityType: string;
    expectedExposureLevel?: string;
    status: string;
  }[];
};
if (
  !listedOrganisationGovernance.summary ||
  (listedOrganisationGovernance.summary.organisations ?? 0) < 2 ||
  (listedOrganisationGovernance.summary.activeOrganisations ?? 0) < 2 ||
  (listedOrganisationGovernance.summary.organisationEdges ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.activeOrganisationMemberships ?? 0) <
    3 ||
  (listedOrganisationGovernance.summary.trainingSites ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.activeTrainingSites ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.departments ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.activeDepartments ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.placements ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.activePlacements ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.placementOpportunities ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.activePlacementOpportunities ?? 0) < 1 ||
  (listedOrganisationGovernance.summary.placementCapacityLtft ?? 0) < 100 ||
  !listedOrganisationGovernance.organisations?.some(
    (organisation) =>
      organisation.name === "Demo School" &&
      organisation.organisationType === "school" &&
      organisation.status === "active",
  ) ||
  !listedOrganisationGovernance.organisationEdges?.some(
    (edge) =>
      edge.relationshipType === "hosts_training" && edge.status === "active",
  ) ||
  !listedOrganisationGovernance.organisationMemberships?.some(
    (membership) =>
      membership.userId === "supervisor_1" &&
      membership.membershipType === "supervisor" &&
      membership.status === "active",
  ) ||
  !listedOrganisationGovernance.trainingSites?.some(
    (site) =>
      site.name === "Demo Training Hospital Main Site" &&
      site.siteType === "hospital" &&
      site.status === "active",
  ) ||
  !listedOrganisationGovernance.departments?.some(
    (department) =>
      department.name === "General Adult Psychiatry" &&
      department.code === "GAP" &&
      department.status === "active",
  ) ||
  !listedOrganisationGovernance.placements?.some(
    (placement) =>
      placement.placementTitle === "General adult psychiatry placement capacity" &&
      placement.placementType === "hospital" &&
      placement.ltftPercent === 100 &&
      placement.status === "active",
  ) ||
  !listedOrganisationGovernance.placementOpportunities?.some(
    (opportunity) =>
      opportunity.opportunityType === "clinic" &&
      opportunity.expectedExposureLevel === "regular" &&
      opportunity.status === "active",
  )
) {
  throw new Error("API smoke did not list organisation governance state.");
}

const simulationTrainingSite = (await (
  await app.request("/api/v1/organisations/training-sites/simulation-centre", {
    method: "POST",
  })
).json()) as {
  trainingSite?: { name: string; siteType: string; status: string };
};
if (
  simulationTrainingSite.trainingSite?.name !== "Demo Simulation Centre" ||
  simulationTrainingSite.trainingSite.siteType !== "simulation_centre" ||
  simulationTrainingSite.trainingSite.status !== "active"
) {
  throw new Error("API smoke did not create simulation training site.");
}

const liaisonDepartment = (await (
  await app.request("/api/v1/organisations/departments/liaison-psychiatry", {
    method: "POST",
  })
).json()) as {
  department?: { name: string; specialty?: string; code?: string; status: string };
};
if (
  liaisonDepartment.department?.name !== "Liaison Psychiatry" ||
  liaisonDepartment.department.code !== "LIAISON" ||
  liaisonDepartment.department.status !== "active"
) {
  throw new Error("API smoke did not create liaison department.");
}

const communityPlacementCapacity = (await (
  await app.request("/api/v1/organisations/placements/community-capacity", {
    method: "POST",
  })
).json()) as {
  placement?: {
    placementTitle: string;
    placementType: string;
    ltftPercent: number;
    status: string;
  };
  opportunity?: {
    opportunityType: string;
    expectedExposureLevel?: string;
    status: string;
  };
};
if (
  communityPlacementCapacity.placement?.placementTitle !==
    "Community liaison placement capacity" ||
  communityPlacementCapacity.placement.placementType !== "community" ||
  communityPlacementCapacity.placement.ltftPercent !== 80 ||
  communityPlacementCapacity.placement.status !== "active" ||
  communityPlacementCapacity.opportunity?.opportunityType !== "teaching" ||
  communityPlacementCapacity.opportunity.status !== "active"
) {
  throw new Error("API smoke did not create community placement capacity.");
}

const auditorOrganisationMembership = (await (
  await app.request("/api/v1/organisations/memberships/auditor", {
    method: "POST",
  })
).json()) as {
  membership?: { userId: string; membershipType: string; status: string };
};
if (
  auditorOrganisationMembership.membership?.userId !== "auditor_1" ||
  auditorOrganisationMembership.membership.membershipType !== "auditor" ||
  auditorOrganisationMembership.membership.status !== "active"
) {
  throw new Error("API smoke did not add auditor organisation membership.");
}

const activeSupervisorOrganisationMembershipId =
  listedOrganisationGovernance.organisationMemberships?.find(
    (membership) =>
      membership.userId === "supervisor_1" &&
      membership.membershipType === "supervisor" &&
      membership.status === "active",
  )?.id;
if (!activeSupervisorOrganisationMembershipId) {
  throw new Error("API smoke did not find supervisor organisation membership.");
}
const endedSupervisorOrganisationMembership = (await (
  await app.request(
    `/api/v1/organisations/memberships/${activeSupervisorOrganisationMembershipId}/end`,
    { method: "POST" },
  )
).json()) as {
  membership?: { id: string; userId: string; membershipType: string; status: string };
};
if (
  endedSupervisorOrganisationMembership.membership?.id !==
    activeSupervisorOrganisationMembershipId ||
  endedSupervisorOrganisationMembership.membership.userId !== "supervisor_1" ||
  endedSupervisorOrganisationMembership.membership.status !== "inactive"
) {
  throw new Error("API smoke did not end supervisor organisation membership.");
}

const generatedDashboardSnapshots = await app.request(
  "/api/v1/dashboard-snapshots/generate",
  { method: "POST" },
);
await expectStatus(Promise.resolve(generatedDashboardSnapshots), 201);
const generatedDashboardSnapshotsBody =
  (await generatedDashboardSnapshots.json()) as {
    snapshots?: {
      organisation?: {
        id?: string;
        metrics?: {
          traineesByArcpReadiness?: { notStarted?: number };
          dataAccessAudit?: { workflowEvents?: number };
          aiUsageAcceptance?: { suggestions?: number };
        };
      };
      programme?: {
        id?: string;
        metrics?: {
          traineesByArcpReadiness?: { notStarted?: number };
          dataAccessAudit?: { workflowEvents?: number };
          aiUsageAcceptance?: { suggestions?: number };
        };
      };
      portfolio?: {
        id?: string;
        metrics?: {
          traineesByArcpReadiness?: { notStarted?: number };
          dataAccessAudit?: { workflowEvents?: number };
          aiUsageAcceptance?: { suggestions?: number };
        };
      };
    };
  };
if (
  !generatedDashboardSnapshotsBody.snapshots?.organisation?.id ||
  !generatedDashboardSnapshotsBody.snapshots.programme?.id ||
  !generatedDashboardSnapshotsBody.snapshots.portfolio?.id ||
  typeof generatedDashboardSnapshotsBody.snapshots.organisation.metrics
    ?.traineesByArcpReadiness?.notStarted !== "number" ||
  typeof generatedDashboardSnapshotsBody.snapshots.organisation.metrics
    ?.dataAccessAudit?.workflowEvents !== "number" ||
  typeof generatedDashboardSnapshotsBody.snapshots.organisation.metrics
    ?.aiUsageAcceptance?.suggestions !== "number" ||
  typeof generatedDashboardSnapshotsBody.snapshots.programme.metrics
    ?.traineesByArcpReadiness?.notStarted !== "number" ||
  typeof generatedDashboardSnapshotsBody.snapshots.programme.metrics
    ?.dataAccessAudit?.workflowEvents !== "number" ||
  typeof generatedDashboardSnapshotsBody.snapshots.programme.metrics
    ?.aiUsageAcceptance?.suggestions !== "number" ||
  typeof generatedDashboardSnapshotsBody.snapshots.portfolio.metrics
    ?.traineesByArcpReadiness?.notStarted !== "number" ||
  typeof generatedDashboardSnapshotsBody.snapshots.portfolio.metrics
    ?.dataAccessAudit?.workflowEvents !== "number" ||
  typeof generatedDashboardSnapshotsBody.snapshots.portfolio.metrics
    ?.aiUsageAcceptance?.suggestions !== "number"
) {
  throw new Error(
    "API smoke did not generate metric-bearing dashboard snapshots.",
  );
}

const assessmentTypesResponse = await app.request("/api/v1/assessment-types");
await expectStatus(Promise.resolve(assessmentTypesResponse), 200);
const assessmentTypesBody = (await assessmentTypesResponse.json()) as {
  types?: {
    id?: string;
    code?: string;
    name?: string;
    assessmentCategory?: string;
    formTemplateId?: string;
    requiresCaseLog?: boolean;
    allowsExternalAssessor?: boolean;
    allowsTraineeInitiated?: boolean;
    maxCurriculumMappings?: number;
    status?: string;
  }[];
  versions?: {
    id?: string;
    assessmentTypeId?: string;
    formTemplateVersionId?: string;
    rule?: Record<string, unknown>;
    status?: string;
  }[];
};
const cbdAssessmentType = assessmentTypesBody.types?.find(
  (type) => type.code === "CBD",
);
const cbdAssessmentTypeVersion = assessmentTypesBody.versions?.find(
  (version) =>
    version.assessmentTypeId === cbdAssessmentType?.id &&
    version.status === "active" &&
    version.rule?.requiresCaseLog === true,
);
if (
  !cbdAssessmentType?.id ||
  cbdAssessmentType.name !== "Case Based Discussion" ||
  cbdAssessmentType.assessmentCategory !== "clinical" ||
  cbdAssessmentType.requiresCaseLog !== true ||
  cbdAssessmentType.allowsExternalAssessor !== true ||
  cbdAssessmentType.allowsTraineeInitiated !== true ||
  cbdAssessmentType.maxCurriculumMappings !== 5 ||
  cbdAssessmentType.status !== "active" ||
  !cbdAssessmentTypeVersion?.formTemplateVersionId
) {
  throw new Error("API smoke did not expose assessment type metadata.");
}

const formTemplatesResponse = await app.request("/api/v1/form-templates");
await expectStatus(Promise.resolve(formTemplatesResponse), 200);
const formTemplatesBody = (await formTemplatesResponse.json()) as {
  templates?: {
    id?: string;
    name?: string;
    formType?: string;
    status?: string;
  }[];
  versions?: {
    id?: string;
    formTemplateId?: string;
    versionLabel?: string;
    publicationStatus?: string;
    schema?: Record<string, unknown>;
  }[];
  sections?: {
    id?: string;
    formTemplateVersionId?: string;
    key?: string;
    title?: string;
    sortOrder?: number;
  }[];
  fields?: {
    id?: string;
    formTemplateVersionId?: string;
    sectionId?: string;
    key?: string;
    label?: string;
    fieldType?: string;
    required?: boolean;
    editableRoleKeys?: string[];
  }[];
  options?: {
    id?: string;
    formFieldId?: string;
    value?: string;
    label?: string;
    score?: number;
    active?: boolean;
  }[];
  calculationRules?: {
    id?: string;
    formTemplateVersionId?: string;
    ruleKey?: string;
    ruleType?: string;
    expression?: Record<string, unknown>;
    status?: string;
  }[];
};
const wpbaTemplate = formTemplatesBody.templates?.find(
  (template) => template.formType === "wpba",
);
const wpbaVersion = formTemplatesBody.versions?.find(
  (version) =>
    version.formTemplateId === wpbaTemplate?.id &&
    version.versionLabel === "2026.1" &&
    version.publicationStatus === "published" &&
    Array.isArray(version.schema?.fields),
);
const wpbaSection = formTemplatesBody.sections?.find(
  (section) =>
    section.formTemplateVersionId === wpbaVersion?.id &&
    section.key === "assessment_details" &&
    section.title === "Assessment details",
);
const wpbaRatingField = formTemplatesBody.fields?.find(
  (field) =>
    field.formTemplateVersionId === wpbaVersion?.id &&
    field.sectionId === wpbaSection?.id &&
    field.key === "rating" &&
    field.label === "Global rating" &&
    field.fieldType === "rating" &&
    field.required === true &&
    field.editableRoleKeys?.includes("external_assessor"),
);
if (
  !wpbaTemplate?.id ||
  cbdAssessmentType.formTemplateId !== wpbaTemplate.id ||
  wpbaTemplate.name !== "Case Based Discussion" ||
  wpbaTemplate.status !== "active" ||
  !wpbaVersion?.id ||
  cbdAssessmentTypeVersion.formTemplateVersionId !== wpbaVersion.id ||
  !wpbaSection?.id ||
  !wpbaRatingField?.id ||
  !formTemplatesBody.options?.some(
    (option) =>
      option.formFieldId === wpbaRatingField.id &&
      option.value === "5" &&
      option.label === "5" &&
      option.score === 5 &&
      option.active === true,
  ) ||
  !formTemplatesBody.calculationRules?.some(
    (rule) =>
      rule.formTemplateVersionId === wpbaVersion.id &&
      rule.ruleKey === "global_rating_score" &&
      rule.ruleType === "score" &&
      rule.expression?.fieldKey === "rating" &&
      rule.status === "active",
  )
) {
  throw new Error("API smoke did not expose form builder metadata.");
}

const assessment = await app.request("/api/v1/assessment-requests", {
  method: "POST",
  body: JSON.stringify({
    assessorEmail: "assessor@example.com",
    assessorName: "Dr Assessor",
    assessorRoleLabel: "External assessor",
    requestMessage: "Please complete the linked case based discussion WPBA.",
    placementId: evidenceBody.activity.placementId,
    caseLogActivityId: evidenceBody.activity.id,
    dueAt: "2026-09-01T00:00:00.000Z",
  }),
  headers: { "content-type": "application/json" },
});
const assessmentBody = (await assessment.json()) as {
  request: {
    id: string;
    placementId?: string;
    caseLogActivityId?: string;
    assessorRoleLabel?: string;
    requestMessage?: string;
    dueAt?: string;
  };
  token: string;
};
if (
  assessmentBody.request.placementId !== evidenceBody.activity.placementId ||
  assessmentBody.request.caseLogActivityId !== evidenceBody.activity.id ||
  assessmentBody.request.assessorRoleLabel !== "External assessor" ||
  assessmentBody.request.requestMessage !==
    "Please complete the linked case based discussion WPBA." ||
  assessmentBody.request.dueAt !== "2026-09-01T00:00:00.000Z"
) {
  throw new Error("API smoke did not create assessment request detail fields.");
}
const assessmentCaseLinks = (await (
  await app.request(`/api/v1/assessment-requests/${assessmentBody.request.id}/case-links`)
).json()) as {
  caseLinks: {
    assessmentRequestId?: string;
    caseLogActivityId?: string;
    linkedByUserId?: string;
    status?: string;
    metadata?: Record<string, unknown>;
  }[];
};
if (
  !assessmentCaseLinks.caseLinks.some(
    (link) =>
      link.assessmentRequestId === assessmentBody.request.id &&
      link.caseLogActivityId === evidenceBody.activity.id &&
      link.linkedByUserId === "trainee_1" &&
      link.status === "active" &&
      link.metadata?.source === "assessment_request",
  )
) {
  throw new Error("API smoke did not create assessment case link.");
}
const createdAssessmentEvents = (await (
  await app.request(`/api/v1/assessment-requests/${assessmentBody.request.id}/events`)
).json()) as {
  events: {
    assessmentRequestId?: string;
    eventType?: string;
    actorUserId?: string;
    metadata?: Record<string, unknown>;
  }[];
};
if (
  !createdAssessmentEvents.events.some(
    (event) =>
      event.assessmentRequestId === assessmentBody.request.id &&
      event.eventType === "created" &&
      event.actorUserId === "trainee_1" &&
      event.metadata?.status === "sent",
  )
) {
  throw new Error("API smoke did not record assessment request created event.");
}
const automaticAssessmentReminders = (await (
  await app.request(`/api/v1/assessment-requests/${assessmentBody.request.id}/reminders`)
).json()) as {
  reminders: {
    id?: string;
    assessmentRequestId?: string;
    reminderType?: string;
    scheduledAt?: string;
    status?: string;
  }[];
};
if (
  !automaticAssessmentReminders.reminders.some(
    (reminder) =>
      reminder.assessmentRequestId === assessmentBody.request.id &&
      reminder.reminderType === "automatic" &&
      reminder.scheduledAt === "2026-09-01T00:00:00.000Z" &&
      reminder.status === "pending",
  )
) {
  throw new Error("API smoke did not create automatic assessment reminder.");
}
const manualAssessmentReminderResponse = await app.request(
  `/api/v1/assessment-requests/${assessmentBody.request.id}/reminders`,
  {
    method: "POST",
    body: JSON.stringify({
      reminderType: "manual",
      scheduledAt: "2026-08-25T09:00:00.000Z",
      metadata: { source: "api_smoke" },
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(manualAssessmentReminderResponse), 201);
const manualAssessmentReminder = (await manualAssessmentReminderResponse.json()) as {
  reminder: {
    id?: string;
    assessmentRequestId?: string;
    reminderType?: string;
    scheduledAt?: string;
    status?: string;
  };
};
if (
  !manualAssessmentReminder.reminder.id ||
  manualAssessmentReminder.reminder.assessmentRequestId !==
    assessmentBody.request.id ||
  manualAssessmentReminder.reminder.reminderType !== "manual" ||
  manualAssessmentReminder.reminder.scheduledAt !==
    "2026-08-25T09:00:00.000Z" ||
  manualAssessmentReminder.reminder.status !== "pending"
) {
  throw new Error("API smoke did not create manual assessment reminder.");
}
const sentAssessmentReminderResponse = await app.request(
  `/api/v1/assessment-requests/${assessmentBody.request.id}/reminders/${manualAssessmentReminder.reminder.id}/send`,
  { method: "POST" },
);
await expectStatus(Promise.resolve(sentAssessmentReminderResponse), 200);
const sentAssessmentReminder = (await sentAssessmentReminderResponse.json()) as {
  reminder: {
    id?: string;
    sentAt?: string;
    sentByUserId?: string;
    status?: string;
  };
};
if (
  sentAssessmentReminder.reminder.id !== manualAssessmentReminder.reminder.id ||
  sentAssessmentReminder.reminder.status !== "sent" ||
  sentAssessmentReminder.reminder.sentAt !== "2026-08-25T10:00:00.000Z" ||
  sentAssessmentReminder.reminder.sentByUserId !== "trainee_1"
) {
  throw new Error("API smoke did not mark assessment reminder sent.");
}

const submittedAssessment = await app.request(
  `/api/v1/assessment-requests/${assessmentBody.request.id}/submit`,
  {
    method: "POST",
    body: JSON.stringify({ token: assessmentBody.token }),
    headers: { "content-type": "application/json" },
  },
);
if (submittedAssessment.status !== 201) {
  throw new Error(`Expected assessment submit status 201, got ${submittedAssessment.status}.`);
}
const submittedAssessmentBody = (await submittedAssessment.json()) as {
  activity?: { id?: string };
  submission?: {
    id?: string;
    activityId?: string;
    lockedByUserId?: string;
    lockedAt?: string;
    metadata?: Record<string, unknown>;
    answers?: {
      id?: string;
      fieldKey?: string;
      valueTextSearch?: string;
      answeredByUserId?: string;
      answeredAt?: string;
      metadata?: Record<string, unknown>;
    }[];
  };
};
const submittedRatingAnswer = submittedAssessmentBody.submission?.answers?.find(
  (answer) => answer.fieldKey === "rating",
);
if (
  !submittedAssessmentBody.submission?.id ||
  submittedAssessmentBody.submission.activityId !==
    submittedAssessmentBody.activity?.id ||
  submittedAssessmentBody.submission.lockedByUserId !== "trainee_1" ||
  !submittedAssessmentBody.submission.lockedAt ||
  submittedAssessmentBody.submission.metadata?.source !==
    "external_assessment" ||
  !submittedRatingAnswer?.id ||
  submittedRatingAnswer.valueTextSearch !== "meets_expectations" ||
  submittedRatingAnswer.answeredByUserId !== "trainee_1" ||
  !submittedRatingAnswer.answeredAt
) {
  throw new Error(
    "API smoke did not return assessment form submission detail fields.",
  );
}
const submittedFormRevisions = (await (
  await app.request(
    `/api/v1/portfolios/demo/form-submissions/${submittedAssessmentBody.submission.id}/revisions`,
  )
).json()) as {
  revisions?: {
    formSubmissionId?: string;
    revisionNumber?: number;
    changedByUserId?: string;
    changeType?: string;
    after?: Record<string, unknown>;
    reason?: string;
    metadata?: Record<string, unknown>;
  }[];
};
if (
  !submittedFormRevisions.revisions?.some(
    (revision) =>
      revision.formSubmissionId === submittedAssessmentBody.submission?.id &&
      revision.revisionNumber === 1 &&
      revision.changedByUserId === "trainee_1" &&
      revision.changeType === "submit" &&
      revision.after?.status === "locked" &&
      revision.reason === "External assessment submitted." &&
      revision.metadata?.source === "assessment_submit",
  )
) {
  throw new Error("API smoke did not expose form submission revision history.");
}
const submittedFormSignatures = (await (
  await app.request(
    `/api/v1/portfolios/demo/form-submissions/${submittedAssessmentBody.submission.id}/signatures`,
  )
).json()) as {
  signatures?: {
    formSubmissionId?: string;
    signerUserId?: string;
    signerRole?: string;
    signatureMeaning?: string;
    signedAt?: string;
    signatureHash?: string;
    metadata?: Record<string, unknown>;
  }[];
};
if (
  !submittedFormSignatures.signatures?.some(
    (signature) =>
      signature.formSubmissionId === submittedAssessmentBody.submission?.id &&
      signature.signerUserId === "trainee_1" &&
      signature.signerRole === "trainee" &&
      signature.signatureMeaning === "author" &&
      Boolean(signature.signedAt) &&
      typeof signature.signatureHash === "string" &&
      signature.signatureHash.length === 64 &&
      signature.metadata?.source === "assessment_submit",
  )
) {
  throw new Error("API smoke did not expose form submission signature records.");
}
const submittedAssessmentEvents = (await (
  await app.request(`/api/v1/assessment-requests/${assessmentBody.request.id}/events`)
).json()) as {
  events: {
    assessmentRequestId?: string;
    eventType?: string;
    metadata?: Record<string, unknown>;
  }[];
};
if (
  !submittedAssessmentEvents.events.some(
    (event) =>
      event.assessmentRequestId === assessmentBody.request.id &&
      event.eventType === "submitted" &&
      event.metadata?.formSubmissionId === submittedAssessmentBody.submission?.id,
  )
) {
  throw new Error("API smoke did not record assessment request submitted event.");
}
if (
  !submittedAssessmentEvents.events.some(
    (event) =>
      event.assessmentRequestId === assessmentBody.request.id &&
      event.eventType === "reminder_sent" &&
      event.metadata?.reminderId === manualAssessmentReminder.reminder.id,
  )
) {
  throw new Error("API smoke did not record assessment reminder sent event.");
}
const listedAssessments = (await (
  await app.request("/api/v1/portfolios/demo/assessment-requests")
).json()) as {
  requests: {
    id: string;
    status: string;
    placementId?: string;
    caseLogActivityId?: string;
    assessorRoleLabel?: string;
    requestMessage?: string;
    dueAt?: string;
    submittedFormSubmissionId?: string;
  }[];
};
if (
  !listedAssessments.requests.some(
    (request) =>
      request.id === assessmentBody.request.id &&
      request.status === "submitted" &&
      request.placementId === evidenceBody.activity.placementId &&
      request.caseLogActivityId === evidenceBody.activity.id &&
      request.assessorRoleLabel === "External assessor" &&
      request.dueAt === "2026-09-01T00:00:00.000Z" &&
      request.submittedFormSubmissionId === submittedAssessmentBody.submission?.id,
  )
) {
  throw new Error("API smoke did not list the submitted assessment request.");
}
const formCurriculumMapping = await app.request(
  `/api/v1/portfolios/demo/form-submissions/${submittedAssessmentBody.submission.id}/curriculum-mappings`,
  {
    method: "POST",
    body: JSON.stringify({
      curriculumNodeId: "hlo2",
      status: "verified",
      metadata: { source: "api_smoke" },
    }),
    headers: { "content-type": "application/json" },
  },
);
const formCurriculumMappingBody = (await formCurriculumMapping.json()) as {
  mapping?: {
    formSubmissionId?: string;
    curriculumNodeId?: string;
    status?: string;
    metadata?: Record<string, unknown>;
  };
};
if (
  formCurriculumMapping.status !== 201 ||
  formCurriculumMappingBody.mapping?.formSubmissionId !==
    submittedAssessmentBody.submission.id ||
  formCurriculumMappingBody.mapping.curriculumNodeId !== "hlo2" ||
  formCurriculumMappingBody.mapping.status !== "verified" ||
  formCurriculumMappingBody.mapping.metadata?.source !== "api_smoke"
) {
  throw new Error("API smoke did not create a form curriculum mapping.");
}
const listedFormCurriculumMappings = (await (
  await app.request(
    `/api/v1/portfolios/demo/form-submissions/${submittedAssessmentBody.submission.id}/curriculum-mappings`,
  )
).json()) as { mappings?: { curriculumNodeId?: string; status?: string }[] };
if (
  !listedFormCurriculumMappings.mappings?.some(
    (mapping) =>
      mapping.curriculumNodeId === "hlo2" && mapping.status === "verified",
  )
) {
  throw new Error("API smoke did not list form curriculum mappings.");
}
const requirementProgressBefore = (await (
  await app.request("/api/v1/portfolios/demo/requirement-progress-snapshots")
).json()) as {
  requirementSets?: { id: string; name?: string }[];
  snapshots?: { id?: string }[];
};
if (!requirementProgressBefore.requirementSets?.[0]?.id) {
  throw new Error("API smoke did not list requirement sets.");
}
const requirementProgress = await app.request(
  "/api/v1/portfolios/demo/requirement-progress-snapshots",
  {
    method: "POST",
    body: JSON.stringify({
      requirementSetId: requirementProgressBefore.requirementSets[0].id,
      metadata: { source: "api_smoke" },
    }),
    headers: { "content-type": "application/json" },
  },
);
const requirementProgressBody = (await requirementProgress.json()) as {
  snapshot?: {
    id?: string;
    progress?: {
      totalRules?: number;
      metRules?: number;
      blockingUnmetRules?: number;
    };
    missingItems?: unknown[];
    blockingItems?: unknown[];
    metadata?: Record<string, unknown>;
  };
};
if (
  requirementProgress.status !== 201 ||
  requirementProgressBody.snapshot?.progress?.totalRules !== 2 ||
  (requirementProgressBody.snapshot.progress.metRules ?? 0) < 2 ||
  requirementProgressBody.snapshot.progress.blockingUnmetRules !== 0 ||
  requirementProgressBody.snapshot.metadata?.source !== "api_smoke"
) {
  throw new Error("API smoke did not generate requirement progress.");
}
const requirementProgressAfter = (await (
  await app.request("/api/v1/portfolios/demo/requirement-progress-snapshots")
).json()) as {
  snapshots?: { id?: string; progress?: { totalRules?: number } }[];
};
if (
  !requirementProgressAfter.snapshots?.some(
    (snapshot) =>
      snapshot.id === requirementProgressBody.snapshot?.id &&
      snapshot.progress?.totalRules === 2,
  )
) {
  throw new Error("API smoke did not list requirement progress snapshots.");
}

const createdReviewRequestResponse = await app.request(
  "/api/v1/portfolios/demo/review-requests",
  { method: "POST" },
);
await expectStatus(Promise.resolve(createdReviewRequestResponse), 201);
const createdReviewRequest = (await createdReviewRequestResponse.json()) as {
  request?: {
    id?: string;
    reviewType?: string;
    placementId?: string;
    reviewPeriodId?: string;
    formSubmissionId?: string;
  };
};
if (
  !createdReviewRequest.request?.id ||
  createdReviewRequest.request.reviewType !== "esr" ||
  createdReviewRequest.request.placementId !== evidenceBody.activity.placementId ||
  createdReviewRequest.request.formSubmissionId !== submittedAssessmentBody.submission?.id
) {
  throw new Error("API smoke did not create detailed review request.");
}
const createdReviewRequestEvents = (await (
  await app.request(
    `/api/v1/review-requests/${createdReviewRequest.request.id}/events`,
  )
).json()) as {
  events?: {
    reviewRequestId?: string;
    eventType?: string;
    actorUserId?: string;
    metadata?: Record<string, unknown>;
  }[];
};
if (
  !createdReviewRequestEvents.events?.some(
    (event) =>
      event.reviewRequestId === createdReviewRequest.request?.id &&
      event.eventType === "sent" &&
      event.actorUserId === "trainee_1" &&
      event.metadata?.reviewType === "esr" &&
      event.metadata.formSubmissionId === submittedAssessmentBody.submission?.id,
  )
) {
  throw new Error("API smoke did not expose review request lifecycle events.");
}
const createdSupervisionMeetingResponse = await app.request(
  "/api/v1/portfolios/demo/supervision-meetings",
  { method: "POST" },
);
await expectStatus(Promise.resolve(createdSupervisionMeetingResponse), 201);
const createdSupervisionMeeting = (await createdSupervisionMeetingResponse.json()) as {
  meeting?: {
    id?: string;
    placementId?: string;
    supervisorUserId?: string;
    meetingType?: string;
    status?: string;
    scheduledAt?: string;
    occurredAt?: string;
    activityId?: string;
    metadata?: Record<string, unknown>;
  };
  activity?: { id?: string; activityType?: string; submissionStatus?: string };
  attendees?: {
    supervisionMeetingId?: string;
    userId?: string;
    attendeeRole?: string;
    attendanceStatus?: string;
    metadata?: Record<string, unknown>;
  }[];
  actions?: {
    supervisionMeetingId?: string;
    title?: string;
    assignedToUserId?: string;
    dueDate?: string;
    status?: string;
    linkedPdpItemId?: string;
    metadata?: Record<string, unknown>;
  }[];
};
if (
  !createdSupervisionMeeting.meeting?.id ||
  createdSupervisionMeeting.meeting.placementId !== evidenceBody.activity.placementId ||
  createdSupervisionMeeting.meeting.supervisorUserId !== "supervisor_1" ||
  createdSupervisionMeeting.meeting.meetingType !== "regular" ||
  createdSupervisionMeeting.meeting.status !== "completed" ||
  createdSupervisionMeeting.meeting.scheduledAt !== "2026-09-15T09:00:00.000Z" ||
  createdSupervisionMeeting.meeting.occurredAt !== "2026-09-15T09:30:00.000Z" ||
  createdSupervisionMeeting.meeting.activityId !== createdSupervisionMeeting.activity?.id ||
  createdSupervisionMeeting.meeting.metadata?.source !== "api_demo" ||
  createdSupervisionMeeting.activity?.activityType !== "supervision" ||
  createdSupervisionMeeting.activity.submissionStatus !== "locked" ||
  !createdSupervisionMeeting.attendees?.some(
    (attendee) =>
      attendee.supervisionMeetingId === createdSupervisionMeeting.meeting?.id &&
      attendee.userId === "trainee_1" &&
      attendee.attendeeRole === "trainee" &&
      attendee.attendanceStatus === "attended" &&
      attendee.metadata?.source === "api_demo",
  ) ||
  !createdSupervisionMeeting.attendees.some(
    (attendee) =>
      attendee.supervisionMeetingId === createdSupervisionMeeting.meeting?.id &&
      attendee.userId === "supervisor_1" &&
      attendee.attendeeRole === "supervisor" &&
      attendee.attendanceStatus === "attended",
  ) ||
  !createdSupervisionMeeting.actions?.some(
    (action) =>
      action.supervisionMeetingId === createdSupervisionMeeting.meeting?.id &&
      action.title === "Add reflective PDP action" &&
      action.assignedToUserId === "trainee_1" &&
      action.dueDate === "2026-09-30" &&
      action.status === "open" &&
      Boolean(action.linkedPdpItemId) &&
      action.metadata?.source === "api_demo",
  )
) {
  throw new Error("API smoke did not create a completed supervision meeting.");
}
const listedSupervisionMeetingAttendees = (await (
  await app.request(
    `/api/v1/supervision-meetings/${createdSupervisionMeeting.meeting.id}/attendees`,
  )
).json()) as {
  attendees?: {
    supervisionMeetingId?: string;
    userId?: string;
    attendeeRole?: string;
    attendanceStatus?: string;
  }[];
};
if (
  !listedSupervisionMeetingAttendees.attendees?.some(
    (attendee) =>
      attendee.userId === "trainee_1" &&
      attendee.attendeeRole === "trainee" &&
      attendee.attendanceStatus === "attended",
  ) ||
  !listedSupervisionMeetingAttendees.attendees.some(
    (attendee) =>
      attendee.userId === "supervisor_1" &&
      attendee.attendeeRole === "supervisor" &&
      attendee.attendanceStatus === "attended",
  )
) {
  throw new Error("API smoke did not expose supervision meeting attendees.");
}
const listedSupervisionActions = (await (
  await app.request(
    `/api/v1/supervision-meetings/${createdSupervisionMeeting.meeting.id}/actions`,
  )
).json()) as {
  actions?: {
    title?: string;
    assignedToUserId?: string;
    dueDate?: string;
    status?: string;
    linkedPdpItemId?: string;
  }[];
};
if (
  !listedSupervisionActions.actions?.some(
    (action) =>
      action.title === "Add reflective PDP action" &&
      action.assignedToUserId === "trainee_1" &&
      action.dueDate === "2026-09-30" &&
      action.status === "open" &&
      Boolean(action.linkedPdpItemId),
  )
) {
  throw new Error("API smoke did not expose supervision actions.");
}

const releasedMsfResponse = await app.request(
  "/api/v1/portfolios/demo/msf/release",
  { method: "POST" },
);
await expectStatus(Promise.resolve(releasedMsfResponse), 201);
const releasedMsf = (await releasedMsfResponse.json()) as {
  cycle?: {
    placementId?: string;
    reviewPeriodId?: string;
    targetResponseCount?: number;
    minimumResponseCount?: number;
    openedByUserId?: string;
  };
  report?: {
    id?: string;
    generatedAt?: string;
    releaseStatus?: string;
    responseCount?: number;
    msfType?: string;
    report?: { responseCount?: number; anonymityGroups?: string[] };
    releasedByUserId?: string;
    releasedAt?: string;
  };
};
if (
  releasedMsf.cycle?.placementId !== evidenceBody.activity.placementId ||
  !releasedMsf.cycle.reviewPeriodId ||
  releasedMsf.cycle.targetResponseCount !== 4 ||
  releasedMsf.cycle.minimumResponseCount !== 2 ||
  releasedMsf.cycle.openedByUserId !== "trainee_1" ||
  releasedMsf.report?.releaseStatus !== "released_to_trainee" ||
  !releasedMsf.report.generatedAt ||
  releasedMsf.report.responseCount !== 2 ||
  releasedMsf.report.msfType !== "360_feedback" ||
  releasedMsf.report.report?.responseCount !== 2 ||
  !releasedMsf.report.report.anonymityGroups?.includes("peer") ||
  releasedMsf.report.releasedByUserId !== "supervisor_1" ||
  !releasedMsf.report.releasedAt
) {
  throw new Error("API smoke did not create detailed MSF cycle release.");
}
const msfReleaseEvents = (await (
  await app.request(
    `/api/v1/msf-reports/${releasedMsf.report.id}/release-events`,
  )
).json()) as {
  events: {
    msfReportId?: string;
    eventType?: string;
    actorUserId?: string;
    eventAt?: string;
    metadata?: { responseCount?: number };
  }[];
};
if (
  !releasedMsf.report.id ||
  !msfReleaseEvents.events.some(
    (event) =>
      event.msfReportId === releasedMsf.report?.id &&
      event.eventType === "generated" &&
      event.actorUserId === "supervisor_1" &&
      Boolean(event.eventAt) &&
      event.metadata?.responseCount === 2,
  ) ||
  !msfReleaseEvents.events.some(
    (event) =>
      event.msfReportId === releasedMsf.report?.id &&
      event.eventType === "released" &&
      event.actorUserId === "supervisor_1" &&
      Boolean(event.eventAt) &&
      event.metadata?.responseCount === 2,
  )
) {
  throw new Error("API smoke did not expose MSF release event history.");
}

for (const path of [
  "/api/v1/portfolios/demo/supervisor-reports",
  "/api/v1/exports",
  "/api/v1/hospital/sync-runs",
  "/api/v1/integrations/data-sharing-agreements",
  "/api/v1/integrations/data-sharing-agreements/lms",
  "/api/v1/integrations/data-sharing-agreements/hr",
  "/api/v1/integrations/identity-provider/connections",
  "/api/v1/integrations/service-accounts",
  "/api/v1/integrations/external-identity-links",
  "/api/v1/integrations/identity-provider/links",
  "/api/v1/integrations/identity-provider/sync",
  "/api/v1/integrations/smart/connections",
  "/api/v1/integrations/smart/launch",
  "/api/v1/integrations/smart/callback",
  "/api/v1/integrations/smart/source-resource-reference",
  "/api/v1/mcp/clients",
  "/api/v1/mcp/tools",
  "/api/v1/mcp/tool-permissions",
  "/api/v1/hospital/case-transfers/import",
  "/api/v1/integrations/lms/attendance/import",
  "/api/v1/integrations/hr/placements/import",
  "/api/v1/mcp/invocations",
]) {
  await expectStatus(app.request(path, { method: "POST" }), 201);
}

const listedIdentityGovernanceBeforeGrant = (await (
  await app.request("/api/v1/identity/governance")
).json()) as {
  summary?: {
    userProfiles?: number;
    verifiedIdentifiers?: number;
    activeProfessionalRegistrations?: number;
    roleDefinitions?: number;
    permissionDefinitions?: number;
    highRiskPermissions?: number;
    activeRoleBindings?: number;
    activeAccessGrants?: number;
    activeDelegations?: number;
    activeSupportSessions?: number;
    programmes?: number;
    cohorts?: number;
    activeCohortMemberships?: number;
  };
  userProfiles?: { userId: string; displayName: string; onboardingStatus: string }[];
  programmes?: { id: string; name: string; status: string }[];
  cohorts?: { id: string; name: string; programmeId: string; status: string }[];
  cohortMemberships?: { id: string; userId: string; cohortId: string; status: string }[];
  roleDefinitions?: { id: string; key: string; isAssignableByAdmin: boolean }[];
  permissionDefinitions?: { key: string; riskLevel: string }[];
  roleBindings?: { userId: string; roleKey?: string; scopeType: string }[];
  accessGrants?: { granteeUserId: string; permissionKey: string; status: string }[];
  delegations?: { id: string; status: string; permissionKey: string }[];
  supportAccessSessions?: {
    id: string;
    supportUserId: string;
    readOnly: boolean;
    status: string;
  }[];
};
if (
  !listedIdentityGovernanceBeforeGrant.summary ||
  (listedIdentityGovernanceBeforeGrant.summary.userProfiles ?? 0) < 8 ||
  (listedIdentityGovernanceBeforeGrant.summary.verifiedIdentifiers ?? 0) < 2 ||
  (listedIdentityGovernanceBeforeGrant.summary.activeProfessionalRegistrations ??
    0) < 2 ||
  (listedIdentityGovernanceBeforeGrant.summary.roleDefinitions ?? 0) < 8 ||
  (listedIdentityGovernanceBeforeGrant.summary.permissionDefinitions ?? 0) < 5 ||
  (listedIdentityGovernanceBeforeGrant.summary.highRiskPermissions ?? 0) < 2 ||
  (listedIdentityGovernanceBeforeGrant.summary.activeRoleBindings ?? 0) < 3 ||
  (listedIdentityGovernanceBeforeGrant.summary.activeAccessGrants ?? 0) < 1 ||
  (listedIdentityGovernanceBeforeGrant.summary.activeDelegations ?? 0) < 1 ||
  (listedIdentityGovernanceBeforeGrant.summary.activeSupportSessions ?? 0) < 1 ||
  (listedIdentityGovernanceBeforeGrant.summary.programmes ?? 0) < 1 ||
  (listedIdentityGovernanceBeforeGrant.summary.cohorts ?? 0) < 1 ||
  (listedIdentityGovernanceBeforeGrant.summary.activeCohortMemberships ?? 0) < 1 ||
  !listedIdentityGovernanceBeforeGrant.userProfiles?.some(
    (profile) =>
      profile.userId === "auditor_1" &&
      profile.onboardingStatus === "complete",
  ) ||
  !listedIdentityGovernanceBeforeGrant.roleDefinitions?.some(
    (role) => role.key === "auditor" && role.isAssignableByAdmin,
  ) ||
  !listedIdentityGovernanceBeforeGrant.programmes?.some(
    (programme) =>
      programme.name === "Psychiatry Core Training" &&
      programme.status === "active",
  ) ||
  !listedIdentityGovernanceBeforeGrant.cohorts?.some(
    (cohort) => cohort.name === "CT1 2026 intake" && cohort.status === "active",
  ) ||
  !listedIdentityGovernanceBeforeGrant.cohortMemberships?.some(
    (membership) =>
      membership.userId === "trainee_1" && membership.status === "active",
  ) ||
  !listedIdentityGovernanceBeforeGrant.permissionDefinitions?.some(
    (permission) =>
      permission.key === "export.audit" &&
      permission.riskLevel === "restricted",
  ) ||
  !listedIdentityGovernanceBeforeGrant.accessGrants?.some(
    (grant) =>
      grant.granteeUserId === "supervisor_1" &&
      grant.permissionKey === "portfolio.read" &&
      grant.status === "active",
  ) ||
  !listedIdentityGovernanceBeforeGrant.supportAccessSessions?.some(
    (session) => session.supportUserId === "support_1" && session.readOnly,
  )
) {
  throw new Error("API smoke did not list identity governance state.");
}

const listedIdentityPermissionAudit = (await (
  await app.request("/api/v1/identity/permission-audit")
).json()) as {
  summary?: {
    entries?: number;
    allowed?: number;
    pending?: number;
    blocked?: number;
    restricted?: number;
    usersCovered?: number;
  };
  entries?: {
    userId: string;
    permissionKey: string;
    sourceType: string;
    decision: string;
    riskLevel: string;
    evidence?: string[];
  }[];
};
if (
  !listedIdentityPermissionAudit.summary ||
  (listedIdentityPermissionAudit.summary.entries ?? 0) < 6 ||
  (listedIdentityPermissionAudit.summary.allowed ?? 0) < 4 ||
  (listedIdentityPermissionAudit.summary.pending ?? 0) < 0 ||
  (listedIdentityPermissionAudit.summary.usersCovered ?? 0) < 4 ||
  !listedIdentityPermissionAudit.entries?.some(
    (entry) =>
      entry.userId === "trainee_1" &&
      entry.permissionKey === "portfolio.read" &&
      entry.sourceType === "role_binding" &&
      entry.decision === "allowed",
  ) ||
  !listedIdentityPermissionAudit.entries?.some(
    (entry) =>
      entry.permissionKey === "portfolio.read" &&
      entry.sourceType === "access_grant" &&
      entry.decision === "allowed",
  ) ||
  !listedIdentityPermissionAudit.entries?.some(
    (entry) =>
      entry.permissionKey === "programme.membership" &&
      entry.sourceType === "cohort_membership" &&
      entry.decision === "allowed",
  ) ||
  !listedIdentityPermissionAudit.entries?.some(
    (entry) =>
      entry.permissionKey === "support.read_only_session" &&
      entry.sourceType === "support_access",
  )
) {
  throw new Error("API smoke did not list identity permission audit drill-downs.");
}

const auditorRoleGrant = (await (
  await app.request("/api/v1/identity/role-bindings/auditor", {
    method: "POST",
  })
).json()) as {
  binding?: {
    userId: string;
    roleKey?: string;
    scopeType: string;
    scopeId: string;
    assignmentReason?: string;
    status: string;
  };
};
if (
  auditorRoleGrant.binding?.userId !== "auditor_1" ||
  auditorRoleGrant.binding.roleKey !== "auditor" ||
  auditorRoleGrant.binding.scopeType !== "tenant" ||
  auditorRoleGrant.binding.status !== "active" ||
  auditorRoleGrant.binding.assignmentReason !==
    "identity_governance_audit_coverage"
) {
  throw new Error("API smoke did not grant auditor identity role binding.");
}

const activeCohortMembershipId =
  listedIdentityGovernanceBeforeGrant.cohortMemberships?.find(
    (membership) =>
      membership.userId === "trainee_1" && membership.status === "active",
  )?.id;
if (!activeCohortMembershipId) {
  throw new Error("API smoke did not find an active cohort membership.");
}

const endedCohortMembership = (await (
  await app.request(
    `/api/v1/identity/cohort-memberships/${activeCohortMembershipId}/leave`,
    { method: "POST" },
  )
).json()) as { membership?: { id: string; userId: string; status: string } };
if (
  endedCohortMembership.membership?.id !== activeCohortMembershipId ||
  endedCohortMembership.membership.userId !== "trainee_1" ||
  endedCohortMembership.membership.status !== "inactive"
) {
  throw new Error("API smoke did not end trainee cohort membership.");
}

const addedCohortMembership = (await (
  await app.request("/api/v1/identity/cohort-memberships/trainee", {
    method: "POST",
  })
).json()) as {
  membership?: { id: string; userId: string; programmeId?: string; status: string };
};
if (
  !addedCohortMembership.membership?.id ||
  addedCohortMembership.membership.userId !== "trainee_1" ||
  addedCohortMembership.membership.status !== "active" ||
  addedCohortMembership.membership.programmeId !==
    "10000000-0000-0000-0000-000000000004"
) {
  throw new Error("API smoke did not add trainee cohort membership.");
}

const activeDelegationId =
  listedIdentityGovernanceBeforeGrant.delegations?.find(
    (delegation) =>
      delegation.permissionKey === "portfolio.read" &&
      delegation.status === "active",
  )?.id;
if (!activeDelegationId) {
  throw new Error("API smoke did not find an active identity delegation.");
}

const revokedDelegation = (await (
  await app.request(`/api/v1/identity/delegations/${activeDelegationId}/revoke`, {
    method: "POST",
  })
).json()) as { delegation?: { id: string; status: string } };
if (
  revokedDelegation.delegation?.id !== activeDelegationId ||
  revokedDelegation.delegation.status !== "revoked"
) {
  throw new Error("API smoke did not revoke the identity delegation.");
}

const createdDelegation = (await (
  await app.request("/api/v1/identity/delegations", { method: "POST" })
).json()) as {
  delegation?: { toUserId: string; permissionKey: string; status: string };
};
if (
  createdDelegation.delegation?.toUserId !== "reviewer_1" ||
  createdDelegation.delegation.permissionKey !== "portfolio.read" ||
  createdDelegation.delegation.status !== "active"
) {
  throw new Error("API smoke did not create a replacement identity delegation.");
}

const activeSupportSessionId =
  listedIdentityGovernanceBeforeGrant.supportAccessSessions?.find(
    (session) => session.supportUserId === "support_1" && session.status === "active",
  )?.id;
if (!activeSupportSessionId) {
  throw new Error("API smoke did not find an active support access session.");
}

const revokedSupportSession = (await (
  await app.request(
    `/api/v1/identity/support-access-sessions/${activeSupportSessionId}/revoke`,
    { method: "POST" },
  )
).json()) as { session?: { id: string; status: string } };
if (
  revokedSupportSession.session?.id !== activeSupportSessionId ||
  revokedSupportSession.session.status !== "revoked"
) {
  throw new Error("API smoke did not revoke the active support access session.");
}

const requestedSupportSession = (await (
  await app.request("/api/v1/identity/support-access-sessions", {
    method: "POST",
  })
).json()) as {
  session?: { id: string; ticketReference?: string; status: string; readOnly: boolean };
};
if (
  !requestedSupportSession.session?.id ||
  requestedSupportSession.session.ticketReference !== "SUP-1002" ||
  requestedSupportSession.session.status !== "pending" ||
  !requestedSupportSession.session.readOnly
) {
  throw new Error("API smoke did not request pending support access.");
}

const approvedSupportSession = (await (
  await app.request(
    `/api/v1/identity/support-access-sessions/${requestedSupportSession.session.id}/approve`,
    { method: "POST" },
  )
).json()) as { session?: { id: string; approvedByUserId?: string; status: string } };
if (
  approvedSupportSession.session?.id !== requestedSupportSession.session.id ||
  approvedSupportSession.session.status !== "active" ||
  approvedSupportSession.session.approvedByUserId !== "admin_1"
) {
  throw new Error("API smoke did not approve pending support access.");
}

const revokedApprovedSupportSession = (await (
  await app.request(
    `/api/v1/identity/support-access-sessions/${requestedSupportSession.session.id}/revoke`,
    { method: "POST" },
  )
).json()) as { session?: { id: string; status: string } };
if (
  revokedApprovedSupportSession.session?.id !== requestedSupportSession.session.id ||
  revokedApprovedSupportSession.session.status !== "revoked"
) {
  throw new Error("API smoke did not revoke approved support access.");
}

const serviceAccountsBody = (await (
  await app.request("/api/v1/integrations/service-accounts")
).json()) as {
  accounts: {
    id: string;
    name: string;
    tokenStatus: string;
    status: string;
    scopes: string[];
    lastRotatedAt?: string;
  }[];
};
const dataSharingAgreementsBody = (await (
  await app.request("/api/v1/integrations/data-sharing-agreements")
).json()) as {
  agreements: {
    id: string;
    agreementType: string;
    allowedDataCategories: string[];
    prohibitedDataCategories: string[];
    status: string;
    effectiveTo?: string;
    metadata?: Record<string, unknown>;
  }[];
};
const dataSharingAgreement = dataSharingAgreementsBody.agreements.find(
  (agreement) =>
    agreement.agreementType === "ehr_to_portfolio" &&
    agreement.status === "active" &&
    agreement.allowedDataCategories.includes("deidentified_case_summary") &&
    agreement.prohibitedDataCategories.includes("patient_name"),
);
if (!dataSharingAgreement) {
  throw new Error("API smoke did not create the data sharing agreement.");
}
const lmsDataSharingAgreement = dataSharingAgreementsBody.agreements.find(
  (agreement) =>
    agreement.agreementType === "lms_to_portfolio" &&
    agreement.status === "active" &&
    agreement.allowedDataCategories.includes("teaching_attendance"),
);
if (!lmsDataSharingAgreement) {
  throw new Error("API smoke did not create the LMS data sharing agreement.");
}
const hrDataSharingAgreement = dataSharingAgreementsBody.agreements.find(
  (agreement) =>
    agreement.agreementType === "hr_to_portfolio" &&
    agreement.status === "active" &&
    agreement.allowedDataCategories.includes("placement_assignment") &&
    agreement.allowedDataCategories.includes("supervisor_assignment") &&
    agreement.prohibitedDataCategories.includes("payroll"),
);
if (!hrDataSharingAgreement) {
  throw new Error("API smoke did not create the HR data sharing agreement.");
}

await expectStatus(
  app.request(
    `/api/v1/integrations/data-sharing-agreements/${lmsDataSharingAgreement.id}/expire`,
    {
      method: "POST",
    },
  ),
  201,
);
await expectStatus(
  app.request(
    `/api/v1/integrations/data-sharing-agreements/${lmsDataSharingAgreement.id}/renew`,
    {
      method: "POST",
    },
  ),
  201,
);
const lifecycleAgreementsBody = (await (
  await app.request("/api/v1/integrations/data-sharing-agreements")
).json()) as typeof dataSharingAgreementsBody;
if (
  !lifecycleAgreementsBody.agreements.some(
    (agreement) =>
      agreement.id === lmsDataSharingAgreement.id &&
      agreement.status === "expired" &&
      agreement.effectiveTo === "2026-06-30" &&
      agreement.metadata?.lifecycleReason === "scheduled_lifecycle_review",
  ) ||
  !lifecycleAgreementsBody.agreements.some(
    (agreement) =>
      agreement.agreementType === "lms_to_portfolio" &&
      agreement.status === "active" &&
      agreement.metadata?.renewedFromAgreementId ===
        lmsDataSharingAgreement.id &&
      agreement.metadata.lifecycleReason === "annual_lifecycle_review",
  )
) {
  throw new Error("API smoke did not expire and renew an LMS agreement.");
}
const serviceAccount = serviceAccountsBody.accounts.find(
  (account) =>
    account.name === "Hospital FHIR service account" &&
    account.tokenStatus === "active" &&
    account.status === "active" &&
    account.scopes.includes("patient/*.read"),
);
if (!serviceAccount) {
  throw new Error("API smoke did not create the integration service account.");
}

await expectStatus(
  app.request(
    `/api/v1/integrations/service-accounts/${serviceAccount.id}/rotate`,
    {
      method: "POST",
    },
  ),
  201,
);

const externalIdentityLinksBody = (await (
  await app.request("/api/v1/integrations/external-identity-links")
).json()) as {
  links: {
    id: string;
    userId: string;
    externalUserId: string;
    status: string;
    verifiedAt?: string;
  }[];
};
const externalIdentityLink = externalIdentityLinksBody.links.find(
  (link) =>
    link.userId === "trainee_1" &&
    link.externalUserId === "hospital-patient-demo-001" &&
    link.status === "pending",
);
if (!externalIdentityLink) {
  throw new Error("API smoke did not create the external identity link.");
}

await expectStatus(
  app.request(
    `/api/v1/integrations/external-identity-links/${externalIdentityLink.id}/verify`,
    {
      method: "POST",
    },
  ),
  201,
);

const supervisionWithPdpSnapshot = (await (
  await app.request("/api/v1/portfolios/demo/supervision")
).json()) as {
  supervisorRelationships?: {
    id: string;
    supervisorUserId: string;
    status: string;
  }[];
  supervisorRelationshipEvents?: {
    supervisorRelationshipId: string;
    eventType: string;
  }[];
  reports?: {
    pdpSummary?: {
      items?: {
        title: string;
        status: string;
        reviewCount: number;
        latestReviewComment?: string;
      }[];
    };
  }[];
};
if (
  !supervisionWithPdpSnapshot.reports?.some((report) =>
    report.pdpSummary?.items?.some(
      (item) =>
        item.title === "Follow-up reflection" &&
        item.status === "in_progress" &&
        item.reviewCount > 0 &&
        item.latestReviewComment === "Supervisor reviewed current PDP progress",
    ),
  )
) {
  throw new Error(
    "API smoke did not freeze PDP summary into supervisor report.",
  );
}
const supervisorNomination = await app.request(
  "/api/v1/portfolios/demo/supervisor-relationships",
  {
    method: "POST",
    body: JSON.stringify({
      supervisorUserId: "supervisor_2",
      supervisorRole: "clinical_supervisor",
      startsOn: "2026-07-01",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(supervisorNomination), 201);
const supervisorNominationBody = (await supervisorNomination.json()) as {
  relationship?: { id?: string; supervisorUserId?: string; status?: string };
  event?: { eventType?: string };
  notifications?: {
    userId?: string;
    notificationType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
  }[];
  workflowEvents?: {
    eventType?: string;
    resourceType?: string;
    resourceId?: string;
  }[];
  tasks?: {
    assignedToUserId?: string;
    taskType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
  }[];
};
if (
  !supervisorNominationBody.relationship?.id ||
  supervisorNominationBody.relationship.supervisorUserId !== "supervisor_2" ||
  supervisorNominationBody.relationship.status !== "nominated" ||
  supervisorNominationBody.event?.eventType !== "nominated" ||
  !supervisorNominationBody.notifications?.some(
    (notification) =>
      notification.userId === "supervisor_2" &&
      notification.notificationType === "supervisor.nomination" &&
      notification.resourceType === "supervisor_relationship" &&
      notification.resourceId === supervisorNominationBody.relationship?.id &&
      notification.status === "unread",
  ) ||
  !supervisorNominationBody.notifications.some(
    (notification) =>
      notification.userId === "trainee_1" &&
      notification.notificationType === "supervisor.nomination_created",
  ) ||
  !supervisorNominationBody.workflowEvents?.some(
    (event) =>
      event.eventType === "notification.supervisor.nomination" &&
      event.resourceId === supervisorNominationBody.relationship?.id,
  ) ||
  !supervisorNominationBody.tasks?.some(
    (task) =>
      task.assignedToUserId === "supervisor_2" &&
      task.taskType === "review_pdp" &&
      task.resourceId === supervisorNominationBody.relationship?.id &&
      task.status === "open",
  )
) {
  throw new Error(
    "API smoke did not nominate supervisor relationship with notification delivery.",
  );
}
const supervisorAcceptance = await app.request(
  `/api/v1/portfolios/demo/supervisor-relationships/${supervisorNominationBody.relationship.id}/accept`,
  { method: "POST" },
);
await expectStatus(Promise.resolve(supervisorAcceptance), 200);
const supervisorAcceptanceBody = (await supervisorAcceptance.json()) as {
  relationship?: { id?: string; status?: string; acceptedAt?: string };
  event?: { eventType?: string };
  completedTasks?: {
    assignedToUserId?: string;
    resourceId?: string;
    status?: string;
  }[];
};
if (
  supervisorAcceptanceBody.relationship?.status !== "active" ||
  !supervisorAcceptanceBody.relationship.acceptedAt ||
  supervisorAcceptanceBody.event?.eventType !== "accepted" ||
  !supervisorAcceptanceBody.completedTasks?.some(
    (task) =>
      task.assignedToUserId === "supervisor_2" &&
      task.resourceId === supervisorNominationBody.relationship?.id &&
      task.status === "done",
  )
) {
  throw new Error(
    "API smoke did not accept supervisor relationship and complete nomination task.",
  );
}
const supervisorExtension = await app.request(
  `/api/v1/portfolios/demo/supervisor-relationships/${supervisorNominationBody.relationship.id}/extend`,
  {
    method: "POST",
    body: JSON.stringify({ endsOn: "2026-12-31" }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(supervisorExtension), 200);
const supervisorExtensionBody = (await supervisorExtension.json()) as {
  relationship?: { id?: string; endsOn?: string };
  event?: { eventType?: string };
};
if (
  supervisorExtensionBody.relationship?.endsOn !== "2026-12-31" ||
  supervisorExtensionBody.event?.eventType !== "extended"
) {
  throw new Error("API smoke did not extend supervisor relationship.");
}
const supervisorRoleChange = await app.request(
  `/api/v1/portfolios/demo/supervisor-relationships/${supervisorNominationBody.relationship.id}/role`,
  {
    method: "POST",
    body: JSON.stringify({ supervisorRole: "educational_supervisor" }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(supervisorRoleChange), 200);
const supervisorRoleChangeBody = (await supervisorRoleChange.json()) as {
  relationship?: { id?: string; supervisorRole?: string };
  event?: { eventType?: string };
};
if (
  supervisorRoleChangeBody.relationship?.supervisorRole !==
    "educational_supervisor" ||
  supervisorRoleChangeBody.event?.eventType !== "role_changed"
) {
  throw new Error("API smoke did not change supervisor relationship role.");
}
const supervisorEnd = await app.request(
  `/api/v1/portfolios/demo/supervisor-relationships/${supervisorNominationBody.relationship.id}/end`,
  { method: "POST" },
);
await expectStatus(Promise.resolve(supervisorEnd), 200);
const supervisorEndBody = (await supervisorEnd.json()) as {
  relationship?: { id?: string; status?: string; endedAt?: string };
  event?: { eventType?: string };
};
if (
  supervisorEndBody.relationship?.status !== "ended" ||
  !supervisorEndBody.relationship.endedAt ||
  supervisorEndBody.event?.eventType !== "ended"
) {
  throw new Error("API smoke did not end supervisor relationship.");
}
const listedSupervisorRelationships = (await (
  await app.request("/api/v1/portfolios/demo/supervision")
).json()) as {
  supervisorRelationships?: {
    id?: string;
    supervisorUserId?: string;
    supervisorRole?: string;
    endsOn?: string;
    status?: string;
  }[];
  supervisorRelationshipEvents?: {
    supervisorRelationshipId?: string;
    eventType?: string;
  }[];
};
if (
  !listedSupervisorRelationships.supervisorRelationships?.some(
    (relationship) =>
      relationship.id === supervisorNominationBody.relationship?.id &&
      relationship.status === "ended" &&
      relationship.supervisorRole === "educational_supervisor" &&
      relationship.endsOn ===
        supervisorEndBody.relationship?.endedAt?.slice(0, 10),
  ) ||
  !listedSupervisorRelationships.supervisorRelationshipEvents?.some(
    (event) =>
      event.supervisorRelationshipId ===
        supervisorNominationBody.relationship?.id &&
      event.eventType === "nominated",
  ) ||
  !listedSupervisorRelationships.supervisorRelationshipEvents.some(
    (event) =>
      event.supervisorRelationshipId ===
        supervisorNominationBody.relationship?.id &&
      event.eventType === "accepted",
  ) ||
  !listedSupervisorRelationships.supervisorRelationshipEvents.some(
    (event) =>
      event.supervisorRelationshipId ===
        supervisorNominationBody.relationship?.id &&
      event.eventType === "extended",
  ) ||
  !listedSupervisorRelationships.supervisorRelationshipEvents.some(
    (event) =>
      event.supervisorRelationshipId ===
        supervisorNominationBody.relationship?.id &&
      event.eventType === "role_changed",
  ) ||
  !listedSupervisorRelationships.supervisorRelationshipEvents.some(
    (event) =>
      event.supervisorRelationshipId ===
        supervisorNominationBody.relationship?.id &&
      event.eventType === "ended",
  )
) {
  throw new Error("API smoke did not list supervisor relationship lifecycle.");
}

await expectStatus(
  app.request("/api/v1/notification-preferences", {
    method: "POST",
    body: JSON.stringify({
      notificationType: "patient_feedback.link_resent",
      emailEnabled: true,
      inAppEnabled: true,
      smsEnabled: true,
      digestFrequency: "instant",
    }),
    headers: { "content-type": "application/json" },
  }),
  200,
);
const patientFeedbackInviteResponse = await app.request(
  "/api/v1/portfolios/demo/patient-feedback/invite",
  {
    method: "POST",
    body: JSON.stringify({
      contacts: [
        { email: "entered-patient-1@example.com", phone: "+447700900101" },
        { email: "entered-patient-2@example.com", phone: "+447700900102" },
      ],
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(patientFeedbackInviteResponse), 201);
const patientFeedbackInvite = (await patientFeedbackInviteResponse.json()) as {
  cycle?: {
    placementId?: string;
    reviewPeriodId?: string;
    targetResponseCount?: number;
    minimumResponseCount?: number;
  };
  nominations?: {
    id?: string;
    nominatedByUserId?: string;
    raterEmail?: string;
    raterRoleLabel?: string;
    raterPhone?: string;
    invitedAt?: string;
    token?: string;
  }[];
};
if (
  !patientFeedbackInvite.cycle?.placementId ||
  !patientFeedbackInvite.cycle.reviewPeriodId ||
  patientFeedbackInvite.cycle.targetResponseCount !== 5 ||
  patientFeedbackInvite.cycle.minimumResponseCount !== 2 ||
  !patientFeedbackInvite.nominations?.some(
    (nomination) =>
      nomination.nominatedByUserId === "trainee_1" &&
      nomination.raterEmail === "entered-patient-1@example.com" &&
      nomination.raterRoleLabel === "Patient" &&
      Boolean(nomination.invitedAt) &&
      nomination.raterPhone === "+447700900101",
  )
) {
  throw new Error(
    "API smoke did not create patient feedback contacts from input.",
  );
}
const listedPatientFeedbackInvitations = (await (
  await app.request("/api/v1/portfolios/demo/patient-feedback/invitations")
).json()) as {
  nominations?: {
    id?: string;
    nominatedByUserId?: string;
    raterEmail?: string;
    raterRoleLabel?: string;
    raterPhone?: string;
    status?: string;
    invitedAt?: string;
    expiresAt?: string;
    token?: string;
  }[];
};
if (
  !listedPatientFeedbackInvitations.nominations?.some(
    (nomination) =>
      nomination.raterEmail === "entered-patient-1@example.com" &&
      nomination.nominatedByUserId === "trainee_1" &&
      nomination.raterRoleLabel === "Patient" &&
      nomination.raterPhone === "+447700900101" &&
      Boolean(nomination.invitedAt) &&
      nomination.status === "invited" &&
      !nomination.token,
  )
) {
  throw new Error(
    "API smoke did not list outstanding patient feedback invitation metadata.",
  );
}
const patientFeedbackTokens =
  patientFeedbackInvite.nominations
    ?.map((nomination) => nomination.token)
    .filter((token): token is string => Boolean(token)) ?? [];
if (patientFeedbackTokens.length < 2) {
  throw new Error("API smoke did not create patient feedback tokens.");
}
const oldPatientFeedbackToken = patientFeedbackTokens[0];
const resentPatientFeedback = (await (
  await app.request(
    `/api/v1/portfolios/demo/patient-feedback/nominations/${
      patientFeedbackInvite.nominations?.[0]?.id ?? ""
    }/resend`,
    { method: "POST" },
  )
).json()) as {
  nomination?: { token?: string };
  notifications?: {
    notificationType: string;
    channel: string;
    status: string;
    body?: string;
    recipientEmail?: string;
  }[];
};
if (!resentPatientFeedback.nomination?.token) {
  throw new Error("API smoke did not resend patient feedback token.");
}
if (
  !["in_app:unread", "email:pending", "sms:pending"].every((entry) => {
    const [channel, status] = entry.split(":");
    return resentPatientFeedback.notifications?.some(
      (notification) =>
        notification.notificationType === "patient_feedback.link_resent" &&
        notification.channel === channel &&
        notification.status === status &&
        notification.body?.includes(
          `/patient-feedback/${encodeURIComponent(
            resentPatientFeedback.nomination?.token ?? "",
          )}`,
        ),
    );
  })
) {
  throw new Error(
    "API smoke did not create patient feedback resend notifications.",
  );
}
if (
  !resentPatientFeedback.notifications?.some(
    (notification) =>
      notification.notificationType === "patient_feedback.link_resent" &&
      notification.channel === "email" &&
      notification.recipientEmail === "entered-patient-1@example.com",
  )
) {
  throw new Error(
    "API smoke did not route patient feedback resend email to the patient.",
  );
}
patientFeedbackTokens[0] = resentPatientFeedback.nomination.token;
await expectStatus(
  app.request(
    `/api/v1/patient-feedback/${encodeURIComponent(oldPatientFeedbackToken)}/submit`,
    { method: "POST" },
  ),
  404,
);
const expiredPatientFeedbackInvite = (await (
  await app.request("/api/v1/portfolios/demo/patient-feedback/invite", {
    method: "POST",
    body: JSON.stringify({ expiresAt: "2000-01-01T00:00:00.000Z" }),
    headers: { "content-type": "application/json" },
  })
).json()) as { nominations?: { token?: string }[] };
await expectStatus(
  app.request(
    `/api/v1/patient-feedback/${encodeURIComponent(
      expiredPatientFeedbackInvite.nominations?.[0]?.token ?? "",
    )}/submit`,
    { method: "POST" },
  ),
  410,
);

const cancelledPatientFeedbackInvite = (await (
  await app.request("/api/v1/portfolios/demo/patient-feedback/invite", {
    method: "POST",
  })
).json()) as { nominations?: { token?: string }[] };
await expectStatus(
  app.request("/api/v1/portfolios/demo/patient-feedback/cancel", {
    method: "POST",
  }),
  200,
);
await expectStatus(
  app.request(
    `/api/v1/patient-feedback/${encodeURIComponent(
      cancelledPatientFeedbackInvite.nominations?.[0]?.token ?? "",
    )}/submit`,
    { method: "POST" },
  ),
  409,
);

if (process.env.DATABASE_URL) {
  await expectPatientFeedbackOpenCycle(process.env.DATABASE_URL);
}
for (const token of patientFeedbackTokens) {
  const submitResponse = await app.request(
    `/api/v1/patient-feedback/${encodeURIComponent(token)}/submit`,
    {
      method: "POST",
      body: JSON.stringify({
        communicationRating: 4,
        comment: "The trainee explained the plan clearly.",
      }),
      headers: { "content-type": "application/json" },
    },
  );
  await expectStatus(Promise.resolve(submitResponse), 201);
  const submitBody = (await submitResponse.json()) as {
    response?: {
      formSubmissionId?: string;
      isSelfAssessment?: boolean;
      anonymityGroupKey?: string;
      submittedAt?: string;
      includedInReport?: boolean;
    };
  };
  if (
    !submitBody.response?.formSubmissionId ||
    submitBody.response.isSelfAssessment !== false ||
    submitBody.response.anonymityGroupKey !== "patient" ||
    !submitBody.response.submittedAt ||
    submitBody.response.includedInReport !== true
  ) {
    throw new Error(
      `API smoke did not submit detailed patient feedback response: ${JSON.stringify(submitBody)}`,
    );
  }
}

const aiCreated = await app.request("/api/v1/ai/suggestions", {
  method: "POST",
});
const aiCreatedBody = (await aiCreated.json()) as {
  suggestion?: { id?: string };
};
if (aiCreated.status !== 201 || !aiCreatedBody.suggestion?.id) {
  throw new Error("API smoke did not create an AI suggestion.");
}
const aiPolicyGovernance = await app.request("/api/v1/ai/policy-governance");
await expectStatus(Promise.resolve(aiPolicyGovernance), 200);
const aiPolicyGovernanceBody = (await aiPolicyGovernance.json()) as {
  policy?: {
    policyKey?: string;
    allowedPurposes?: string[];
    requireHumanReview?: boolean;
    allowExternalModel?: boolean;
    dataRetentionDays?: number;
  };
  modelProfile?: {
    provider?: string;
    modelName?: string;
    dataRegion?: string;
    allowedForStudentData?: boolean;
  };
  promptTemplate?: {
    key?: string;
    versionLabel?: string;
    purpose?: string;
  };
};
if (
  aiPolicyGovernanceBody.policy?.policyKey !== "demo-ai-policy" ||
  aiPolicyGovernanceBody.policy.requireHumanReview !== true ||
  aiPolicyGovernanceBody.policy.allowExternalModel !== false ||
  !aiPolicyGovernanceBody.policy.allowedPurposes?.includes(
    "supervisor_summary",
  ) ||
  !aiPolicyGovernanceBody.policy.allowedPurposes.includes(
    "case_log_deidentification",
  ) ||
  aiPolicyGovernanceBody.modelProfile?.provider !== "demo" ||
  aiPolicyGovernanceBody.modelProfile.modelName !== "rules-engine" ||
  aiPolicyGovernanceBody.modelProfile.dataRegion !== "local" ||
  aiPolicyGovernanceBody.modelProfile.allowedForStudentData !== true ||
  aiPolicyGovernanceBody.promptTemplate?.key !== "evidence-mapping" ||
  aiPolicyGovernanceBody.promptTemplate.versionLabel !== "2026.1" ||
  aiPolicyGovernanceBody.promptTemplate.purpose !== "mapping"
) {
  throw new Error("API smoke did not expose AI policy governance state.");
}
await expectStatus(
  app.request(`/api/v1/ai/suggestions/${aiCreatedBody.suggestion.id}`, {
    method: "PATCH",
  }),
  200,
);
const aiPolicyRejected = await app.request("/api/v1/ai/suggestions", {
  method: "POST",
  body: JSON.stringify({ purpose: "unapproved_experiment" }),
  headers: { "content-type": "application/json" },
});
await expectStatus(Promise.resolve(aiPolicyRejected), 403);
const aiPolicyRejectedBody = (await aiPolicyRejected.json()) as {
  error?: string;
};
if (
  !aiPolicyRejectedBody.error?.includes(
    'AI purpose "unapproved_experiment" is not allowed by policy "demo-ai-policy".',
  )
) {
  throw new Error("API smoke did not reject disallowed AI purpose.");
}
const aiEvidenceFeedback = await app.request(
  "/api/v1/ai/evidence-quality-feedback",
  {
    method: "POST",
    body: JSON.stringify({ activityId: evidenceBody.activity.id }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(aiEvidenceFeedback), 201);
const aiEvidenceFeedbackBody = (await aiEvidenceFeedback.json()) as {
  suggestion?: {
    id?: string;
    suggestionType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
    label?: string;
    suggestion?: {
      feedbackText?: string;
      source?: string;
      strengths?: string[];
      improvements?: string[];
    };
  };
  auditEvent?: { action?: string; resourceType?: string; resourceId?: string };
};
if (
  !aiEvidenceFeedbackBody.suggestion?.id ||
  aiEvidenceFeedbackBody.suggestion.suggestionType !== "evidence_quality" ||
  aiEvidenceFeedbackBody.suggestion.resourceType !== "activity" ||
  aiEvidenceFeedbackBody.suggestion.resourceId !== evidenceBody.activity.id ||
  aiEvidenceFeedbackBody.suggestion.status !== "pending" ||
  aiEvidenceFeedbackBody.suggestion.label !== "AI generated" ||
  aiEvidenceFeedbackBody.suggestion.suggestion?.source !==
    "demo_evidence_quality_feedback" ||
  !aiEvidenceFeedbackBody.suggestion.suggestion.feedbackText?.includes(
    "AI-generated evidence feedback",
  ) ||
  aiEvidenceFeedbackBody.auditEvent?.action !== "ai_run" ||
  aiEvidenceFeedbackBody.auditEvent.resourceType !== "activity" ||
  aiEvidenceFeedbackBody.auditEvent.resourceId !== evidenceBody.activity.id
) {
  throw new Error("API smoke did not create AI evidence quality feedback.");
}
const aiPortfolioGapSummary = await app.request(
  "/api/v1/ai/portfolio-gap-summary",
  { method: "POST" },
);
await expectStatus(Promise.resolve(aiPortfolioGapSummary), 201);
const aiPortfolioGapSummaryBody = (await aiPortfolioGapSummary.json()) as {
  suggestion?: {
    id?: string;
    suggestionType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
    label?: string;
    suggestion?: {
      gapSummaryText?: string;
      source?: string;
      readinessStatus?: string;
      blockers?: string[];
      warnings?: string[];
    };
  };
  auditEvent?: { action?: string; resourceType?: string; resourceId?: string };
};
if (
  !aiPortfolioGapSummaryBody.suggestion?.id ||
  aiPortfolioGapSummaryBody.suggestion.suggestionType !==
    "portfolio_gap_summary" ||
  aiPortfolioGapSummaryBody.suggestion.resourceType !== "portfolio" ||
  aiPortfolioGapSummaryBody.suggestion.resourceId !== runtimePortfolioId ||
  aiPortfolioGapSummaryBody.suggestion.status !== "pending" ||
  aiPortfolioGapSummaryBody.suggestion.label !== "AI generated" ||
  aiPortfolioGapSummaryBody.suggestion.suggestion?.source !==
    "compliance_passport_arcp_readiness" ||
  !aiPortfolioGapSummaryBody.suggestion.suggestion.gapSummaryText?.includes(
    "AI-generated portfolio gap summary",
  ) ||
  aiPortfolioGapSummaryBody.auditEvent?.action !== "ai_run" ||
  aiPortfolioGapSummaryBody.auditEvent.resourceType !== "portfolio" ||
  aiPortfolioGapSummaryBody.auditEvent.resourceId !== runtimePortfolioId
) {
  throw new Error("API smoke did not create AI portfolio gap summary.");
}
const aiPdpSuggestion = await app.request("/api/v1/ai/pdp-suggestion", {
  method: "POST",
});
await expectStatus(Promise.resolve(aiPdpSuggestion), 201);
const aiPdpSuggestionBody = (await aiPdpSuggestion.json()) as {
  suggestion?: {
    id?: string;
    suggestionType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
    label?: string;
    suggestion?: {
      pdpTitle?: string;
      objective?: string;
      source?: string;
      sourceSuggestionIds?: string[];
    };
  };
  auditEvent?: { action?: string; resourceType?: string; resourceId?: string };
};
if (
  !aiPdpSuggestionBody.suggestion?.id ||
  aiPdpSuggestionBody.suggestion.suggestionType !== "pdp_suggestion" ||
  aiPdpSuggestionBody.suggestion.resourceType !== "portfolio" ||
  aiPdpSuggestionBody.suggestion.resourceId !== runtimePortfolioId ||
  aiPdpSuggestionBody.suggestion.status !== "pending" ||
  aiPdpSuggestionBody.suggestion.label !== "AI generated" ||
  aiPdpSuggestionBody.suggestion.suggestion?.source !==
    "ai_gap_feedback_context" ||
  aiPdpSuggestionBody.suggestion.suggestion.pdpTitle !==
    "Strengthen ARCP evidence reflection" ||
  !aiPdpSuggestionBody.suggestion.suggestion.sourceSuggestionIds?.includes(
    aiPortfolioGapSummaryBody.suggestion.id,
  ) ||
  aiPdpSuggestionBody.auditEvent?.action !== "ai_run" ||
  aiPdpSuggestionBody.auditEvent.resourceType !== "portfolio" ||
  aiPdpSuggestionBody.auditEvent.resourceId !== runtimePortfolioId
) {
  throw new Error("API smoke did not create AI PDP suggestion.");
}
const aiCertificateExtraction = await app.request(
  "/api/v1/ai/certificate-extraction",
  {
    method: "POST",
    body: JSON.stringify({ activityId: evidenceBody.activity.id }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(aiCertificateExtraction), 201);
const aiCertificateExtractionBody = (await aiCertificateExtraction.json()) as {
  suggestion?: {
    id?: string;
    suggestionType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
    label?: string;
    suggestion?: {
      certificateName?: string;
      provider?: string;
      issuedOn?: string;
      expiresOn?: string;
      verificationStatus?: string;
      source?: string;
    };
  };
  auditEvent?: { action?: string; resourceType?: string; resourceId?: string };
};
if (
  !aiCertificateExtractionBody.suggestion?.id ||
  aiCertificateExtractionBody.suggestion.suggestionType !==
    "certificate_extraction" ||
  aiCertificateExtractionBody.suggestion.resourceType !== "activity" ||
  aiCertificateExtractionBody.suggestion.resourceId !==
    evidenceBody.activity.id ||
  aiCertificateExtractionBody.suggestion.status !== "pending" ||
  aiCertificateExtractionBody.suggestion.label !== "AI generated" ||
  aiCertificateExtractionBody.suggestion.suggestion?.source !==
    "demo_certificate_metadata_extraction" ||
  aiCertificateExtractionBody.suggestion.suggestion.certificateName !==
    "Basic Life Support" ||
  aiCertificateExtractionBody.suggestion.suggestion.verificationStatus !==
    "pending" ||
  aiCertificateExtractionBody.auditEvent?.action !== "ai_run" ||
  aiCertificateExtractionBody.auditEvent.resourceType !== "activity" ||
  aiCertificateExtractionBody.auditEvent.resourceId !== evidenceBody.activity.id
) {
  throw new Error("API smoke did not create AI certificate extraction.");
}
const aiFormPrefill = await app.request("/api/v1/ai/form-prefill", {
  method: "POST",
  body: JSON.stringify({
    activityId: evidenceBody.activity.id,
    formType: "supervisor_review",
  }),
  headers: { "content-type": "application/json" },
});
await expectStatus(Promise.resolve(aiFormPrefill), 201);
const aiFormPrefillBody = (await aiFormPrefill.json()) as {
  suggestion?: {
    id?: string;
    suggestionType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
    label?: string;
    suggestion?: {
      targetFormType?: string;
      suggestedAnswers?: { fieldKey?: string; value?: string }[];
      citedActivityIds?: string[];
      source?: string;
    };
  };
  auditEvent?: { action?: string; resourceType?: string; resourceId?: string };
};
if (
  !aiFormPrefillBody.suggestion?.id ||
  aiFormPrefillBody.suggestion.suggestionType !== "form_prefill" ||
  aiFormPrefillBody.suggestion.resourceType !== "activity" ||
  aiFormPrefillBody.suggestion.resourceId !== evidenceBody.activity.id ||
  aiFormPrefillBody.suggestion.status !== "pending" ||
  aiFormPrefillBody.suggestion.label !== "AI generated" ||
  aiFormPrefillBody.suggestion.suggestion?.source !==
    "demo_form_prefill_from_evidence" ||
  aiFormPrefillBody.suggestion.suggestion.targetFormType !==
    "supervisor_review" ||
  !aiFormPrefillBody.suggestion.suggestion.suggestedAnswers?.some(
    (answer) =>
      answer.fieldKey === "evidence_summary" &&
      answer.value?.includes(evidenceBody.activity.title),
  ) ||
  !aiFormPrefillBody.suggestion.suggestion.citedActivityIds?.includes(
    evidenceBody.activity.id,
  ) ||
  aiFormPrefillBody.auditEvent?.action !== "ai_run" ||
  aiFormPrefillBody.auditEvent.resourceType !== "activity" ||
  aiFormPrefillBody.auditEvent.resourceId !== evidenceBody.activity.id
) {
  throw new Error("API smoke did not create AI form pre-fill.");
}
const aiCurriculumCrosswalk = await app.request(
  "/api/v1/ai/curriculum-crosswalk-suggestion",
  { method: "POST" },
);
await expectStatus(Promise.resolve(aiCurriculumCrosswalk), 201);
const aiCurriculumCrosswalkBody = (await aiCurriculumCrosswalk.json()) as {
  suggestion?: {
    id?: string;
    suggestionType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
    label?: string;
    suggestion?: {
      crosswalkName?: string;
      oldCurriculumVersionId?: string;
      newCurriculumVersionId?: string;
      crosswalkItems?: { oldNodeId?: string; newNodeId?: string }[];
      sourceCoverageNodeIds?: string[];
      citedActivityIds?: string[];
      source?: string;
    };
  };
  auditEvent?: { action?: string; resourceType?: string; resourceId?: string };
};
if (
  !aiCurriculumCrosswalkBody.suggestion?.id ||
  aiCurriculumCrosswalkBody.suggestion.suggestionType !==
    "curriculum_crosswalk" ||
  aiCurriculumCrosswalkBody.suggestion.resourceType !==
    "curriculum_crosswalk" ||
  aiCurriculumCrosswalkBody.suggestion.resourceId !==
    "demo-curriculum-crosswalk-2026" ||
  aiCurriculumCrosswalkBody.suggestion.status !== "pending" ||
  aiCurriculumCrosswalkBody.suggestion.label !== "AI generated" ||
  aiCurriculumCrosswalkBody.suggestion.suggestion?.source !==
    "demo_curriculum_migration_crosswalk" ||
  aiCurriculumCrosswalkBody.suggestion.suggestion.crosswalkName !==
    "Demo 2026 curriculum migration crosswalk" ||
  aiCurriculumCrosswalkBody.suggestion.suggestion.newCurriculumVersionId !==
    "curriculum-2026" ||
  !aiCurriculumCrosswalkBody.suggestion.suggestion.crosswalkItems?.some(
    (item) => item.oldNodeId === "hlo1" && item.newNodeId === "hlo1-2026",
  ) ||
  !aiCurriculumCrosswalkBody.suggestion.suggestion.citedActivityIds?.includes(
    evidenceBody.activity.id,
  ) ||
  aiCurriculumCrosswalkBody.auditEvent?.action !== "ai_run" ||
  aiCurriculumCrosswalkBody.auditEvent.resourceType !==
    "curriculum_crosswalk" ||
  aiCurriculumCrosswalkBody.auditEvent.resourceId !==
    "demo-curriculum-crosswalk-2026"
) {
  throw new Error("API smoke did not create AI curriculum crosswalk.");
}
const aiAdminReporting = await app.request(
  "/api/v1/ai/admin-reporting-assistant",
  {
    method: "POST",
    body: JSON.stringify({
      prompt:
        "Find portfolios with ARCP readiness blockers and missing mandatory evidence.",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(aiAdminReporting), 201);
const aiAdminReportingBody = (await aiAdminReporting.json()) as {
  suggestion?: {
    id?: string;
    suggestionType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
    label?: string;
    suggestion?: {
      reportingQuestion?: string;
      reportTitle?: string;
      queryPlan?: string[];
      safeSqlPreview?: string;
      source?: string;
    };
  };
  auditEvent?: { action?: string; resourceType?: string; resourceId?: string };
};
if (
  !aiAdminReportingBody.suggestion?.id ||
  aiAdminReportingBody.suggestion.suggestionType !== "admin_reporting" ||
  aiAdminReportingBody.suggestion.resourceType !== "report_query" ||
  aiAdminReportingBody.suggestion.resourceId !== "demo-admin-reporting-query" ||
  aiAdminReportingBody.suggestion.status !== "pending" ||
  aiAdminReportingBody.suggestion.label !== "AI generated" ||
  aiAdminReportingBody.suggestion.suggestion?.source !==
    "demo_admin_reporting_context" ||
  aiAdminReportingBody.suggestion.suggestion.reportTitle !==
    "ARCP readiness blockers by portfolio" ||
  !aiAdminReportingBody.suggestion.suggestion.queryPlan?.some((step) =>
    step.includes("Filter portfolios"),
  ) ||
  !aiAdminReportingBody.suggestion.suggestion.safeSqlPreview?.includes(
    "reporting_arcp_readiness",
  ) ||
  aiAdminReportingBody.auditEvent?.action !== "ai_run" ||
  aiAdminReportingBody.auditEvent.resourceType !== "report_query" ||
  aiAdminReportingBody.auditEvent.resourceId !== "demo-admin-reporting-query"
) {
  throw new Error("API smoke did not create AI admin reporting suggestion.");
}
const aiCaseLogDeidentification = await app.request(
  "/api/v1/ai/case-log-deidentification",
  {
    method: "POST",
    body: JSON.stringify({ activityId: evidenceBody.activity.id }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(aiCaseLogDeidentification), 201);
const aiCaseLogDeidentificationBody =
  (await aiCaseLogDeidentification.json()) as {
    suggestion?: {
      id?: string;
      suggestionType?: string;
      resourceType?: string;
      resourceId?: string;
      status?: string;
      label?: string;
      suggestion?: {
        deidentifiedTitle?: string;
        deidentifiedSummary?: string;
        redactionActions?: string[];
        sensitiveDataRemoved?: string[];
        citedActivityIds?: string[];
        source?: string;
      };
    };
    auditEvent?: {
      action?: string;
      resourceType?: string;
      resourceId?: string;
    };
  };
if (
  !aiCaseLogDeidentificationBody.suggestion?.id ||
  aiCaseLogDeidentificationBody.suggestion.suggestionType !==
    "case_log_deidentification" ||
  aiCaseLogDeidentificationBody.suggestion.resourceType !== "activity" ||
  aiCaseLogDeidentificationBody.suggestion.resourceId !==
    evidenceBody.activity.id ||
  aiCaseLogDeidentificationBody.suggestion.status !== "pending" ||
  aiCaseLogDeidentificationBody.suggestion.label !== "AI generated" ||
  aiCaseLogDeidentificationBody.suggestion.suggestion?.source !==
    "demo_case_log_deidentification" ||
  !aiCaseLogDeidentificationBody.suggestion.suggestion.deidentifiedTitle?.includes(
    evidenceBody.activity.title,
  ) ||
  !aiCaseLogDeidentificationBody.suggestion.suggestion.redactionActions?.some(
    (action) => action.includes("exact dates"),
  ) ||
  !aiCaseLogDeidentificationBody.suggestion.suggestion.citedActivityIds?.includes(
    evidenceBody.activity.id,
  ) ||
  aiCaseLogDeidentificationBody.auditEvent?.action !== "ai_run" ||
  aiCaseLogDeidentificationBody.auditEvent.resourceType !== "activity" ||
  aiCaseLogDeidentificationBody.auditEvent.resourceId !==
    evidenceBody.activity.id
) {
  throw new Error("API smoke did not create AI case log de-identification.");
}
const aiSupervisorSummary = await app.request("/api/v1/ai/supervisor-summary", {
  method: "POST",
});
await expectStatus(Promise.resolve(aiSupervisorSummary), 201);
const aiSupervisorSummaryBody = (await aiSupervisorSummary.json()) as {
  suggestion?: {
    id?: string;
    suggestionType?: string;
    resourceType?: string;
    resourceId?: string;
    status?: string;
    label?: string;
    suggestion?: {
      supervisorSummaryTitle?: string;
      summaryText?: string;
      strengths?: string[];
      developmentNeeds?: string[];
      sourceReportIds?: string[];
      pdpItemCount?: number;
      citedActivityIds?: string[];
      source?: string;
    };
  };
  auditEvent?: { action?: string; resourceType?: string; resourceId?: string };
};
if (
  !aiSupervisorSummaryBody.suggestion?.id ||
  aiSupervisorSummaryBody.suggestion.suggestionType !== "supervisor_summary" ||
  aiSupervisorSummaryBody.suggestion.resourceType !== "portfolio" ||
  aiSupervisorSummaryBody.suggestion.resourceId !== runtimePortfolioId ||
  aiSupervisorSummaryBody.suggestion.status !== "pending" ||
  aiSupervisorSummaryBody.suggestion.label !== "AI generated" ||
  aiSupervisorSummaryBody.suggestion.suggestion?.source !==
    "supervision_pdp_evidence_context" ||
  aiSupervisorSummaryBody.suggestion.suggestion.supervisorSummaryTitle !==
    "Educational supervisor review draft" ||
  !aiSupervisorSummaryBody.suggestion.suggestion.summaryText?.includes(
    "AI-generated supervisor summary draft",
  ) ||
  !aiSupervisorSummaryBody.suggestion.suggestion.citedActivityIds?.includes(
    evidenceBody.activity.id,
  ) ||
  aiSupervisorSummaryBody.auditEvent?.action !== "ai_run" ||
  aiSupervisorSummaryBody.auditEvent.resourceType !== "portfolio" ||
  aiSupervisorSummaryBody.auditEvent.resourceId !== runtimePortfolioId
) {
  throw new Error("API smoke did not create AI supervisor summary.");
}
const organisationEvidence = await app.request(
  "/api/v1/portfolios/demo/activities",
  {
    method: "POST",
    body: JSON.stringify({
      title: "Organisation visibility QIP",
      summary: "QIP visible to organisation reporting",
      activityType: "qip",
      visibility: "organisation_visible",
      curriculumNodeId: "hlo1",
    }),
    headers: { "content-type": "application/json" },
  },
);
const organisationEvidenceBody = (await organisationEvidence.json()) as {
  activity?: {
    id?: string;
    activityType?: string;
    visibility?: string;
  };
};
if (
  organisationEvidence.status !== 201 ||
  organisationEvidenceBody.activity?.activityType !== "qip" ||
  organisationEvidenceBody.activity.visibility !== "organisation_visible"
) {
  throw new Error("API smoke did not create organisation-visible evidence.");
}
const adminActivities = (await (
  await app.request(
    "/api/v1/portfolios/demo/activities?viewerRole=tenant_admin",
  )
).json()) as { activities: { id: string }[]; viewerRole?: string };
if (
  adminActivities.viewerRole !== "tenant_admin" ||
  !adminActivities.activities.some(
    (activity) => activity.id === organisationEvidenceBody.activity?.id,
  ) ||
  adminActivities.activities.some(
    (activity) =>
      activity.id === evidenceBody.activity.id ||
      activity.id === reflectionEvidenceBody.activity?.id,
  )
) {
  throw new Error("API smoke did not scope organisation-visible evidence.");
}

const listedMsfReports = (await (
  await app.request("/api/v1/portfolios/demo/msf/reports")
).json()) as {
  reports: {
    generatedAt?: string;
    releaseStatus: string;
    responseCount: number;
    msfType?: string;
    report?: { responseCount?: number };
    releasedByUserId?: string;
    releasedAt?: string;
  }[];
};
if (
  !listedMsfReports.reports.some(
    (report) =>
      report.releaseStatus === "released_to_trainee" &&
      report.msfType === "360_feedback" &&
      report.responseCount >= 2 &&
      Boolean(report.generatedAt) &&
      report.report?.responseCount === report.responseCount &&
      Boolean(report.releasedByUserId) &&
      Boolean(report.releasedAt),
  )
) {
  throw new Error("API smoke did not list the released MSF report.");
}
const listedPatientFeedbackReports = (await (
  await app.request("/api/v1/portfolios/demo/patient-feedback/reports")
).json()) as {
  reports: {
    releaseStatus: string;
    responseCount: number;
    msfType?: string;
    narrativeSummary?: string;
  }[];
};
if (
  !listedPatientFeedbackReports.reports.some(
    (report) =>
      report.releaseStatus === "released_to_trainee" &&
      report.msfType === "patient_feedback" &&
      report.responseCount >= 2 &&
      report.narrativeSummary?.includes("Average communication rating: 4.0/5"),
  )
) {
  throw new Error("API smoke did not list released patient feedback.");
}

await expectStatus(
  app.request("/api/v1/arcp/outcome-form/submit", { method: "POST" }),
  201,
);
const submittedArcpOutcomeForm = (await (
  await app.request("/api/v1/arcp/outcome-form")
).json()) as {
  outcomeForm: {
    formStatus: string;
    outcomeId: string;
    outcomeStatus: string;
    recommendations?: string;
    conditions?: string;
    nextReviewDate?: string;
    extensionRequired: boolean;
    additionalTrainingTime?: string;
    signed: boolean;
    released: boolean;
  } | null;
};
if (
  submittedArcpOutcomeForm.outcomeForm?.formStatus !== "submitted" ||
  !submittedArcpOutcomeForm.outcomeForm.outcomeId ||
  submittedArcpOutcomeForm.outcomeForm.outcomeStatus !== "submitted" ||
  submittedArcpOutcomeForm.outcomeForm.recommendations !==
    "Continue current training plan." ||
  submittedArcpOutcomeForm.outcomeForm.conditions !==
    "Complete reflection follow-up." ||
  !submittedArcpOutcomeForm.outcomeForm.nextReviewDate?.startsWith(
    "2027-08-01",
  ) ||
  !submittedArcpOutcomeForm.outcomeForm.extensionRequired ||
  submittedArcpOutcomeForm.outcomeForm.additionalTrainingTime !== "3 months" ||
  submittedArcpOutcomeForm.outcomeForm.signed ||
  submittedArcpOutcomeForm.outcomeForm.released
) {
  throw new Error("API smoke did not submit ARCP outcome form.");
}
const arcpOutcomeAccessResponse = await app.request(
  "/api/v1/arcp/access-windows",
  {
    method: "POST",
    body: JSON.stringify({
      reviewerUserId: "reviewer_1",
      startsAt: "2026-09-24T00:00:00Z",
      endsAt: "2026-10-02T00:00:00Z",
      permissions: {
        portfolioRead: true,
        evidenceRead: true,
        outcomeWrite: false,
        exportPack: true,
      },
      grantedByUserId: "admin_1",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(arcpOutcomeAccessResponse), 201);
const arcpOutcomeAccessWindow = (await arcpOutcomeAccessResponse.json()) as {
  window: { id: string; status: string };
};
if (arcpOutcomeAccessWindow.window.status !== "active") {
  throw new Error(
    "API smoke did not create active ARCP outcome access window.",
  );
}
await expectStatus(
  app.request("/api/v1/arcp/outcome-form/sign", { method: "POST" }),
  201,
);
await expectStatus(
  app.request("/api/v1/arcp/outcome-form/release", { method: "POST" }),
  201,
);
const acknowledgedArcpOutcomeResponse = await app.request(
  "/api/v1/portfolios/demo/arcp/acknowledge",
  { method: "POST" },
);
await expectStatus(Promise.resolve(acknowledgedArcpOutcomeResponse), 201);
const acknowledgedArcpOutcome =
  (await acknowledgedArcpOutcomeResponse.json()) as {
    acknowledgement?: {
      id: string;
      arcpEventId: string;
      traineeUserId: string;
      acknowledgedAt: string;
      acknowledgementText?: string;
      understandsNotAccepts: boolean;
      appealIntent: boolean;
      signatureHash: string;
      activity?: { summary?: string; body?: { acknowledgedAt?: string } };
    };
    expiredAccessWindows?: { id: string; status: string; revokedAt?: string }[];
  };
if (
  !acknowledgedArcpOutcome.acknowledgement?.id ||
  acknowledgedArcpOutcome.acknowledgement.traineeUserId !== "trainee_1" ||
  !acknowledgedArcpOutcome.acknowledgement.acknowledgedAt ||
  acknowledgedArcpOutcome.acknowledgement.acknowledgementText !==
    "I understand this outcome." ||
  !acknowledgedArcpOutcome.acknowledgement.understandsNotAccepts ||
  acknowledgedArcpOutcome.acknowledgement.appealIntent ||
  acknowledgedArcpOutcome.acknowledgement.signatureHash.length !== 64 ||
  acknowledgedArcpOutcome.acknowledgement.activity?.summary !==
    "I understand this outcome." ||
  acknowledgedArcpOutcome.acknowledgement.activity.body?.acknowledgedAt !==
    acknowledgedArcpOutcome.acknowledgement.acknowledgedAt ||
  !acknowledgedArcpOutcome.expiredAccessWindows?.some(
    (window) =>
      window.id === arcpOutcomeAccessWindow.window.id &&
      window.status === "revoked" &&
      window.revokedAt,
  )
) {
  throw new Error(
    "API smoke did not expose detailed ARCP acknowledgement and expire access.",
  );
}
const expiredArcpAccessWindows = (await (
  await app.request("/api/v1/arcp/access-windows")
).json()) as typeof listedArcpAccessWindows;
if (
  !expiredArcpAccessWindows.windows.some(
    (window) =>
      window.id === arcpOutcomeAccessWindow.window.id &&
      window.status === "revoked" &&
      window.revokedAt,
  )
) {
  throw new Error("API smoke did not list expired ARCP access window.");
}
const arcpFollowUpPdp = (await (
  await app.request("/api/v1/portfolios/demo/pdp")
).json()) as {
  items?: {
    id: string;
    title: string;
    status: string;
    sourceType?: string;
    sourceId?: string;
  }[];
  actions?: {
    pdpItemId: string;
    title: string;
    status: string;
    sourceType?: string;
    sourceId?: string;
  }[];
};
const arcpFollowUpItem = arcpFollowUpPdp.items?.find(
  (item) =>
    item.title === "ARCP outcome follow-up" &&
    item.status === "in_progress" &&
    item.sourceType === "arcp_outcome",
);
if (
  !arcpFollowUpItem ||
  !arcpFollowUpPdp.actions?.some(
    (action) =>
      action.pdpItemId === arcpFollowUpItem.id &&
      action.title === "Plan ARCP outcome follow-up" &&
      action.status === "open" &&
      action.sourceType === "arcp_outcome" &&
      action.sourceId === arcpFollowUpItem.sourceId,
  )
) {
  throw new Error("API smoke did not generate ARCP outcome PDP follow-up.");
}

const listedArcpOutcomes = (await (
  await app.request("/api/v1/portfolios/demo/arcp/outcomes")
).json()) as {
  outcomes: {
    eventStatus: string;
    outcomeId: string;
    outcomeLabel: string;
    recommendations?: string;
    conditions?: string;
    nextReviewDate?: string;
    extensionRequired: boolean;
    additionalTrainingTime?: string;
  }[];
};
if (
  !listedArcpOutcomes.outcomes.some(
    (outcome) =>
      outcome.eventStatus === "acknowledged" &&
      outcome.outcomeLabel === "Satisfactory progress" &&
      Boolean(outcome.outcomeId) &&
      outcome.recommendations === "Continue current training plan." &&
      outcome.conditions === "Complete reflection follow-up." &&
      Boolean(outcome.nextReviewDate?.startsWith("2027-08-01")) &&
      outcome.extensionRequired &&
      outcome.additionalTrainingTime === "3 months",
  )
) {
  throw new Error("API smoke did not list the acknowledged ARCP outcome.");
}

const listedArcpPackage = (await (
  await app.request("/api/v1/arcp/evidence-package")
).json()) as {
  package: {
    id: string;
    arcpEventId: string;
    generatedAt?: string;
    generatedByUserId: string;
    includedFolderIds: string[];
    includedReviewIds: string[];
    packageStatus: string;
    includedActivityIds: string[];
    includedRequirementSnapshotId?: string;
    includedActivities: { title: string; submissionStatus: string }[];
    pdpSummary?: {
      items?: {
        title: string;
        status: string;
        reviewCount: number;
        latestReviewComment?: string;
      }[];
    };
  } | null;
};
if (
  !listedArcpPackage.package.id ||
  !listedArcpPackage.package?.generatedAt ||
  listedArcpPackage.package.generatedByUserId !== "reviewer_1" ||
  listedArcpPackage.package.includedFolderIds.length !== 0 ||
  listedArcpPackage.package.includedReviewIds.length !== 0 ||
  listedArcpPackage.package.packageStatus !== "frozen" ||
  listedArcpPackage.package.includedActivityIds.length < 1 ||
  !listedArcpPackage.package.includedActivities.some(
    (activity) =>
      activity.title === "Observed outpatient assessment" &&
      activity.submissionStatus === "submitted",
  )
) {
  throw new Error("API smoke did not list frozen ARCP evidence package.");
}
if (
  !listedArcpPackage.package.pdpSummary?.items?.some(
    (item) =>
      item.title === "Follow-up reflection" &&
      item.status === "in_progress" &&
      item.reviewCount > 0 &&
      item.latestReviewComment === "Supervisor reviewed current PDP progress",
  )
) {
  throw new Error(
    "API smoke did not freeze PDP summary into ARCP evidence package.",
  );
}
const arcpPackExportResponse = await app.request(
  "/api/v1/arcp/evidence-package/export",
  { method: "POST" },
);
await expectStatus(Promise.resolve(arcpPackExportResponse), 201);
const arcpPackExport = (await arcpPackExportResponse.json()) as {
  job: {
    exportType: string;
    resourceType: string;
    resourceId: string;
    status: string;
    filters?: {
      arcpEventId?: string;
      packageStatus?: string;
      includedActivityCount?: number;
      includedActivities?: { title: string; submissionStatus: string }[];
      pdpSummary?: { itemCount: number; reviewCount: number };
    };
  };
  auditEvent: { action: string; resourceType: string; resourceId: string };
};
if (
  arcpPackExport.job.exportType !== "arcp_pack" ||
  arcpPackExport.job.resourceType !== "arcp_event" ||
  arcpPackExport.job.resourceId !== listedArcpPackage.package.arcpEventId ||
  arcpPackExport.job.status !== "queued" ||
  arcpPackExport.job.filters?.arcpEventId !==
    listedArcpPackage.package.arcpEventId ||
  arcpPackExport.job.filters.packageStatus !== "frozen" ||
  arcpPackExport.job.filters.includedActivityCount !==
    listedArcpPackage.package.includedActivityIds.length ||
  !arcpPackExport.job.filters.includedActivities?.some(
    (activity) =>
      activity.title === "Observed outpatient assessment" &&
      activity.submissionStatus === "submitted",
  ) ||
  arcpPackExport.job.filters.pdpSummary?.itemCount === 0 ||
  arcpPackExport.auditEvent.action !== "export" ||
  arcpPackExport.auditEvent.resourceType !== "arcp_event"
) {
  throw new Error("API smoke did not request ARCP pack export metadata.");
}
const arcpSummaryResponse = await app.request("/api/v1/ai/arcp-summary", {
  method: "POST",
});
await expectStatus(Promise.resolve(arcpSummaryResponse), 201);
const arcpSummary = (await arcpSummaryResponse.json()) as {
  suggestion: {
    id: string;
    resourceType: string;
    resourceId: string;
    suggestionType: string;
    status: string;
    suggestion?: {
      summaryText?: string;
      citedActivityIds?: string[];
      sourceIncludedActivityIds?: string[];
      packageGeneratedAt?: string;
      source?: string;
      review?: { decision?: string; rationale?: string };
    };
  };
  auditEvent: { action: string; resourceType: string; resourceId: string };
};
const frozenActivityIds = listedArcpPackage.package.includedActivityIds;
if (
  arcpSummary.suggestion.resourceType !== "arcp_event" ||
  arcpSummary.suggestion.resourceId !== listedArcpPackage.package.arcpEventId ||
  arcpSummary.suggestion.suggestionType !== "arcp_summary" ||
  arcpSummary.suggestion.status !== "pending" ||
  arcpSummary.suggestion.suggestion?.source !==
    "frozen_arcp_evidence_package" ||
  arcpSummary.suggestion.suggestion.packageGeneratedAt !==
    listedArcpPackage.package.generatedAt ||
  !arcpSummary.suggestion.suggestion.summaryText?.includes(
    "Observed outpatient assessment",
  ) ||
  arcpSummary.suggestion.suggestion.citedActivityIds?.some(
    (activityId) => !frozenActivityIds.includes(activityId),
  ) ||
  arcpSummary.suggestion.suggestion.sourceIncludedActivityIds?.join("|") !==
    frozenActivityIds.join("|") ||
  arcpSummary.auditEvent.action !== "ai_run" ||
  arcpSummary.auditEvent.resourceType !== "arcp_event"
) {
  throw new Error(
    "API smoke did not generate AI ARCP summary from frozen package.",
  );
}
const arcpSummaryRejectResponse = await app.request(
  `/api/v1/ai/arcp-summary/${arcpSummary.suggestion.id}/reject`,
  {
    method: "POST",
    body: JSON.stringify({
      rationale:
        "Reviewer rejected this AI summary because it needs panel discussion.",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(arcpSummaryRejectResponse), 200);
const arcpSummaryRejected = (await arcpSummaryRejectResponse.json()) as {
  suggestion: {
    id: string;
    status: string;
    suggestion?: { review?: { decision?: string; rationale?: string } };
  };
  auditEvent: { action: string; resourceType: string; resourceId: string };
  evidenceSummary: {
    id: string;
    summaryType: string;
    summaryText: string;
    citedActivityIds: string[];
    citedFormSubmissionIds: string[];
    status: string;
    sourceSuggestionId: string;
    reviewedByUserId?: string;
    reviewedAt?: string;
    reviewRationale?: string;
  };
};
if (
  arcpSummaryRejected.suggestion.id !== arcpSummary.suggestion.id ||
  arcpSummaryRejected.suggestion.status !== "rejected" ||
  arcpSummaryRejected.suggestion.suggestion?.review?.decision !== "rejected" ||
  arcpSummaryRejected.suggestion.suggestion.review.rationale !==
    "Reviewer rejected this AI summary because it needs panel discussion." ||
  arcpSummaryRejected.auditEvent.action !== "ai_reject" ||
  arcpSummaryRejected.auditEvent.resourceType !== "arcp_event" ||
  arcpSummaryRejected.evidenceSummary.summaryType !== "arcp_panel" ||
  arcpSummaryRejected.evidenceSummary.status !== "rejected" ||
  arcpSummaryRejected.evidenceSummary.sourceSuggestionId !==
    arcpSummary.suggestion.id ||
  arcpSummaryRejected.evidenceSummary.reviewedByUserId !== "reviewer_1" ||
  arcpSummaryRejected.evidenceSummary.reviewRationale !==
    "Reviewer rejected this AI summary because it needs panel discussion." ||
  !arcpSummaryRejected.evidenceSummary.reviewedAt ||
  !arcpSummaryRejected.evidenceSummary.summaryText.includes(
    "Observed outpatient assessment",
  ) ||
  arcpSummaryRejected.evidenceSummary.citedActivityIds.some(
    (activityId) => !frozenActivityIds.includes(activityId),
  ) ||
  arcpSummaryRejected.evidenceSummary.citedFormSubmissionIds.length !== 0
) {
  throw new Error("API smoke did not reject AI ARCP summary with rationale.");
}
await expectStatus(
  app.request(
    `/api/v1/ai/arcp-summary/${arcpSummary.suggestion.id}/accept-note`,
    {
      method: "POST",
    },
  ),
  409,
);
const secondArcpSummaryResponse = await app.request("/api/v1/ai/arcp-summary", {
  method: "POST",
});
await expectStatus(Promise.resolve(secondArcpSummaryResponse), 201);
const secondArcpSummary =
  (await secondArcpSummaryResponse.json()) as typeof arcpSummary;
const editedArcpSummaryText =
  "Edited ARCP panel summary: Observed outpatient assessment and Smoke test case log are ready for panel discussion.";
const arcpSummaryEditResponse = await app.request(
  `/api/v1/ai/arcp-summary/${secondArcpSummary.suggestion.id}`,
  {
    method: "PATCH",
    body: JSON.stringify({
      summaryText: editedArcpSummaryText,
      rationale: "Reviewer edited the AI summary for panel wording.",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(arcpSummaryEditResponse), 200);
const editedArcpSummary = (await arcpSummaryEditResponse.json()) as {
  suggestion: {
    id: string;
    status: string;
    suggestion?: {
      summaryText?: string;
      edit?: {
        originalSummaryText?: string;
        editedSummaryText?: string;
        reviewerUserId?: string;
        rationale?: string;
      };
    };
  };
};
if (
  editedArcpSummary.suggestion.id !== secondArcpSummary.suggestion.id ||
  editedArcpSummary.suggestion.status !== "pending" ||
  editedArcpSummary.suggestion.suggestion?.summaryText !==
    editedArcpSummaryText ||
  editedArcpSummary.suggestion.suggestion.edit?.originalSummaryText !==
    secondArcpSummary.suggestion.suggestion?.summaryText ||
  editedArcpSummary.suggestion.suggestion.edit.editedSummaryText !==
    editedArcpSummaryText ||
  editedArcpSummary.suggestion.suggestion.edit.reviewerUserId !==
    "reviewer_1" ||
  editedArcpSummary.suggestion.suggestion.edit.rationale !==
    "Reviewer edited the AI summary for panel wording."
) {
  throw new Error("API smoke did not edit AI ARCP summary with provenance.");
}
const arcpSummaryAcceptResponse = await app.request(
  `/api/v1/ai/arcp-summary/${secondArcpSummary.suggestion.id}/accept-note`,
  { method: "POST" },
);
await expectStatus(Promise.resolve(arcpSummaryAcceptResponse), 201);
const arcpSummaryAccepted = (await arcpSummaryAcceptResponse.json()) as {
  suggestion: {
    id: string;
    resourceType: string;
    resourceId: string;
    suggestionType: string;
    status: string;
  };
  auditEvent: { action: string; resourceType: string; resourceId: string };
  note: {
    arcpEventId: string;
    reviewerUserId: string;
    noteText: string;
    visibility: string;
  };
  evidenceSummary: {
    id: string;
    summaryType: string;
    summaryText: string;
    citedActivityIds: string[];
    citedFormSubmissionIds: string[];
    status: string;
    sourceSuggestionId: string;
    reviewedByUserId?: string;
    reviewedAt?: string;
    reviewRationale?: string;
  };
};
if (
  arcpSummaryAccepted.suggestion.id !== secondArcpSummary.suggestion.id ||
  arcpSummaryAccepted.suggestion.status !== "accepted" ||
  arcpSummaryAccepted.auditEvent.action !== "ai_accept" ||
  arcpSummaryAccepted.auditEvent.resourceType !== "arcp_event" ||
  arcpSummaryAccepted.note.arcpEventId !==
    listedArcpPackage.package.arcpEventId ||
  arcpSummaryAccepted.note.reviewerUserId !== "reviewer_1" ||
  arcpSummaryAccepted.note.visibility !== "panel" ||
  !arcpSummaryAccepted.note.noteText.includes("AI ARCP summary accepted") ||
  !arcpSummaryAccepted.note.noteText.includes("frozen_arcp_evidence_package") ||
  !arcpSummaryAccepted.note.noteText.includes(
    "Reviewer edit rationale: Reviewer edited the AI summary for panel wording.",
  ) ||
  !arcpSummaryAccepted.note.noteText.includes(editedArcpSummaryText) ||
  arcpSummaryAccepted.evidenceSummary.summaryType !== "arcp_panel" ||
  arcpSummaryAccepted.evidenceSummary.summaryText !== editedArcpSummaryText ||
  arcpSummaryAccepted.evidenceSummary.status !== "accepted" ||
  arcpSummaryAccepted.evidenceSummary.sourceSuggestionId !==
    secondArcpSummary.suggestion.id ||
  arcpSummaryAccepted.evidenceSummary.reviewedByUserId !== "reviewer_1" ||
  arcpSummaryAccepted.evidenceSummary.reviewRationale !==
    "Reviewer edited the AI summary for panel wording." ||
  !arcpSummaryAccepted.evidenceSummary.reviewedAt ||
  arcpSummaryAccepted.evidenceSummary.citedActivityIds.some(
    (activityId) => !frozenActivityIds.includes(activityId),
  ) ||
  arcpSummaryAccepted.evidenceSummary.citedFormSubmissionIds.length !== 0
) {
  throw new Error(
    "API smoke did not accept AI ARCP summary into a reviewer note and evidence summary.",
  );
}

const listedArcpOutcomeForm = (await (
  await app.request("/api/v1/arcp/outcome-form")
).json()) as {
  outcomeForm: {
    validationStatus: string;
    outcomeId: string;
    outcomeCode: string;
    outcomeLabel: string;
    recommendations?: string;
    conditions?: string;
    nextReviewDate?: string;
    extensionRequired: boolean;
    additionalTrainingTime?: string;
    outcomeStatus: string;
    signoff?: {
      id: string;
      signerUserId: string;
      signerRole: string;
      signedAt: string;
      signatureHash: string;
    };
    signed: boolean;
    releaseEvent?: {
      id: string;
      releasedByUserId: string;
      releasedAt: string;
      releaseNote?: string;
      status: string;
    };
    released: boolean;
  } | null;
};
if (
  !listedArcpOutcomeForm.outcomeForm ||
  listedArcpOutcomeForm.outcomeForm.validationStatus !== "valid" ||
  !listedArcpOutcomeForm.outcomeForm.outcomeId ||
  listedArcpOutcomeForm.outcomeForm.outcomeCode !== "1" ||
  listedArcpOutcomeForm.outcomeForm.outcomeLabel !== "Satisfactory progress" ||
  listedArcpOutcomeForm.outcomeForm.recommendations !==
    "Continue current training plan." ||
  listedArcpOutcomeForm.outcomeForm.conditions !==
    "Complete reflection follow-up." ||
  !listedArcpOutcomeForm.outcomeForm.nextReviewDate?.startsWith(
    "2027-08-01",
  ) ||
  !listedArcpOutcomeForm.outcomeForm.extensionRequired ||
  listedArcpOutcomeForm.outcomeForm.additionalTrainingTime !== "3 months" ||
  listedArcpOutcomeForm.outcomeForm.outcomeStatus !== "released" ||
  listedArcpOutcomeForm.outcomeForm.signoff?.signerUserId !== "reviewer_1" ||
  listedArcpOutcomeForm.outcomeForm.signoff.signerRole !== "arcp_reviewer" ||
  !listedArcpOutcomeForm.outcomeForm.signoff.signedAt ||
  !listedArcpOutcomeForm.outcomeForm.signoff.signatureHash ||
  listedArcpOutcomeForm.outcomeForm.releaseEvent?.releasedByUserId !==
    "reviewer_1" ||
  !listedArcpOutcomeForm.outcomeForm.releaseEvent.releasedAt ||
  listedArcpOutcomeForm.outcomeForm.releaseEvent.releaseNote !==
    "Released to trainee" ||
  listedArcpOutcomeForm.outcomeForm.releaseEvent.status !== "released" ||
  !listedArcpOutcomeForm.outcomeForm.signed ||
  !listedArcpOutcomeForm.outcomeForm.released
) {
  throw new Error("API smoke did not list ARCP outcome form state.");
}

const createdArcpAppealResponse = await app.request("/api/v1/arcp/appeals", {
  method: "POST",
  body: JSON.stringify({
    appealReason: "I want this ARCP outcome reviewed.",
  }),
  headers: { "content-type": "application/json" },
});
await expectStatus(Promise.resolve(createdArcpAppealResponse), 201);
const createdArcpAppeal = (await createdArcpAppealResponse.json()) as {
  appeal: { id: string };
};
const listedArcpAppeals = (await (
  await app.request("/api/v1/arcp/appeals")
).json()) as {
  appeals: {
    id: string;
    raisedByUserId: string;
    appealReason: string;
    status: string;
    outcomeNotes?: string;
    resolvedAt?: string;
    raisedAt?: string;
  }[];
};
if (
  !listedArcpAppeals.appeals.some(
    (appeal) =>
      appeal.raisedByUserId === "trainee_1" &&
      appeal.appealReason === "I want this ARCP outcome reviewed." &&
      appeal.status === "submitted" &&
      appeal.raisedAt,
  )
) {
  throw new Error("API smoke did not list submitted ARCP appeal.");
}
await expectStatus(
  app.request(`/api/v1/arcp/appeals/${createdArcpAppeal.appeal.id}/resolve`, {
    method: "POST",
    body: JSON.stringify({
      status: "upheld",
      outcomeNotes: "Appeal reviewed and upheld.",
    }),
    headers: { "content-type": "application/json" },
  }),
  200,
);
const resolvedArcpAppeals = (await (
  await app.request("/api/v1/arcp/appeals")
).json()) as typeof listedArcpAppeals;
if (
  !resolvedArcpAppeals.appeals.some(
    (appeal) =>
      appeal.id === createdArcpAppeal.appeal.id &&
      appeal.status === "upheld" &&
      appeal.outcomeNotes === "Appeal reviewed and upheld." &&
      appeal.resolvedAt,
  )
) {
  throw new Error("API smoke did not resolve ARCP appeal.");
}

await expectStatus(
  app.request("/api/v1/arcp/reviewer-notes", {
    method: "POST",
    body: JSON.stringify({
      noteText: "Panel discussion note captured.",
      visibility: "panel",
    }),
    headers: { "content-type": "application/json" },
  }),
  201,
);
const listedArcpNotes = (await (
  await app.request("/api/v1/arcp/reviewer-notes")
).json()) as {
  notes: {
    reviewerUserId: string;
    noteText: string;
    visibility: string;
    createdAt?: string;
  }[];
};
if (
  !listedArcpNotes.notes.some(
    (note) =>
      note.reviewerUserId === "reviewer_1" &&
      note.noteText === "Panel discussion note captured." &&
      note.visibility === "panel" &&
      note.createdAt,
  ) ||
  !listedArcpNotes.notes.some(
    (note) =>
      note.reviewerUserId === "reviewer_1" &&
      note.noteText.includes("AI ARCP summary accepted") &&
      note.noteText.includes("frozen_arcp_evidence_package") &&
      note.noteText.includes(editedArcpSummaryText) &&
      note.visibility === "panel" &&
      note.createdAt,
  )
) {
  throw new Error("API smoke did not list ARCP reviewer note.");
}

const createdArcpActionItemResponse = await app.request(
  "/api/v1/arcp/action-items",
  {
    method: "POST",
    body: JSON.stringify({
      assignedToUserId: "trainee_1",
      title: "Upload updated PDP evidence",
      description: "Complete before the next ARCP review.",
      dueDate: "2026-09-01",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(createdArcpActionItemResponse), 201);
const createdArcpActionItem = (await createdArcpActionItemResponse.json()) as {
  actionItem: { id: string };
};
const listedArcpActionItems = (await (
  await app.request("/api/v1/arcp/action-items")
).json()) as {
  actionItems: {
    id: string;
    assignedToUserId: string;
    title: string;
    status: string;
    dueDate?: string;
  }[];
};
if (
  !listedArcpActionItems.actionItems.some(
    (item) =>
      item.id === createdArcpActionItem.actionItem.id &&
      item.assignedToUserId === "trainee_1" &&
      item.title === "Upload updated PDP evidence" &&
      item.status === "open" &&
      item.dueDate === "2026-09-01",
  )
) {
  throw new Error("API smoke did not list open ARCP action item.");
}
await expectStatus(
  app.request(
    `/api/v1/arcp/action-items/${createdArcpActionItem.actionItem.id}/complete`,
    { method: "POST" },
  ),
  200,
);
const completedArcpActionItems = (await (
  await app.request("/api/v1/arcp/action-items")
).json()) as typeof listedArcpActionItems;
if (
  !completedArcpActionItems.actionItems.some(
    (item) =>
      item.id === createdArcpActionItem.actionItem.id &&
      item.status === "complete",
  )
) {
  throw new Error("API smoke did not complete ARCP action item.");
}

await expectStatus(
  app.request("/api/v1/arcp/events", {
    method: "POST",
    body: JSON.stringify({
      organisationId: "10000000-0000-0000-0000-000000000002",
      reviewPeriodId: "10000000-0000-0000-0000-000000000133",
      arcpType: "annual",
      reviewDate: "2026-10-01",
      reviewPeriodStart: "2025-10-01",
      reviewPeriodEnd: "2026-09-30",
      scheduledByUserId: "admin_1",
    }),
    headers: { "content-type": "application/json" },
  }),
  201,
);
const listedArcpEvents = (await (
  await app.request("/api/v1/arcp/events")
).json()) as {
  events: {
    tenantId?: string;
    programmeId?: string;
    organisationId?: string;
    reviewPeriodId?: string;
    arcpType?: string;
    reviewDate: string;
    reviewPeriodStart: string;
    reviewPeriodEnd: string;
    status: string;
    scheduledByUserId?: string;
    scheduledAt?: string;
  }[];
};
if (
  !listedArcpEvents.events.some(
    (event) =>
      event.tenantId === "10000000-0000-0000-0000-000000000001" &&
      event.programmeId === "10000000-0000-0000-0000-000000000004" &&
      event.organisationId === "10000000-0000-0000-0000-000000000002" &&
      event.reviewPeriodId === "10000000-0000-0000-0000-000000000133" &&
      event.arcpType === "annual" &&
      event.reviewDate.startsWith("2026-10-01") &&
      event.reviewPeriodStart.startsWith("2025-10-01") &&
      event.reviewPeriodEnd.startsWith("2026-09-30") &&
      event.status === "scheduled" &&
      event.scheduledByUserId === "admin_1" &&
      Boolean(event.scheduledAt),
  )
) {
  throw new Error("API smoke did not list scheduled ARCP event.");
}

const createdArcpPanel = (await (
  await app.request("/api/v1/arcp/panels", {
    method: "POST",
    body: JSON.stringify({
      organisationId: "10000000-0000-0000-0000-000000000002",
      programmeId: "10000000-0000-0000-0000-000000000004",
      panelDate: "2026-10-01",
      name: "Autumn ARCP panel",
      chairUserId: "reviewer_1",
    }),
    headers: { "content-type": "application/json" },
  })
).json()) as {
  panel: {
    id: string;
    tenantId?: string;
    organisationId?: string;
    programmeId?: string;
    panelDate?: string;
    name?: string;
    chairUserId?: string;
    status?: string;
  };
};
if (
  createdArcpPanel.panel.tenantId !== "10000000-0000-0000-0000-000000000001" ||
  createdArcpPanel.panel.organisationId !== "10000000-0000-0000-0000-000000000002" ||
  createdArcpPanel.panel.programmeId !== "10000000-0000-0000-0000-000000000004" ||
  !createdArcpPanel.panel.panelDate?.startsWith("2026-10-01") ||
  createdArcpPanel.panel.name !== "Autumn ARCP panel" ||
  createdArcpPanel.panel.chairUserId !== "reviewer_1" ||
  createdArcpPanel.panel.status !== "planned"
) {
  throw new Error("API smoke did not create ARCP panel fields.");
}
const createdArcpPanelMember = (await (
  await app.request(`/api/v1/arcp/panels/${createdArcpPanel.panel.id}/members`, {
    method: "POST",
    body: JSON.stringify({
      userId: "reviewer_1",
      panelRole: "chair",
      canSign: true,
    }),
    headers: { "content-type": "application/json" },
  })
).json()) as {
  member: {
    arcpPanelId?: string;
    userId?: string;
    panelRole?: string;
    attendanceStatus?: string;
    canSign?: boolean;
    assignedAt?: string;
  };
};
const listedArcpPanels = (await (
  await app.request("/api/v1/arcp/panels")
).json()) as typeof createdArcpPanel extends { panel: infer Panel }
  ? { panels: Panel[] }
  : never;
const listedArcpPanelMembers = (await (
  await app.request(`/api/v1/arcp/panels/${createdArcpPanel.panel.id}/members`)
).json()) as {
  members: typeof createdArcpPanelMember.member[];
};
if (
  createdArcpPanelMember.member.arcpPanelId !== createdArcpPanel.panel.id ||
  createdArcpPanelMember.member.userId !== "reviewer_1" ||
  createdArcpPanelMember.member.panelRole !== "chair" ||
  createdArcpPanelMember.member.attendanceStatus !== "expected" ||
  createdArcpPanelMember.member.canSign !== true ||
  !createdArcpPanelMember.member.assignedAt ||
  !listedArcpPanels.panels.some((panel) => panel.id === createdArcpPanel.panel.id) ||
  !listedArcpPanelMembers.members.some(
    (member) =>
      member.arcpPanelId === createdArcpPanel.panel.id &&
      member.userId === "reviewer_1",
  )
) {
  throw new Error("API smoke did not create/list ARCP panel members.");
}

await expectStatus(
  app.request("/api/v1/arcp/reviewer-assignments", {
    method: "POST",
    body: JSON.stringify({
      reviewerUserId: "reviewer_1",
      assignedByUserId: "admin_1",
    }),
    headers: { "content-type": "application/json" },
  }),
  201,
);
const listedArcpAssignments = (await (
  await app.request("/api/v1/arcp/reviewer-assignments")
).json()) as {
  assignments: {
    reviewerUserId: string;
    assignedByUserId: string;
    assignedAt?: string;
    status: string;
  }[];
};
if (
  !listedArcpAssignments.assignments.some(
    (assignment) =>
      assignment.reviewerUserId === "reviewer_1" &&
      assignment.assignedByUserId === "admin_1" &&
      assignment.status === "active" &&
      assignment.assignedAt,
  )
) {
  throw new Error("API smoke did not list ARCP reviewer assignment.");
}

const createdArcpAccessResponse = await app.request(
  "/api/v1/arcp/access-windows",
  {
    method: "POST",
    body: JSON.stringify({
      reviewerUserId: "reviewer_1",
      startsAt: "2026-09-24T00:00:00Z",
      endsAt: "2026-10-02T00:00:00Z",
      permissions: {
        portfolioRead: true,
        evidenceRead: true,
        outcomeWrite: false,
        exportPack: true,
      },
      grantedByUserId: "admin_1",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(createdArcpAccessResponse), 201);
const createdArcpAccessWindow = (await createdArcpAccessResponse.json()) as {
  window: { id: string; permissions?: Record<string, unknown> };
};
const listedArcpAccessWindows = (await (
  await app.request("/api/v1/arcp/access-windows")
).json()) as {
  windows: {
    id: string;
    userId: string;
    status: string;
    startsAt: string;
    endsAt: string;
    permissions?: {
      portfolioRead?: boolean;
      evidenceRead?: boolean;
      outcomeWrite?: boolean;
      exportPack?: boolean;
    };
    revokedAt?: string;
  }[];
};
if (
  !listedArcpAccessWindows.windows.some(
    (window) =>
      window.id === createdArcpAccessWindow.window.id &&
      window.userId === "reviewer_1" &&
      window.status === "active" &&
      window.startsAt.startsWith("2026-09-24") &&
      window.endsAt.startsWith("2026-10-02") &&
      window.permissions?.portfolioRead === true &&
      window.permissions.evidenceRead === true &&
      window.permissions.outcomeWrite === false &&
      window.permissions.exportPack === true,
  )
) {
  throw new Error("API smoke did not list active ARCP access window.");
}
await expectStatus(
  app.request(
    `/api/v1/arcp/access-windows/${createdArcpAccessWindow.window.id}/revoke`,
    { method: "POST" },
  ),
  200,
);
const revokedArcpAccessWindows = (await (
  await app.request("/api/v1/arcp/access-windows")
).json()) as typeof listedArcpAccessWindows;
if (
  !revokedArcpAccessWindows.windows.some(
    (window) =>
      window.id === createdArcpAccessWindow.window.id &&
      window.status === "revoked" &&
      window.revokedAt,
  )
) {
  throw new Error("API smoke did not revoke ARCP access window.");
}

await expectStatus(
  app.request("/api/v1/arcp/preparation-checks", { method: "POST" }),
  201,
);
const listedArcpPreparationChecks = (await (
  await app.request("/api/v1/arcp/preparation-checks")
).json()) as {
  checks: {
    checkKey: string;
    checkStatus: string;
    message?: string;
    generatedAt?: string;
  }[];
};
if (
  !listedArcpPreparationChecks.checks.some(
    (check) =>
      check.checkKey === "required_forms_present" &&
      check.checkStatus === "pass" &&
      check.message === "Submitted evidence is present." &&
      check.generatedAt,
  ) ||
  !listedArcpPreparationChecks.checks.some(
    (check) =>
      check.checkKey === "msf_complete" && check.checkStatus === "pass",
  )
) {
  throw new Error("API smoke did not list ARCP preparation checks.");
}

const createdArcpProfilePromptsResponse = await app.request(
  "/api/v1/arcp/profile-prompts",
  {
    method: "POST",
    body: JSON.stringify({
      assignedToUserId: "trainee_1",
      dueDate: "2026-09-24",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(createdArcpProfilePromptsResponse), 201);
const createdArcpProfilePrompts =
  (await createdArcpProfilePromptsResponse.json()) as {
    prompts: { id: string; title: string }[];
  };
const listedArcpProfilePrompts = (await (
  await app.request("/api/v1/arcp/profile-prompts")
).json()) as {
  prompts: {
    id: string;
    assignedToUserId: string;
    title: string;
    status: string;
    dueDate?: string;
  }[];
};
if (
  !listedArcpProfilePrompts.prompts.some(
    (prompt) =>
      prompt.title === "Update profile before ARCP" &&
      prompt.assignedToUserId === "trainee_1" &&
      prompt.status === "open" &&
      prompt.dueDate === "2026-09-24",
  ) ||
  !listedArcpProfilePrompts.prompts.some(
    (prompt) => prompt.title === "Confirm review folders before ARCP",
  )
) {
  throw new Error("API smoke did not list ARCP profile prompts.");
}
await expectStatus(
  app.request("/api/v1/notification-preferences", {
    method: "POST",
    body: JSON.stringify({
      notificationType: "arcp.profile_prompt",
      emailEnabled: true,
      inAppEnabled: false,
      smsEnabled: true,
      digestFrequency: "daily",
    }),
    headers: { "content-type": "application/json" },
  }),
  200,
);
const disabledNotificationPreferences = (await (
  await app.request("/api/v1/notification-preferences")
).json()) as {
  preferences: {
    notificationType: string;
    emailEnabled: boolean;
    inAppEnabled: boolean;
    smsEnabled: boolean;
    digestFrequency: string;
  }[];
};
if (
  !disabledNotificationPreferences.preferences.some(
    (preference) =>
      preference.notificationType === "arcp.profile_prompt" &&
      preference.emailEnabled &&
      !preference.inAppEnabled &&
      preference.smsEnabled &&
      preference.digestFrequency === "daily",
  )
) {
  throw new Error("API smoke did not save notification preference channels.");
}
const disabledNotificationCreate = (await (
  await app.request("/api/v1/notifications/arcp-prompts", { method: "POST" })
).json()) as {
  notifications: { id: string; channel?: string; status?: string }[];
};
const failedEmailNotification = disabledNotificationCreate.notifications.find(
  (notification) =>
    notification.channel === "email" && notification.status === "pending",
);
if (
  !failedEmailNotification ||
  !disabledNotificationCreate.notifications.some(
    (notification) =>
      notification.channel === "sms" && notification.status === "pending",
  ) ||
  disabledNotificationCreate.notifications.some(
    (notification) => notification.channel === "in_app",
  )
) {
  throw new Error("API smoke did not fan out notification channels.");
}
const failedDeliveryResponse = await app.request(
  `/api/v1/notifications/${failedEmailNotification.id}/fail`,
  {
    method: "POST",
    body: JSON.stringify({ reason: "provider rejected" }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(failedDeliveryResponse), 200);
const failedDelivery = (await failedDeliveryResponse.json()) as {
  notification: { id: string; status: string };
  events: { eventType: string; resourceId: string }[];
};
if (
  failedDelivery.notification.id !== failedEmailNotification.id ||
  failedDelivery.notification.status !== "failed" ||
  !failedDelivery.events.some(
    (event) =>
      event.eventType === "notification.delivery_failed" &&
      event.resourceId === failedEmailNotification.id,
  )
) {
  throw new Error("API smoke did not mark notification delivery failed.");
}
const retriedDeliveryResponse = await app.request(
  `/api/v1/notifications/${failedEmailNotification.id}/retry`,
  { method: "POST" },
);
await expectStatus(Promise.resolve(retriedDeliveryResponse), 200);
const retriedDelivery = (await retriedDeliveryResponse.json()) as {
  notification: { id: string; status: string };
  events: { eventType: string; resourceId: string }[];
};
if (
  retriedDelivery.notification.id !== failedEmailNotification.id ||
  retriedDelivery.notification.status !== "pending" ||
  !retriedDelivery.events.some(
    (event) =>
      event.eventType === "notification.delivery_requeued" &&
      event.resourceId === failedEmailNotification.id,
  )
) {
  throw new Error("API smoke did not requeue failed notification delivery.");
}
await expectStatus(
  app.request("/api/v1/notification-preferences", {
    method: "POST",
    body: JSON.stringify({
      notificationType: "arcp.profile_prompt",
      emailEnabled: true,
      inAppEnabled: true,
      smsEnabled: true,
      digestFrequency: "daily",
    }),
    headers: { "content-type": "application/json" },
  }),
  200,
);
const updatedTemplateResponse = await app.request(
  "/api/v1/admin/notification-templates",
  {
    method: "POST",
    body: JSON.stringify({
      key: "arcp.profile_prompt",
      channel: "in_app",
      subjectTemplate: "Action needed: {{title}}",
      bodyTemplate: "Admin template: {{body}}",
      status: "active",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(updatedTemplateResponse), 200);
const updatedTemplate = (await updatedTemplateResponse.json()) as {
  template: { key: string; channel: string; subjectTemplate: string };
};
if (
  updatedTemplate.template.key !== "arcp.profile_prompt" ||
  updatedTemplate.template.channel !== "in_app" ||
  updatedTemplate.template.subjectTemplate !== "Action needed: {{title}}"
) {
  throw new Error("API smoke did not update notification template.");
}
await expectStatus(
  app.request("/api/v1/notifications/arcp-prompts", { method: "POST" }),
  201,
);
const dailyDigestDeliveryResponse = await app.request(
  "/api/v1/notifications/deliver",
  { method: "POST" },
);
await expectStatus(Promise.resolve(dailyDigestDeliveryResponse), 200);
const dailyDigestDelivery = (await dailyDigestDeliveryResponse.json()) as {
  notifications: {
    notificationType?: string;
    status: string;
    sentAt?: string;
  }[];
};
if (
  dailyDigestDelivery.notifications.some(
    (notification) => notification.notificationType === "arcp.profile_prompt",
  )
) {
  throw new Error("API smoke delivered daily digest notification immediately.");
}
await expectStatus(
  app.request("/api/v1/notification-preferences", {
    method: "POST",
    body: JSON.stringify({
      notificationType: "arcp.profile_prompt",
      emailEnabled: true,
      inAppEnabled: true,
      smsEnabled: false,
      digestFrequency: "instant",
    }),
    headers: { "content-type": "application/json" },
  }),
  200,
);
await expectStatus(
  app.request("/api/v1/notifications/arcp-prompts", { method: "POST" }),
  201,
);
const listedNotifications = (await (
  await app.request("/api/v1/notifications")
).json()) as {
  notifications: {
    id: string;
    title: string;
    status: string;
    channel?: string;
    templateKey?: string;
    subject?: string;
    sentAt?: string;
    body?: string;
  }[];
};
const profileNotification = listedNotifications.notifications.find(
  (notification) =>
    notification.title === "Update profile before ARCP" &&
    notification.status === "unread" &&
    notification.channel === "in_app" &&
    notification.templateKey === "arcp.profile_prompt" &&
    notification.subject === "Action needed: Update profile before ARCP" &&
    notification.body === "Admin template: Complete before 2026-09-24.",
);
if (!profileNotification) {
  throw new Error("API smoke did not list ARCP prompt notification.");
}
const deliveredNotificationResponse = await app.request(
  "/api/v1/notifications/deliver",
  { method: "POST" },
);
await expectStatus(Promise.resolve(deliveredNotificationResponse), 200);
const deliveredNotifications = (await deliveredNotificationResponse.json()) as {
  notifications: { id: string; status: string; sentAt?: string }[];
  events: { eventType: string; resourceType: string; resourceId: string }[];
};
if (
  !deliveredNotifications.notifications.some(
    (notification) =>
      notification.id === profileNotification.id &&
      notification.status === "sent" &&
      notification.sentAt,
  ) ||
  !deliveredNotifications.notifications.some(
    (notification) =>
      notification.id === failedEmailNotification.id &&
      notification.status === "sent" &&
      notification.sentAt,
  )
) {
  throw new Error("API smoke did not deliver due notification.");
}
if (
  !deliveredNotifications.events.some(
    (event) =>
      event.eventType === "notification.delivered" &&
      event.resourceType === "notification" &&
      event.resourceId === profileNotification.id,
  )
) {
  throw new Error("API smoke did not return notification delivery event.");
}
const listedNotificationTemplates = (await (
  await app.request("/api/v1/notification-templates")
).json()) as {
  templates: { key: string; channel: string; subjectTemplate: string }[];
};
if (
  !listedNotificationTemplates.templates.some(
    (template) =>
      template.key === "arcp.profile_prompt" &&
      template.channel === "in_app" &&
      template.subjectTemplate === "Action needed: {{title}}",
  )
) {
  throw new Error("API smoke did not list notification template metadata.");
}
await expectStatus(
  app.request(`/api/v1/notifications/${profileNotification.id}/read`, {
    method: "POST",
  }),
  200,
);
const readNotifications = (await (
  await app.request("/api/v1/notifications")
).json()) as typeof listedNotifications;
if (
  !readNotifications.notifications.some(
    (notification) =>
      notification.id === profileNotification.id &&
      notification.status === "read",
  )
) {
  throw new Error("API smoke did not mark notification read.");
}
await expectStatus(
  app.request("/api/v1/assessment-requests", {
    method: "POST",
    body: JSON.stringify({ assessorEmail: "pending@example.com" }),
    headers: { "content-type": "application/json" },
  }),
  201,
);
await expectStatus(
  app.request("/api/v1/admin/notification-preferences", {
    method: "POST",
    body: JSON.stringify({
      notificationType: "arcp.blocker_escalation",
      emailEnabled: false,
      inAppEnabled: true,
      smsEnabled: true,
      digestFrequency: "weekly",
    }),
    headers: { "content-type": "application/json" },
  }),
  200,
);
const listedAdminNotificationPreferences = (await (
  await app.request("/api/v1/admin/notification-preferences")
).json()) as {
  preferences: {
    notificationType: string;
    emailEnabled: boolean;
    inAppEnabled: boolean;
    smsEnabled: boolean;
    digestFrequency: string;
  }[];
};
if (
  !listedAdminNotificationPreferences.preferences.some(
    (preference) =>
      preference.notificationType === "arcp.blocker_escalation" &&
      !preference.emailEnabled &&
      preference.inAppEnabled &&
      preference.smsEnabled &&
      preference.digestFrequency === "weekly",
  )
) {
  throw new Error("API smoke did not save admin notification preference.");
}
const reminderPatientFeedbackInviteResponse = await app.request(
  "/api/v1/portfolios/demo/patient-feedback/invite",
  {
    method: "POST",
    body: JSON.stringify({
      contacts: [
        { email: "reminder-patient-1@example.com" },
        { email: "reminder-patient-2@example.com" },
        { email: "cancel-this-patient@example.com" },
      ],
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(reminderPatientFeedbackInviteResponse), 201);
const reminderPatientFeedbackInvite =
  (await reminderPatientFeedbackInviteResponse.json()) as {
    nominations?: { id?: string; raterEmail?: string }[];
  };
const cancelledPatientFeedbackNominationId =
  reminderPatientFeedbackInvite.nominations?.find(
    (nomination) => nomination.raterEmail === "cancel-this-patient@example.com",
  )?.id;
await expectStatus(
  app.request(
    `/api/v1/portfolios/demo/patient-feedback/nominations/${
      cancelledPatientFeedbackNominationId ?? ""
    }/cancel`,
    { method: "POST" },
  ),
  200,
);
const listedAfterSinglePatientFeedbackCancel = (await (
  await app.request("/api/v1/portfolios/demo/patient-feedback/invitations")
).json()) as { nominations?: { raterEmail?: string }[] };
if (
  listedAfterSinglePatientFeedbackCancel.nominations?.some(
    (nomination) => nomination.raterEmail === "cancel-this-patient@example.com",
  )
) {
  throw new Error("API smoke did not cancel one patient feedback invitation.");
}
const replacementPatientFeedbackInvite = (await (
  await app.request("/api/v1/portfolios/demo/patient-feedback/invitations", {
    method: "POST",
    body: JSON.stringify({
      contact: { email: "replacement-patient@example.com" },
    }),
    headers: { "content-type": "application/json" },
  })
).json()) as { nomination?: { raterEmail?: string; token?: string } };
if (
  replacementPatientFeedbackInvite.nomination?.raterEmail !==
    "replacement-patient@example.com" ||
  !replacementPatientFeedbackInvite.nomination.token
) {
  throw new Error(
    "API smoke did not add a replacement patient feedback invitation.",
  );
}
const updatedPatientFeedbackInvite = (await (
  await app.request(
    `/api/v1/portfolios/demo/patient-feedback/nominations/${
      reminderPatientFeedbackInvite.nominations?.[0]?.id ?? ""
    }/contact`,
    {
      method: "POST",
      body: JSON.stringify({
        contact: {
          email: "updated-reminder-patient@example.com",
          phone: "+447700900301",
        },
      }),
      headers: { "content-type": "application/json" },
    },
  )
).json()) as {
  nomination?: { id?: string; raterEmail?: string; raterPhone?: string };
};
if (
  updatedPatientFeedbackInvite.nomination?.raterEmail !==
    "updated-reminder-patient@example.com" ||
  updatedPatientFeedbackInvite.nomination?.raterPhone !== "+447700900301"
) {
  throw new Error(
    "API smoke did not update patient feedback invitation contact.",
  );
}
const resentUpdatedPatientFeedbackInvite = (await (
  await app.request(
    `/api/v1/portfolios/demo/patient-feedback/nominations/${
      updatedPatientFeedbackInvite.nomination?.id ?? ""
    }/resend`,
    { method: "POST" },
  )
).json()) as {
  notifications?: {
    notificationType: string;
    channel: string;
    recipientEmail?: string;
  }[];
};
if (
  !resentUpdatedPatientFeedbackInvite.notifications?.some(
    (notification) =>
      notification.notificationType === "patient_feedback.link_resent" &&
      notification.channel === "email" &&
      notification.recipientEmail === "updated-reminder-patient@example.com",
  )
) {
  throw new Error("API smoke did not resend the edited patient feedback row.");
}
const createdReminderResponse = await app.request(
  "/api/v1/notifications/reminders",
  { method: "POST" },
);
const generatedPdpActionResponse = await app.request(
  "/api/v1/portfolios/demo/pdp/actions",
  {
    method: "POST",
    body: JSON.stringify({
      title: "Review PDP action reminder",
      description: "Open PDP action should generate a reminder",
    }),
    headers: { "content-type": "application/json" },
  },
);
await expectStatus(Promise.resolve(generatedPdpActionResponse), 201);
const generatedPdpAction = (await generatedPdpActionResponse.json()) as {
  action?: { id?: string };
};
if (!generatedPdpAction.action?.id) {
  throw new Error(
    "API smoke did not create a PDP action for reminder generation.",
  );
}
const pdpReminderResponse = await app.request(
  "/api/v1/notifications/reminders",
  { method: "POST" },
);
await expectStatus(Promise.resolve(pdpReminderResponse), 201);
const pdpActionReminders = (await pdpReminderResponse.json()) as {
  notifications: {
    notificationType: string;
    resourceType?: string;
    resourceId?: string;
    status: string;
  }[];
};
if (
  !pdpActionReminders.notifications.some(
    (notification) =>
      notification.notificationType === "pdp.action" &&
      notification.resourceType === "pdp_action" &&
      notification.resourceId === generatedPdpAction.action?.id &&
      notification.status === "unread",
  )
) {
  throw new Error("API smoke did not generate PDP action reminder.");
}
await expectStatus(Promise.resolve(createdReminderResponse), 201);
const createdReminders = (await createdReminderResponse.json()) as {
  notifications: {
    notificationType: string;
    userId?: string;
    status: string;
  }[];
};
if (
  !createdReminders.notifications.some(
    (notification) =>
      notification.notificationType === "supervision.report_due" &&
      notification.status === "unread",
  )
) {
  throw new Error("API smoke did not create supervision.report_due reminder.");
}
if (
  !createdReminders.notifications.some(
    (notification) =>
      notification.notificationType === "patient_feedback.response_reminder" &&
      notification.status === "unread",
  )
) {
  throw new Error("API smoke did not create patient feedback reminder.");
}
if (
  !createdReminders.notifications.some(
    (notification) =>
      notification.notificationType === "arcp.blocker_escalation" &&
      notification.userId === "admin_1" &&
      notification.status === "unread",
  )
) {
  throw new Error("API smoke did not create ARCP blocker escalation.");
}
if (
  !createdReminders.notifications.some(
    (notification) =>
      notification.notificationType === "arcp.blocker_escalation" &&
      notification.userId === "admin_1" &&
      notification.status === "pending",
  )
) {
  throw new Error("API smoke did not create SMS admin escalation.");
}
const listedAdminNotifications = (await (
  await app.request("/api/v1/admin/notifications")
).json()) as {
  notifications: {
    id: string;
    notificationType: string;
    userId?: string;
    title: string;
    channel?: string;
    status: string;
  }[];
};
const adminEscalation = listedAdminNotifications.notifications.find(
  (notification) =>
    notification.notificationType === "arcp.blocker_escalation" &&
    notification.userId === "admin_1" &&
    notification.title === "ARCP blockers remain",
);
if (!adminEscalation) {
  throw new Error("API smoke did not list admin notification escalation.");
}
const adminSmsEscalation = listedAdminNotifications.notifications.find(
  (notification) =>
    notification.notificationType === "arcp.blocker_escalation" &&
    notification.userId === "admin_1" &&
    notification.channel === "sms" &&
    notification.status === "pending",
);
if (!adminSmsEscalation) {
  throw new Error("API smoke did not list pending admin SMS escalation.");
}
await expectStatus(
  app.request(`/api/v1/admin/notifications/${adminEscalation.id}/read`, {
    method: "POST",
  }),
  200,
);
const readAdminNotifications = (await (
  await app.request("/api/v1/admin/notifications")
).json()) as typeof listedAdminNotifications;
if (
  !readAdminNotifications.notifications.some(
    (notification) =>
      notification.id === adminEscalation.id && notification.status === "read",
  )
) {
  throw new Error("API smoke did not mark admin notification read.");
}
await expectStatus(
  app.request("/api/v1/admin/notification-preferences", {
    method: "POST",
    body: JSON.stringify({
      notificationType: "arcp.blocker_escalation",
      emailEnabled: false,
      inAppEnabled: true,
      smsEnabled: true,
      digestFrequency: "instant",
    }),
    headers: { "content-type": "application/json" },
  }),
  200,
);
const deliveredAdminNotificationResponse = await app.request(
  "/api/v1/notifications/deliver",
  { method: "POST" },
);
await expectStatus(Promise.resolve(deliveredAdminNotificationResponse), 200);
const deliveredAdminNotifications =
  (await deliveredAdminNotificationResponse.json()) as {
    notifications: { id: string; status: string; sentAt?: string }[];
    events: { eventType: string; resourceType: string; resourceId: string }[];
  };
if (
  !deliveredAdminNotifications.notifications.some(
    (notification) =>
      notification.id === adminSmsEscalation.id &&
      notification.status === "sent" &&
      notification.sentAt,
  )
) {
  throw new Error("API smoke did not deliver admin SMS escalation.");
}
if (
  !deliveredAdminNotifications.events.some(
    (event) =>
      event.eventType === "notification.delivered" &&
      event.resourceType === "notification" &&
      event.resourceId === adminSmsEscalation.id,
  )
) {
  throw new Error("API smoke did not return admin delivery event.");
}
const reminderNotifications = (await (
  await app.request("/api/v1/notifications")
).json()) as typeof listedNotifications & {
  notifications: ((typeof listedNotifications.notifications)[number] & {
    notificationType: string;
  })[];
};
for (const notificationType of ["assessment.reminder", "arcp.scheduled"]) {
  if (
    !reminderNotifications.notifications.some(
      (notification) =>
        notification.notificationType === notificationType &&
        ["unread", "sent"].includes(notification.status),
    )
  ) {
    throw new Error(`API smoke did not create ${notificationType} reminder.`);
  }
}
const createdTaskResponse = await app.request("/api/v1/tasks/reminders", {
  method: "POST",
});
await expectStatus(Promise.resolve(createdTaskResponse), 201);
const createdTasks = (await createdTaskResponse.json()) as {
  tasks: { id: string; taskType: string; title: string; status: string }[];
  events: { eventType: string; workflowKey: string }[];
  rules: { triggerEventType: string; status: string }[];
};
if (
  !createdTasks.events.some(
    (event) =>
      event.eventType === "notification.assessment.reminder" &&
      event.workflowKey === "notification_task",
  )
) {
  throw new Error("API smoke did not record workflow event for task creation.");
}
if (
  !createdTasks.rules.some(
    (rule) =>
      rule.triggerEventType === "notification.assessment.reminder" &&
      rule.status === "active",
  )
) {
  throw new Error("API smoke did not apply workflow rule for task creation.");
}
if (
  !createdTasks.tasks.some(
    (task) =>
      task.taskType === "complete_assessment" &&
      task.title === "Assessment request still open" &&
      task.status === "open",
  )
) {
  throw new Error("API smoke did not create assessment reminder task.");
}
const listedWorkflowEvents = (await (
  await app.request("/api/v1/workflow/events")
).json()) as {
  events: { eventType: string }[];
};
const listedWorkflowRules = (await (
  await app.request("/api/v1/workflow/rules")
).json()) as {
  rules: { triggerEventType: string; status: string }[];
};
if (
  !listedWorkflowEvents.events.some(
    (event) => event.eventType === "notification.assessment.reminder",
  ) ||
  !listedWorkflowEvents.events.some(
    (event) => event.eventType === "notification.delivered",
  ) ||
  !listedWorkflowEvents.events.some(
    (event) => event.eventType === "notification.delivery_failed",
  ) ||
  !listedWorkflowEvents.events.some(
    (event) => event.eventType === "notification.delivery_requeued",
  ) ||
  !listedWorkflowRules.rules.some(
    (rule) =>
      rule.triggerEventType === "notification.assessment.reminder" &&
      rule.status === "active",
  )
) {
  throw new Error("API smoke did not list workflow events and rules.");
}
const listedTasks = (await (await app.request("/api/v1/tasks")).json()) as {
  tasks: { id: string; title: string; status: string }[];
};
const openTask = listedTasks.tasks.find((task) => task.status === "open");
if (!openTask) {
  throw new Error("API smoke did not list open workflow tasks.");
}
await expectStatus(
  app.request(`/api/v1/tasks/${openTask.id}/complete`, { method: "POST" }),
  200,
);
const completedTasks = (await (await app.request("/api/v1/tasks")).json()) as {
  tasks: { id: string; status: string }[];
};
if (
  !completedTasks.tasks.some(
    (task) => task.id === openTask.id && task.status === "done",
  )
) {
  throw new Error("API smoke did not complete workflow task.");
}
await expectStatus(
  app.request(
    `/api/v1/arcp/profile-prompts/${createdArcpProfilePrompts.prompts[0].id}/complete`,
    { method: "POST" },
  ),
  200,
);
const completedArcpProfilePrompts = (await (
  await app.request("/api/v1/arcp/profile-prompts")
).json()) as typeof listedArcpProfilePrompts;
if (
  !completedArcpProfilePrompts.prompts.some(
    (prompt) =>
      prompt.id === createdArcpProfilePrompts.prompts[0].id &&
      prompt.status === "complete",
  )
) {
  throw new Error("API smoke did not complete ARCP profile prompt.");
}

const listedSupervision = (await (
  await app.request("/api/v1/portfolios/demo/supervision")
).json()) as {
  reviewRequests: {
    reviewType: string;
    status: string;
    placementId?: string;
    reviewPeriodId?: string;
    dueAt?: string;
    formSubmissionId?: string;
  }[];
  supervisionMeetings: {
    id?: string;
    meetingType?: string;
    status?: string;
    activityId?: string;
  }[];
  reports: {
    reportType: string;
    status: string;
    placementId?: string;
    reviewPeriodId?: string;
  }[];
};
await expectStatus(
  app.request("/api/v1/exports/audit-log", { method: "POST" }),
  201,
);
await expectStatus(
  app.request("/api/v1/exports/portfolio-zip", { method: "POST" }),
  201,
);
await expectStatus(
  app.request("/api/v1/exports/csv-report", { method: "POST" }),
  201,
);

const listedExports = (await (await app.request("/api/v1/exports")).json()) as {
  jobs: {
    exportType: string;
    resourceType: string;
    resourceId?: string;
    status: string;
    fileId?: string;
    file?: {
      originalFilename?: string;
      mimeType?: string;
      sizeBytes?: number;
      sha256Hash?: string;
    };
    requestedAt?: string;
    completedAt?: string;
    filters?: {
      includedActivityCount?: number;
      actions?: string[];
      includeAttachments?: boolean;
      includeAuditTrail?: boolean;
      reportKey?: string;
      includeHeaders?: boolean;
    };
  }[];
  auditEvents: {
    actorUserId: string;
    actorRoleKey?: string;
    action: string;
    resourceType: string;
    resourceId: string;
    portfolioId?: string;
    organisationId?: string;
    requestId?: string;
    ipAddress?: string;
    userAgent?: string;
    beforeJsonb?: Record<string, unknown>;
    afterJsonb?: Record<string, unknown>;
    occurredAt?: string;
  }[];
  auditReadEvents: {
    id: string;
    actorUserId: string;
    resourceType: string;
    resourceId: string;
    portfolioId?: string;
    reason?: string;
    ipAddress?: string;
    occurredAt?: string;
  }[];
};
if (
  !listedSupervision.reviewRequests.some(
    (request) =>
      request.reviewType === "esr" &&
      request.status === "sent" &&
      request.placementId === evidenceBody.activity.placementId &&
      request.reviewPeriodId &&
      request.dueAt === "2026-09-10T00:00:00.000Z" &&
      request.formSubmissionId === submittedAssessmentBody.submission?.id,
  ) ||
  !listedSupervision.supervisionMeetings.some(
    (meeting) =>
      meeting.id === createdSupervisionMeeting.meeting?.id &&
      meeting.meetingType === "regular" &&
      meeting.status === "completed" &&
      meeting.activityId === createdSupervisionMeeting.activity?.id,
  ) ||
  !listedSupervision.reports.some(
    (report) =>
      report.reportType === "educational_supervisor_report" &&
      report.status === "submitted" &&
      report.placementId === evidenceBody.activity.placementId &&
      Boolean(report.reviewPeriodId),
  )
) {
  throw new Error("API smoke did not list supervision review/report state.");
}
if (
  !listedExports.jobs.some(
    (job) =>
      job.exportType === "portfolio_pdf" &&
      job.status === "queued" &&
      Boolean(job.requestedAt),
  ) ||
  !listedExports.jobs.some(
    (job) =>
      job.exportType === "arcp_pack" &&
      job.resourceType === "arcp_event" &&
      job.status === "queued" &&
      Boolean(job.requestedAt) &&
      job.filters?.includedActivityCount ===
        listedArcpPackage.package?.includedActivityIds.length,
  ) ||
  !listedExports.jobs.some(
    (job) =>
      job.exportType === "audit_log" &&
      job.resourceType === "audit_log" &&
      job.status === "queued" &&
      Boolean(job.requestedAt) &&
      job.filters?.actions?.includes("export"),
  ) ||
  !listedExports.jobs.some(
    (job) =>
      job.exportType === "portfolio_zip" &&
      job.resourceType === "portfolio" &&
      job.status === "queued" &&
      Boolean(job.requestedAt) &&
      job.filters?.includeAttachments === true &&
      job.filters?.includeAuditTrail === true,
  ) ||
  !listedExports.jobs.some(
    (job) =>
      job.exportType === "csv_report" &&
      job.resourceType === "portfolio" &&
      job.status === "queued" &&
      Boolean(job.requestedAt) &&
      job.filters?.reportKey === "portfolio_activity_summary" &&
      job.filters?.includeHeaders === true,
  ) ||
  !listedExports.auditEvents.some(
    (event) => event.action === "export" && event.resourceType === "portfolio",
  ) ||
  !listedExports.auditEvents.some(
    (event) => event.action === "export" && event.resourceType === "arcp_event",
  ) ||
  !listedExports.auditEvents.some(
    (event) => event.action === "export" && event.resourceType === "audit_log",
  )
) {
  throw new Error("API smoke did not list export job/audit state.");
}

await expectStatus(
  app.request("/api/v1/exports/demo/complete", { method: "POST" }),
  200,
);
const completedExports = (await (
  await app.request("/api/v1/exports")
).json()) as typeof listedExports;
if (
  !completedExports.jobs.some(
    (job) =>
      job.exportType === "portfolio_pdf" &&
      job.status === "completed" &&
      Boolean(job.fileId) &&
      Boolean(job.completedAt) &&
      job.file?.mimeType === "application/pdf" &&
      Boolean(job.file.originalFilename) &&
      Boolean(job.file.sha256Hash),
  )
) {
  throw new Error("API smoke did not complete export job state.");
}

await expectStatus(
  app.request("/api/v1/exports/demo/complete-zip", { method: "POST" }),
  200,
);
const completedZipExports = (await (
  await app.request("/api/v1/exports")
).json()) as typeof listedExports;
if (
  !completedZipExports.jobs.some(
    (job) =>
      job.exportType === "portfolio_zip" &&
      job.status === "completed" &&
      Boolean(job.fileId) &&
      Boolean(job.completedAt) &&
      job.file?.mimeType === "application/zip" &&
      Boolean(job.file.originalFilename) &&
      Boolean(job.file.sha256Hash),
  )
) {
  throw new Error("API smoke did not complete portfolio ZIP export state.");
}

await expectStatus(
  app.request("/api/v1/exports/demo/complete-csv", { method: "POST" }),
  200,
);
const completedCsvExports = (await (
  await app.request("/api/v1/exports")
).json()) as typeof listedExports;
if (
  !completedCsvExports.jobs.some(
    (job) =>
      job.exportType === "csv_report" &&
      job.status === "completed" &&
      Boolean(job.fileId) &&
      Boolean(job.completedAt) &&
      job.file?.mimeType === "text/csv" &&
      Boolean(job.file.originalFilename) &&
      Boolean(job.file.sha256Hash),
  )
) {
  throw new Error("API smoke did not complete CSV report export state.");
}

await expectStatus(
  app.request("/api/v1/exports/demo/complete-arcp-pack", { method: "POST" }),
  200,
);
const completedArcpPackExports = (await (
  await app.request("/api/v1/exports")
).json()) as typeof listedExports;
if (
  !completedArcpPackExports.jobs.some(
    (job) =>
      job.exportType === "arcp_pack" &&
      job.status === "completed" &&
      Boolean(job.fileId) &&
      Boolean(job.completedAt) &&
      job.file?.mimeType === "application/json" &&
      Boolean(job.file.originalFilename) &&
      Boolean(job.file.sha256Hash),
  )
) {
  throw new Error("API smoke did not complete ARCP pack export state.");
}
await expectStatus(
  app.request("/api/v1/arcp/evidence-package/export", { method: "POST" }),
  201,
);

await expectStatus(
  app.request("/api/v1/exports/demo/fail", { method: "POST" }),
  200,
);
const failedExports = (await (
  await app.request("/api/v1/exports")
).json()) as typeof listedExports;
if (
  !failedExports.jobs.some(
    (job) =>
      job.exportType === "arcp_pack" &&
      job.status === "failed" &&
      Boolean(job.completedAt) &&
      !job.fileId,
  )
) {
  throw new Error("API smoke did not fail export job state.");
}

await expectStatus(
  app.request("/api/v1/exports/demo/retry", { method: "POST" }),
  200,
);
const retriedExports = (await (
  await app.request("/api/v1/exports")
).json()) as typeof listedExports;
if (
  !retriedExports.jobs.some(
    (job) =>
      job.exportType === "arcp_pack" &&
      job.status === "queued" &&
      Boolean(job.requestedAt) &&
      !job.completedAt &&
      !job.fileId,
  )
) {
  throw new Error("API smoke did not retry export job state.");
}

await expectStatus(
  app.request("/api/v1/imports/legacy", { method: "POST" }),
  201,
);
await expectStatus(
  app.request("/api/v1/imports/legacy/failed", { method: "POST" }),
  201,
);
await expectStatus(
  app.request("/api/v1/imports/templates/demo", { method: "POST" }),
  200,
);
await expectStatus(
  app.request("/api/v1/retention-policies/demo", { method: "POST" }),
  200,
);
await expectStatus(
  app.request("/api/v1/migration/read-only", { method: "POST" }),
  200,
);
const listedImports = (await (await app.request("/api/v1/imports")).json()) as {
  portfolioStatus: string;
  batches: {
    importType: string;
    sourceSystem: string;
    mappingTemplateId?: string;
    status: string;
  }[];
  templates: {
    name: string;
    importType: string;
    columnMapping?: Record<string, string>;
    validationRules?: Record<string, unknown>;
    status: string;
  }[];
  rows: {
    sourceIdentifier: string;
    validationStatus: string;
    importStatus: string;
  }[];
  errorRows?: {
    sourceIdentifier: string;
    validationStatus: string;
    importStatus: string;
    errorMessage?: string;
  }[];
  retentionPolicies?: {
    resourceType: string;
    retentionPeriodMonths: number;
    archiveAfterMonths?: number;
    deleteAfterMonths?: number;
    legalBasis: string;
    status: string;
  }[];
};
if (
  listedImports.portfolioStatus !== "read_only" ||
  !listedImports.batches.some(
    (batch) =>
      batch.importType === "activities" &&
      batch.sourceSystem === "legacy_portfolio" &&
      batch.mappingTemplateId === "10000000-0000-0000-0000-000000000395" &&
      batch.status === "completed",
  ) ||
  !listedImports.rows.some(
    (row) =>
      row.sourceIdentifier === "legacy-001" && row.importStatus === "imported",
  ) ||
  !listedImports.errorRows?.some(
    (row) =>
      row.sourceIdentifier === "legacy-err-001" &&
      row.validationStatus === "invalid" &&
      row.importStatus === "failed" &&
      row.errorMessage === "Missing required title for imported activity.",
  ) ||
  !listedImports.templates.some(
    (template) =>
      template.name === "Activities CSV v2" &&
      template.importType === "activities" &&
      template.columnMapping?.activity_title === "title" &&
      Array.isArray(template.validationRules?.require) &&
      template.validationRules.require.includes("activity_title") &&
      template.status === "active",
  ) ||
  !listedImports.retentionPolicies?.some(
    (policy) =>
      policy.resourceType === "activity" &&
      policy.retentionPeriodMonths === 84 &&
      policy.archiveAfterMonths === 72 &&
      policy.deleteAfterMonths === 96 &&
      policy.legalBasis === "training_record_governance" &&
      policy.status === "active",
  )
) {
  throw new Error("API smoke did not list import/migration state.");
}
await expectStatus(
  app.request("/api/v1/imports/legacy/rollback", { method: "POST" }),
  200,
);
const rolledBackImports = (await (
  await app.request("/api/v1/imports")
).json()) as typeof listedImports;
if (
  !rolledBackImports.batches.some(
    (batch) =>
      batch.importType === "activities" &&
      batch.sourceSystem === "legacy_portfolio" &&
      batch.status === "rolled_back",
  ) ||
  !rolledBackImports.rows.some(
    (row) =>
      row.sourceIdentifier === "legacy-001" &&
      row.importStatus === "rolled_back",
  )
) {
  throw new Error("API smoke did not roll back import batch state.");
}
await expectStatus(
  app.request("/api/v1/imports/legacy/upload", { method: "POST" }),
  201,
);
await expectStatus(
  app.request("/api/v1/imports/legacy/validate", { method: "POST" }),
  200,
);
const readyImports = (await (
  await app.request("/api/v1/imports")
).json()) as typeof listedImports;
if (
  !readyImports.batches.some(
    (batch) =>
      batch.importType === "activities" &&
      batch.sourceSystem === "legacy_portfolio" &&
      batch.status === "ready",
  ) ||
  !readyImports.rows.some(
    (row) =>
      row.sourceIdentifier === "legacy-staged-001" &&
      row.validationStatus === "valid" &&
      row.importStatus === "pending",
  )
) {
  throw new Error("API smoke did not validate staged import batch state.");
}
await expectStatus(
  app.request("/api/v1/imports/legacy/import", { method: "POST" }),
  200,
);
const completedStagedImports = (await (
  await app.request("/api/v1/imports")
).json()) as typeof listedImports;
if (
  !completedStagedImports.batches.some(
    (batch) =>
      batch.importType === "activities" &&
      batch.sourceSystem === "legacy_portfolio" &&
      batch.status === "completed",
  ) ||
  !completedStagedImports.rows.some(
    (row) =>
      row.sourceIdentifier === "legacy-staged-001" &&
      row.validationStatus === "valid" &&
      row.importStatus === "imported",
  )
) {
  throw new Error("API smoke did not complete staged import batch state.");
}
await expectStatus(
  app.request("/api/v1/archive-jobs/demo", { method: "POST" }),
  201,
);
const listedArchiveJobs = (await (
  await app.request("/api/v1/archive-jobs")
).json()) as {
  jobs: { resourceType: string; status: string; policyId?: string }[];
};
if (
  !listedArchiveJobs.jobs.some(
    (job) =>
      job.resourceType === "portfolio" &&
      job.status === "queued" &&
      Boolean(job.policyId),
  )
) {
  throw new Error("API smoke did not list queued archive jobs.");
}
await expectStatus(
  app.request("/api/v1/archive-jobs/demo/complete", { method: "POST" }),
  200,
);
const completedArchiveJobs = (await (
  await app.request("/api/v1/archive-jobs")
).json()) as {
  jobs: { resourceType: string; status: string; completedAt?: string }[];
};
if (
  !completedArchiveJobs.jobs.some(
    (job) =>
      job.resourceType === "portfolio" &&
      job.status === "completed" &&
      job.completedAt,
  )
) {
  throw new Error("API smoke did not complete archive jobs.");
}
await expectStatus(
  app.request("/api/v1/archive-jobs/demo", { method: "POST" }),
  201,
);
await expectStatus(
  app.request("/api/v1/archive-jobs/demo/fail", { method: "POST" }),
  200,
);
const failedArchiveJobs = (await (
  await app.request("/api/v1/archive-jobs")
).json()) as {
  jobs: { resourceType: string; status: string; completedAt?: string }[];
};
if (
  !failedArchiveJobs.jobs.some(
    (job) =>
      job.resourceType === "portfolio" &&
      job.status === "failed" &&
      job.completedAt,
  )
) {
  throw new Error("API smoke did not fail archive jobs.");
}
await expectStatus(
  app.request("/api/v1/archive-jobs/demo/retry", { method: "POST" }),
  200,
);
const retriedArchiveJobs = (await (
  await app.request("/api/v1/archive-jobs")
).json()) as {
  jobs: { resourceType: string; status: string; completedAt?: string }[];
};
if (
  !retriedArchiveJobs.jobs.some(
    (job) =>
      job.resourceType === "portfolio" &&
      job.status === "queued" &&
      !job.completedAt,
  )
) {
  throw new Error("API smoke did not retry archive jobs.");
}

await expectStatus(
  app.request("/api/v1/exams/results/import", { method: "POST" }),
  201,
);
const listedExams = (await (await app.request("/api/v1/exams")).json()) as {
  examTypes: { code: string; description?: string; status: string }[];
  examDiets: {
    dietLabel: string;
    opensOn?: string;
    closesOn?: string;
    examDate?: string;
    resultsReleaseDate?: string;
    status: string;
  }[];
  examResults: { examName: string; resultStatus: string; score?: string }[];
};
if (
  !listedExams.examTypes.some(
    (examType) =>
      examType.code === "AKT" &&
      examType.description === "RCGP applied knowledge exam result." &&
      examType.status === "active",
  ) ||
  !listedExams.examDiets.some(
    (diet) =>
      diet.dietLabel === "Spring 2026" &&
      diet.opensOn === "2026-01-15" &&
      diet.closesOn === "2026-03-15" &&
      diet.examDate === "2026-04-15" &&
      diet.resultsReleaseDate === "2026-05-01" &&
      diet.status === "active",
  ) ||
  !listedExams.examResults.some(
    (result) =>
      result.examName === "Applied Knowledge Test" &&
      result.resultStatus === "pass" &&
      result.score === "82%",
  )
) {
  throw new Error("API smoke did not list imported exam result state.");
}

const listedHospitalTransfers = (await (
  await app.request("/api/v1/hospital/case-transfers")
).json()) as {
  integrationConnections: {
    connectionType: string;
    vendorName: string;
    protocol: string;
    status: string;
  }[];
  importedCases: {
    activity: {
      id: string;
      title: string;
      submissionStatus: string;
      body?: {
        dataSharingAgreementId?: string;
        dataSharingAgreementStatus?: string;
        revokedAt?: string;
        revocationReason?: string;
        traineeReviewStatus?: string;
        traineeReviewedAt?: string;
        traineeReviewedByUserId?: string;
        traineeReviewOutcome?: string;
      };
    };
    provenance: { sourceSystem: string; sourceReferenceHash: string };
  }[];
  mcpInvocations: {
    toolId: string;
    status: string;
    humanApprovalRequired: boolean;
  }[];
  lmsAttendanceImports: {
    session: {
      title: string;
      sourceSystem: string;
      sourceReferenceHash: string;
      scheduledStartAt: string;
    };
    attendance: {
      attendanceStatus: string;
      userId: string;
      status: string;
    };
    activity: {
      title: string;
      submissionStatus: string;
    };
  }[];
  hrPlacementImports: {
    placement: {
      placementTitle: string;
      placementType: string;
      startsOn: string;
      status: string;
    };
    provenance: { sourceSystem: string; sourceReferenceHash: string };
  }[];
  dataSharingAgreements: {
    id: string;
    agreementType: string;
    allowedDataCategories: string[];
    prohibitedDataCategories: string[];
    status: string;
  }[];
  externalIdentityLinks: {
    userId: string;
    externalUserId: string;
    status: string;
    verifiedAt?: string;
  }[];
  serviceAccounts: {
    name: string;
    tokenStatus: string;
    status: string;
    lastRotatedAt?: string;
  }[];
  syncRuns: {
    syncType: string;
    status: string;
    recordsProcessed: number;
    recordsFailed: number;
  }[];
  smartLaunchSessions: {
    launchContext: string;
    status: string;
    authorizationUrl: string;
  }[];
  sourceResourceReferences: {
    resourceType: string;
    externalResourceIdHash: string;
    resourceVersion?: string;
    metadata?: Record<string, unknown>;
  }[];
};
const listedMcpManagement = (await (
  await app.request("/api/v1/mcp/management")
).json()) as {
  clients: {
    id: string;
    name: string;
    clientType: string;
    ownerUserId?: string;
    allowedScopes: string[];
    status: string;
  }[];
  tools: {
    id: string;
    toolName: string;
    riskLevel: string;
    requiresHumanApproval: boolean;
    status: string;
  }[];
  permissions: {
    mcpClientId: string;
    mcpToolDefinitionId: string;
    permissionKey: string;
    scopeType: string;
    status: string;
  }[];
};
const listedMcpClient = listedMcpManagement.clients.find(
  (client) => client.name === "Hospital case import agent",
);
const listedMcpTool = listedMcpManagement.tools.find(
  (tool) => tool.toolName === "import_deidentified_case",
);
if (
  !listedMcpClient ||
  listedMcpClient.clientType !== "service_account" ||
  listedMcpClient.ownerUserId !== "hospital_1" ||
  !listedMcpClient.allowedScopes.includes("portfolio.update") ||
  listedMcpClient.status !== "active" ||
  !listedMcpTool ||
  listedMcpTool.riskLevel !== "high" ||
  !listedMcpTool.requiresHumanApproval ||
  listedMcpTool.status !== "active" ||
  !listedMcpManagement.permissions.some(
    (permission) =>
      permission.mcpClientId === listedMcpClient.id &&
      permission.mcpToolDefinitionId === listedMcpTool.id &&
      permission.permissionKey === "portfolio.update" &&
      permission.scopeType === "portfolio" &&
      permission.status === "active",
  )
) {
  throw new Error("API smoke did not manage MCP clients and tools.");
}
const importedCaseActivity = listedHospitalTransfers.importedCases.find(
  (item) =>
    item.activity.title === "Imported de-identified case" &&
    item.provenance.sourceSystem === "hospital_ehr",
);
if (
  !importedCaseActivity ||
  importedCaseActivity.activity.submissionStatus !== "submitted" ||
  importedCaseActivity.provenance.sourceReferenceHash.length <= 20 ||
  !listedHospitalTransfers.mcpInvocations.some(
    (item) =>
      item.toolId === "import_deidentified_case" &&
      item.status === "requested" &&
      item.humanApprovalRequired,
  ) ||
  !listedHospitalTransfers.integrationConnections.some(
    (item) =>
      item.connectionType === "identity_provider" &&
      item.vendorName === "Demo College OIDC" &&
      item.protocol === "oidc" &&
      item.status === "active",
  ) ||
  !listedHospitalTransfers.integrationConnections.some(
    (item) =>
      item.connectionType === "ehr" &&
      item.vendorName === "Demo SMART EHR" &&
      item.protocol === "smart_on_fhir" &&
      item.status === "active",
  ) ||
  !listedHospitalTransfers.smartLaunchSessions.some(
    (item) =>
      item.launchContext === "launch-demo-case-1" &&
      item.status === "authorized" &&
      item.authorizationUrl.includes("launch=launch-demo-case-1"),
  ) ||
  !listedHospitalTransfers.sourceResourceReferences.some(
    (item) =>
      item.resourceType === "FHIR_DocumentReference" &&
      item.externalResourceIdHash.length > 20 &&
      item.resourceVersion === "v1" &&
      item.metadata?.provenanceResource === "Provenance/prov-demo-1",
  ) ||
  !listedHospitalTransfers.dataSharingAgreements.some(
    (item) =>
      item.agreementType === "ehr_to_portfolio" &&
      item.status === "active" &&
      item.allowedDataCategories.includes("deidentified_case_summary") &&
      item.prohibitedDataCategories.includes("patient_name"),
  ) ||
  !listedHospitalTransfers.dataSharingAgreements.some(
    (item) =>
      item.agreementType === "lms_to_portfolio" &&
      item.status === "active" &&
      item.allowedDataCategories.includes("teaching_attendance"),
  ) ||
  !listedHospitalTransfers.dataSharingAgreements.some(
    (item) =>
      item.agreementType === "hr_to_portfolio" &&
      item.status === "active" &&
      item.allowedDataCategories.includes("placement_assignment") &&
      item.allowedDataCategories.includes("supervisor_assignment") &&
      item.prohibitedDataCategories.includes("payroll"),
  ) ||
  !listedHospitalTransfers.lmsAttendanceImports.some(
    (item) =>
      item.session.title === "Balint group teaching" &&
      item.session.sourceSystem === "demo_lms" &&
      item.session.sourceReferenceHash.length > 20 &&
      item.attendance.attendanceStatus === "attended" &&
      item.attendance.userId === "trainee_1" &&
      item.activity.title === "LMS teaching attendance" &&
      item.activity.submissionStatus === "submitted",
  ) ||
  !listedHospitalTransfers.hrPlacementImports.some(
    (item) =>
      item.placement.placementTitle === "General adult psychiatry placement" &&
      item.placement.placementType === "hospital" &&
      item.placement.startsOn === "2026-08-05" &&
      item.placement.status === "active" &&
      item.provenance.sourceSystem === "demo_hr" &&
      item.provenance.sourceReferenceHash.length > 20,
  ) ||
  !listedHospitalTransfers.externalIdentityLinks.some(
    (item) =>
      item.userId === "trainee_1" &&
      item.externalUserId === "hospital-patient-demo-001" &&
      item.status === "verified" &&
      Boolean(item.verifiedAt),
  ) ||
  !listedHospitalTransfers.externalIdentityLinks.some(
    (item) =>
      item.userId === "trainee_1" &&
      item.externalUserId === "oidc-sub-trainee-1" &&
      item.status === "verified" &&
      Boolean(item.verifiedAt),
  ) ||
  !listedHospitalTransfers.serviceAccounts.some(
    (item) =>
      item.name === "Hospital FHIR service account" &&
      item.tokenStatus === "active" &&
      item.status === "active" &&
      Boolean(item.lastRotatedAt),
  ) ||
  !listedHospitalTransfers.syncRuns.some(
    (item) =>
      item.syncType === "hospital_cases" &&
      item.status === "completed" &&
      item.recordsProcessed >= 1 &&
      item.recordsFailed === 0,
  ) ||
  !listedHospitalTransfers.syncRuns.some(
    (item) =>
      item.syncType === "teaching_attendance" &&
      item.status === "completed" &&
      item.recordsProcessed === 1 &&
      item.recordsFailed === 0,
  ) ||
  !listedHospitalTransfers.syncRuns.some(
    (item) =>
      item.syncType === "placements" &&
      item.status === "completed" &&
      item.recordsProcessed === 1 &&
      item.recordsFailed === 0,
  ) ||
  !listedHospitalTransfers.syncRuns.some(
    (item) =>
      item.syncType === "users" &&
      item.status === "completed" &&
      item.recordsProcessed === 1 &&
      item.recordsFailed === 0,
  )
) {
  throw new Error(
    "API smoke did not list hospital/LMS/HR/IdP import/MCP/data-sharing/identity/service-account/sync state.",
  );
}

const listedPortfolioImportedCases = (await (
  await app.request("/api/v1/portfolios/demo/imported-cases")
).json()) as {
  importedCases: typeof listedHospitalTransfers.importedCases;
};
if (
  !listedPortfolioImportedCases.importedCases.some(
    (item) => item.activity.id === importedCaseActivity.activity.id,
  )
) {
  throw new Error("API smoke did not list trainee imported cases.");
}

await expectStatus(
  app.request(
    `/api/v1/portfolios/demo/imported-cases/${importedCaseActivity.activity.id}/review`,
    { method: "POST" },
  ),
  201,
);
const reviewedPortfolioImportedCases = (await (
  await app.request("/api/v1/portfolios/demo/imported-cases")
).json()) as typeof listedPortfolioImportedCases;
if (
  !reviewedPortfolioImportedCases.importedCases.some(
    (item) =>
      item.activity.id === importedCaseActivity.activity.id &&
      item.activity.body?.traineeReviewStatus === "reviewed" &&
      item.activity.body.traineeReviewedByUserId === "trainee_1" &&
      item.activity.body.traineeReviewOutcome ===
        "accepted_deidentified_summary" &&
      Boolean(item.activity.body.traineeReviewedAt),
  )
) {
  throw new Error("API smoke did not review trainee imported case.");
}

const listedProvenance = (await (
  await app.request("/api/v1/portfolios/demo/provenance")
).json()) as {
  records: {
    targetResourceType: string;
    targetResourceId: string;
    sourceSystem: string;
    sourceResourceType: string;
    sourceReferenceHash: string;
    activityType: string;
    provenance?: Record<string, unknown>;
  }[];
};
const activityProvenance = (await (
  await app.request(
    `/api/v1/portfolios/demo/activities/${importedCaseActivity.activity.id}/provenance`,
  )
).json()) as typeof listedProvenance;
if (
  !listedProvenance.records.some(
    (record) =>
      record.targetResourceType === "activity" &&
      record.targetResourceId === importedCaseActivity.activity.id &&
      record.sourceSystem === "hospital_ehr" &&
      record.sourceResourceType === "case" &&
      record.sourceReferenceHash ===
        importedCaseActivity.provenance.sourceReferenceHash &&
      record.activityType === "imported" &&
      record.provenance?.rawPatientIdentifiersStored === false,
  ) ||
  !activityProvenance.records.some(
    (record) =>
      record.targetResourceId === importedCaseActivity.activity.id &&
      record.sourceReferenceHash ===
        importedCaseActivity.provenance.sourceReferenceHash,
  )
) {
  throw new Error(
    "API smoke did not expose safe portfolio and activity provenance records.",
  );
}

await expectStatus(
  app.request("/api/v1/portfolios/demo/provenance?actorUserId=hospital_1"),
  403,
);

await expectStatus(
  app.request(
    `/api/v1/integrations/data-sharing-agreements/${dataSharingAgreement.id}/disable`,
    {
      method: "POST",
    },
  ),
  201,
);

const revokedHospitalTransfers = (await (
  await app.request("/api/v1/hospital/case-transfers")
).json()) as typeof listedHospitalTransfers;
if (
  !revokedHospitalTransfers.dataSharingAgreements.some(
    (item) => item.id === dataSharingAgreement.id && item.status === "disabled",
  ) ||
  !revokedHospitalTransfers.importedCases.some(
    (item) =>
      item.activity.title === "Imported de-identified case" &&
      item.activity.body?.dataSharingAgreementId === dataSharingAgreement.id &&
      item.activity.body.dataSharingAgreementStatus === "disabled" &&
      item.activity.body.revocationReason === "data_sharing_agreement_disabled",
  )
) {
  throw new Error(
    "API smoke did not revoke imported hospital evidence after disabling the data sharing agreement.",
  );
}

const listedAiGovernance = (await (
  await app.request("/api/v1/ai/governance")
).json()) as {
  suggestions: {
    id: string;
    status: string;
    label: string;
    suggestionType: string;
    resourceType: string;
    resourceId: string;
    reviewedByUserId?: string;
    reviewedAt?: string;
    suggestion?: {
      citedActivityIds?: string[];
      source?: string;
      review?: { decision?: string; rationale?: string };
      edit?: {
        originalSummaryText?: string;
        editedSummaryText?: string;
        reviewerUserId?: string;
        rationale?: string;
      };
    };
  }[];
  jobs: {
    requestedByUserId: string;
    purpose: string;
    inputResourceType: string;
    inputResourceId: string;
    status: string;
    startedAt?: string;
    completedAt?: string;
  }[];
  modelRuns: {
    modelName: string;
    promptVersion: string;
    inputHash: string;
    outputHash: string;
    tokenInputCount: number;
    tokenOutputCount: number;
    estimatedCost: string;
    latencyMs: number;
    createdAt?: string;
    suggestionId?: string;
  }[];
  usageLedger: {
    userId: string;
    purpose: string;
    tokenCount: number;
    estimatedCost: string;
    billable: boolean;
    suggestionId?: string;
  }[];
  evidenceSummaries: {
    id: string;
    summaryType: string;
    summaryText: string;
    citedActivityIds: string[];
    citedFormSubmissionIds: string[];
    status: string;
    sourceSuggestionId: string;
    reviewedByUserId?: string;
    reviewedAt?: string;
    reviewRationale?: string;
  }[];
  redactionFindings: {
    id: string;
    activityId: string;
    findingType: string;
    severity: string;
    textSpanHash: string;
    suggestedReplacement: string;
    status: string;
    reviewedByUserId?: string;
    reviewedAt?: string;
  }[];
  auditEvents: {
    actorUserId: string;
    actorRoleKey?: string;
    action: string;
    resourceType: string;
    resourceId: string;
    portfolioId?: string;
    organisationId?: string;
    requestId?: string;
    ipAddress?: string;
    userAgent?: string;
    beforeJsonb?: Record<string, unknown>;
    afterJsonb?: Record<string, unknown>;
    occurredAt?: string;
  }[];
  auditReadEvents: {
    id: string;
    actorUserId: string;
    resourceType: string;
    resourceId: string;
    portfolioId?: string;
    reason?: string;
    ipAddress?: string;
    occurredAt?: string;
  }[];
};
if (
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiCreatedBody.suggestion.id &&
      item.status === "accepted" &&
      item.label === "AI generated" &&
      item.reviewedByUserId === "trainee_1" &&
      Boolean(item.reviewedAt),
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiEvidenceFeedbackBody.suggestion?.id &&
      item.suggestionType === "evidence_quality" &&
      item.resourceType === "activity" &&
      item.resourceId === evidenceBody.activity.id &&
      item.status === "pending" &&
      item.suggestion?.source === "demo_evidence_quality_feedback",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiPortfolioGapSummaryBody.suggestion?.id &&
      item.suggestionType === "portfolio_gap_summary" &&
      item.resourceType === "portfolio" &&
      item.resourceId === runtimePortfolioId &&
      item.status === "pending" &&
      item.suggestion?.source === "compliance_passport_arcp_readiness",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiPdpSuggestionBody.suggestion?.id &&
      item.suggestionType === "pdp_suggestion" &&
      item.resourceType === "portfolio" &&
      item.resourceId === runtimePortfolioId &&
      item.status === "pending" &&
      item.suggestion?.source === "ai_gap_feedback_context",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiCertificateExtractionBody.suggestion?.id &&
      item.suggestionType === "certificate_extraction" &&
      item.resourceType === "activity" &&
      item.resourceId === evidenceBody.activity.id &&
      item.status === "pending" &&
      item.suggestion?.source === "demo_certificate_metadata_extraction",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiFormPrefillBody.suggestion?.id &&
      item.suggestionType === "form_prefill" &&
      item.resourceType === "activity" &&
      item.resourceId === evidenceBody.activity.id &&
      item.status === "pending" &&
      item.suggestion?.source === "demo_form_prefill_from_evidence",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiCurriculumCrosswalkBody.suggestion?.id &&
      item.suggestionType === "curriculum_crosswalk" &&
      item.resourceType === "curriculum_crosswalk" &&
      item.resourceId === "demo-curriculum-crosswalk-2026" &&
      item.status === "pending" &&
      item.suggestion?.source === "demo_curriculum_migration_crosswalk",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiAdminReportingBody.suggestion?.id &&
      item.suggestionType === "admin_reporting" &&
      item.resourceType === "report_query" &&
      item.resourceId === "demo-admin-reporting-query" &&
      item.status === "pending" &&
      item.suggestion?.source === "demo_admin_reporting_context",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiCaseLogDeidentificationBody.suggestion?.id &&
      item.suggestionType === "case_log_deidentification" &&
      item.resourceType === "activity" &&
      item.resourceId === evidenceBody.activity.id &&
      item.status === "pending" &&
      item.suggestion?.source === "demo_case_log_deidentification",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === aiSupervisorSummaryBody.suggestion?.id &&
      item.suggestionType === "supervisor_summary" &&
      item.resourceType === "portfolio" &&
      item.resourceId === runtimePortfolioId &&
      item.status === "pending" &&
      item.suggestion?.source === "supervision_pdp_evidence_context",
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.suggestionType === "arcp_summary" &&
      item.resourceType === "arcp_event" &&
      item.resourceId === listedArcpPackage.package?.arcpEventId &&
      item.status === "accepted" &&
      item.reviewedByUserId === "reviewer_1" &&
      Boolean(item.reviewedAt) &&
      item.suggestion?.source === "frozen_arcp_evidence_package" &&
      item.suggestion.edit?.originalSummaryText ===
        secondArcpSummary.suggestion.suggestion?.summaryText &&
      item.suggestion.edit.editedSummaryText === editedArcpSummaryText &&
      item.suggestion.edit.reviewerUserId === "reviewer_1" &&
      item.suggestion.citedActivityIds?.every((activityId) =>
        frozenActivityIds.includes(activityId),
      ),
  ) ||
  !listedAiGovernance.suggestions.some(
    (item) =>
      item.id === arcpSummary.suggestion.id &&
      item.suggestionType === "arcp_summary" &&
      item.status === "rejected" &&
      item.reviewedByUserId === "reviewer_1" &&
      Boolean(item.reviewedAt) &&
      item.suggestion?.review?.decision === "rejected" &&
      item.suggestion.review.rationale ===
        "Reviewer rejected this AI summary because it needs panel discussion.",
  ) ||
  !listedAiGovernance.modelRuns.some(
    (run) =>
      run.suggestionId === aiCreatedBody.suggestion.id &&
      run.modelName === "rules-engine" &&
      run.promptVersion === "2026.1" &&
      run.inputHash.length === 64 &&
      run.outputHash.length === 64 &&
      run.tokenInputCount === 0 &&
      run.tokenOutputCount === 0 &&
      run.estimatedCost === "0.0012" &&
      run.latencyMs === 0 &&
      Boolean(run.createdAt),
  ) ||
  !listedAiGovernance.modelRuns.some(
    (run) =>
      run.modelName === "rules-engine" &&
      run.promptVersion === "2026.1" &&
      run.inputHash.length === 64 &&
      run.outputHash.length === 64 &&
      run.tokenInputCount === 80 &&
      run.tokenOutputCount === 12 &&
      run.estimatedCost === "0.0008" &&
      run.latencyMs === 0 &&
      Boolean(run.createdAt),
  ) ||
  !listedAiGovernance.jobs.some(
    (job) =>
      job.purpose === "mapping" &&
      job.status === "completed" &&
      job.inputResourceType === "activity" &&
      job.requestedByUserId === "trainee_1" &&
      job.completedAt,
  ) ||
  !listedAiGovernance.jobs.some(
    (job) =>
      job.purpose === "redaction" &&
      job.status === "completed" &&
      job.inputResourceType === "activity" &&
      job.inputResourceId === evidenceBody.activity.id &&
      job.requestedByUserId === "trainee_1",
  ) ||
  !listedAiGovernance.jobs.some(
    (job) =>
      job.purpose === "arcp_summary" &&
      job.status === "completed" &&
      job.inputResourceType === "arcp_event" &&
      job.requestedByUserId === "reviewer_1",
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "mapping" &&
      usage.tokenCount === 120 &&
      usage.estimatedCost === "0.0012" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiCreatedBody.suggestion.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "arcp_summary" &&
      usage.tokenCount === 420 &&
      usage.estimatedCost === "0.0042" &&
      usage.billable &&
      usage.userId === "reviewer_1" &&
      usage.suggestionId === secondArcpSummary.suggestion.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "redaction" &&
      usage.tokenCount === 80 &&
      usage.estimatedCost === "0.0008" &&
      usage.billable &&
      usage.userId === "trainee_1",
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "evidence_quality" &&
      usage.tokenCount === 160 &&
      usage.estimatedCost === "0.0016" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiEvidenceFeedbackBody.suggestion?.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "portfolio_gap_summary" &&
      usage.tokenCount === 240 &&
      usage.estimatedCost === "0.0024" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiPortfolioGapSummaryBody.suggestion?.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "pdp_suggestion" &&
      usage.tokenCount === 180 &&
      usage.estimatedCost === "0.0018" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiPdpSuggestionBody.suggestion?.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "certificate_extraction" &&
      usage.tokenCount === 140 &&
      usage.estimatedCost === "0.0014" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiCertificateExtractionBody.suggestion?.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "form_prefill" &&
      usage.tokenCount === 220 &&
      usage.estimatedCost === "0.0022" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiFormPrefillBody.suggestion?.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "curriculum_crosswalk" &&
      usage.tokenCount === 260 &&
      usage.estimatedCost === "0.0026" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiCurriculumCrosswalkBody.suggestion?.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "admin_reporting" &&
      usage.tokenCount === 300 &&
      usage.estimatedCost === "0.0030" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiAdminReportingBody.suggestion?.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "case_log_deidentification" &&
      usage.tokenCount === 210 &&
      usage.estimatedCost === "0.0021" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiCaseLogDeidentificationBody.suggestion?.id,
  ) ||
  !listedAiGovernance.usageLedger.some(
    (usage) =>
      usage.purpose === "supervisor_summary" &&
      usage.tokenCount === 320 &&
      usage.estimatedCost === "0.0032" &&
      usage.billable &&
      usage.userId === "trainee_1" &&
      usage.suggestionId === aiSupervisorSummaryBody.suggestion?.id,
  ) ||
  !listedAiGovernance.evidenceSummaries.some(
    (summary) =>
      summary.id === arcpSummaryAccepted.evidenceSummary.id &&
      summary.summaryType === "arcp_panel" &&
      summary.status === "accepted" &&
      summary.summaryText === editedArcpSummaryText &&
      summary.sourceSuggestionId === secondArcpSummary.suggestion.id &&
      summary.reviewedByUserId === "reviewer_1" &&
      summary.reviewRationale ===
        "Reviewer edited the AI summary for panel wording." &&
      Boolean(summary.reviewedAt) &&
      summary.citedFormSubmissionIds.length === 0 &&
      summary.citedActivityIds.every((activityId) =>
        frozenActivityIds.includes(activityId),
      ),
  ) ||
  !listedAiGovernance.evidenceSummaries.some(
    (summary) =>
      summary.id === arcpSummaryRejected.evidenceSummary.id &&
      summary.summaryType === "arcp_panel" &&
      summary.status === "rejected" &&
      summary.sourceSuggestionId === arcpSummary.suggestion.id &&
      summary.reviewedByUserId === "reviewer_1" &&
      summary.reviewRationale ===
        "Reviewer rejected this AI summary because it needs panel discussion." &&
      Boolean(summary.reviewedAt) &&
      summary.citedFormSubmissionIds.length === 0 &&
      summary.citedActivityIds.every((activityId) =>
        frozenActivityIds.includes(activityId),
      ),
  ) ||
  !listedAiGovernance.redactionFindings.some(
    (finding) =>
      finding.id === redactionScan.finding.id &&
      finding.activityId === evidenceBody.activity.id &&
      finding.findingType === "rare_identifier" &&
      finding.severity === "low" &&
      finding.status === "accepted" &&
      finding.reviewedByUserId === "trainee_1" &&
      Boolean(finding.reviewedAt) &&
      finding.suggestedReplacement ===
        "Generalise clinical setting before submission." &&
      finding.textSpanHash.length === 64,
  ) ||
  !listedAiGovernance.auditEvents.some(
    (event) =>
      event.action === "ai_accept" &&
      event.resourceType === "activity" &&
      event.resourceId === aiCreatedBody.suggestion.resourceId &&
      event.portfolioId === runtimePortfolioId &&
      event.organisationId === runtimeOrganisationId &&
      Boolean(event.requestId) &&
      event.ipAddress === runtimeIpAddress &&
      event.userAgent === runtimeUserAgent &&
      event.actorUserId === "trainee_1" &&
      event.actorRoleKey === "trainee" &&
      Boolean(event.beforeJsonb) &&
      Boolean(event.afterJsonb) &&
      Boolean(event.occurredAt),
  ) ||
  !listedAiGovernance.auditEvents.some(
    (event) =>
      event.action === "ai_run" &&
      event.resourceType === "activity" &&
      event.resourceId === evidenceBody.activity.id &&
      event.portfolioId === runtimePortfolioId &&
      event.organisationId === runtimeOrganisationId &&
      Boolean(event.requestId) &&
      event.ipAddress === runtimeIpAddress &&
      event.userAgent === runtimeUserAgent &&
      event.actorUserId === "trainee_1" &&
      event.actorRoleKey === "trainee" &&
      !event.beforeJsonb &&
      Boolean(event.afterJsonb) &&
      Boolean(event.occurredAt),
  ) ||
  !listedAiGovernance.auditEvents.some(
    (event) =>
      event.action === "ai_run" &&
      event.resourceType === "arcp_event" &&
      event.resourceId === listedArcpPackage.package?.arcpEventId &&
      event.portfolioId === runtimePortfolioId &&
      event.organisationId === runtimeOrganisationId &&
      Boolean(event.requestId) &&
      event.ipAddress === runtimeIpAddress &&
      event.userAgent === runtimeUserAgent &&
      event.actorUserId === "reviewer_1" &&
      event.actorRoleKey === "arcp_reviewer" &&
      !event.beforeJsonb &&
      Boolean(event.afterJsonb) &&
      Boolean(event.occurredAt),
  ) ||
  !listedAiGovernance.auditEvents.some(
    (event) =>
      event.action === "ai_accept" &&
      event.resourceType === "arcp_event" &&
      event.resourceId === listedArcpPackage.package?.arcpEventId &&
      event.portfolioId === runtimePortfolioId &&
      event.organisationId === runtimeOrganisationId &&
      Boolean(event.requestId) &&
      event.ipAddress === runtimeIpAddress &&
      event.userAgent === runtimeUserAgent &&
      event.actorUserId === "reviewer_1" &&
      event.actorRoleKey === "arcp_reviewer" &&
      Boolean(event.beforeJsonb) &&
      Boolean(event.afterJsonb) &&
      Boolean(event.occurredAt),
  ) ||
  !listedAiGovernance.auditEvents.some(
    (event) =>
      event.action === "ai_reject" &&
      event.resourceType === "arcp_event" &&
      event.resourceId === listedArcpPackage.package?.arcpEventId &&
      event.portfolioId === runtimePortfolioId &&
      event.organisationId === runtimeOrganisationId &&
      Boolean(event.requestId) &&
      event.ipAddress === runtimeIpAddress &&
      event.userAgent === runtimeUserAgent &&
      event.actorUserId === "reviewer_1" &&
      event.actorRoleKey === "arcp_reviewer" &&
      Boolean(event.beforeJsonb) &&
      Boolean(event.afterJsonb) &&
      Boolean(event.occurredAt),
  ) ||
  !listedAiGovernance.auditReadEvents.some(
    (event) =>
      event.actorUserId === "admin_1" &&
      event.resourceType === "ai_governance" &&
      event.resourceId === runtimePortfolioId &&
      event.portfolioId === runtimePortfolioId &&
      event.reason === "ai_governance_view" &&
      event.ipAddress === runtimeIpAddress &&
      Boolean(event.occurredAt),
  )
) {
  throw new Error(
    `API smoke did not list AI governance state: ${JSON.stringify(
      listedAiGovernance.auditEvents.map((event) => ({
        action: event.action,
        resourceType: event.resourceType,
        resourceId: event.resourceId,
        actorRoleKey: event.actorRoleKey,
        portfolioId: event.portfolioId,
        organisationId: event.organisationId,
        requestId: event.requestId,
        ipAddress: event.ipAddress,
        userAgent: event.userAgent,
        beforeJsonb: event.beforeJsonb,
        afterJsonb: event.afterJsonb,
        actorUserId: event.actorUserId,
      })),
    )}`,
  );
}

const listedSecurityEvents = (await (
  await app.request("/api/v1/security-events")
).json()) as {
  securityEvents?: {
    eventType: string;
    severity: string;
    userId?: string;
    metadata?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
    occurredAt?: string;
  }[];
};
if (
  !listedSecurityEvents.securityEvents?.some(
    (event) =>
      event.eventType === "suspicious_access" &&
      event.severity === "medium" &&
      event.userId === "admin_1" &&
      event.metadata?.source === "data_access_audit_dashboard" &&
      event.ipAddress === runtimeIpAddress &&
      event.userAgent === runtimeUserAgent &&
      Boolean(event.occurredAt),
  )
) {
  throw new Error("API smoke did not list governed security events.");
}

const listedIntegrationGovernanceAudit = (await (
  await app.request("/api/v1/integrations/governance-audit")
).json()) as {
  summary?: {
    dataSharingAgreements?: number;
    provenanceRecords?: number;
    webhookEvents?: number;
    syncRuns?: number;
    mcpClients?: number;
    mcpTools?: number;
    mcpToolPermissions?: number;
    mcpApprovalRequests?: number;
    securityEvents?: number;
  };
  findings?: { key: string; severity: string; message: string }[];
  mcp?: {
    tools?: { toolName: string; riskLevel: string }[];
    permissions?: { permissionKey: string; status: string }[];
  };
  syncRuns?: { syncType: string; status: string }[];
  webhookEvents?: { eventType: string; processingStatus: string }[];
  provenanceRecords?: { sourceSystem: string; targetResourceId: string }[];
  securityEvents?: { metadata?: Record<string, unknown> }[];
};
if (
  !listedIntegrationGovernanceAudit.summary ||
  (listedIntegrationGovernanceAudit.summary.dataSharingAgreements ?? 0) < 1 ||
  (listedIntegrationGovernanceAudit.summary.provenanceRecords ?? 0) < 1 ||
  (listedIntegrationGovernanceAudit.summary.webhookEvents ?? 0) < 1 ||
  (listedIntegrationGovernanceAudit.summary.syncRuns ?? 0) < 1 ||
  (listedIntegrationGovernanceAudit.summary.mcpClients ?? 0) < 1 ||
  (listedIntegrationGovernanceAudit.summary.mcpTools ?? 0) < 1 ||
  (listedIntegrationGovernanceAudit.summary.mcpToolPermissions ?? 0) < 1 ||
  (listedIntegrationGovernanceAudit.summary.mcpApprovalRequests ?? 0) < 1 ||
  (listedIntegrationGovernanceAudit.summary.securityEvents ?? 0) < 1 ||
  !listedIntegrationGovernanceAudit.findings?.some(
    (finding) => finding.key === "raw_identifier_storage_clear",
  ) ||
  !listedIntegrationGovernanceAudit.findings?.some(
    (finding) => finding.key === "mcp_high_risk_approval",
  ) ||
  !listedIntegrationGovernanceAudit.mcp?.tools?.some(
    (tool) =>
      tool.toolName === "import_deidentified_case" &&
      tool.riskLevel === "high",
  ) ||
  !listedIntegrationGovernanceAudit.mcp?.permissions?.some(
    (permission) =>
      permission.permissionKey === "portfolio.update" &&
      permission.status === "active",
  ) ||
  !listedIntegrationGovernanceAudit.syncRuns?.some(
    (run) => run.syncType === "hospital_cases" && run.status === "completed",
  ) ||
  !listedIntegrationGovernanceAudit.webhookEvents?.some(
    (event) => event.eventType === "hospital.case.available",
  ) ||
  !listedIntegrationGovernanceAudit.provenanceRecords?.some(
    (record) => record.sourceSystem === "hospital_ehr",
  ) ||
  !listedIntegrationGovernanceAudit.securityEvents?.some(
    (event) =>
      event.metadata?.source === "integration_governance_audit_dashboard",
  )
) {
  throw new Error("API smoke did not list integration governance audit.");
}

const listedCompliancePassport = (await (
  await app.request("/api/v1/portfolios/demo/compliance-passport")
).json()) as {
  passport: {
    generatedAt?: string;
    readinessStatus: string;
    redactionReady?: boolean;
    redactionBlockers?: string[];
    mandatoryItems: { label: string; status: string }[];
    examResults: { examName: string; resultStatus: string }[];
  };
};
const mandatoryEvidenceLabels = [
  "Case log evidence",
  "WPBA evidence",
  "MSF report",
  "Supervisor report",
  "ARCP outcome",
];
if (
  !listedCompliancePassport.passport.generatedAt ||
  listedCompliancePassport.passport.readinessStatus !== "ready" ||
  listedCompliancePassport.passport.redactionReady !== true ||
  (listedCompliancePassport.passport.redactionBlockers?.length ?? 0) > 0 ||
  mandatoryEvidenceLabels.some(
    (label) =>
      !listedCompliancePassport.passport.mandatoryItems.some(
        (item) => item.label === label && item.status === "complete",
      ),
  ) ||
  !listedCompliancePassport.passport.examResults.some(
    (result) =>
      result.examName === "Applied Knowledge Test" &&
      result.resultStatus === "pass",
  )
) {
  throw new Error("API smoke did not list a ready compliance passport.");
}

const certificateUploadForm = new FormData();
certificateUploadForm.append(
  "file",
  new File(["Runtime BLS certificate upload content."], "bls-certificate.pdf", {
    type: "application/pdf",
  }),
);
certificateUploadForm.append("certificateName", "Basic Life Support");
certificateUploadForm.append("provider", "NHS Resuscitation Council");
certificateUploadForm.append("issuedOn", "2026-01-15");
certificateUploadForm.append("expiresOn", "2027-01-15");
const certificateUpload = await app.request(
  "/api/v1/portfolios/demo/certificates/upload",
  {
    method: "POST",
    body: certificateUploadForm,
  },
);
const certificateUploadBody = (await certificateUpload.json()) as {
  activity?: { id?: string; activityType?: string; fileIds?: string[] };
  attachment?: { attachmentType?: string; fileId?: string };
  certificationRecord?: {
    certificateName?: string;
    activityId?: string;
    verificationStatus?: string;
  };
};
if (
  certificateUpload.status !== 201 ||
  certificateUploadBody.activity?.activityType !== "certificate" ||
  !certificateUploadBody.activity.fileIds?.includes(
    certificateUploadBody.attachment?.fileId ?? "",
  ) ||
  certificateUploadBody.attachment?.attachmentType !== "certificate" ||
  certificateUploadBody.certificationRecord?.certificateName !==
    "Basic Life Support" ||
  certificateUploadBody.certificationRecord.activityId !==
    certificateUploadBody.activity.id ||
  certificateUploadBody.certificationRecord.verificationStatus !== "verified"
) {
  throw new Error("API smoke did not upload certificate evidence.");
}
const listedMandatoryEvidence = (await (
  await app.request("/api/v1/mandatory-evidence")
).json()) as {
  mandatoryEvidenceItems: { name: string; status: string }[];
  certificationRecords: {
    certificateName: string;
    activityId?: string;
    verificationStatus: string;
  }[];
};
if (
  !listedMandatoryEvidence.mandatoryEvidenceItems.some(
    (item) => item.name === "Basic Life Support" && item.status === "active",
  ) ||
  !listedMandatoryEvidence.certificationRecords.some(
    (record) =>
      record.certificateName === "Basic Life Support" &&
      record.activityId === certificateUploadBody.activity?.id &&
      record.verificationStatus === "verified",
  )
) {
  throw new Error("API smoke did not list mandatory evidence state.");
}

const listedPassportWithCertificate = (await (
  await app.request("/api/v1/portfolios/demo/compliance-passport")
).json()) as {
  passport: {
    mandatoryItems: { label: string; status: string; evidenceCount: number }[];
    certificates: { name: string; status: string }[];
  };
};
if (
  !listedPassportWithCertificate.passport.mandatoryItems.some(
    (item) =>
      item.label === "Basic Life Support" &&
      item.status === "complete" &&
      item.evidenceCount >= 1,
  ) ||
  !listedPassportWithCertificate.passport.certificates.some(
    (certificate) =>
      certificate.name === "Basic Life Support" &&
      certificate.status === "verified",
  )
) {
  throw new Error(
    "API smoke did not feed certificate into compliance passport.",
  );
}

await expectStatus(
  app.request("/api/v1/training-time/demo", { method: "POST" }),
  201,
);
const listedTrainingTime = (await (
  await app.request("/api/v1/training-time")
).json()) as {
  records: { recordType: string; percentage: number; status: string }[];
};
if (
  !listedTrainingTime.records.some(
    (record) =>
      record.recordType === "ltft" &&
      record.percentage === 80 &&
      record.status === "active",
  )
) {
  throw new Error("API smoke did not list training time state.");
}

const listedPassportWithTrainingTime = (await (
  await app.request("/api/v1/portfolios/demo/compliance-passport")
).json()) as {
  passport: {
    trainingTime: { recordType: string; percentage?: number; status: string }[];
  };
};
if (
  !listedPassportWithTrainingTime.passport.trainingTime.some(
    (record) =>
      record.recordType === "ltft" &&
      record.percentage === 80 &&
      record.status === "active",
  )
) {
  throw new Error(
    "API smoke did not feed training time into compliance passport.",
  );
}

const listedArcpReadiness = (await (
  await app.request("/api/v1/arcp/readiness")
).json()) as {
  readiness: {
    generatedAt?: string;
    status: string;
    mandatoryComplete: number;
    mandatoryTotal: number;
    examResultCount: number;
    certificateCount: number;
    trainingTimeRecordCount: number;
    blockers: string[];
    warnings: string[];
  };
};
if (
  !listedArcpReadiness.readiness.generatedAt ||
  listedArcpReadiness.readiness.status !== "ready" ||
  listedArcpReadiness.readiness.mandatoryComplete < 1 ||
  listedArcpReadiness.readiness.mandatoryTotal < 1 ||
  listedArcpReadiness.readiness.examResultCount < 1 ||
  listedArcpReadiness.readiness.certificateCount < 1 ||
  listedArcpReadiness.readiness.trainingTimeRecordCount < 1 ||
  listedArcpReadiness.readiness.blockers.length > 0 ||
  listedArcpReadiness.readiness.warnings.length > 0
) {
  throw new Error("API smoke did not list ready ARCP readiness.");
}

const state = (await (
  await app.request("/api/v1/runtime-state")
).json()) as Record<string, number>;

for (const key of [
  "assessmentRequests",
  "supervisorReports",
  "msfReports",
  "arcpEvents",
  "aiSuggestions",
  "exportJobs",
  "importedCases",
  "mcpInvocations",
]) {
  if ((state[key] ?? 0) < 1) {
    throw new Error(`API smoke missing ${key}`);
  }
}

if (process.env.DATABASE_URL) {
  await expectPersistedRows(process.env.DATABASE_URL);
}

console.log("API smoke: cross-role flow passed.");

async function expectStatus(response: Promise<Response>, status: number) {
  const resolved = await response;
  if (resolved.status !== status) {
    throw new Error(
      `Expected ${status}, got ${resolved.status}: ${await resolved.text()}`,
    );
  }
}

async function expectPersistedRows(databaseUrl: string) {
  const dbRequire = createRequire(
    new URL("../package/db/package.json", import.meta.url),
  );
  const { Pool } = dbRequire("pg") as typeof import("pg");
  const pool = new Pool({ connectionString: databaseUrl });

  try {
    for (const table of [
      "assessment_requests",
      "supervisor_reports",
      "msf_reports",
      "arcp_events",
      "ai_suggestions",
      "export_jobs",
      "import_batches",
      "import_rows",
      "exam_results",
      "mandatory_evidence_items",
      "certification_records",
      "training_time_records",
      "case_transfer_requests",
      "mcp_tool_invocations",
    ]) {
      const result = await pool.query(
        `select count(*)::int as count from ${table}`,
      );
      if ((result.rows[0]?.count ?? 0) < 1) {
        throw new Error(`API smoke missing persisted rows in ${table}`);
      }
    }
    await expectPatientFeedbackReleased(databaseUrl);
  } finally {
    await pool.end();
  }
}

async function expectPatientFeedbackOpenCycle(databaseUrl: string) {
  const dbRequire = createRequire(
    new URL("../package/db/package.json", import.meta.url),
  );
  const { Pool } = dbRequire("pg") as typeof import("pg");
  const pool = new Pool({ connectionString: databaseUrl });

  try {
    const result = await pool.query(
      `
        select count(*)::int as count
        from msf_cycles c
        join msf_rater_nominations n on n.msf_cycle_id = c.id
        where c.msf_type = 'patient_feedback' and c.status = 'collecting'
      `,
    );
    if ((result.rows[0]?.count ?? 0) < 2) {
      throw new Error(
        "API smoke did not persist open patient feedback tokens.",
      );
    }
  } finally {
    await pool.end();
  }
}

async function expectPatientFeedbackReleased(databaseUrl: string) {
  const dbRequire = createRequire(
    new URL("../package/db/package.json", import.meta.url),
  );
  const { Pool } = dbRequire("pg") as typeof import("pg");
  const pool = new Pool({ connectionString: databaseUrl });

  try {
    const result = await pool.query(
      `
        select count(*)::int as count
        from msf_cycles c
        join msf_reports r on r.msf_cycle_id = c.id
        join msf_responses s on s.msf_cycle_id = c.id
        join form_submissions f on f.id = s.form_submission_id
        where c.msf_type = 'patient_feedback'
          and c.status = 'released'
          and r.release_status = 'released_to_trainee'
          and (f.metadata_jsonb->>'communicationRating')::int = 4
          and r.narrative_summary like '%Average communication rating: 4.0/5%'
      `,
    );
    if ((result.rows[0]?.count ?? 0) < 2) {
      throw new Error("API smoke did not persist released patient feedback.");
    }
  } finally {
    await pool.end();
  }
}
