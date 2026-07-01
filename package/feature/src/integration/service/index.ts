import { createHash, randomUUID } from "node:crypto";
import {
  canAccessResource,
  type AccessGrant,
  type RolePermission,
  type ScopedRoleBinding,
} from "../../shared/permissions/index.js";
import {
  integrationFeatureName,
  type CaseTransferRequest,
  type DataSharingAgreement,
  type DeidentifiedCaseSummary,
  type ExternalIdentityLink,
  type HrPlacementImport,
  type ImportedCaseEvidence,
  type IntegrationConnection,
  type IntegrationServiceAccount,
  type IntegrationSyncRun,
  type LmsAttendanceImport,
  type McpClient,
  type McpInvocation,
  type McpTool,
  type McpToolDefinition,
  type McpToolPermission,
  type ProvenanceRecord,
  type SmartLaunchSession,
  type SourceResourceReference,
  type WebhookEvent,
} from "../types/index.js";

export function createIntegrationService() {
  return {
    feature: integrationFeatureName,
    createMcpClient,
    createMcpToolDefinition,
    createMcpToolPermission,
    disableMcpClient,
    disableMcpToolDefinition,
    invokeMcpTool,
    createCaseTransferRequest,
    buildDeidentifiedCaseSummary,
    importApprovedCase,
    importLmsAttendance,
    importHrPlacement,
    createExternalIdentityLink,
    verifyExternalIdentityLink,
    disableExternalIdentityLink,
    createDataSharingAgreement,
    disableDataSharingAgreement,
    expireDataSharingAgreement,
    renewDataSharingAgreement,
    canShareDataCategory,
    findActiveDataSharingAgreement,
    markImportedCaseEvidenceRevoked,
    reviewImportedCaseEvidence,
    createIntegrationConnection,
    createIntegrationServiceAccount,
    rotateIntegrationServiceAccount,
    revokeIntegrationServiceAccount,
    createIntegrationSyncRun,
    completeIntegrationSyncRun,
    failIntegrationSyncRun,
    createSmartLaunchSession,
    authorizeSmartLaunch,
    createSmartSourceResourceReference,
    createWebhookEvent,
    canViewPortfolioProvenance,
  };
}

export function createMcpClient(input: {
  tenantId: string;
  name: string;
  clientType: McpClient["clientType"];
  ownerUserId?: string;
  allowedScopes: string[];
  metadata?: Record<string, unknown>;
}): McpClient {
  const name = input.name.trim();
  if (!name) throw new Error("MCP client name is required.");
  const allowedScopes = normalizedScopes(input.allowedScopes);
  if (allowedScopes.length === 0) {
    throw new Error("MCP client needs at least one allowed scope.");
  }

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    name,
    clientType: input.clientType,
    ownerUserId: input.ownerUserId,
    allowedScopes,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createMcpToolDefinition(input: {
  tenantId: string;
  toolName: string;
  description?: string;
  riskLevel: McpToolDefinition["riskLevel"];
  requiresHumanApproval: boolean;
  inputSchema?: Record<string, unknown>;
  outputSchema?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}): McpToolDefinition {
  const toolName = input.toolName.trim();
  if (!toolName) throw new Error("MCP tool name is required.");
  if (
    input.riskLevel === "restricted" &&
    input.requiresHumanApproval !== true
  ) {
    throw new Error("Restricted MCP tools require human approval.");
  }

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    toolName,
    description: input.description?.trim() || undefined,
    inputSchema: input.inputSchema ?? {},
    outputSchema: input.outputSchema ?? {},
    riskLevel: input.riskLevel,
    requiresHumanApproval: input.requiresHumanApproval,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createMcpToolPermission(input: {
  tenantId: string;
  client: McpClient;
  tool: McpToolDefinition;
  permissionKey: string;
  scopeType: string;
  scopeId: string;
  startsAt?: string;
  endsAt?: string;
  metadata?: Record<string, unknown>;
}): McpToolPermission {
  const permissionKey = input.permissionKey.trim();
  if (!permissionKey) throw new Error("MCP tool permission key is required.");
  if (input.client.status !== "active") {
    throw new Error("MCP tool permissions require an active client.");
  }
  if (input.tool.status !== "active") {
    throw new Error("MCP tool permissions require an active tool.");
  }
  if (!input.client.allowedScopes.includes(permissionKey)) {
    throw new Error("MCP client scope does not allow this permission.");
  }
  if (input.endsAt && input.startsAt && input.endsAt < input.startsAt) {
    throw new Error("MCP tool permission end cannot be before start.");
  }

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    mcpClientId: input.client.id,
    mcpToolDefinitionId: input.tool.id,
    permissionKey,
    scopeType: input.scopeType,
    scopeId: input.scopeId,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function disableMcpClient(
  client: McpClient,
  input: { disabledAt?: string; reason?: string },
): McpClient {
  if (client.status === "disabled") return client;

  return {
    ...client,
    status: "disabled",
    metadata: {
      ...client.metadata,
      disabledAt: input.disabledAt ?? new Date().toISOString(),
      disabledReason: input.reason ?? "mcp_client_disabled",
    },
  };
}

export function disableMcpToolDefinition(
  tool: McpToolDefinition,
  input: { disabledAt?: string; reason?: string },
): McpToolDefinition {
  if (tool.status === "disabled") return tool;

  return {
    ...tool,
    status: "disabled",
    metadata: {
      ...tool.metadata,
      disabledAt: input.disabledAt ?? new Date().toISOString(),
      disabledReason: input.reason ?? "mcp_tool_disabled",
    },
  };
}

export function invokeMcpTool(input: {
  userId: string;
  tool: McpTool;
  resourceType: "portfolio" | "integration_connection";
  resourceId: string;
  humanApprovalId?: string;
  bindings: readonly ScopedRoleBinding[];
  grants: readonly AccessGrant[];
  rolePermissions?: readonly RolePermission[];
}): McpInvocation {
  if (input.tool.requiresHumanApproval && input.humanApprovalId == null) {
    return {
      id: randomUUID(),
      toolId: input.tool.id,
      status: "requested",
      humanApprovalRequired: true,
    };
  }

  const allowed = canAccessResource(
    {
      userId: input.userId,
      permissionKey: input.tool.permissionKey,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
    },
    input.bindings,
    input.grants,
    input.rolePermissions,
  );

  return {
    id: randomUUID(),
    toolId: input.tool.id,
    status: allowed ? "executed" : "denied",
    humanApprovalRequired: input.tool.requiresHumanApproval,
  };
}

export function canViewPortfolioProvenance(input: {
  userId: string;
  portfolioId: string;
  bindings: readonly ScopedRoleBinding[];
  grants: readonly AccessGrant[];
  rolePermissions?: readonly RolePermission[];
  record?: Pick<ProvenanceRecord, "targetResourceType" | "targetResourceId">;
}) {
  if (
    input.record != null &&
    input.record.targetResourceType !== "activity" &&
    input.record.targetResourceType !== "portfolio"
  ) {
    return false;
  }

  return canAccessResource(
    {
      userId: input.userId,
      permissionKey: "portfolio.provenance.read",
      resourceType: "portfolio",
      resourceId: input.portfolioId,
    },
    input.bindings,
    input.grants,
    input.rolePermissions,
  );
}

export function createCaseTransferRequest(input: {
  portfolio: CaseTransferRequest["portfolio"];
  sourceSystem: string;
  rawSourceCaseReference: string;
}): CaseTransferRequest {
  return {
    id: randomUUID(),
    portfolio: input.portfolio,
    sourceSystem: input.sourceSystem,
    sourceCaseReferenceHash: hashReference(input.rawSourceCaseReference),
    status: "awaiting_human_review",
  };
}

export function buildDeidentifiedCaseSummary(input: {
  request: CaseTransferRequest;
  educationalSummary: string;
  caseDateBucket: string;
  excludedIdentifiers: string[];
}): DeidentifiedCaseSummary {
  if (/\b\d{3}[- ]?\d{3}[- ]?\d{4}\b/.test(input.educationalSummary)) {
    throw new Error(
      "Raw patient identifiers are not allowed in imported case summaries.",
    );
  }

  return {
    caseTransferRequestId: input.request.id,
    educationalSummary: input.educationalSummary,
    caseDateBucket: input.caseDateBucket,
    excludedIdentifiers: input.excludedIdentifiers,
    redactionStatus: "passed",
  };
}

export function importApprovedCase(input: {
  request: CaseTransferRequest;
  summary: DeidentifiedCaseSummary;
  approvedByUserId: string;
}): ImportedCaseEvidence {
  if (input.summary.redactionStatus !== "passed") {
    throw new Error("Only de-identified case summaries can be imported.");
  }

  const activityId = randomUUID();

  return {
    activity: {
      id: activityId,
      tenantId: input.request.portfolio.tenantId,
      portfolioId: input.request.portfolio.id,
      creatorUserId: input.approvedByUserId,
      ownerUserId: input.request.portfolio.ownerUserId,
      activityType: "case_log",
      title: "Imported de-identified case",
      summary: input.summary.educationalSummary,
      body: {
        caseTransferRequestId: input.request.id,
        caseDateBucket: input.summary.caseDateBucket,
      },
      visibility: "supervisor_visible",
      submissionStatus: "submitted",
      redactionStatus: "passed",
      tagIds: [],
      fileIds: [],
      curriculumNodeIds: [],
    },
    provenance: {
      targetResourceId: activityId,
      sourceSystem: input.request.sourceSystem,
      sourceReferenceHash: input.request.sourceCaseReferenceHash,
    },
  };
}

export function reviewImportedCaseEvidence(
  imported: ImportedCaseEvidence,
  input: {
    reviewedByUserId: string;
    reviewedAt?: string;
  },
): ImportedCaseEvidence {
  if (imported.activity.body.dataSharingAgreementStatus === "disabled") {
    throw new Error("Revoked imported cases cannot be reviewed by trainees.");
  }

  return {
    ...imported,
    activity: {
      ...imported.activity,
      body: {
        ...imported.activity.body,
        traineeReviewStatus: "reviewed",
        traineeReviewedByUserId: input.reviewedByUserId,
        traineeReviewedAt: input.reviewedAt ?? new Date().toISOString(),
        traineeReviewOutcome: "accepted_deidentified_summary",
      },
    },
  };
}

export function importLmsAttendance(input: {
  portfolio: CaseTransferRequest["portfolio"];
  sourceSystem: string;
  rawSourceReference: string;
  sessionTitle: string;
  sessionType: string;
  scheduledStartAt: string;
  scheduledEndAt: string;
  attendanceStatus: LmsAttendanceImport["attendance"]["attendanceStatus"];
  recordedByUserId?: string;
  location?: string;
  dataSharingAgreementId: string;
}): LmsAttendanceImport {
  const sessionTitle = input.sessionTitle.trim();
  if (!sessionTitle)
    throw new Error("LMS attendance import needs a session title.");
  if (input.scheduledEndAt <= input.scheduledStartAt) {
    throw new Error("LMS attendance session end must be after the start.");
  }

  const sourceReferenceHash = hashReference(input.rawSourceReference);
  const sessionId = randomUUID();
  const activityId = randomUUID();

  return {
    session: {
      id: sessionId,
      tenantId: input.portfolio.tenantId,
      programmeId: input.portfolio.programmeId,
      title: sessionTitle,
      sessionType: input.sessionType.trim() || "teaching",
      scheduledStartAt: input.scheduledStartAt,
      scheduledEndAt: input.scheduledEndAt,
      location: input.location?.trim() || undefined,
      sourceSystem: input.sourceSystem,
      sourceReferenceHash,
    },
    attendance: {
      id: randomUUID(),
      teachingSessionId: sessionId,
      userId: input.portfolio.ownerUserId,
      attendanceStatus: input.attendanceStatus,
      recordedByUserId: input.recordedByUserId,
      evidenceActivityId: activityId,
      status: "active",
      metadata: {
        sourceSystem: input.sourceSystem,
        sourceReferenceHash,
      },
    },
    activity: {
      id: activityId,
      tenantId: input.portfolio.tenantId,
      portfolioId: input.portfolio.id,
      creatorUserId: input.recordedByUserId ?? input.portfolio.ownerUserId,
      ownerUserId: input.portfolio.ownerUserId,
      activityType: "teaching_attendance",
      title: "LMS teaching attendance",
      summary: `${sessionTitle} attendance imported from ${input.sourceSystem}.`,
      body: {
        teachingSessionId: sessionId,
        teachingTitle: sessionTitle,
        teachingDate: input.scheduledStartAt.slice(0, 10),
        teachingTopic: input.sessionType.trim() || "teaching",
        attendanceStatus: input.attendanceStatus,
        dataSharingAgreementId: input.dataSharingAgreementId,
        dataSharingAgreementStatus: "active",
        sourceSystem: input.sourceSystem,
        sourceReferenceHash,
      },
      visibility: "supervisor_visible",
      submissionStatus: "submitted",
      redactionStatus: "passed",
      tagIds: [],
      fileIds: [],
      curriculumNodeIds: [],
    },
    provenance: {
      targetResourceId: activityId,
      sourceSystem: input.sourceSystem,
      sourceReferenceHash,
    },
  };
}

export function importHrPlacement(input: {
  portfolio: CaseTransferRequest["portfolio"];
  sourceSystem: string;
  rawSourceReference: string;
  placementTitle: string;
  specialty?: string;
  placementType: HrPlacementImport["placement"]["placementType"];
  startsOn: string;
  endsOn?: string;
  ltftPercent?: number;
  supervisorUserId?: string;
  educationalSupervisorUserId?: string;
  organisationId?: string;
  dataSharingAgreementId: string;
}): HrPlacementImport {
  const placementTitle = input.placementTitle.trim();
  if (!placementTitle)
    throw new Error("HR placement import needs a placement title.");
  if (input.endsOn && input.endsOn < input.startsOn) {
    throw new Error(
      "HR placement end date must be on or after the start date.",
    );
  }
  const ltftPercent = input.ltftPercent ?? 100;
  if (ltftPercent <= 0 || ltftPercent > 100) {
    throw new Error("HR placement LTFT percent must be between 1 and 100.");
  }

  const sourceReferenceHash = hashReference(input.rawSourceReference);
  const placementId = randomUUID();

  return {
    placement: {
      id: placementId,
      portfolioId: input.portfolio.id,
      organisationId: input.organisationId,
      programmeId: input.portfolio.programmeId,
      placementTitle,
      specialty: input.specialty?.trim() || undefined,
      placementType: input.placementType,
      startsOn: input.startsOn,
      endsOn: input.endsOn,
      ltftPercent,
      supervisorUserId: input.supervisorUserId,
      educationalSupervisorUserId: input.educationalSupervisorUserId,
      status: "active",
      metadata: {
        sourceSystem: input.sourceSystem,
        sourceReferenceHash,
        dataSharingAgreementId: input.dataSharingAgreementId,
        dataSharingAgreementStatus: "active",
      },
    },
    provenance: {
      targetResourceId: placementId,
      sourceSystem: input.sourceSystem,
      sourceReferenceHash,
    },
  };
}

export function createExternalIdentityLink(input: {
  tenantId: string;
  userId: string;
  integrationConnectionId: string;
  externalUserId: string;
  externalIdentifierType?: string;
  externalIdentifierValue?: string;
  verifiedAt?: string;
  metadata?: Record<string, unknown>;
}): ExternalIdentityLink {
  const externalUserId = input.externalUserId.trim();
  if (!externalUserId) throw new Error("External user id is required.");

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    userId: input.userId,
    integrationConnectionId: input.integrationConnectionId,
    externalUserId,
    externalIdentifierType: input.externalIdentifierType?.trim() || undefined,
    externalIdentifierValue: input.externalIdentifierValue?.trim() || undefined,
    verifiedAt: input.verifiedAt,
    status: input.verifiedAt ? "verified" : "pending",
    metadata: input.metadata ?? {},
  };
}

export function verifyExternalIdentityLink(
  link: ExternalIdentityLink,
  input: { verifiedAt?: string },
): ExternalIdentityLink {
  if (link.status === "disabled") {
    throw new Error("Disabled external identity links cannot be verified.");
  }

  return {
    ...link,
    verifiedAt: input.verifiedAt ?? new Date().toISOString(),
    status: "verified",
  };
}

export function disableExternalIdentityLink(
  link: ExternalIdentityLink,
  input: { disabledAt?: string },
): ExternalIdentityLink {
  return {
    ...link,
    status: "disabled",
    metadata: {
      ...link.metadata,
      disabledAt: input.disabledAt ?? new Date().toISOString(),
    },
  };
}

export function createIntegrationConnection(input: {
  tenantId: string;
  organisationId?: string;
  connectionType: IntegrationConnection["connectionType"];
  vendorName: string;
  protocol: IntegrationConnection["protocol"];
  baseUrl?: string;
  config?: Record<string, unknown>;
  createdByUserId?: string;
  metadata?: Record<string, unknown>;
}): IntegrationConnection {
  const vendorName = input.vendorName.trim();
  if (!vendorName)
    throw new Error("Integration connection vendor is required.");
  if (
    input.connectionType === "identity_provider" &&
    !["oidc", "saml", "oauth2"].includes(input.protocol)
  ) {
    throw new Error(
      "Identity provider connections must use OIDC, SAML, or OAuth2.",
    );
  }

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    organisationId: input.organisationId,
    connectionType: input.connectionType,
    vendorName,
    protocol: input.protocol,
    baseUrl: input.baseUrl?.trim() || undefined,
    status: "active",
    config: input.config ?? {},
    createdByUserId: input.createdByUserId,
    metadata: input.metadata ?? {},
  };
}

export function createSmartLaunchSession(input: {
  connection: IntegrationConnection;
  portfolio: CaseTransferRequest["portfolio"];
  userId: string;
  launchContext: string;
  redirectUri?: string;
  scopes?: string[];
  metadata?: Record<string, unknown>;
}): SmartLaunchSession {
  if (input.connection.connectionType !== "ehr") {
    throw new Error("SMART launch requires an EHR integration connection.");
  }
  if (input.connection.protocol !== "smart_on_fhir") {
    throw new Error("SMART launch requires a SMART-on-FHIR connection.");
  }
  if (input.connection.status !== "active") {
    throw new Error("SMART launch requires an active connection.");
  }

  const issuer =
    stringConfig(input.connection.config.issuer) ??
    input.connection.baseUrl ??
    "";
  const authorizationEndpoint =
    stringConfig(input.connection.config.authorizationEndpoint) ??
    `${issuer.replace(/\/$/, "")}/authorize`;
  const fhirBaseUrl =
    stringConfig(input.connection.config.fhirBaseUrl) ??
    input.connection.baseUrl ??
    "";
  const clientId = stringConfig(input.connection.config.clientId) ?? "";
  const redirectUri =
    input.redirectUri ??
    stringConfig(input.connection.config.redirectUri) ??
    "";
  const scope = normalizedScopes(
    input.scopes ??
      stringArrayConfig(input.connection.config.scopes) ?? [
        "launch",
        "openid",
        "fhirUser",
        "patient/*.read",
      ],
  );
  const launchContext = input.launchContext.trim();

  if (!issuer || !authorizationEndpoint || !fhirBaseUrl || !clientId) {
    throw new Error(
      "SMART launch needs issuer, authorization endpoint, FHIR base URL, and client id.",
    );
  }
  if (!redirectUri) throw new Error("SMART launch needs a redirect URI.");
  if (!launchContext) throw new Error("SMART launch context is required.");
  if (scope.length === 0)
    throw new Error("SMART launch needs at least one scope.");

  const state = hashReference(`${input.connection.id}:${launchContext}:state`);
  const codeChallenge = hashReference(
    `${input.connection.id}:${launchContext}:pkce`,
  );
  const authorizationUrl = new URL(authorizationEndpoint);
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("client_id", clientId);
  authorizationUrl.searchParams.set("redirect_uri", redirectUri);
  authorizationUrl.searchParams.set("scope", scope.join(" "));
  authorizationUrl.searchParams.set("state", state);
  authorizationUrl.searchParams.set("aud", fhirBaseUrl);
  authorizationUrl.searchParams.set("launch", launchContext);
  authorizationUrl.searchParams.set("code_challenge", codeChallenge);
  authorizationUrl.searchParams.set("code_challenge_method", "S256");

  return {
    id: randomUUID(),
    tenantId: input.connection.tenantId,
    integrationConnectionId: input.connection.id,
    portfolioId: input.portfolio.id,
    userId: input.userId,
    launchContext,
    issuer,
    fhirBaseUrl,
    clientId,
    redirectUri,
    scope,
    state,
    codeChallenge,
    authorizationUrl: authorizationUrl.toString(),
    status: "launch_started",
    metadata: {
      ...input.metadata,
      sourceSystem: "smart_on_fhir",
      fhirResourceTypes: ["DocumentReference", "Provenance"],
    },
  };
}

export function authorizeSmartLaunch(
  session: SmartLaunchSession,
  input: { authorizationCode: string; authorizedAt?: string },
): SmartLaunchSession {
  if (session.status !== "launch_started") {
    throw new Error("Only started SMART launch sessions can be authorized.");
  }
  const authorizationCode = input.authorizationCode.trim();
  if (!authorizationCode) {
    throw new Error("SMART callback authorization code is required.");
  }

  return {
    ...session,
    status: "authorized",
    metadata: {
      ...session.metadata,
      authorizedAt: input.authorizedAt ?? new Date().toISOString(),
      authorizationCodeHash: hashReference(authorizationCode),
      tokenStatus: "exchanged",
    },
  };
}

export function createSmartSourceResourceReference(input: {
  caseTransferRequestId: string;
  resourceType: SourceResourceReference["resourceType"];
  externalResourceId: string;
  resourceVersion?: string;
  resourceTimestamp?: string;
  metadata?: Record<string, unknown>;
}): SourceResourceReference {
  const externalResourceId = input.externalResourceId.trim();
  if (!input.caseTransferRequestId.trim()) {
    throw new Error("Source resource reference needs a case transfer request.");
  }
  if (!externalResourceId) {
    throw new Error("Source resource reference needs an external resource id.");
  }

  return {
    id: randomUUID(),
    caseTransferRequestId: input.caseTransferRequestId,
    resourceType: input.resourceType,
    externalResourceIdHash: hashReference(externalResourceId),
    resourceVersion: input.resourceVersion?.trim() || undefined,
    resourceTimestamp: input.resourceTimestamp,
    metadata: {
      ...input.metadata,
      sourceProtocol: "smart_on_fhir",
      rawResourceIdStored: false,
    },
  };
}

export function createDataSharingAgreement(input: {
  tenantId: string;
  sourceOrganisationId?: string;
  targetOrganisationId?: string;
  agreementType: DataSharingAgreement["agreementType"];
  allowedDataCategories: string[];
  prohibitedDataCategories?: string[];
  effectiveFrom: string;
  effectiveTo?: string;
  status?: DataSharingAgreement["status"];
  metadata?: Record<string, unknown>;
}): DataSharingAgreement {
  const allowedDataCategories = normalizedScopes(input.allowedDataCategories);
  if (allowedDataCategories.length === 0) {
    throw new Error(
      "Data sharing agreement needs at least one allowed category.",
    );
  }

  const prohibitedDataCategories = normalizedScopes(
    input.prohibitedDataCategories ?? [],
  );
  const overlap = allowedDataCategories.find((category) =>
    prohibitedDataCategories.includes(category),
  );
  if (overlap) {
    throw new Error(
      "Data sharing categories cannot be both allowed and prohibited.",
    );
  }
  if (input.effectiveTo && input.effectiveTo < input.effectiveFrom) {
    throw new Error(
      "Data sharing agreement end date cannot be before start date.",
    );
  }

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    sourceOrganisationId: input.sourceOrganisationId,
    targetOrganisationId: input.targetOrganisationId,
    agreementType: input.agreementType,
    allowedDataCategories,
    prohibitedDataCategories,
    effectiveFrom: input.effectiveFrom,
    effectiveTo: input.effectiveTo,
    status: input.status ?? "active",
    metadata: input.metadata ?? {},
  };
}

export function disableDataSharingAgreement(
  agreement: DataSharingAgreement,
  input: { disabledAt?: string; reason?: string },
): DataSharingAgreement {
  if (agreement.status === "disabled") return agreement;

  return {
    ...agreement,
    status: "disabled",
    metadata: {
      ...agreement.metadata,
      disabledAt: input.disabledAt ?? new Date().toISOString(),
      disabledReason: input.reason ?? "data_sharing_agreement_disabled",
    },
  };
}

export function expireDataSharingAgreement(
  agreement: DataSharingAgreement,
  input: { expiredOn: string; reviewedByUserId: string; reason?: string },
): DataSharingAgreement {
  if (agreement.status === "disabled") {
    throw new Error("Disabled data sharing agreements cannot be expired.");
  }
  if (input.expiredOn < agreement.effectiveFrom) {
    throw new Error("Data sharing expiry cannot be before the effective date.");
  }

  return {
    ...agreement,
    effectiveTo: input.expiredOn,
    status: "expired",
    metadata: {
      ...agreement.metadata,
      expiredOn: input.expiredOn,
      reviewedByUserId: input.reviewedByUserId,
      lifecycleReason: input.reason ?? "agreement_expired",
    },
  };
}

export function renewDataSharingAgreement(
  agreement: DataSharingAgreement,
  input: {
    effectiveFrom: string;
    effectiveTo?: string;
    reviewedByUserId: string;
    reason?: string;
  },
): DataSharingAgreement {
  if (agreement.status === "active") {
    throw new Error("Only expired or disabled agreements can be renewed.");
  }
  if (input.effectiveTo && input.effectiveTo < input.effectiveFrom) {
    throw new Error("Renewed agreement end date cannot be before start date.");
  }

  return {
    ...agreement,
    id: randomUUID(),
    effectiveFrom: input.effectiveFrom,
    effectiveTo: input.effectiveTo,
    status: "active",
    metadata: {
      ...agreement.metadata,
      renewedFromAgreementId: agreement.id,
      renewedAt: new Date().toISOString(),
      reviewedByUserId: input.reviewedByUserId,
      lifecycleReason: input.reason ?? "agreement_renewed",
    },
  };
}

export function canShareDataCategory(
  agreement: DataSharingAgreement,
  input: { category: string; onDate?: string },
) {
  const category = input.category.trim();
  const onDate = input.onDate ?? new Date().toISOString().slice(0, 10);
  return (
    agreement.status === "active" &&
    agreement.effectiveFrom <= onDate &&
    (!agreement.effectiveTo || agreement.effectiveTo >= onDate) &&
    agreement.allowedDataCategories.includes(category) &&
    !agreement.prohibitedDataCategories.includes(category)
  );
}

export function findActiveDataSharingAgreement(
  agreements: readonly DataSharingAgreement[],
  input: { categories: string[]; onDate?: string },
) {
  return agreements.find((agreement) =>
    input.categories.every((category) =>
      canShareDataCategory(agreement, {
        category,
        onDate: input.onDate,
      }),
    ),
  );
}

export function markImportedCaseEvidenceRevoked(
  imported: ImportedCaseEvidence,
  input: {
    agreementId: string;
    revokedAt?: string;
    reason?: string;
  },
): ImportedCaseEvidence {
  return {
    ...imported,
    activity: {
      ...imported.activity,
      body: {
        ...imported.activity.body,
        dataSharingAgreementId: input.agreementId,
        dataSharingAgreementStatus: "disabled",
        revokedAt: input.revokedAt ?? new Date().toISOString(),
        revocationReason: input.reason ?? "data_sharing_agreement_disabled",
      },
    },
  };
}

export function createIntegrationServiceAccount(input: {
  integrationConnectionId: string;
  name: string;
  externalClientId?: string;
  scopes: string[];
  metadata?: Record<string, unknown>;
}): IntegrationServiceAccount {
  const name = input.name.trim();
  if (!name) throw new Error("Integration service account name is required.");

  const scopes = normalizedScopes(input.scopes);
  if (scopes.length === 0) {
    throw new Error("Integration service account needs at least one scope.");
  }

  return {
    id: randomUUID(),
    integrationConnectionId: input.integrationConnectionId,
    name,
    externalClientId: input.externalClientId?.trim() || undefined,
    scopes,
    tokenStatus: "active",
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function rotateIntegrationServiceAccount(
  account: IntegrationServiceAccount,
  input: { rotatedAt?: string },
): IntegrationServiceAccount {
  if (account.status !== "active") {
    throw new Error("Only active integration service accounts can be rotated.");
  }

  return {
    ...account,
    tokenStatus: "active",
    lastRotatedAt: input.rotatedAt ?? new Date().toISOString(),
    metadata: {
      ...account.metadata,
      lastRotationReason: "manual",
    },
  };
}

export function revokeIntegrationServiceAccount(
  account: IntegrationServiceAccount,
  input: { revokedAt?: string },
): IntegrationServiceAccount {
  return {
    ...account,
    tokenStatus: "revoked",
    status: "disabled",
    metadata: {
      ...account.metadata,
      revokedAt: input.revokedAt ?? new Date().toISOString(),
    },
  };
}

export function createIntegrationSyncRun(input: {
  integrationConnectionId: string;
  syncType: IntegrationSyncRun["syncType"];
  startedAt?: string;
  metadata?: Record<string, unknown>;
}): IntegrationSyncRun {
  if (!validSyncTypes.has(input.syncType)) {
    throw new Error("Unsupported integration sync type.");
  }

  return {
    id: randomUUID(),
    integrationConnectionId: input.integrationConnectionId,
    syncType: input.syncType,
    startedAt: input.startedAt ?? new Date().toISOString(),
    status: "running",
    recordsProcessed: 0,
    recordsFailed: 0,
    metadata: input.metadata ?? {},
  };
}

export function completeIntegrationSyncRun(
  run: IntegrationSyncRun,
  input: {
    completedAt?: string;
    recordsProcessed: number;
    recordsFailed?: number;
  },
): IntegrationSyncRun {
  if (input.recordsProcessed < 0 || (input.recordsFailed ?? 0) < 0) {
    throw new Error("Integration sync record counts cannot be negative.");
  }

  return {
    ...run,
    completedAt: input.completedAt ?? new Date().toISOString(),
    status: "completed",
    recordsProcessed: input.recordsProcessed,
    recordsFailed: input.recordsFailed ?? 0,
    errorSummary: undefined,
  };
}

export function failIntegrationSyncRun(
  run: IntegrationSyncRun,
  input: {
    completedAt?: string;
    recordsProcessed?: number;
    recordsFailed?: number;
    errorSummary: string;
  },
): IntegrationSyncRun {
  const errorSummary = input.errorSummary.trim();
  if (!errorSummary)
    throw new Error("Integration sync failure needs an error summary.");
  if ((input.recordsProcessed ?? 0) < 0 || (input.recordsFailed ?? 0) < 0) {
    throw new Error("Integration sync record counts cannot be negative.");
  }

  return {
    ...run,
    completedAt: input.completedAt ?? new Date().toISOString(),
    status: "failed",
    recordsProcessed: input.recordsProcessed ?? run.recordsProcessed,
    recordsFailed: input.recordsFailed ?? run.recordsFailed,
    errorSummary,
  };
}

export function createWebhookEvent(input: {
  integrationConnectionId: string;
  eventType: string;
  externalEventId?: string;
  payload: unknown;
  receivedAt?: string;
  source?: string;
}): WebhookEvent {
  const eventType = input.eventType.trim();
  if (!eventType) throw new Error("Webhook event type is required.");

  const payloadJson = stableJson(input.payload);
  const externalEventId =
    input.externalEventId?.trim() ||
    hashReference(`${eventType}:${payloadJson}`);

  return {
    id: randomUUID(),
    integrationConnectionId: input.integrationConnectionId,
    eventType,
    externalEventId,
    receivedAt: input.receivedAt ?? new Date().toISOString(),
    payloadHash: hashReference(payloadJson),
    processingStatus: "received",
    metadata: {
      source: input.source,
      payload: input.payload,
    },
  };
}

const validSyncTypes = new Set<IntegrationSyncRun["syncType"]>([
  "users",
  "placements",
  "exam_results",
  "teaching_attendance",
  "hospital_cases",
]);

function normalizedScopes(scopes: string[]) {
  return [
    ...new Set(scopes.map((scope) => scope.trim()).filter(Boolean)),
  ].sort();
}

function stringConfig(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function stringArrayConfig(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : undefined;
}

function hashReference(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function stableJson(value: unknown): string {
  return JSON.stringify(sortJson(value));
}

function sortJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, item]) => [key, sortJson(item)]),
    );
  }
  return value;
}
