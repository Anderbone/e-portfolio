import { describe, expect, it } from "vitest";
import {
  createRuntimeFileContent,
  createRuntimeFileContentFromBytes
} from "../../shared/storage/index.js";
import {
  attachFileMetadata,
  createActivityAttachment,
  createAttachmentStorageKey,
  createActivityComment,
  createActivityCurriculumMapping,
  createActivityFlag,
  createActivityLink,
  createActivityRevision,
  createActivityTag,
  createActivityTemplate,
  createActivityTemplateVersion,
  createActivityTemplateVisibilityRule,
  assignActivityTag,
  createCaseLogSafetyCheck,
  createFollowUpActivity,
  createActivityAttachmentDownloadToken,
  createCareerEntry,
  createCoverageSnapshot,
  createCoverageSnapshotRecord,
  createDraftActivity,
  createPortfolioFolder,
  createPortfolioSettings,
  createPortfolioType,
  createPortfolioTypeVersion,
  createPdpAction,
  createPdpCurriculumMapping,
  createPdpEvidenceLink,
  createPdpReview,
  filterActivitiesForViewerRole,
  createPdpItem,
  createPortfolioFromProgramme,
  createReviewPeriod,
  createTrainingStage,
  updatePortfolioSettings,
  getActivityAttachmentDownloadDecision,
  linkPdpItemToActivity,
  mapActivityToCurriculum,
  normalizeCaseLogContext,
  reviewActivityAttachmentRedaction,
  scanActivityAttachment,
  submitActivity,
  tagActivity,
  updatePdpItemStatus,
  verifyActivityAttachmentDownloadToken
} from "../service/index.js";

describe("portfolio activity flow", () => {
  it("creates private draft evidence, submits it, links metadata, and updates coverage", () => {
    const { portfolio, folders } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      programmeVersionId: "programme_version_1",
      cohortId: "cohort_1",
      currentCurriculumVersionId: "curriculum_2026",
      title: "CT1 Psychiatry"
    });

    let activity = createDraftActivity({
      tenantId: portfolio.tenantId,
      portfolio,
      activityTemplateVersionId: "activity_template_version_1",
      folderId: "folder_1",
      trainingStageId: "stage_1",
      reviewPeriodId: "review_period_1",
      placementId: "placement_1",
      creatorUserId: "trainee_1",
      activityType: "case_log",
      title: "Initial assessment case",
      occurredOn: "2026-06-18",
      body: { setting: "clinic" }
    });

    expect(folders).toHaveLength(1);
    expect(activity.visibility).toBe("private");
    expect(activity.submissionStatus).toBe("draft");
    expect(activity).toMatchObject({
      activityTemplateVersionId: "activity_template_version_1",
      folderId: "folder_1",
      trainingStageId: "stage_1",
      reviewPeriodId: "review_period_1",
      placementId: "placement_1",
      occurredOn: "2026-06-18",
      sourceType: "manual",
    });

    activity = attachFileMetadata(activity, {
      id: "file_1",
      tenantId: portfolio.tenantId,
      originalFilename: "case-note.pdf",
      mimeType: "application/pdf",
      sizeBytes: 1024,
      sha256Hash: "abc"
    });
    activity = tagActivity(activity, "tag_case_log");
    activity = mapActivityToCurriculum(activity, "hlo1");
    activity = submitActivity(activity);

    const pdp = linkPdpItemToActivity(
      createPdpItem({
        portfolioId: portfolio.id,
        title: "Improve assessment structure",
        objective: "Use a consistent biopsychosocial assessment format",
        curriculumNodeIds: ["hlo1"]
      }),
      activity
    );

    expect(activity.fileIds).toEqual(["file_1"]);
    expect(activity.tagIds).toEqual(["tag_case_log"]);
    expect(activity.visibility).toBe("supervisor_visible");
    expect(pdp.evidenceActivityIds).toEqual([activity.id]);

    const evidenceLink = createPdpEvidenceLink({
      pdpItem: pdp,
      activity,
      linkReason: "  Submitted evidence for current PDP objective  ",
      linkedByUserId: " trainee_1 ",
    });
    expect(evidenceLink).toMatchObject({
      pdpItemId: pdp.id,
      activityId: activity.id,
      linkReason: "Submitted evidence for current PDP objective",
      linkedByUserId: "trainee_1",
    });
    expect(
      createCoverageSnapshot({
        portfolio,
        curriculumVersionId: "curriculum_2026",
        activities: [activity]
      })
    ).toMatchObject({
      portfolioId: portfolio.id,
      curriculumVersionId: "curriculum_2026",
      mappedSubmittedActivities: 1,
      curriculumNodeCounts: { hlo1: 1 }
    });
    expect(
      createCoverageSnapshotRecord({
        portfolio,
        curriculumVersionId: "curriculum_2026",
        reviewPeriodId: "review_period_1",
        generatedAt: "2026-06-30T20:00:00.000Z",
        activities: [activity],
        generatedBy: "rule_engine",
        metadata: { source: "test" },
      })
    ).toMatchObject({
      portfolioId: portfolio.id,
      curriculumVersionId: "curriculum_2026",
      reviewPeriodId: "review_period_1",
      generatedAt: "2026-06-30T20:00:00.000Z",
      generatedBy: "rule_engine",
      coverage: {
        mappedSubmittedActivities: 1,
        curriculumNodeCounts: { hlo1: 1 },
      },
      metadata: { source: "test" },
    });
  });

  it("filters activity reads by viewer role and visibility", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });

    const privateActivity = createDraftActivity({
      tenantId: portfolio.tenantId,
      portfolio,
      creatorUserId: "trainee_1",
      activityType: "reflection",
      title: "Private draft"
    });
    const supervisorActivity = submitActivity(
      createDraftActivity({
        tenantId: portfolio.tenantId,
        portfolio,
        creatorUserId: "trainee_1",
        activityType: "case_log",
        title: "Supervisor evidence"
      })
    );
    const reviewerActivity = submitActivity(
      createDraftActivity({
        tenantId: portfolio.tenantId,
        portfolio,
        creatorUserId: "trainee_1",
        activityType: "reflection",
        title: "Reviewer evidence",
        visibility: "reviewer_visible"
      })
    );
    const organisationActivity = submitActivity(
      createDraftActivity({
        tenantId: portfolio.tenantId,
        portfolio,
        creatorUserId: "trainee_1",
        activityType: "certificate",
        title: "Organisation evidence",
        visibility: "organisation_visible"
      })
    );
    const activities = [
      privateActivity,
      supervisorActivity,
      reviewerActivity,
      organisationActivity
    ];

    expect(
      filterActivitiesForViewerRole(activities, "portfolio_owner").map(
        (activity) => activity.title
      )
    ).toEqual([
      "Private draft",
      "Supervisor evidence",
      "Reviewer evidence",
      "Organisation evidence"
    ]);
    expect(
      filterActivitiesForViewerRole(activities, "clinical_supervisor").map(
        (activity) => activity.title
      )
    ).toEqual(["Supervisor evidence", "Organisation evidence"]);
    expect(
      filterActivitiesForViewerRole(activities, "arcp_reviewer").map(
        (activity) => activity.title
      )
    ).toEqual(["Reviewer evidence", "Organisation evidence"]);
    expect(
      filterActivitiesForViewerRole(activities, "tenant_admin").map(
        (activity) => activity.title
      )
    ).toEqual(["Organisation evidence"]);
  });

  it("creates verified career history entries", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });

    const entry = createCareerEntry({
      portfolio,
      entryType: "training_post",
      title: " CT1 liaison psychiatry training post ",
      organisationId: "organisation_1",
      departmentId: "department_1",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      ltftPercent: 80,
      description: "  Verified training post. ",
      verifiedByUserId: "admin_1",
      verifiedAt: "2026-06-30T09:00:00.000Z"
    });

    expect(entry).toMatchObject({
      portfolioId: portfolio.id,
      entryType: "training_post",
      title: "CT1 liaison psychiatry training post",
      organisationId: "organisation_1",
      departmentId: "department_1",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      ltftPercent: 80,
      description: "Verified training post.",
      verifiedByUserId: "admin_1",
      verifiedAt: "2026-06-30T09:00:00.000Z",
      status: "active"
    });
  });

  it("creates and updates portfolio settings", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const settings = createPortfolioSettings({ portfolio });
    const updated = updatePortfolioSettings(settings, {
      allowExternalAssessors: false,
      requireAiRedactionBeforeSubmit: true,
      settings: { submissionGovernanceProfile: "strict" },
      metadata: { updatedByUserId: "admin_1" }
    });

    expect(settings).toMatchObject({
      portfolioId: portfolio.id,
      allowSupervisorComments: true,
      allowTraineePrivateReflections: true,
      allowExternalAssessors: true,
      requireAiRedactionBeforeSubmit: false,
      requireSupervisorAttestationForCaseImport: true
    });
    expect(updated).toMatchObject({
      portfolioId: portfolio.id,
      allowExternalAssessors: false,
      requireAiRedactionBeforeSubmit: true,
      requireSupervisorAttestationForCaseImport: true,
      settings: { submissionGovernanceProfile: "strict" },
      metadata: { updatedByUserId: "admin_1" }
    });
  });

  it("creates portfolio types and published type versions", () => {
    const portfolioType = createPortfolioType({
      tenantId: "tenant_1",
      name: " Psychiatry Trainee ",
      description: " Portfolio for psychiatry trainees. ",
      ownerRoleKey: " trainee ",
      ownerOrganisationId: "organisation_1",
      metadata: { source: "test" },
    });
    const version = createPortfolioTypeVersion({
      portfolioType,
      versionLabel: " 2027 review layout ",
      effectiveFrom: "2027-08-01T00:00:00.000Z",
      defaultFolderRules: { requireReviewPeriodForPlacementFolders: true },
      publicationStatus: "published",
      publishedAt: "2026-06-30T10:00:00.000Z",
      publishedByUserId: " admin_1 ",
    });

    expect(portfolioType).toMatchObject({
      tenantId: "tenant_1",
      name: "Psychiatry Trainee",
      description: "Portfolio for psychiatry trainees.",
      ownerRoleKey: "trainee",
      ownerOrganisationId: "organisation_1",
      status: "active",
      metadata: { source: "test" },
    });
    expect(version).toMatchObject({
      portfolioTypeId: portfolioType.id,
      versionLabel: "2027 review layout",
      effectiveFrom: "2027-08-01T00:00:00.000Z",
      defaultFolderRules: { requireReviewPeriodForPlacementFolders: true },
      publicationStatus: "published",
      publishedAt: "2026-06-30T10:00:00.000Z",
      publishedByUserId: "admin_1",
    });
    expect(() =>
      createPortfolioTypeVersion({
        portfolioType,
        versionLabel: "bad dates",
        effectiveFrom: "2027-08-01T00:00:00.000Z",
        effectiveTo: "2027-07-31T23:59:59.000Z",
      }),
    ).toThrow("Portfolio type version end date");
  });

  it("creates activity templates, published versions, and visibility rules", () => {
    const template = createActivityTemplate({
      tenantId: "tenant_1",
      portfolioTypeId: "portfolio_type_1",
      name: " Structured Reflection ",
      activityType: " reflection ",
      description: " Reflective practice template. ",
      iconKey: " notebook-pen ",
      ownerOrganisationId: "organisation_1",
    });
    const version = createActivityTemplateVersion({
      activityTemplate: template,
      versionLabel: " 2027 structured reflection ",
      effectiveFrom: "2027-08-01T00:00:00.000Z",
      schema: { fields: ["reflectionFocus", "summary"] },
      publicationStatus: "published",
      publishedAt: "2026-06-30T10:30:00.000Z",
      publishedByUserId: " admin_1 ",
    });
    const rule = createActivityTemplateVisibilityRule({
      activityTemplateVersion: version,
      roleKey: " trainee ",
      canCreate: true,
      canEditBeforeSubmit: true,
      canMapToCurriculum: true,
      constraints: { draftPrivateByDefault: true },
    });

    expect(template).toMatchObject({
      tenantId: "tenant_1",
      portfolioTypeId: "portfolio_type_1",
      name: "Structured Reflection",
      activityType: "reflection",
      description: "Reflective practice template.",
      iconKey: "notebook-pen",
      ownerOrganisationId: "organisation_1",
      status: "active",
    });
    expect(version).toMatchObject({
      activityTemplateId: template.id,
      versionLabel: "2027 structured reflection",
      schema: { fields: ["reflectionFocus", "summary"] },
      publicationStatus: "published",
      publishedByUserId: "admin_1",
    });
    expect(rule).toMatchObject({
      activityTemplateVersionId: version.id,
      roleKey: "trainee",
      canCreate: true,
      canView: true,
      canEditBeforeSubmit: true,
      canMapToCurriculum: true,
      constraints: { draftPrivateByDefault: true },
      status: "active",
    });
  });

  it("creates training stages, placement folders, and review periods", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const stage = createTrainingStage({
      portfolio,
      code: " CT1 ",
      title: " Core Training Year 1 ",
      startsOn: "2026-08-05",
      endsOn: "2027-08-03",
      ltftPercent: 100
    });
    const folder = createPortfolioFolder({
      portfolio,
      trainingStage: stage,
      folderType: "placement",
      name: " Liaison psychiatry placement folder ",
      description: " Placement folder. ",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      sortOrder: 20
    });
    const period = createReviewPeriod({
      portfolio,
      trainingStage: stage,
      folder,
      name: " Liaison placement review ",
      reviewType: "placement",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03"
    });

    expect(stage).toMatchObject({
      portfolioId: portfolio.id,
      code: "CT1",
      title: "Core Training Year 1",
      status: "active"
    });
    expect(folder).toMatchObject({
      portfolioId: portfolio.id,
      trainingStageId: stage.id,
      folderType: "placement",
      name: "Liaison psychiatry placement folder",
      description: "Placement folder.",
      sortOrder: 20,
      includedInReviewsByDefault: true,
      status: "active"
    });
    expect(period).toMatchObject({
      portfolioId: portfolio.id,
      trainingStageId: stage.id,
      folderId: folder.id,
      name: "Liaison placement review",
      reviewType: "placement",
      lockStatus: "open"
    });
  });

  it("normalizes structured case log context without patient identifiers", () => {
    expect(
      normalizeCaseLogContext({
        caseDate: " 2026-06-18 ",
        caseDatePrecision: "day",
        specialty: " General adult psychiatry ",
        setting: " outpatient ",
        patientAgeBand: "18-25",
        diagnosisCategory: " mood disorder ",
        procedureCategory: "risk assessment",
        traineeRole: "supervised_primary",
        reflectionSummary: "  De-identified learning summary. ",
        deidentifiedConfirmed: true,
        patientName: "must not be copied"
      })
    ).toEqual({
      caseDate: "2026-06-18",
      caseDatePrecision: "day",
      specialty: "General adult psychiatry",
      setting: "outpatient",
      patientAgeBand: "18-25",
      diagnosisCategory: "mood disorder",
      procedureCategory: "risk assessment",
      traineeRole: "supervised_primary",
      reflectionSummary: "De-identified learning summary.",
      deidentifiedConfirmed: true
    });
  });

  it("creates case log safety checks for de-identification workflow", () => {
    const check = createCaseLogSafetyCheck({
      caseLogActivityId: " activity_1 ",
      checkType: "ai_phi_scan",
      result: "warning",
      findings: { findingId: "finding_1" },
      checkedByUserId: "trainee_1",
      checkedAt: "2026-06-18T10:00:00.000Z"
    });

    expect(check).toMatchObject({
      caseLogActivityId: "activity_1",
      checkType: "ai_phi_scan",
      result: "warning",
      findings: { findingId: "finding_1" },
      checkedByUserId: "trainee_1",
      checkedAt: "2026-06-18T10:00:00.000Z"
    });
    expect(check.id).toBeTruthy();
  });

  it("creates trimmed activity comments", () => {
    const comment = createActivityComment({
      activityId: "activity_1",
      authorUserId: "supervisor_1",
      commentText: "  Follow up learning impact at next review.  "
    });

    expect(comment).toMatchObject({
      activityId: "activity_1",
      authorUserId: "supervisor_1",
      commentText: "Follow up learning impact at next review.",
      visibility: "supervisor_visible"
    });
    expect(comment.id).toBeTruthy();
    expect(comment.submittedAt).toBeTruthy();
  });

  it("creates activity revision records", () => {
    const revision = createActivityRevision({
      activityId: " activity_1 ",
      revisionNumber: 2,
      changedByUserId: " admin_1 ",
      changeType: "admin_correction",
      before: { summary: "Before" },
      after: { summary: "After" },
      changeReason: "  Corrected summary.  ",
      createdAt: "2026-06-30T12:00:00.000Z",
      metadata: { source: "test" }
    });

    expect(revision).toMatchObject({
      activityId: "activity_1",
      revisionNumber: 2,
      changedByUserId: "admin_1",
      changeType: "admin_correction",
      before: { summary: "Before" },
      after: { summary: "After" },
      changeReason: "Corrected summary.",
      createdAt: "2026-06-30T12:00:00.000Z",
      metadata: { source: "test" }
    });
    expect(revision.id).toBeTruthy();
  });

  it("creates activity curriculum mapping records", () => {
    const portfolio = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
      currentCurriculumVersionId: "curriculum_2026",
      title: "CT1 Psychiatry"
    }).portfolio;
    const activity = createDraftActivity({
      tenantId: "tenant_1",
      portfolio,
      creatorUserId: "trainee_1",
      activityType: "case_log",
      title: "Mapped case",
      body: {}
    });
    const mapping = createActivityCurriculumMapping({
      activity,
      portfolio,
      curriculumNodeId: " hlo2 ",
      mappingSource: "supervisor",
      confidence: 95,
      verifiedByUserId: " supervisor_1 ",
      verifiedAt: "2026-06-30T12:30:00.000Z",
      status: "verified",
      notes: "  Strong evidence.  ",
      metadata: { source: "test" }
    });

    expect(mapping).toMatchObject({
      activityId: activity.id,
      curriculumNodeId: "hlo2",
      portfolioId: portfolio.id,
      curriculumVersionId: "curriculum_2026",
      mappingSource: "supervisor",
      confidence: 95,
      mappedByUserId: "trainee_1",
      verifiedByUserId: "supervisor_1",
      verifiedAt: "2026-06-30T12:30:00.000Z",
      status: "verified",
      notes: "Strong evidence.",
      metadata: { source: "test" }
    });
    expect(mapping.id).toBeTruthy();
  });

  it("creates PDP curriculum mapping records", () => {
    const item = createPdpItem({
      portfolioId: "portfolio_1",
      placementId: " placement_1 ",
      reviewPeriodId: " review_period_1 ",
      title: "Improve assessment structure",
      learningNeed: "  Improve risk formulation structure  ",
      objective: "Use a consistent assessment format",
      actionPlan: "  Discuss a case in supervision  ",
      successCriteria: "  Supervisor confirms the structure is complete  ",
      targetDate: "2027-03-31",
      priority: "high",
      createdByUserId: "trainee_1",
    });
    const mapping = createPdpCurriculumMapping({
      pdpItem: item,
      curriculumNodeId: " hlo2 ",
      mappedByUserId: " trainee_1 ",
      status: "verified",
      metadata: { source: "test" }
    });

    expect(item).toMatchObject({
      portfolioId: "portfolio_1",
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      learningNeed: "Improve risk formulation structure",
      actionPlan: "Discuss a case in supervision",
      successCriteria: "Supervisor confirms the structure is complete",
      targetDate: "2027-03-31",
      priority: "high",
      createdByUserId: "trainee_1",
      status: "planned"
    });
    expect(mapping).toMatchObject({
      pdpItemId: item.id,
      curriculumNodeId: "hlo2",
      mappedByUserId: "trainee_1",
      status: "verified",
      metadata: { source: "test" }
    });
    expect(mapping.id).toBeTruthy();
  });

  it("stamps PDP items when they are achieved", () => {
    const item = createPdpItem({
      portfolioId: "portfolio_1",
      title: "Improve assessment structure",
      objective: "Use a consistent assessment format",
    });

    const achieved = updatePdpItemStatus(item, "achieved");

    expect(achieved.status).toBe("achieved");
    expect(achieved.achievedAt).toBeTruthy();
  });

  it("creates PDP reviews with review and creation dates", () => {
    const review = createPdpReview({
      pdpItemId: "pdp_1",
      reviewerUserId: "supervisor_1",
      comment: "  Supervisor reviewed current PDP progress  ",
      outcome: "continue",
    });

    expect(review).toMatchObject({
      pdpItemId: "pdp_1",
      reviewerUserId: "supervisor_1",
      comment: "Supervisor reviewed current PDP progress",
      outcome: "continue",
    });
    expect(review.reviewDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(review.createdAt).toBeTruthy();
  });

  it("creates trimmed PDP action records with due dates and assignees", () => {
    const action = createPdpAction({
      pdpItemId: "pdp_1",
      title: "  Book supervision follow-up  ",
      description: "  Agree next evidence upload  ",
      dueDate: "  2027-04-15  ",
      assignedToUserId: " trainee_1 ",
      sourceType: "supervision",
      sourceId: "review_1",
    });

    expect(action).toMatchObject({
      pdpItemId: "pdp_1",
      title: "Book supervision follow-up",
      description: "Agree next evidence upload",
      dueDate: "2027-04-15",
      assignedToUserId: "trainee_1",
      status: "open",
      sourceType: "supervision",
      sourceId: "review_1",
    });
    expect(action.id).toBeTruthy();
  });

  it("creates trimmed active activity flags", () => {
    const flag = createActivityFlag({
      activityId: "activity_1",
      flagType: "  needs_review  ",
      raisedByUserId: "supervisor_1"
    });

    expect(flag).toMatchObject({
      activityId: "activity_1",
      flagType: "needs_review",
      severity: "warning",
      raisedByUserId: "supervisor_1",
      sourceType: "user",
      status: "active"
    });
    expect(flag.id).toBeTruthy();
    expect(flag.createdAt).toBeTruthy();
  });

  it("creates directed activity links and rejects self-links", () => {
    const link = createActivityLink({
      sourceActivityId: "activity_1",
      targetActivityId: "activity_2",
      linkType: "follow_up",
      createdByUserId: "trainee_1"
    });

    expect(link).toMatchObject({
      sourceActivityId: "activity_1",
      targetActivityId: "activity_2",
      linkType: "follow_up",
      createdByUserId: "trainee_1"
    });
    expect(link.id).toBeTruthy();
    expect(link.createdAt).toBeTruthy();
    expect(() =>
      createActivityLink({
        sourceActivityId: "activity_1",
        targetActivityId: "activity_1",
        linkType: "references"
      })
    ).toThrow("Activity link target must differ from the source activity.");
  });

  it("creates and assigns activity tags", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const activity = createDraftActivity({
      tenantId: "tenant_1",
      portfolio,
      creatorUserId: "trainee_1",
      activityType: "reflection",
      title: "Tagged reflection"
    });
    const tag = createActivityTag({
      tenantId: "tenant_1",
      name: "  Priority reflection  ",
      colourKey: " blue ",
      createdByUserId: "trainee_1"
    });
    const tagged = assignActivityTag({
      activity,
      tag,
      taggedByUserId: "trainee_1"
    });

    expect(tag).toMatchObject({
      tenantId: "tenant_1",
      name: "Priority reflection",
      tagType: "personal",
      colourKey: "blue",
      status: "active"
    });
    expect(tagged.activity.tagIds).toEqual([tag.id]);
    expect(tagged.assignment).toMatchObject({
      activityId: activity.id,
      tagId: tag.id,
      taggedByUserId: "trainee_1",
      sourceType: "user"
    });
  });

  it("creates a linked follow-up activity", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const sourceActivity = submitActivity(
      createDraftActivity({
        tenantId: "tenant_1",
        portfolio,
        creatorUserId: "trainee_1",
        activityType: "case_log",
        title: "Initial case"
      })
    );

    const followUp = createFollowUpActivity({
      tenantId: "tenant_1",
      portfolio,
      sourceActivity,
      creatorUserId: "trainee_1",
      title: "Follow up reflection",
      summary: "Reflect on next steps"
    });

    expect(followUp.activity).toMatchObject({
      title: "Follow up reflection",
      activityType: "reflection",
      submissionStatus: "submitted",
      tagIds: ["reflection"],
      curriculumNodeIds: ["hlo1"],
      body: {
        generatedFromActivityId: sourceActivity.id,
        followUpForTitle: "Initial case"
      }
    });
    expect(followUp.link).toMatchObject({
      sourceActivityId: sourceActivity.id,
      targetActivityId: followUp.activity.id,
      linkType: "follow_up",
      createdByUserId: "trainee_1"
    });
  });

  it("creates trimmed activity attachment metadata", () => {
    const attachment = createActivityAttachment({
      activityId: "activity_1",
      tenantId: "tenant_1",
      uploadedByUserId: "trainee_1",
      originalFilename: "  supervision-note.pdf  ",
      mimeType: " application/pdf ",
      sizeBytes: 2048,
      sha256Hash: "  hash_1  ",
      attachmentType: "upload",
      caption: "  Supervision note  ",
      storageProvider: "s3",
      storageBucket: " portfolio-evidence "
    });

    expect(attachment).toMatchObject({
      activityId: "activity_1",
      attachmentType: "upload",
      caption: "Supervision note",
      redactionStatus: "not_checked",
      virusScanStatus: "pending",
      uploadedByUserId: "trainee_1",
      file: {
        tenantId: "tenant_1",
        storageProvider: "s3",
        storageBucket: "portfolio-evidence",
        storageKey: expect.stringMatching(/^s3\/portfolio-evidence\/activity_1\//),
        originalFilename: "supervision-note.pdf",
        mimeType: "application/pdf",
        sizeBytes: 2048,
        sha256Hash: "hash_1"
      }
    });
    expect(attachment.id).toBeTruthy();
    expect(attachment.fileId).toBe(attachment.file.id);
    expect(attachment.createdAt).toBeTruthy();
  });

  it("creates external attachment storage keys without unsafe separators", () => {
    expect(
      createAttachmentStorageKey({
        storageProvider: "azure_blob",
        storageBucket: "portfolio/evidence",
        activityId: "activity/1",
        fileId: "file/1"
      })
    ).toBe("azure_blob/portfolio_evidence/activity_1/file_1");
  });

  it("creates runtime file content with storage metadata", () => {
    const contentText = "Runtime supervision note attachment content.";
    const content = createRuntimeFileContent({
      fileId: "file_1",
      activityId: "activity_1",
      originalFilename: " supervision-note.pdf ",
      mimeType: " application/pdf ",
      contentText
    });

    expect(content).toMatchObject({
      fileId: "file_1",
      storageProvider: "runtime",
      storageKey: "runtime/activity_1/file_1",
      originalFilename: "supervision-note.pdf",
      mimeType: "application/pdf",
      sizeBytes: Buffer.byteLength(contentText)
    });
    expect(content.sha256Hash).toHaveLength(64);
    expect(content.contentBase64).toBeTruthy();
  });

  it("creates runtime-held content with external provider metadata", () => {
    const content = createRuntimeFileContent({
      fileId: "file_1",
      activityId: "activity_1",
      originalFilename: "supervision-note.pdf",
      storageProvider: "gcs",
      storageBucket: "portfolio-evidence",
      contentText: "Runtime-held object content"
    });

    expect(content).toMatchObject({
      storageProvider: "gcs",
      storageBucket: "portfolio-evidence",
      storageKey: "gcs/portfolio-evidence/activity_1/file_1"
    });
  });

  it("creates runtime file content from uploaded bytes", () => {
    const content = createRuntimeFileContentFromBytes({
      fileId: "file_1",
      activityId: "activity_1",
      originalFilename: "upload.pdf",
      mimeType: "application/pdf",
      contentBytes: Buffer.from("Uploaded file bytes")
    });

    expect(content).toMatchObject({
      storageProvider: "runtime",
      storageKey: "runtime/activity_1/file_1",
      originalFilename: "upload.pdf",
      mimeType: "application/pdf",
      sizeBytes: Buffer.byteLength("Uploaded file bytes")
    });
    expect(content.sha256Hash).toHaveLength(64);
    expect(Buffer.from(content.contentBase64, "base64").toString("utf8")).toBe(
      "Uploaded file bytes"
    );
  });

  it("scans attachment content into virus scan statuses", () => {
    const attachment = createActivityAttachment({
      activityId: "activity_1",
      tenantId: "tenant_1",
      uploadedByUserId: "trainee_1",
      originalFilename: "supervision-note.pdf"
    });

    expect(
      scanActivityAttachment(attachment, {
        contentText: "Routine supervision note content."
      }).virusScanStatus
    ).toBe("clean");
    expect(
      scanActivityAttachment(attachment, {
        contentText: "EICAR runtime virus marker."
      }).virusScanStatus
    ).toBe("infected");
    expect(scanActivityAttachment(attachment, {}).virusScanStatus).toBe("failed");
  });

  it("blocks attachment downloads unless virus scan is clean", () => {
    const attachment = createActivityAttachment({
      activityId: "activity_1",
      tenantId: "tenant_1",
      uploadedByUserId: "trainee_1",
      originalFilename: "supervision-note.pdf"
    });

    expect(getActivityAttachmentDownloadDecision(attachment)).toMatchObject({
      allowed: false,
      reason: "Attachment download is blocked until virus scan is clean."
    });
    expect(
      getActivityAttachmentDownloadDecision({
        ...attachment,
        virusScanStatus: "infected"
      })
    ).toMatchObject({
      allowed: false,
      reason: "Attachment is quarantined because virus scan found a threat."
    });
    expect(
      getActivityAttachmentDownloadDecision({
        ...attachment,
        virusScanStatus: "clean"
      })
    ).toEqual({ allowed: true });
  });

  it("reviews attachment redaction status", () => {
    const attachment = createActivityAttachment({
      activityId: "activity_1",
      tenantId: "tenant_1",
      uploadedByUserId: "trainee_1",
      originalFilename: "supervision-note.pdf"
    });

    const reviewed = reviewActivityAttachmentRedaction(attachment, {
      redactionStatus: "human_approved"
    });

    expect(reviewed).toMatchObject({
      id: attachment.id,
      fileId: attachment.fileId,
      redactionStatus: "human_approved"
    });
  });

  it("creates and verifies signed attachment download tokens", () => {
    const expiresAt = "2026-06-30T10:10:00.000Z";
    const token = createActivityAttachmentDownloadToken({
      portfolioId: "portfolio_1",
      activityId: "activity_1",
      attachmentId: "attachment_1",
      expiresAt,
      secret: "secret_1"
    });

    expect(token).toHaveLength(16);
    expect(
      verifyActivityAttachmentDownloadToken({
        portfolioId: "portfolio_1",
        activityId: "activity_1",
        attachmentId: "attachment_1",
        expiresAt,
        token,
        secret: "secret_1",
        now: new Date("2026-06-30T10:05:00.000Z")
      })
    ).toBe(true);
    expect(
      verifyActivityAttachmentDownloadToken({
        portfolioId: "portfolio_1",
        activityId: "activity_1",
        attachmentId: "attachment_1",
        expiresAt,
        token: `${token.slice(0, -1)}0`,
        secret: "secret_1",
        now: new Date("2026-06-30T10:05:00.000Z")
      })
    ).toBe(false);
    expect(
      verifyActivityAttachmentDownloadToken({
        portfolioId: "portfolio_1",
        activityId: "activity_1",
        attachmentId: "attachment_1",
        expiresAt,
        token,
        secret: "secret_1",
        now: new Date("2026-06-30T10:11:00.000Z")
      })
    ).toBe(false);
  });
});
