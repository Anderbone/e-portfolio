import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  DataSharingAgreement,
  ExternalIdentityLink,
  HrPlacementImport,
  ImportedCaseEvidence,
  IntegrationConnection,
  IntegrationServiceAccount,
  IntegrationSyncRun,
  LmsAttendanceImport,
  SmartLaunchSession,
  SourceResourceReference,
  WebhookEvent,
} from "../types/index.js";

const { queries, fakePool } = vi.hoisted(() => {
  const queryLog: { text: string; params?: unknown[] }[] = [];
  return {
    queries: queryLog,
    fakePool: {
      async query(text: string, params?: unknown[]) {
        queryLog.push({ text, params });
        if (text.includes("insert into integration_webhook_events")) {
          return {
            rows: [
              {
                id: params?.[0],
                integration_connection_id: params?.[1],
                event_type: params?.[2],
                external_event_id: params?.[3],
                received_at: params?.[4],
                payload_hash: params?.[5],
                processing_status: params?.[6],
                error_message: params?.[7],
                metadata_jsonb: params?.[8],
              },
            ],
          };
        }
        if (text.includes("insert into integration_sync_runs")) {
          return {
            rows: [
              {
                id: params?.[0],
                integration_connection_id: params?.[1],
                sync_type: params?.[2],
                started_at: params?.[3],
                completed_at: params?.[4],
                status: params?.[5],
                records_processed: params?.[6],
                records_failed: params?.[7],
                error_summary: params?.[8],
                metadata_jsonb: params?.[9],
              },
            ],
          };
        }
        if (text.includes("insert into integration_service_accounts")) {
          return {
            rows: [
              {
                id: params?.[0],
                integration_connection_id: params?.[1],
                name: params?.[2],
                external_client_id: params?.[3],
                scope_jsonb: params?.[4],
                token_status: params?.[5],
                last_rotated_at: params?.[6],
                status: params?.[7],
                metadata_jsonb: params?.[8],
              },
            ],
          };
        }
        if (text.includes("insert into external_identity_links")) {
          return {
            rows: [
              {
                id: params?.[0],
                tenant_id: params?.[1],
                user_id: params?.[2],
                integration_connection_id: params?.[3],
                external_user_id: params?.[4],
                external_identifier_type: params?.[5],
                external_identifier_value: params?.[6],
                verified_at: params?.[7],
                status: params?.[8],
                metadata_jsonb: params?.[9],
              },
            ],
          };
        }
        if (text.includes("insert into data_sharing_agreements")) {
          return {
            rows: [
              {
                id: params?.[0],
                tenant_id: params?.[1],
                source_organisation_id: params?.[2],
                target_organisation_id: params?.[3],
                agreement_type: params?.[4],
                allowed_data_categories_jsonb: params?.[5],
                prohibited_data_categories_jsonb: params?.[6],
                effective_from: params?.[7],
                effective_to: params?.[8],
                status: params?.[9],
                metadata_jsonb: params?.[10],
              },
            ],
          };
        }
        if (text.includes("insert into integration_connections")) {
          return {
            rows: [
              {
                id: params?.[0],
                tenant_id: params?.[1],
                organisation_id: params?.[2],
                connection_type: params?.[3],
                vendor_name: params?.[4],
                protocol: params?.[5],
                base_url: params?.[6],
                status: params?.[7],
                config_jsonb: params?.[8],
                created_by_user_id: params?.[9],
                metadata_jsonb: params?.[10],
              },
            ],
          };
        }
        if (text.includes("insert into case_transfer_requests")) {
          return { rows: [] };
        }
        if (text.includes("insert into source_resource_references")) {
          return {
            rows: [
              {
                id: params?.[0],
                case_transfer_request_id: params?.[1],
                resource_type: params?.[2],
                external_resource_id_hash: params?.[3],
                resource_version: params?.[4],
                resource_timestamp: params?.[5],
                metadata_jsonb: params?.[6],
              },
            ],
          };
        }
        if (text.includes("update activities")) {
          return { rows: [] };
        }
        if (text.includes("from source_resource_references")) {
          return {
            rows: [
              {
                id: "source_reference_1",
                case_transfer_request_id: "transfer_1",
                resource_type: "FHIR_DocumentReference",
                external_resource_id_hash: "b".repeat(64),
                resource_version: "v1",
                resource_timestamp: "2026-06-30T12:05:00.000Z",
                metadata_jsonb: {
                  provenanceResource: "Provenance/prov-demo-1",
                },
              },
            ],
          };
        }
        if (
          text.includes("from integration_webhook_events") &&
          text.includes("smart.launch")
        ) {
          return {
            rows: [
              {
                metadata_jsonb: {
                  session: {
                    id: "smart_launch_1",
                    tenantId: "tenant_1",
                    integrationConnectionId:
                      "10000000-0000-0000-0000-000000000020",
                    portfolioId: "portfolio_1",
                    userId: "trainee_1",
                    launchContext: "launch-demo-case-1",
                    issuer: "https://ehr.example.invalid",
                    fhirBaseUrl: "https://fhir.example.invalid",
                    clientId: "demo-smart-client",
                    redirectUri: "https://portfolio.example.invalid/callback",
                    scope: ["launch", "openid"],
                    state: "state",
                    codeChallenge: "challenge",
                    authorizationUrl:
                      "https://ehr.example.invalid/authorize?launch=launch-demo-case-1",
                    status: "authorized",
                    metadata: { tokenStatus: "exchanged" },
                  },
                },
              },
            ],
          };
        }
        if (text.includes("from integration_webhook_events")) {
          return {
            rows: [
              {
                id: "webhook_1",
                integration_connection_id: "connection_1",
                event_type: "hospital.case.available",
                external_event_id: "event_1",
                received_at: "2026-06-30T10:00:00.000Z",
                payload_hash: "a".repeat(64),
                processing_status: "received",
                error_message: null,
                metadata_jsonb: { source: "hospital" },
              },
            ],
          };
        }
        if (text.includes("from integration_sync_runs")) {
          return {
            rows: [
              {
                id: "sync_1",
                integration_connection_id: "connection_1",
                sync_type: "hospital_cases",
                started_at: "2026-06-30T10:00:00.000Z",
                completed_at: "2026-06-30T10:01:00.000Z",
                status: "completed",
                records_processed: 3,
                records_failed: 0,
                error_summary: null,
                metadata_jsonb: { sourceSystem: "hospital_ehr" },
              },
            ],
          };
        }
        if (text.includes("from integration_service_accounts")) {
          return {
            rows: [
              {
                id: "account_1",
                integration_connection_id: "connection_1",
                name: "Hospital FHIR service account",
                external_client_id: "fhir-client",
                scope_jsonb: ["patient/*.read"],
                token_status: "active",
                last_rotated_at: "2026-06-30T10:00:00.000Z",
                status: "active",
                metadata_jsonb: { vendorName: "Demo Hospital EHR" },
              },
            ],
          };
        }
        if (text.includes("from external_identity_links")) {
          return {
            rows: [
              {
                id: "link_1",
                tenant_id: "tenant_1",
                user_id: "trainee_1",
                integration_connection_id: "connection_1",
                external_user_id: "hospital-user-1",
                external_identifier_type: "hospital_patient_hash",
                external_identifier_value: "hp-1",
                verified_at: "2026-06-30T10:00:00.000Z",
                status: "verified",
                metadata_jsonb: { sourceSystem: "hospital_ehr" },
              },
            ],
          };
        }
        if (text.includes("from data_sharing_agreements")) {
          return {
            rows: [
              {
                id: "agreement_1",
                tenant_id: "tenant_1",
                source_organisation_id: "hospital_org",
                target_organisation_id: "portfolio_org",
                agreement_type: "ehr_to_portfolio",
                allowed_data_categories_jsonb: ["deidentified_case_summary"],
                prohibited_data_categories_jsonb: ["patient_name"],
                effective_from: "2026-01-01",
                effective_to: null,
                status: "active",
                metadata_jsonb: { sourceSystem: "hospital_ehr" },
              },
            ],
          };
        }
        if (text.includes("from integration_connections")) {
          return {
            rows: [
              {
                id: "connection_idp_1",
                tenant_id: "tenant_1",
                organisation_id: "organisation_1",
                connection_type: "identity_provider",
                vendor_name: "Demo College OIDC",
                protocol: "oidc",
                base_url: "https://idp.example.invalid",
                status: "active",
                config_jsonb: { issuer: "https://idp.example.invalid" },
                created_by_user_id: "admin_1",
                metadata_jsonb: { sourceSystem: "demo_idp" },
              },
            ],
          };
        }
        return { rows: [] };
      },
    },
  };
});

vi.mock("@eportfolio/db", () => ({
  createPool: () => fakePool,
}));

describe("integration repository", () => {
  beforeEach(() => {
    queries.length = 0;
  });

  it("persists webhook events through integration_webhook_events", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      webhookEvents: [],
    });
    const event: WebhookEvent = {
      id: "webhook_1",
      integrationConnectionId: "connection_1",
      eventType: "hospital.case.available",
      externalEventId: "event_1",
      receivedAt: "2026-06-30T10:00:00.000Z",
      payloadHash: "a".repeat(64),
      processingStatus: "received",
      metadata: { source: "hospital" },
    };

    await repo.saveWebhookEvent(event);
    const events = await repo.listWebhookEvents({
      integrationConnectionId: "connection_1",
    });

    expect(
      queries.some((query) =>
        query.text.includes("insert into integration_webhook_events"),
      ),
    ).toBe(true);
    expect(events).toEqual([
      expect.objectContaining({
        integrationConnectionId: "connection_1",
        eventType: "hospital.case.available",
        externalEventId: "event_1",
      }),
    ]);
  });

  it("persists sync runs through integration_sync_runs", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      syncRuns: [],
    });
    const run: IntegrationSyncRun = {
      id: "sync_1",
      integrationConnectionId: "connection_1",
      syncType: "hospital_cases",
      startedAt: "2026-06-30T10:00:00.000Z",
      completedAt: "2026-06-30T10:01:00.000Z",
      status: "completed",
      recordsProcessed: 3,
      recordsFailed: 0,
      metadata: { sourceSystem: "hospital_ehr" },
    };

    await repo.saveSyncRun(run);
    const runs = await repo.listSyncRuns({
      integrationConnectionId: "connection_1",
    });

    expect(
      queries.some((query) =>
        query.text.includes("insert into integration_sync_runs"),
      ),
    ).toBe(true);
    expect(runs).toEqual([
      expect.objectContaining({
        integrationConnectionId: "connection_1",
        syncType: "hospital_cases",
        status: "completed",
        recordsProcessed: 3,
        recordsFailed: 0,
      }),
    ]);
  });

  it("persists service accounts through integration_service_accounts", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      serviceAccounts: [],
    });
    const account: IntegrationServiceAccount = {
      id: "account_1",
      integrationConnectionId: "connection_1",
      name: "Hospital FHIR service account",
      externalClientId: "fhir-client",
      scopes: ["patient/*.read"],
      tokenStatus: "active",
      lastRotatedAt: "2026-06-30T10:00:00.000Z",
      status: "active",
      metadata: { vendorName: "Demo Hospital EHR" },
    };

    await repo.saveServiceAccount(account);
    const accounts = await repo.listServiceAccounts({
      integrationConnectionId: "connection_1",
    });

    expect(
      queries.some((query) =>
        query.text.includes("insert into integration_service_accounts"),
      ),
    ).toBe(true);
    expect(accounts).toEqual([
      expect.objectContaining({
        integrationConnectionId: "connection_1",
        name: "Hospital FHIR service account",
        scopes: ["patient/*.read"],
        tokenStatus: "active",
        status: "active",
      }),
    ]);
  });

  it("persists external identity links through external_identity_links", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      externalIdentityLinks: [],
    });
    const link: ExternalIdentityLink = {
      id: "link_1",
      tenantId: "tenant_1",
      userId: "trainee_1",
      integrationConnectionId: "connection_1",
      externalUserId: "hospital-user-1",
      externalIdentifierType: "hospital_patient_hash",
      externalIdentifierValue: "hp-1",
      verifiedAt: "2026-06-30T10:00:00.000Z",
      status: "verified",
      metadata: { sourceSystem: "hospital_ehr" },
    };

    await repo.saveExternalIdentityLink(link);
    const links = await repo.listExternalIdentityLinks({
      tenantId: "tenant_1",
      userId: "trainee_1",
    });

    expect(
      queries.some((query) =>
        query.text.includes("insert into external_identity_links"),
      ),
    ).toBe(true);
    expect(links).toEqual([
      expect.objectContaining({
        tenantId: "tenant_1",
        userId: "trainee_1",
        externalUserId: "hospital-user-1",
        status: "verified",
      }),
    ]);
  });

  it("persists integration connections through integration_connections", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      integrationConnections: [],
    });
    const connection: IntegrationConnection = {
      id: "connection_idp_1",
      tenantId: "tenant_1",
      organisationId: "organisation_1",
      connectionType: "identity_provider",
      vendorName: "Demo College OIDC",
      protocol: "oidc",
      baseUrl: "https://idp.example.invalid",
      status: "active",
      config: { issuer: "https://idp.example.invalid" },
      createdByUserId: "admin_1",
      metadata: { sourceSystem: "demo_idp" },
    };

    await repo.saveIntegrationConnection(connection);
    const connections = await repo.listIntegrationConnections({
      tenantId: "tenant_1",
      connectionType: "identity_provider",
    });

    expect(
      queries.some((query) =>
        query.text.includes("insert into integration_connections"),
      ),
    ).toBe(true);
    expect(connections).toEqual([
      expect.objectContaining({
        tenantId: "tenant_1",
        connectionType: "identity_provider",
        vendorName: "Demo College OIDC",
        protocol: "oidc",
        status: "active",
      }),
    ]);
  });

  it("persists SMART launch sessions and FHIR source references", async () => {
    const { createIntegrationRepo, demoIntegrationIds } =
      await import("../repo/index.js");
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      integrationConnections: [],
      smartLaunchSessions: [],
      sourceResourceReferences: [],
    });
    const session: SmartLaunchSession = {
      id: "smart_launch_1",
      tenantId: "tenant_1",
      integrationConnectionId: demoIntegrationIds.smartConnectionId,
      portfolioId: "portfolio_1",
      userId: "trainee_1",
      launchContext: "launch-demo-case-1",
      issuer: "https://ehr.example.invalid",
      fhirBaseUrl: "https://fhir.example.invalid",
      clientId: "demo-smart-client",
      redirectUri: "https://portfolio.example.invalid/callback",
      scope: ["launch", "openid"],
      state: "state",
      codeChallenge: "challenge",
      authorizationUrl:
        "https://ehr.example.invalid/authorize?launch=launch-demo-case-1",
      status: "authorized",
      metadata: { authorizedAt: "2026-06-30T12:02:00.000Z" },
    };
    const reference: SourceResourceReference = {
      id: "source_reference_1",
      caseTransferRequestId: "transfer_1",
      resourceType: "FHIR_DocumentReference",
      externalResourceIdHash: "b".repeat(64),
      resourceVersion: "v1",
      resourceTimestamp: "2026-06-30T12:05:00.000Z",
      metadata: { provenanceResource: "Provenance/prov-demo-1" },
    };

    await repo.saveSmartLaunchSession(session);
    await repo.saveSourceResourceReference(reference);
    const state = await repo.listIntegrationState({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
    });

    expect(
      queries.some((query) =>
        query.text.includes("insert into integration_webhook_events"),
      ),
    ).toBe(true);
    expect(
      queries.some((query) =>
        query.text.includes("insert into source_resource_references"),
      ),
    ).toBe(true);
    expect(state.smartLaunchSessions).toEqual([
      expect.objectContaining({
        id: "smart_launch_1",
        launchContext: "launch-demo-case-1",
        status: "authorized",
      }),
    ]);
    expect(state.sourceResourceReferences).toEqual([
      expect.objectContaining({
        resourceType: "FHIR_DocumentReference",
        externalResourceIdHash: "b".repeat(64),
        resourceVersion: "v1",
      }),
    ]);
  });

  it("persists data sharing agreements through data_sharing_agreements", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      dataSharingAgreements: [],
    });
    const agreement: DataSharingAgreement = {
      id: "agreement_1",
      tenantId: "tenant_1",
      sourceOrganisationId: "hospital_org",
      targetOrganisationId: "portfolio_org",
      agreementType: "ehr_to_portfolio",
      allowedDataCategories: ["deidentified_case_summary"],
      prohibitedDataCategories: ["patient_name"],
      effectiveFrom: "2026-01-01",
      status: "active",
      metadata: { sourceSystem: "hospital_ehr" },
    };

    await repo.saveDataSharingAgreement(agreement);
    const agreements = await repo.listDataSharingAgreements({
      tenantId: "tenant_1",
    });

    expect(
      queries.some((query) =>
        query.text.includes("insert into data_sharing_agreements"),
      ),
    ).toBe(true);
    expect(agreements).toEqual([
      expect.objectContaining({
        tenantId: "tenant_1",
        agreementType: "ehr_to_portfolio",
        allowedDataCategories: ["deidentified_case_summary"],
        prohibitedDataCategories: ["patient_name"],
        status: "active",
      }),
    ]);
  });

  it("revokes imported cases linked to a disabled data sharing agreement", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const importedCase: ImportedCaseEvidence = {
      activity: {
        id: "activity_1",
        tenantId: "tenant_1",
        portfolioId: "portfolio_1",
        creatorUserId: "hospital_1",
        ownerUserId: "trainee_1",
        activityType: "case_log",
        title: "Imported de-identified case",
        body: { dataSharingAgreementId: "agreement_1" },
        visibility: "supervisor_visible",
        submissionStatus: "submitted",
        redactionStatus: "passed",
        tagIds: [],
        fileIds: [],
        curriculumNodeIds: [],
      },
      provenance: {
        targetResourceId: "activity_1",
        sourceSystem: "hospital_ehr",
        sourceReferenceHash: "hash_1",
      },
    };
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [importedCase],
    });

    const revokedCases = await repo.revokeImportedCasesForDataSharingAgreement({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      agreementId: "agreement_1",
      revokedAt: "2026-06-30T12:00:00.000Z",
      reason: "data_sharing_agreement_disabled",
    });

    expect(
      queries.some((query) => query.text.includes("update activities")),
    ).toBe(true);
    expect(revokedCases).toEqual([
      expect.objectContaining({
        activity: expect.objectContaining({
          body: expect.objectContaining({
            dataSharingAgreementStatus: "disabled",
            revokedAt: "2026-06-30T12:00:00.000Z",
            revocationReason: "data_sharing_agreement_disabled",
          }),
        }),
      }),
    ]);
  });

  it("derives safe runtime provenance records for imported activities", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const importedCase: ImportedCaseEvidence = {
      activity: {
        id: "activity_1",
        tenantId: "tenant_1",
        portfolioId: "portfolio_1",
        creatorUserId: "hospital_1",
        ownerUserId: "trainee_1",
        activityType: "case_log",
        title: "Imported de-identified case",
        body: {
          caseTransferRequestId: "transfer_1",
          dataSharingAgreementId: "agreement_1",
        },
        visibility: "supervisor_visible",
        submissionStatus: "submitted",
        redactionStatus: "passed",
        tagIds: [],
        fileIds: [],
        curriculumNodeIds: [],
      },
      provenance: {
        targetResourceId: "activity_1",
        sourceSystem: "hospital_ehr",
        sourceReferenceHash: "a".repeat(64),
      },
    };
    const repo = createIntegrationRepo({
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [importedCase],
    });

    const records = await repo.listProvenanceRecords({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      targetResourceId: "activity_1",
    });

    expect(records).toEqual([
      expect.objectContaining({
        targetResourceType: "activity",
        targetResourceId: "activity_1",
        sourceSystem: "hospital_ehr",
        sourceResourceType: "case",
        sourceReferenceHash: "a".repeat(64),
        activityType: "imported",
        provenance: expect.objectContaining({
          rawPatientIdentifiersStored: false,
          dataSharingAgreementId: "agreement_1",
        }),
      }),
    ]);
  });

  it("persists LMS attendance imports through teaching attendance and provenance tables", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const imported: LmsAttendanceImport = {
      session: {
        id: "session_1",
        tenantId: "tenant_1",
        programmeId: "programme_1",
        title: "Balint group teaching",
        sessionType: "department_teaching",
        scheduledStartAt: "2026-06-24T09:00:00.000Z",
        scheduledEndAt: "2026-06-24T10:30:00.000Z",
        location: "Education centre",
        sourceSystem: "demo_lms",
        sourceReferenceHash: "b".repeat(64),
      },
      attendance: {
        id: "attendance_1",
        teachingSessionId: "session_1",
        userId: "trainee_1",
        attendanceStatus: "attended",
        recordedByUserId: "admin_1",
        evidenceActivityId: "activity_1",
        status: "active",
        metadata: { sourceSystem: "demo_lms" },
      },
      activity: {
        id: "activity_1",
        tenantId: "tenant_1",
        portfolioId: "portfolio_1",
        creatorUserId: "admin_1",
        ownerUserId: "trainee_1",
        activityType: "teaching_attendance",
        title: "LMS teaching attendance",
        body: { teachingTitle: "Balint group teaching" },
        visibility: "supervisor_visible",
        submissionStatus: "submitted",
        redactionStatus: "passed",
        tagIds: [],
        fileIds: [],
        curriculumNodeIds: [],
      },
      provenance: {
        targetResourceId: "activity_1",
        sourceSystem: "demo_lms",
        sourceReferenceHash: "b".repeat(64),
      },
    };
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      lmsAttendanceImports: [],
    });

    await expect(repo.saveLmsAttendanceImport(imported)).resolves.toEqual(
      imported,
    );
    expect(
      queries.some((query) =>
        query.text.includes("insert into teaching_sessions"),
      ),
    ).toBe(true);
    expect(
      queries.some((query) =>
        query.text.includes("insert into teaching_attendance"),
      ),
    ).toBe(true);
    expect(
      queries.some((query) => query.text.includes("insert into activities")),
    ).toBe(true);
    expect(
      queries.some((query) =>
        query.text.includes("insert into provenance_records"),
      ),
    ).toBe(true);
  });

  it("persists HR placement imports through placements and provenance tables", async () => {
    const { createIntegrationRepo } = await import("../repo/index.js");
    const imported: HrPlacementImport = {
      placement: {
        id: "placement_1",
        portfolioId: "portfolio_1",
        organisationId: "organisation_1",
        programmeId: "programme_1",
        placementTitle: "General adult psychiatry placement",
        specialty: "General adult psychiatry",
        placementType: "hospital",
        startsOn: "2026-08-05",
        endsOn: "2027-02-03",
        ltftPercent: 100,
        supervisorUserId: "supervisor_1",
        educationalSupervisorUserId: "supervisor_1",
        status: "active",
        metadata: {
          sourceSystem: "demo_hr",
          dataSharingAgreementId: "agreement_1",
        },
      },
      provenance: {
        targetResourceId: "placement_1",
        sourceSystem: "demo_hr",
        sourceReferenceHash: "c".repeat(64),
      },
    };
    const repo = createIntegrationRepo({
      databaseUrl: "postgres://example/eportfolio",
      mcpInvocations: [],
      caseTransfers: [],
      importedCases: [],
      hrPlacementImports: [],
    });

    await expect(repo.saveHrPlacementImport(imported)).resolves.toEqual(
      imported,
    );
    expect(
      queries.some((query) => query.text.includes("insert into placements")),
    ).toBe(true);
    expect(
      queries.some((query) =>
        query.text.includes("insert into provenance_records"),
      ),
    ).toBe(true);
  });
});
