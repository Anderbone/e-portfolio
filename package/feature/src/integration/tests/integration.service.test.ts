import { describe, expect, it } from "vitest";
import { createPortfolioFromProgramme } from "../../evidence/service/index.js";
import {
  buildDeidentifiedCaseSummary,
  canViewPortfolioProvenance,
  canShareDataCategory,
  completeIntegrationSyncRun,
  createCaseTransferRequest,
  createDataSharingAgreement,
  createExternalIdentityLink,
  createIntegrationConnection,
  createIntegrationServiceAccount,
  createIntegrationSyncRun,
  createMcpClient,
  createMcpToolDefinition,
  createMcpToolPermission,
  createSmartLaunchSession,
  createSmartSourceResourceReference,
  createWebhookEvent,
  disableMcpClient,
  disableDataSharingAgreement,
  expireDataSharingAgreement,
  failIntegrationSyncRun,
  findActiveDataSharingAgreement,
  importApprovedCase,
  importHrPlacement,
  importLmsAttendance,
  invokeMcpTool,
  markImportedCaseEvidenceRevoked,
  renewDataSharingAgreement,
  reviewImportedCaseEvidence,
  authorizeSmartLaunch,
  rotateIntegrationServiceAccount,
  verifyExternalIdentityLink,
} from "../service/index.js";

describe("MCP and hospital transfer", () => {
  it("manages MCP clients, tools, and scoped tool permissions", () => {
    const client = createMcpClient({
      tenantId: "tenant_1",
      name: " Hospital case import agent ",
      clientType: "service_account",
      ownerUserId: "hospital_1",
      allowedScopes: ["portfolio.update", "portfolio.update"],
      metadata: { sourceSystem: "hospital_ehr" },
    });
    const tool = createMcpToolDefinition({
      tenantId: "tenant_1",
      toolName: " import_deidentified_case ",
      description: " Import a de-identified hospital case. ",
      riskLevel: "high",
      requiresHumanApproval: true,
    });
    const permission = createMcpToolPermission({
      tenantId: "tenant_1",
      client,
      tool,
      permissionKey: "portfolio.update",
      scopeType: "portfolio",
      scopeId: "11111111-1111-1111-1111-111111111111",
    });

    expect(client).toMatchObject({
      name: "Hospital case import agent",
      allowedScopes: ["portfolio.update"],
      status: "active",
    });
    expect(tool).toMatchObject({
      toolName: "import_deidentified_case",
      description: "Import a de-identified hospital case.",
      riskLevel: "high",
      requiresHumanApproval: true,
      status: "active",
    });
    expect(permission).toMatchObject({
      mcpClientId: client.id,
      mcpToolDefinitionId: tool.id,
      permissionKey: "portfolio.update",
      scopeType: "portfolio",
      status: "active",
    });
    expect(disableMcpClient(client, { reason: "rotated" })).toMatchObject({
      status: "disabled",
      metadata: expect.objectContaining({ disabledReason: "rotated" }),
    });
    expect(() =>
      createMcpToolDefinition({
        tenantId: "tenant_1",
        toolName: "delete_patient_record",
        riskLevel: "restricted",
        requiresHumanApproval: false,
      }),
    ).toThrow("Restricted MCP tools require human approval.");
    expect(() =>
      createMcpToolPermission({
        tenantId: "tenant_1",
        client,
        tool,
        permissionKey: "portfolio.delete",
        scopeType: "portfolio",
        scopeId: "11111111-1111-1111-1111-111111111111",
      }),
    ).toThrow("MCP client scope does not allow this permission.");
  });

  it("requires approval for high-risk tools, blocks raw identifiers, and exposes provenance", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
    });
    const tool = {
      id: "tool_1",
      name: "import_deidentified_case",
      riskLevel: "high" as const,
      requiresHumanApproval: true,
      permissionKey: "portfolio.update",
    };

    expect(
      invokeMcpTool({
        userId: "agent_user",
        tool,
        resourceType: "portfolio",
        resourceId: portfolio.id,
        bindings: [],
        grants: [],
      }),
    ).toMatchObject({ status: "requested", humanApprovalRequired: true });

    const transfer = createCaseTransferRequest({
      portfolio,
      sourceSystem: "hospital_ehr",
      rawSourceCaseReference: "patient-123",
    });

    expect(transfer.sourceCaseReferenceHash).not.toBe("patient-123");
    expect(() =>
      buildDeidentifiedCaseSummary({
        request: transfer,
        educationalSummary: "Patient phone 071 234 5678",
        caseDateBucket: "2026-Q2",
        excludedIdentifiers: ["phone"],
      }),
    ).toThrow(
      "Raw patient identifiers are not allowed in imported case summaries.",
    );

    const imported = importApprovedCase({
      request: transfer,
      summary: buildDeidentifiedCaseSummary({
        request: transfer,
        educationalSummary:
          "Adult outpatient assessment with de-identified learning points.",
        caseDateBucket: "2026-Q2",
        excludedIdentifiers: ["name", "nhs_number", "exact_date"],
      }),
      approvedByUserId: "supervisor_1",
    });

    expect(imported.activity).toMatchObject({
      activityType: "case_log",
      submissionStatus: "submitted",
    });
    expect(imported.provenance).toMatchObject({
      targetResourceId: imported.activity.id,
      sourceSystem: "hospital_ehr",
      sourceReferenceHash: transfer.sourceCaseReferenceHash,
    });
  });

  it("records trainee review of imported de-identified cases and blocks revoked reviews", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
    });
    const transfer = createCaseTransferRequest({
      portfolio,
      sourceSystem: "hospital_ehr",
      rawSourceCaseReference: "patient-123",
    });
    const imported = importApprovedCase({
      request: transfer,
      summary: buildDeidentifiedCaseSummary({
        request: transfer,
        educationalSummary:
          "Adult outpatient assessment with de-identified learning points.",
        caseDateBucket: "2026-Q2",
        excludedIdentifiers: ["name", "nhs_number"],
      }),
      approvedByUserId: "supervisor_1",
    });

    const reviewed = reviewImportedCaseEvidence(imported, {
      reviewedByUserId: "trainee_1",
      reviewedAt: "2026-06-30T12:00:00.000Z",
    });

    expect(reviewed.activity.body).toMatchObject({
      traineeReviewStatus: "reviewed",
      traineeReviewedByUserId: "trainee_1",
      traineeReviewedAt: "2026-06-30T12:00:00.000Z",
      traineeReviewOutcome: "accepted_deidentified_summary",
    });

    const revoked = markImportedCaseEvidenceRevoked(imported, {
      agreementId: "agreement_1",
      revokedAt: "2026-06-30T13:00:00.000Z",
    });
    expect(() =>
      reviewImportedCaseEvidence(revoked, {
        reviewedByUserId: "trainee_1",
      }),
    ).toThrow("Revoked imported cases cannot be reviewed by trainees.");
  });

  it("limits provenance viewing to explicit portfolio provenance permissions", () => {
    const portfolioId = "11111111-1111-1111-1111-111111111111";
    const bindings = [
      {
        userId: "supervisor_1",
        roleKey: "educational_supervisor",
        scopeType: "portfolio" as const,
        scopeId: portfolioId,
        status: "active",
      },
      {
        userId: "hospital_1",
        roleKey: "integration_service_account",
        scopeType: "portfolio" as const,
        scopeId: portfolioId,
        status: "active",
      },
    ];
    const rolePermissions = [
      {
        roleKey: "educational_supervisor",
        permissionKey: "portfolio.provenance.read",
        allowed: true,
      },
      {
        roleKey: "integration_service_account",
        permissionKey: "portfolio.provenance.read",
        allowed: false,
      },
    ];

    expect(
      canViewPortfolioProvenance({
        userId: "supervisor_1",
        portfolioId,
        bindings,
        grants: [],
        rolePermissions,
      }),
    ).toBe(true);
    expect(
      canViewPortfolioProvenance({
        userId: "hospital_1",
        portfolioId,
        bindings,
        grants: [],
        rolePermissions,
      }),
    ).toBe(false);
    expect(
      canViewPortfolioProvenance({
        userId: "admin_1",
        portfolioId,
        bindings: [],
        grants: [
          {
            granteeUserId: "admin_1",
            resourceType: "portfolio",
            resourceId: portfolioId,
            permissionKey: "portfolio.provenance.read",
            status: "active",
          },
        ],
        rolePermissions: [],
      }),
    ).toBe(true);
  });

  it("creates stable webhook event records without storing raw payload as identity", () => {
    const event = createWebhookEvent({
      integrationConnectionId: "connection_1",
      eventType: "hospital.case.updated",
      externalEventId: "event_1",
      source: "hospital",
      payload: {
        caseReference: "case-123",
        status: "available",
      },
      receivedAt: "2026-06-30T10:00:00.000Z",
    });

    expect(event).toMatchObject({
      integrationConnectionId: "connection_1",
      eventType: "hospital.case.updated",
      externalEventId: "event_1",
      receivedAt: "2026-06-30T10:00:00.000Z",
      processingStatus: "received",
      metadata: {
        source: "hospital",
        payload: {
          caseReference: "case-123",
          status: "available",
        },
      },
    });
    expect(event.payloadHash).toHaveLength(64);
    expect(() =>
      createWebhookEvent({
        integrationConnectionId: "connection_1",
        eventType: " ",
        payload: {},
      }),
    ).toThrow("Webhook event type is required.");
  });

  it("builds SMART launch URLs and stores only hashed FHIR source references", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
    });
    const connection = createIntegrationConnection({
      tenantId: "tenant_1",
      connectionType: "ehr",
      vendorName: "Demo SMART EHR",
      protocol: "smart_on_fhir",
      baseUrl: "https://fhir.example.invalid",
      config: {
        issuer: "https://ehr.example.invalid",
        authorizationEndpoint: "https://ehr.example.invalid/authorize",
        fhirBaseUrl: "https://fhir.example.invalid",
        clientId: "demo-smart-client",
        redirectUri: "https://portfolio.example.invalid/callback",
        scopes: ["launch", "openid", "DocumentReference.read"],
      },
    });

    const session = createSmartLaunchSession({
      connection,
      portfolio,
      userId: "trainee_1",
      launchContext: "launch-demo-case-1",
    });

    expect(session).toMatchObject({
      tenantId: "tenant_1",
      integrationConnectionId: connection.id,
      portfolioId: portfolio.id,
      launchContext: "launch-demo-case-1",
      issuer: "https://ehr.example.invalid",
      fhirBaseUrl: "https://fhir.example.invalid",
      clientId: "demo-smart-client",
      status: "launch_started",
    });
    expect(session.authorizationUrl).toContain("response_type=code");
    expect(session.authorizationUrl).toContain("launch=launch-demo-case-1");
    expect(session.scope).toEqual([
      "DocumentReference.read",
      "launch",
      "openid",
    ]);

    const authorized = authorizeSmartLaunch(session, {
      authorizationCode: "raw-code",
      authorizedAt: "2026-06-30T12:00:00.000Z",
    });
    expect(authorized).toMatchObject({
      status: "authorized",
      metadata: {
        authorizedAt: "2026-06-30T12:00:00.000Z",
        tokenStatus: "exchanged",
      },
    });
    expect(authorized.metadata.authorizationCodeHash).not.toBe("raw-code");

    const reference = createSmartSourceResourceReference({
      caseTransferRequestId: "transfer_1",
      resourceType: "FHIR_DocumentReference",
      externalResourceId: "DocumentReference/doc-demo-1",
      resourceVersion: "v1",
      resourceTimestamp: "2026-06-30T12:05:00.000Z",
      metadata: { provenanceResource: "Provenance/prov-demo-1" },
    });
    expect(reference).toMatchObject({
      caseTransferRequestId: "transfer_1",
      resourceType: "FHIR_DocumentReference",
      resourceVersion: "v1",
      metadata: {
        provenanceResource: "Provenance/prov-demo-1",
        rawResourceIdStored: false,
      },
    });
    expect(reference.externalResourceIdHash).not.toBe(
      "DocumentReference/doc-demo-1",
    );
    expect(reference.externalResourceIdHash).toHaveLength(64);
  });

  it("tracks integration sync run lifecycle and counts", () => {
    const started = createIntegrationSyncRun({
      integrationConnectionId: "connection_1",
      syncType: "hospital_cases",
      startedAt: "2026-06-30T10:00:00.000Z",
      metadata: { sourceSystem: "hospital_ehr" },
    });

    expect(started).toMatchObject({
      integrationConnectionId: "connection_1",
      syncType: "hospital_cases",
      startedAt: "2026-06-30T10:00:00.000Z",
      status: "running",
      recordsProcessed: 0,
      recordsFailed: 0,
      metadata: { sourceSystem: "hospital_ehr" },
    });

    expect(
      completeIntegrationSyncRun(started, {
        completedAt: "2026-06-30T10:01:00.000Z",
        recordsProcessed: 3,
        recordsFailed: 1,
      }),
    ).toMatchObject({
      status: "completed",
      completedAt: "2026-06-30T10:01:00.000Z",
      recordsProcessed: 3,
      recordsFailed: 1,
    });

    expect(
      failIntegrationSyncRun(started, {
        completedAt: "2026-06-30T10:02:00.000Z",
        recordsProcessed: 1,
        recordsFailed: 2,
        errorSummary: "FHIR endpoint timeout",
      }),
    ).toMatchObject({
      status: "failed",
      completedAt: "2026-06-30T10:02:00.000Z",
      recordsProcessed: 1,
      recordsFailed: 2,
      errorSummary: "FHIR endpoint timeout",
    });

    expect(() =>
      completeIntegrationSyncRun(started, {
        recordsProcessed: -1,
      }),
    ).toThrow("Integration sync record counts cannot be negative.");
  });

  it("creates and rotates scoped integration service accounts", () => {
    const account = createIntegrationServiceAccount({
      integrationConnectionId: "connection_1",
      name: " Hospital FHIR service account ",
      externalClientId: " fhir-client ",
      scopes: ["observation/*.read", "patient/*.read", "patient/*.read"],
      metadata: { vendorName: "Demo Hospital EHR" },
    });

    expect(account).toMatchObject({
      integrationConnectionId: "connection_1",
      name: "Hospital FHIR service account",
      externalClientId: "fhir-client",
      scopes: ["observation/*.read", "patient/*.read"],
      tokenStatus: "active",
      status: "active",
      metadata: { vendorName: "Demo Hospital EHR" },
    });
    expect(account.lastRotatedAt).toBeUndefined();

    expect(
      rotateIntegrationServiceAccount(account, {
        rotatedAt: "2026-06-30T10:00:00.000Z",
      }),
    ).toMatchObject({
      tokenStatus: "active",
      lastRotatedAt: "2026-06-30T10:00:00.000Z",
      metadata: {
        vendorName: "Demo Hospital EHR",
        lastRotationReason: "manual",
      },
    });

    expect(() =>
      createIntegrationServiceAccount({
        integrationConnectionId: "connection_1",
        name: "FHIR",
        scopes: [" "],
      }),
    ).toThrow("Integration service account needs at least one scope.");
  });

  it("creates identity provider integration connections", () => {
    const connection = createIntegrationConnection({
      tenantId: "tenant_1",
      organisationId: "organisation_1",
      connectionType: "identity_provider",
      vendorName: " Demo College OIDC ",
      protocol: "oidc",
      baseUrl: " https://idp.example.invalid ",
      config: {
        issuer: "https://idp.example.invalid",
        scopes: ["openid", "profile", "email"],
      },
      createdByUserId: "admin_1",
      metadata: { sourceSystem: "demo_idp" },
    });

    expect(connection).toMatchObject({
      tenantId: "tenant_1",
      organisationId: "organisation_1",
      connectionType: "identity_provider",
      vendorName: "Demo College OIDC",
      protocol: "oidc",
      baseUrl: "https://idp.example.invalid",
      status: "active",
      createdByUserId: "admin_1",
      metadata: { sourceSystem: "demo_idp" },
    });

    expect(() =>
      createIntegrationConnection({
        tenantId: "tenant_1",
        connectionType: "identity_provider",
        vendorName: "Demo College OIDC",
        protocol: "fhir",
      }),
    ).toThrow("Identity provider connections must use OIDC, SAML, or OAuth2.");
  });

  it("creates and verifies external identity links", () => {
    const link = createExternalIdentityLink({
      tenantId: "tenant_1",
      userId: "trainee_1",
      integrationConnectionId: "connection_1",
      externalUserId: " hospital-user-1 ",
      externalIdentifierType: " hospital_patient_hash ",
      externalIdentifierValue: " hp-1 ",
      metadata: { sourceSystem: "hospital_ehr" },
    });

    expect(link).toMatchObject({
      tenantId: "tenant_1",
      userId: "trainee_1",
      integrationConnectionId: "connection_1",
      externalUserId: "hospital-user-1",
      externalIdentifierType: "hospital_patient_hash",
      externalIdentifierValue: "hp-1",
      status: "pending",
      metadata: { sourceSystem: "hospital_ehr" },
    });
    expect(link.verifiedAt).toBeUndefined();

    expect(
      verifyExternalIdentityLink(link, {
        verifiedAt: "2026-06-30T10:00:00.000Z",
      }),
    ).toMatchObject({
      status: "verified",
      verifiedAt: "2026-06-30T10:00:00.000Z",
    });

    expect(() =>
      createExternalIdentityLink({
        tenantId: "tenant_1",
        userId: "trainee_1",
        integrationConnectionId: "connection_1",
        externalUserId: " ",
      }),
    ).toThrow("External user id is required.");
  });

  it("creates data sharing agreements and checks allowed categories", () => {
    const agreement = createDataSharingAgreement({
      tenantId: "tenant_1",
      sourceOrganisationId: "hospital_org",
      targetOrganisationId: "portfolio_org",
      agreementType: "ehr_to_portfolio",
      allowedDataCategories: [
        "learning_points",
        "deidentified_case_summary",
        "learning_points",
      ],
      prohibitedDataCategories: ["patient_name", "nhs_number"],
      effectiveFrom: "2026-01-01",
      metadata: { sourceSystem: "hospital_ehr" },
    });

    expect(agreement).toMatchObject({
      tenantId: "tenant_1",
      sourceOrganisationId: "hospital_org",
      targetOrganisationId: "portfolio_org",
      agreementType: "ehr_to_portfolio",
      allowedDataCategories: ["deidentified_case_summary", "learning_points"],
      prohibitedDataCategories: ["nhs_number", "patient_name"],
      effectiveFrom: "2026-01-01",
      status: "active",
    });
    expect(
      canShareDataCategory(agreement, {
        category: "deidentified_case_summary",
        onDate: "2026-06-30",
      }),
    ).toBe(true);
    expect(
      canShareDataCategory(agreement, {
        category: "patient_name",
        onDate: "2026-06-30",
      }),
    ).toBe(false);
    expect(
      findActiveDataSharingAgreement([agreement], {
        categories: ["deidentified_case_summary", "learning_points"],
        onDate: "2026-06-30",
      }),
    ).toMatchObject({ id: agreement.id });
    expect(
      findActiveDataSharingAgreement([agreement], {
        categories: ["deidentified_case_summary", "patient_name"],
        onDate: "2026-06-30",
      }),
    ).toBeUndefined();

    expect(() =>
      createDataSharingAgreement({
        tenantId: "tenant_1",
        agreementType: "ehr_to_portfolio",
        allowedDataCategories: ["patient_name"],
        prohibitedDataCategories: ["patient_name"],
        effectiveFrom: "2026-01-01",
      }),
    ).toThrow("Data sharing categories cannot be both allowed and prohibited.");
  });

  it("disables data sharing agreements and revokes imported evidence markers", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
    });
    const agreement = createDataSharingAgreement({
      tenantId: "tenant_1",
      agreementType: "ehr_to_portfolio",
      allowedDataCategories: ["deidentified_case_summary"],
      effectiveFrom: "2026-01-01",
    });
    const transfer = createCaseTransferRequest({
      portfolio,
      sourceSystem: "hospital_ehr",
      rawSourceCaseReference: "patient-123",
    });
    const imported = importApprovedCase({
      request: transfer,
      summary: buildDeidentifiedCaseSummary({
        request: transfer,
        educationalSummary:
          "Adult outpatient assessment with de-identified learning points.",
        caseDateBucket: "2026-Q2",
        excludedIdentifiers: ["name", "nhs_number", "exact_date"],
      }),
      approvedByUserId: "supervisor_1",
    });

    expect(
      disableDataSharingAgreement(agreement, {
        disabledAt: "2026-06-30T12:00:00.000Z",
      }),
    ).toMatchObject({
      status: "disabled",
      metadata: {
        disabledAt: "2026-06-30T12:00:00.000Z",
        disabledReason: "data_sharing_agreement_disabled",
      },
    });

    expect(
      markImportedCaseEvidenceRevoked(imported, {
        agreementId: agreement.id,
        revokedAt: "2026-06-30T12:00:00.000Z",
      }).activity.body,
    ).toMatchObject({
      dataSharingAgreementId: agreement.id,
      dataSharingAgreementStatus: "disabled",
      revokedAt: "2026-06-30T12:00:00.000Z",
      revocationReason: "data_sharing_agreement_disabled",
    });
  });

  it("expires and renews data sharing agreements for lifecycle governance", () => {
    const agreement = createDataSharingAgreement({
      tenantId: "tenant_1",
      agreementType: "ehr_to_portfolio",
      allowedDataCategories: ["deidentified_case_summary", "learning_points"],
      prohibitedDataCategories: ["patient_name"],
      effectiveFrom: "2026-01-01",
      metadata: { sourceSystem: "hospital_ehr" },
    });

    const expired = expireDataSharingAgreement(agreement, {
      expiredOn: "2026-06-30",
      reviewedByUserId: "admin_1",
      reason: "scheduled_lifecycle_review",
    });

    expect(expired).toMatchObject({
      id: agreement.id,
      status: "expired",
      effectiveTo: "2026-06-30",
      metadata: {
        sourceSystem: "hospital_ehr",
        reviewedByUserId: "admin_1",
        lifecycleReason: "scheduled_lifecycle_review",
      },
    });
    expect(
      canShareDataCategory(expired, {
        category: "deidentified_case_summary",
        onDate: "2026-07-01",
      }),
    ).toBe(false);

    const renewed = renewDataSharingAgreement(expired, {
      effectiveFrom: "2026-07-01",
      effectiveTo: "2027-06-30",
      reviewedByUserId: "admin_1",
      reason: "annual_lifecycle_review",
    });

    expect(renewed).toMatchObject({
      tenantId: "tenant_1",
      agreementType: "ehr_to_portfolio",
      allowedDataCategories: ["deidentified_case_summary", "learning_points"],
      prohibitedDataCategories: ["patient_name"],
      effectiveFrom: "2026-07-01",
      effectiveTo: "2027-06-30",
      status: "active",
      metadata: {
        sourceSystem: "hospital_ehr",
        renewedFromAgreementId: agreement.id,
        reviewedByUserId: "admin_1",
        lifecycleReason: "annual_lifecycle_review",
      },
    });
    expect(renewed.id).not.toBe(agreement.id);
    expect(
      findActiveDataSharingAgreement([expired, renewed], {
        categories: ["deidentified_case_summary"],
        onDate: "2026-07-15",
      }),
    ).toMatchObject({ id: renewed.id });
    expect(() =>
      renewDataSharingAgreement(agreement, {
        effectiveFrom: "2026-07-01",
        reviewedByUserId: "admin_1",
      }),
    ).toThrow("Only expired or disabled agreements can be renewed.");
  });

  it("imports LMS teaching attendance as submitted portfolio evidence", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
    });
    const imported = importLmsAttendance({
      portfolio,
      sourceSystem: "demo_lms",
      rawSourceReference: "session-1:trainee_1",
      sessionTitle: " Balint group teaching ",
      sessionType: "department_teaching",
      scheduledStartAt: "2026-06-24T09:00:00.000Z",
      scheduledEndAt: "2026-06-24T10:30:00.000Z",
      attendanceStatus: "attended",
      recordedByUserId: "admin_1",
      dataSharingAgreementId: "agreement_1",
    });

    expect(imported.session).toMatchObject({
      tenantId: "tenant_1",
      programmeId: "programme_1",
      title: "Balint group teaching",
      sessionType: "department_teaching",
      sourceSystem: "demo_lms",
    });
    expect(imported.session.sourceReferenceHash).toHaveLength(64);
    expect(imported.attendance).toMatchObject({
      userId: "trainee_1",
      attendanceStatus: "attended",
      evidenceActivityId: imported.activity.id,
      status: "active",
    });
    expect(imported.activity).toMatchObject({
      activityType: "teaching_attendance",
      title: "LMS teaching attendance",
      submissionStatus: "submitted",
      redactionStatus: "passed",
      body: {
        teachingTitle: "Balint group teaching",
        teachingDate: "2026-06-24",
        attendanceStatus: "attended",
        dataSharingAgreementId: "agreement_1",
        dataSharingAgreementStatus: "active",
      },
    });
    expect(imported.provenance).toMatchObject({
      targetResourceId: imported.activity.id,
      sourceSystem: "demo_lms",
      sourceReferenceHash: imported.session.sourceReferenceHash,
    });

    expect(() =>
      importLmsAttendance({
        portfolio,
        sourceSystem: "demo_lms",
        rawSourceReference: "session-1:trainee_1",
        sessionTitle: " ",
        sessionType: "department_teaching",
        scheduledStartAt: "2026-06-24T09:00:00.000Z",
        scheduledEndAt: "2026-06-24T10:30:00.000Z",
        attendanceStatus: "attended",
        dataSharingAgreementId: "agreement_1",
      }),
    ).toThrow("LMS attendance import needs a session title.");
  });

  it("imports HR placement assignments with agreement provenance", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1",
    });
    const imported = importHrPlacement({
      portfolio,
      sourceSystem: "demo_hr",
      rawSourceReference: "placement-1:trainee_1",
      placementTitle: " General adult psychiatry placement ",
      specialty: " General adult psychiatry ",
      placementType: "hospital",
      startsOn: "2026-08-05",
      endsOn: "2027-02-03",
      ltftPercent: 80,
      supervisorUserId: "supervisor_1",
      educationalSupervisorUserId: "supervisor_2",
      organisationId: "organisation_1",
      dataSharingAgreementId: "agreement_1",
    });

    expect(imported.placement).toMatchObject({
      portfolioId: portfolio.id,
      organisationId: "organisation_1",
      programmeId: "programme_1",
      placementTitle: "General adult psychiatry placement",
      specialty: "General adult psychiatry",
      placementType: "hospital",
      startsOn: "2026-08-05",
      endsOn: "2027-02-03",
      ltftPercent: 80,
      supervisorUserId: "supervisor_1",
      educationalSupervisorUserId: "supervisor_2",
      status: "active",
      metadata: {
        sourceSystem: "demo_hr",
        dataSharingAgreementId: "agreement_1",
        dataSharingAgreementStatus: "active",
      },
    });
    expect(imported.placement.metadata.sourceReferenceHash).toEqual(
      imported.provenance.sourceReferenceHash,
    );
    expect(imported.provenance).toMatchObject({
      targetResourceId: imported.placement.id,
      sourceSystem: "demo_hr",
    });

    expect(() =>
      importHrPlacement({
        portfolio,
        sourceSystem: "demo_hr",
        rawSourceReference: "placement-1:trainee_1",
        placementTitle: " ",
        placementType: "hospital",
        startsOn: "2026-08-05",
        dataSharingAgreementId: "agreement_1",
      }),
    ).toThrow("HR placement import needs a placement title.");
    expect(() =>
      importHrPlacement({
        portfolio,
        sourceSystem: "demo_hr",
        rawSourceReference: "placement-1:trainee_1",
        placementTitle: "General adult psychiatry placement",
        placementType: "hospital",
        startsOn: "2026-08-05",
        endsOn: "2026-08-04",
        dataSharingAgreementId: "agreement_1",
      }),
    ).toThrow("HR placement end date must be on or after the start date.");
  });
});
