import { createHash, randomUUID } from "node:crypto";
import { createPool } from "@eportfolio/db";
import type {
  CaseTransferRequest,
  DataSharingAgreement,
  ExternalIdentityLink,
  HrPlacementImport,
  ImportedCaseEvidence,
  IntegrationConnection,
  IntegrationServiceAccount,
  IntegrationSyncRun,
  McpClient,
  LmsAttendanceImport,
  McpInvocation,
  McpToolDefinition,
  McpToolPermission,
  ProvenanceRecord,
  SmartLaunchSession,
  SourceResourceReference,
  WebhookEvent,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export const demoIntegrationIds = {
  mcpClientId: "10000000-0000-0000-0000-000000000014",
  mcpToolDefinitionId: "10000000-0000-0000-0000-000000000015",
  connectionId: "10000000-0000-0000-0000-000000000016",
  lmsConnectionId: "10000000-0000-0000-0000-000000000017",
  hrConnectionId: "10000000-0000-0000-0000-000000000018",
  identityProviderConnectionId: "10000000-0000-0000-0000-000000000019",
  smartConnectionId: "10000000-0000-0000-0000-000000000020",
} as const;

export function createIntegrationRepo(input: {
  mcpInvocations: McpInvocation[];
  mcpClients?: McpClient[];
  mcpToolDefinitions?: McpToolDefinition[];
  mcpToolPermissions?: McpToolPermission[];
  caseTransfers: CaseTransferRequest[];
  importedCases: ImportedCaseEvidence[];
  lmsAttendanceImports?: LmsAttendanceImport[];
  hrPlacementImports?: HrPlacementImport[];
  integrationConnections?: IntegrationConnection[];
  smartLaunchSessions?: SmartLaunchSession[];
  sourceResourceReferences?: SourceResourceReference[];
  dataSharingAgreements?: DataSharingAgreement[];
  externalIdentityLinks?: ExternalIdentityLink[];
  serviceAccounts?: IntegrationServiceAccount[];
  syncRuns?: IntegrationSyncRun[];
  webhookEvents?: WebhookEvent[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listIntegrationState(inputValue: {
      tenantId: string;
      portfolioId: string;
    }) {
      if (pool) {
        const state = await ignoreDbErrors(() =>
          selectIntegrationState(pool, inputValue),
        );
        if (state) return state;
      }

      return {
        importedCases: input.importedCases.filter(
          (item) => item.activity.portfolioId === inputValue.portfolioId,
        ),
        lmsAttendanceImports: (input.lmsAttendanceImports ?? []).filter(
          (item) => item.activity.portfolioId === inputValue.portfolioId,
        ),
        hrPlacementImports: (input.hrPlacementImports ?? []).filter(
          (item) => item.placement.portfolioId === inputValue.portfolioId,
        ),
        mcpInvocations: input.mcpInvocations,
        dataSharingAgreements: (input.dataSharingAgreements ?? []).filter(
          (agreement) => agreement.tenantId === inputValue.tenantId,
        ),
        integrationConnections: (input.integrationConnections ?? []).filter(
          (connection) => connection.tenantId === inputValue.tenantId,
        ),
        externalIdentityLinks: (input.externalIdentityLinks ?? []).filter(
          (link) => link.tenantId === inputValue.tenantId,
        ),
        serviceAccounts: (input.serviceAccounts ?? []).filter(
          (account) =>
            account.integrationConnectionId === demoIntegrationIds.connectionId,
        ),
        syncRuns: (input.syncRuns ?? []).sort((left, right) =>
          right.startedAt.localeCompare(left.startedAt),
        ),
        smartLaunchSessions: (input.smartLaunchSessions ?? [])
          .filter(
            (session) =>
              session.tenantId === inputValue.tenantId &&
              session.portfolioId === inputValue.portfolioId,
          )
          .sort((left, right) => right.id.localeCompare(left.id)),
        sourceResourceReferences: (input.sourceResourceReferences ?? []).filter(
          (reference) =>
            input.caseTransfers.some(
              (transfer) =>
                transfer.id === reference.caseTransferRequestId &&
                transfer.portfolio.id === inputValue.portfolioId,
            ),
        ),
      };
    },
    async listMcpManagementState(inputValue: { tenantId: string }) {
      if (pool) {
        const state = await ignoreDbErrors(() =>
          selectMcpManagementState(pool, inputValue),
        );
        if (state) return state;
      }

      return {
        clients: (input.mcpClients ?? []).filter(
          (client) => client.tenantId === inputValue.tenantId,
        ),
        tools: (input.mcpToolDefinitions ?? []).filter(
          (tool) => tool.tenantId === inputValue.tenantId,
        ),
        permissions: (input.mcpToolPermissions ?? []).filter(
          (permission) => permission.tenantId === inputValue.tenantId,
        ),
      };
    },
    async saveMcpClient(client: McpClient) {
      if (pool) {
        const saved = await ignoreDbErrors(() => upsertMcpClient(pool, client));
        if (saved) return saved;
      }

      const clients = input.mcpClients ?? (input.mcpClients = []);
      const existingIndex = clients.findIndex((item) => item.id === client.id);
      if (existingIndex >= 0) {
        clients[existingIndex] = client;
      } else {
        clients.unshift(client);
      }
      return client;
    },
    async saveMcpToolDefinition(tool: McpToolDefinition) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertMcpToolDefinition(pool, tool),
        );
        if (saved) return saved;
      }

      const tools = input.mcpToolDefinitions ?? (input.mcpToolDefinitions = []);
      const existingIndex = tools.findIndex((item) => item.id === tool.id);
      if (existingIndex >= 0) {
        tools[existingIndex] = tool;
      } else {
        tools.unshift(tool);
      }
      return tool;
    },
    async saveMcpToolPermission(permission: McpToolPermission) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertMcpToolPermission(pool, permission),
        );
        if (saved) return saved;
      }

      const permissions =
        input.mcpToolPermissions ?? (input.mcpToolPermissions = []);
      const existingIndex = permissions.findIndex(
        (item) => item.id === permission.id,
      );
      if (existingIndex >= 0) {
        permissions[existingIndex] = permission;
      } else {
        permissions.unshift(permission);
      }
      return permission;
    },
    async saveMcpInvocation(inputValue: {
      tenantId: string;
      userId: string;
      resourceType: string;
      resourceId: string;
      invocation: McpInvocation;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertMcpInvocation(pool, inputValue),
        );
        if (saved) return inputValue.invocation;
      }

      input.mcpInvocations.push(inputValue.invocation);
      return inputValue.invocation;
    },
    async saveImportedCase(inputValue: {
      transfer: CaseTransferRequest;
      imported: ImportedCaseEvidence;
      approvedByUserId: string;
      excludedIdentifiers: string[];
      caseDateBucket: string;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertImportedCase(pool, inputValue),
        );
        if (saved) return inputValue.imported;
      }

      input.caseTransfers.push(inputValue.transfer);
      input.importedCases.push(inputValue.imported);
      return inputValue.imported;
    },
    async saveImportedCaseReview(inputValue: {
      tenantId: string;
      portfolioId: string;
      imported: ImportedCaseEvidence;
    }) {
      if (pool) {
        await ignoreDbErrors(() => updateImportedCaseReview(pool, inputValue));
      }

      const existingIndex = input.importedCases.findIndex(
        (item) => item.activity.id === inputValue.imported.activity.id,
      );
      if (existingIndex >= 0) {
        input.importedCases[existingIndex] = inputValue.imported;
      }

      return inputValue.imported;
    },
    async saveCaseTransferRequest(inputValue: {
      transfer: CaseTransferRequest;
      requestedByUserId: string;
      integrationConnectionId?: string;
    }) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertCaseTransferRequest(pool, inputValue),
        );
        if (saved) return inputValue.transfer;
      }

      const existingIndex = input.caseTransfers.findIndex(
        (item) => item.id === inputValue.transfer.id,
      );
      if (existingIndex >= 0) {
        input.caseTransfers[existingIndex] = inputValue.transfer;
      } else {
        input.caseTransfers.unshift(inputValue.transfer);
      }
      return inputValue.transfer;
    },
    async saveLmsAttendanceImport(imported: LmsAttendanceImport) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertLmsAttendanceImport(pool, imported),
        );
        if (saved) return saved;
      }

      const imports =
        input.lmsAttendanceImports ?? (input.lmsAttendanceImports = []);
      imports.unshift(imported);
      return imported;
    },
    async saveHrPlacementImport(imported: HrPlacementImport) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertHrPlacementImport(pool, imported),
        );
        if (saved) return saved;
      }

      const imports =
        input.hrPlacementImports ?? (input.hrPlacementImports = []);
      imports.unshift(imported);
      return imported;
    },
    async revokeImportedCasesForDataSharingAgreement(inputValue: {
      tenantId: string;
      portfolioId: string;
      agreementId: string;
      revokedAt: string;
      reason: string;
    }) {
      if (pool) {
        await ignoreDbErrors(() =>
          updateImportedCasesForAgreementRevocation(pool, inputValue),
        );
      }

      const revokedCases = input.importedCases
        .filter(
          (item) =>
            item.activity.tenantId === inputValue.tenantId &&
            item.activity.portfolioId === inputValue.portfolioId &&
            item.activity.body.dataSharingAgreementId ===
              inputValue.agreementId,
        )
        .map((item) => ({
          ...item,
          activity: {
            ...item.activity,
            body: {
              ...item.activity.body,
              dataSharingAgreementStatus: "disabled",
              revokedAt: inputValue.revokedAt,
              revocationReason: inputValue.reason,
            },
          },
        }));

      for (const revokedCase of revokedCases) {
        const index = input.importedCases.findIndex(
          (item) => item.activity.id === revokedCase.activity.id,
        );
        if (index >= 0) input.importedCases[index] = revokedCase;
      }

      return revokedCases;
    },
    async listWebhookEvents(
      inputValue: { integrationConnectionId?: string } = {},
    ) {
      if (pool) {
        const events = await ignoreDbErrors(() =>
          selectWebhookEvents(pool, inputValue),
        );
        if (events) return events;
      }

      return (input.webhookEvents ?? [])
        .filter(
          (event) =>
            !inputValue.integrationConnectionId ||
            event.integrationConnectionId ===
              inputValue.integrationConnectionId,
        )
        .sort((left, right) => right.receivedAt.localeCompare(left.receivedAt));
    },
    async saveWebhookEvent(event: WebhookEvent) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertWebhookEvent(pool, event),
        );
        if (saved) return saved;
      }

      const existing = (input.webhookEvents ?? []).find(
        (item) =>
          item.integrationConnectionId === event.integrationConnectionId &&
          item.externalEventId === event.externalEventId,
      );
      const saved = existing
        ? { ...existing, processingStatus: "duplicate" as const }
        : event;
      if (!existing) input.webhookEvents?.unshift(saved);
      return saved;
    },
    async listExternalIdentityLinks(inputValue: {
      tenantId: string;
      userId?: string;
    }) {
      if (pool) {
        const links = await ignoreDbErrors(() =>
          selectExternalIdentityLinks(pool, inputValue),
        );
        if (links) return links;
      }

      return (input.externalIdentityLinks ?? []).filter(
        (link) =>
          link.tenantId === inputValue.tenantId &&
          (!inputValue.userId || link.userId === inputValue.userId),
      );
    },
    async saveExternalIdentityLink(link: ExternalIdentityLink) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertExternalIdentityLink(pool, link),
        );
        if (saved) return saved;
      }

      const links =
        input.externalIdentityLinks ?? (input.externalIdentityLinks = []);
      const existingIndex = links.findIndex((item) => item.id === link.id);
      if (existingIndex >= 0) {
        links[existingIndex] = link;
      } else {
        links.unshift(link);
      }
      return link;
    },
    async listIntegrationConnections(inputValue: {
      tenantId: string;
      connectionType?: IntegrationConnection["connectionType"];
    }) {
      if (pool) {
        const connections = await ignoreDbErrors(() =>
          selectIntegrationConnections(pool, inputValue),
        );
        if (connections) return connections;
      }

      return (input.integrationConnections ?? []).filter(
        (connection) =>
          connection.tenantId === inputValue.tenantId &&
          (!inputValue.connectionType ||
            connection.connectionType === inputValue.connectionType),
      );
    },
    async saveIntegrationConnection(connection: IntegrationConnection) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertIntegrationConnection(pool, connection),
        );
        if (saved) return saved;
      }

      const connections =
        input.integrationConnections ?? (input.integrationConnections = []);
      const existingIndex = connections.findIndex(
        (item) => item.id === connection.id,
      );
      if (existingIndex >= 0) {
        connections[existingIndex] = connection;
      } else {
        connections.unshift(connection);
      }
      return connection;
    },
    async saveSmartLaunchSession(session: SmartLaunchSession) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSmartLaunchSession(pool, session),
        );
        if (saved) return saved;
      }

      const sessions =
        input.smartLaunchSessions ?? (input.smartLaunchSessions = []);
      const existingIndex = sessions.findIndex(
        (item) => item.id === session.id,
      );
      if (existingIndex >= 0) {
        sessions[existingIndex] = session;
      } else {
        sessions.unshift(session);
      }
      return session;
    },
    async saveSourceResourceReference(reference: SourceResourceReference) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertSourceResourceReference(pool, reference),
        );
        if (saved) return saved;
      }

      const references =
        input.sourceResourceReferences ?? (input.sourceResourceReferences = []);
      const existingIndex = references.findIndex(
        (item) => item.id === reference.id,
      );
      if (existingIndex >= 0) {
        references[existingIndex] = reference;
      } else {
        references.unshift(reference);
      }
      return reference;
    },
    async listDataSharingAgreements(inputValue: { tenantId: string }) {
      if (pool) {
        const agreements = await ignoreDbErrors(() =>
          selectDataSharingAgreements(pool, inputValue),
        );
        if (agreements) return agreements;
      }

      return (input.dataSharingAgreements ?? []).filter(
        (agreement) => agreement.tenantId === inputValue.tenantId,
      );
    },
    async saveDataSharingAgreement(agreement: DataSharingAgreement) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertDataSharingAgreement(pool, agreement),
        );
        if (saved) return saved;
      }

      const agreements =
        input.dataSharingAgreements ?? (input.dataSharingAgreements = []);
      const existingIndex = agreements.findIndex(
        (item) => item.id === agreement.id,
      );
      if (existingIndex >= 0) {
        agreements[existingIndex] = agreement;
      } else {
        agreements.unshift(agreement);
      }
      return agreement;
    },
    async listServiceAccounts(
      inputValue: { integrationConnectionId?: string } = {},
    ) {
      if (pool) {
        const accounts = await ignoreDbErrors(() =>
          selectServiceAccounts(pool, inputValue),
        );
        if (accounts) return accounts;
      }

      return (input.serviceAccounts ?? []).filter(
        (account) =>
          !inputValue.integrationConnectionId ||
          account.integrationConnectionId ===
            inputValue.integrationConnectionId,
      );
    },
    async saveServiceAccount(account: IntegrationServiceAccount) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertServiceAccount(pool, account),
        );
        if (saved) return saved;
      }

      const accounts = input.serviceAccounts ?? (input.serviceAccounts = []);
      const existingIndex = accounts.findIndex(
        (item) => item.id === account.id,
      );
      if (existingIndex >= 0) {
        accounts[existingIndex] = account;
      } else {
        accounts.unshift(account);
      }
      return account;
    },
    async listSyncRuns(inputValue: { integrationConnectionId?: string } = {}) {
      if (pool) {
        const runs = await ignoreDbErrors(() =>
          selectSyncRuns(pool, inputValue),
        );
        if (runs) return runs;
      }

      return (input.syncRuns ?? [])
        .filter(
          (run) =>
            !inputValue.integrationConnectionId ||
            run.integrationConnectionId === inputValue.integrationConnectionId,
        )
        .sort((left, right) => right.startedAt.localeCompare(left.startedAt));
    },
    async saveSyncRun(run: IntegrationSyncRun) {
      if (pool) {
        const saved = await ignoreDbErrors(() => insertSyncRun(pool, run));
        if (saved) return saved;
      }

      const runs = input.syncRuns ?? (input.syncRuns = []);
      const existingIndex = runs.findIndex((item) => item.id === run.id);
      if (existingIndex >= 0) {
        runs[existingIndex] = run;
      } else {
        runs.unshift(run);
      }
      return run;
    },
    async listProvenanceRecords(inputValue: {
      tenantId: string;
      portfolioId?: string;
      targetResourceId?: string;
    }) {
      if (pool) {
        const records = await ignoreDbErrors(() =>
          selectProvenanceRecords(pool, inputValue),
        );
        if (records) return records;
      }

      return runtimeProvenanceRecords(input, inputValue);
    },
  };
}

async function selectIntegrationState(
  pool: QueryPool,
  input: { tenantId: string; portfolioId: string },
) {
  const [
    importedCases,
    lmsAttendanceImports,
    hrPlacementImports,
    mcpInvocations,
    integrationConnections,
    dataSharingAgreements,
    externalIdentityLinks,
    syncRuns,
    serviceAccounts,
    smartLaunchSessions,
    sourceResourceReferences,
  ] = await Promise.all([
    pool.query<ImportedCaseRow>(
      `
        select a.id, a.tenant_id, a.portfolio_id, a.creator_user_id, a.owner_user_id,
               a.activity_type, a.title, a.summary, a.body_jsonb, a.visibility,
               a.submission_status, a.metadata_jsonb, p.source_system,
               p.source_reference_hash
        from activities a
        join provenance_records p on p.target_resource_id = a.id
        where a.portfolio_id = $1 and p.target_resource_type = 'activity'
        order by p.recorded_at desc
      `,
      [input.portfolioId],
    ),
    pool.query<LmsAttendanceImportRow>(
      `
        select ts.id as session_id, ts.tenant_id, ts.programme_id, ts.title as session_title,
               ts.session_type, ts.scheduled_start_at, ts.scheduled_end_at,
               ts.location, ts.metadata_jsonb as session_metadata_jsonb,
               ta.id as attendance_id, ta.user_id, ta.attendance_status,
               ta.recorded_by_user_id, ta.evidence_activity_id, ta.status as attendance_row_status,
               ta.metadata_jsonb as attendance_metadata_jsonb,
               a.id as activity_id, a.portfolio_id, a.creator_user_id, a.owner_user_id,
               a.activity_type, a.title as activity_title, a.summary, a.body_jsonb,
               a.visibility, a.submission_status, a.metadata_jsonb as activity_metadata_jsonb,
               p.source_system, p.source_reference_hash
        from teaching_attendance ta
        join teaching_sessions ts on ts.id = ta.teaching_session_id
        join activities a on a.id = ta.evidence_activity_id
        left join provenance_records p
          on p.target_resource_id = a.id and p.target_resource_type = 'activity'
        where a.portfolio_id = $1 and a.activity_type = 'teaching_attendance'
        order by ts.scheduled_start_at desc
        limit 50
      `,
      [input.portfolioId],
    ),
    pool.query<HrPlacementImportRow>(
      `
        select p.id, p.portfolio_id, p.organisation_id, p.programme_id,
               p.placement_title, p.specialty, p.placement_type, p.starts_on,
               p.ends_on, p.ltft_percent, p.supervisor_user_id,
               p.educational_supervisor_user_id, p.status, p.metadata_jsonb,
               pr.source_system, pr.source_reference_hash
        from placements p
        left join provenance_records pr
          on pr.target_resource_id = p.id and pr.target_resource_type = 'placement'
        where p.portfolio_id = $1
          and p.metadata_jsonb->>'sourceSystem' = 'demo_hr'
        order by p.starts_on desc nulls last, p.created_at desc
        limit 50
      `,
      [input.portfolioId],
    ),
    pool.query<McpInvocationRow>(
      `
        select i.id, t.tool_name, i.status, a.id is not null as human_approval_required
        from mcp_tool_invocations i
        join mcp_tool_definitions t on t.id = i.mcp_tool_definition_id
        left join mcp_approval_requests a on a.mcp_tool_invocation_id = i.id
        where i.tenant_id = $1
        order by i.invoked_at desc
      `,
      [input.tenantId],
    ),
    pool.query<IntegrationConnectionRow>(
      `
        select id, tenant_id, organisation_id, connection_type, vendor_name,
               protocol, base_url, status, config_jsonb, created_by_user_id,
               metadata_jsonb
        from integration_connections
        where tenant_id = $1
        order by vendor_name asc
        limit 50
      `,
      [input.tenantId],
    ),
    pool.query<DataSharingAgreementRow>(
      `
        select id, tenant_id, source_organisation_id, target_organisation_id,
               agreement_type, allowed_data_categories_jsonb,
               prohibited_data_categories_jsonb, effective_from, effective_to,
               status, metadata_jsonb
        from data_sharing_agreements
        where tenant_id = $1
        order by effective_from desc
        limit 50
      `,
      [input.tenantId],
    ),
    pool.query<ExternalIdentityLinkRow>(
      `
        select id, tenant_id, user_id, integration_connection_id, external_user_id,
               external_identifier_type, external_identifier_value, verified_at,
               status, metadata_jsonb
        from external_identity_links
        where tenant_id = $1
        order by user_id asc
        limit 50
      `,
      [input.tenantId],
    ),
    pool.query<IntegrationSyncRunRow>(
      `
        select id, integration_connection_id, sync_type, started_at, completed_at,
               status, records_processed, records_failed, error_summary, metadata_jsonb
        from integration_sync_runs
        where integration_connection_id = any($1::uuid[])
        order by started_at desc
        limit 50
      `,
      [
        [
          demoIntegrationIds.connectionId,
          demoIntegrationIds.lmsConnectionId,
          demoIntegrationIds.hrConnectionId,
          demoIntegrationIds.identityProviderConnectionId,
          demoIntegrationIds.smartConnectionId,
        ],
      ],
    ),
    pool.query<IntegrationServiceAccountRow>(
      `
        select id, integration_connection_id, name, external_client_id,
               scope_jsonb, token_status, last_rotated_at, status, metadata_jsonb
        from integration_service_accounts
        where integration_connection_id = $1
        order by name asc
      `,
      [demoIntegrationIds.connectionId],
    ),
    pool.query<SmartLaunchSessionRow>(
      `
        select metadata_jsonb
        from integration_webhook_events
        where integration_connection_id = $1
          and event_type in ('smart.launch.started', 'smart.launch.authorized')
        order by received_at desc
        limit 50
      `,
      [demoIntegrationIds.smartConnectionId],
    ),
    pool.query<SourceResourceReferenceRow>(
      `
        select s.id, s.case_transfer_request_id, s.resource_type,
               s.external_resource_id_hash, s.resource_version,
               s.resource_timestamp, s.metadata_jsonb
        from source_resource_references s
        join case_transfer_requests c on c.id = s.case_transfer_request_id
        where c.portfolio_id = $1
        order by s.created_at desc
        limit 50
      `,
      [input.portfolioId],
    ),
  ]);

  return {
    importedCases: importedCases.rows.map(importedCaseFromRow),
    lmsAttendanceImports: lmsAttendanceImports.rows.map(
      lmsAttendanceImportFromRow,
    ),
    hrPlacementImports: hrPlacementImports.rows.map(hrPlacementImportFromRow),
    mcpInvocations: mcpInvocations.rows.map(mcpInvocationFromRow),
    integrationConnections: integrationConnections.rows.map(
      integrationConnectionFromRow,
    ),
    dataSharingAgreements: dataSharingAgreements.rows.map(
      dataSharingAgreementFromRow,
    ),
    externalIdentityLinks: externalIdentityLinks.rows.map(
      externalIdentityLinkFromRow,
    ),
    serviceAccounts: serviceAccounts.rows.map(integrationServiceAccountFromRow),
    syncRuns: syncRuns.rows.map(integrationSyncRunFromRow),
    smartLaunchSessions: dedupeSmartLaunchSessions(
      smartLaunchSessions.rows.flatMap(smartLaunchSessionFromRow),
    ),
    sourceResourceReferences: sourceResourceReferences.rows.map(
      sourceResourceReferenceFromRow,
    ),
  };
}

async function selectMcpManagementState(
  pool: QueryPool,
  input: { tenantId: string },
) {
  const [clients, tools, permissions] = await Promise.all([
    pool.query<McpClientRow>(
      `
        select id, tenant_id, name, client_type, owner_user_id, status,
               allowed_scopes_jsonb, metadata_jsonb
        from mcp_clients
        where tenant_id = $1
        order by name asc
        limit 50
      `,
      [input.tenantId],
    ),
    pool.query<McpToolDefinitionRow>(
      `
        select id, tenant_id, tool_name, description, input_schema_jsonb,
               output_schema_jsonb, risk_level, requires_human_approval,
               status, metadata_jsonb
        from mcp_tool_definitions
        where tenant_id = $1
        order by tool_name asc
        limit 50
      `,
      [input.tenantId],
    ),
    pool.query<McpToolPermissionRow>(
      `
        select id, tenant_id, mcp_client_id, mcp_tool_definition_id,
               permission_key, scope_type, scope_id, starts_at, ends_at,
               status, metadata_jsonb
        from mcp_tool_permissions
        where tenant_id = $1
        order by created_at desc
        limit 50
      `,
      [input.tenantId],
    ),
  ]);

  return {
    clients: clients.rows.map(mcpClientFromRow),
    tools: tools.rows.map(mcpToolDefinitionFromRow),
    permissions: permissions.rows.map(mcpToolPermissionFromRow),
  };
}

async function upsertMcpClient(pool: QueryPool, client: McpClient) {
  const result = await pool.query<McpClientRow>(
    `
      insert into mcp_clients (
        id, tenant_id, name, client_type, owner_user_id, status,
        allowed_scopes_jsonb, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb)
      on conflict (id) do update set
        name = excluded.name,
        client_type = excluded.client_type,
        owner_user_id = excluded.owner_user_id,
        status = excluded.status,
        allowed_scopes_jsonb = excluded.allowed_scopes_jsonb,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, tenant_id, name, client_type, owner_user_id, status,
                allowed_scopes_jsonb, metadata_jsonb
    `,
    [
      client.id,
      client.tenantId,
      client.name,
      client.clientType,
      client.ownerUserId ?? null,
      client.status,
      JSON.stringify(client.allowedScopes),
      JSON.stringify(client.metadata),
    ],
  );

  return mcpClientFromRow(result.rows[0]);
}

async function upsertMcpToolDefinition(
  pool: QueryPool,
  tool: McpToolDefinition,
) {
  const result = await pool.query<McpToolDefinitionRow>(
    `
      insert into mcp_tool_definitions (
        id, tenant_id, tool_name, description, input_schema_jsonb,
        output_schema_jsonb, risk_level, requires_human_approval,
        status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8, $9, $10::jsonb)
      on conflict (id) do update set
        tool_name = excluded.tool_name,
        description = excluded.description,
        input_schema_jsonb = excluded.input_schema_jsonb,
        output_schema_jsonb = excluded.output_schema_jsonb,
        risk_level = excluded.risk_level,
        requires_human_approval = excluded.requires_human_approval,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, tenant_id, tool_name, description, input_schema_jsonb,
                output_schema_jsonb, risk_level, requires_human_approval,
                status, metadata_jsonb
    `,
    [
      tool.id,
      tool.tenantId,
      tool.toolName,
      tool.description ?? null,
      JSON.stringify(tool.inputSchema),
      JSON.stringify(tool.outputSchema),
      tool.riskLevel,
      tool.requiresHumanApproval,
      tool.status,
      JSON.stringify(tool.metadata),
    ],
  );

  return mcpToolDefinitionFromRow(result.rows[0]);
}

async function upsertMcpToolPermission(
  pool: QueryPool,
  permission: McpToolPermission,
) {
  const result = await pool.query<McpToolPermissionRow>(
    `
      insert into mcp_tool_permissions (
        id, tenant_id, mcp_client_id, mcp_tool_definition_id, permission_key,
        scope_type, scope_id, starts_at, ends_at, status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8::timestamptz, $9::timestamptz, $10, $11::jsonb)
      on conflict (id) do update set
        permission_key = excluded.permission_key,
        scope_type = excluded.scope_type,
        scope_id = excluded.scope_id,
        starts_at = excluded.starts_at,
        ends_at = excluded.ends_at,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, tenant_id, mcp_client_id, mcp_tool_definition_id,
                permission_key, scope_type, scope_id, starts_at, ends_at,
                status, metadata_jsonb
    `,
    [
      permission.id,
      permission.tenantId,
      permission.mcpClientId,
      permission.mcpToolDefinitionId,
      permission.permissionKey,
      permission.scopeType,
      permission.scopeId,
      permission.startsAt ?? null,
      permission.endsAt ?? null,
      permission.status,
      JSON.stringify(permission.metadata),
    ],
  );

  return mcpToolPermissionFromRow(result.rows[0]);
}

async function insertMcpInvocation(
  pool: QueryPool,
  input: {
    tenantId: string;
    userId: string;
    resourceType: string;
    resourceId: string;
    invocation: McpInvocation;
  },
) {
  const sessionId = randomUUID();
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into mcp_sessions (id, tenant_id, mcp_client_id, user_id, session_context_jsonb)
        values ($1, $2, $3, $4, $5)
      `,
      [
        sessionId,
        input.tenantId,
        demoIntegrationIds.mcpClientId,
        input.userId,
        { resourceType: input.resourceType, resourceId: input.resourceId },
      ],
    );
    await pool.query(
      `
        insert into mcp_tool_invocations (
          id, tenant_id, mcp_session_id, mcp_tool_definition_id, invoked_by_user_id,
          input_hash, resource_type, resource_id, status, risk_level
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'high')
        on conflict (id) do nothing
      `,
      [
        input.invocation.id,
        input.tenantId,
        sessionId,
        demoIntegrationIds.mcpToolDefinitionId,
        input.userId,
        hashValue(
          `${input.resourceType}:${input.resourceId}:${input.invocation.toolId}`,
        ),
        input.resourceType,
        input.resourceId,
        input.invocation.status,
      ],
    );

    if (input.invocation.humanApprovalRequired) {
      await pool.query(
        `
          insert into mcp_approval_requests (
            tenant_id, mcp_tool_invocation_id, requested_by_user_id, approver_user_id, approval_status
          )
          values ($1, $2, $3, 'supervisor_1', 'pending')
        `,
        [input.tenantId, input.invocation.id, input.userId],
      );
    }

    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function ignoreDbErrors<T>(operation: () => Promise<T>) {
  try {
    return await operation();
  } catch {
    return undefined;
  }
}

function runtimeProvenanceRecords(
  input: {
    caseTransfers: CaseTransferRequest[];
    importedCases: ImportedCaseEvidence[];
    lmsAttendanceImports?: LmsAttendanceImport[];
    hrPlacementImports?: HrPlacementImport[];
    sourceResourceReferences?: SourceResourceReference[];
  },
  filter: { tenantId: string; portfolioId?: string; targetResourceId?: string },
): ProvenanceRecord[] {
  const now = new Date().toISOString();
  const records: ProvenanceRecord[] = [
    ...input.importedCases.map((item) =>
      provenanceRecord({
        tenantId: item.activity.tenantId,
        targetResourceType: "activity",
        targetResourceId: item.activity.id,
        sourceSystem: item.provenance.sourceSystem,
        sourceResourceType: "case",
        sourceReferenceHash: item.provenance.sourceReferenceHash,
        activityType: "imported",
        agentUserId: item.activity.creatorUserId,
        occurredAt: now,
        recordedAt: now,
        provenance: {
          caseTransferRequestId: item.activity.body.caseTransferRequestId,
          dataSharingAgreementId: item.activity.body.dataSharingAgreementId,
          rawPatientIdentifiersStored: false,
        },
      }),
    ),
    ...(input.lmsAttendanceImports ?? []).map((item) =>
      provenanceRecord({
        tenantId: item.activity.tenantId,
        targetResourceType: "activity",
        targetResourceId: item.activity.id,
        sourceSystem: item.provenance.sourceSystem,
        sourceResourceType: "teaching_session",
        sourceReferenceHash: item.provenance.sourceReferenceHash,
        activityType: "synced",
        agentUserId: item.activity.creatorUserId,
        occurredAt: item.session.scheduledStartAt,
        recordedAt: now,
        provenance: {
          teachingSessionId: item.session.id,
          attendanceId: item.attendance.id,
          dataSharingAgreementId: item.activity.body.dataSharingAgreementId,
        },
      }),
    ),
    ...(input.hrPlacementImports ?? []).map((item) =>
      provenanceRecord({
        tenantId: filter.tenantId,
        targetResourceType: "placement",
        targetResourceId: item.placement.id,
        sourceSystem: item.provenance.sourceSystem,
        sourceResourceType: "placement_assignment",
        sourceReferenceHash: item.provenance.sourceReferenceHash,
        activityType: "synced",
        agentUserId: item.placement.supervisorUserId,
        agentOrganisationId: item.placement.organisationId,
        occurredAt: item.placement.startsOn,
        recordedAt: now,
        provenance: {
          dataSharingAgreementId:
            item.placement.metadata.dataSharingAgreementId,
          rawPayrollIdentifiersStored: false,
        },
      }),
    ),
    ...(input.sourceResourceReferences ?? []).map((reference) =>
      provenanceRecord({
        tenantId: filter.tenantId,
        targetResourceType: "case_transfer_request",
        targetResourceId: reference.caseTransferRequestId,
        sourceSystem: "smart_on_fhir",
        sourceResourceType: reference.resourceType,
        sourceReferenceHash: reference.externalResourceIdHash,
        activityType: "attested",
        occurredAt: reference.resourceTimestamp ?? now,
        recordedAt: now,
        provenance: {
          ...reference.metadata,
          rawResourceIdStored: false,
        },
      }),
    ),
  ];

  const portfolioTransferIds = new Set(
    input.caseTransfers
      .filter(
        (transfer) =>
          !filter.portfolioId || transfer.portfolio.id === filter.portfolioId,
      )
      .map((transfer) => transfer.id),
  );

  return records
    .filter((record) => record.tenantId === filter.tenantId)
    .filter(
      (record) =>
        !filter.portfolioId ||
        input.importedCases.some(
          (item) =>
            item.activity.portfolioId === filter.portfolioId &&
            item.activity.id === record.targetResourceId,
        ) ||
        (input.lmsAttendanceImports ?? []).some(
          (item) =>
            item.activity.portfolioId === filter.portfolioId &&
            item.activity.id === record.targetResourceId,
        ) ||
        (input.hrPlacementImports ?? []).some(
          (item) =>
            item.placement.portfolioId === filter.portfolioId &&
            item.placement.id === record.targetResourceId,
        ) ||
        portfolioTransferIds.has(record.targetResourceId),
    )
    .filter(
      (record) =>
        !filter.targetResourceId ||
        record.targetResourceId === filter.targetResourceId,
    )
    .sort((left, right) => right.recordedAt.localeCompare(left.recordedAt));
}

function provenanceRecord(
  input: Omit<ProvenanceRecord, "id" | "metadata"> & {
    metadata?: Record<string, unknown>;
  },
): ProvenanceRecord {
  return {
    ...input,
    id: hashValue(
      `${input.targetResourceType}:${input.targetResourceId}:${input.sourceSystem}:${input.sourceReferenceHash}:${input.activityType}`,
    ).slice(0, 32),
    metadata: input.metadata ?? {},
  };
}

async function insertImportedCase(
  pool: QueryPool,
  input: {
    transfer: CaseTransferRequest;
    imported: ImportedCaseEvidence;
    approvedByUserId: string;
    excludedIdentifiers: string[];
    caseDateBucket: string;
  },
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into case_transfer_requests (
          id, tenant_id, portfolio_id, trainee_user_id, integration_connection_id,
          source_system, source_case_reference_hash, requested_by_user_id, status
        )
        values ($1, $2, $3, $4, $5, $6, $7, 'hospital_1', 'imported')
        on conflict (id) do nothing
      `,
      [
        input.transfer.id,
        input.transfer.portfolio.tenantId,
        input.transfer.portfolio.id,
        input.transfer.portfolio.ownerUserId,
        demoIntegrationIds.connectionId,
        input.transfer.sourceSystem,
        input.transfer.sourceCaseReferenceHash,
      ],
    );
    await pool.query(
      `
        insert into source_resource_references (
          case_transfer_request_id, resource_type, external_resource_id_hash
        )
        values ($1, 'case', $2)
      `,
      [input.transfer.id, input.transfer.sourceCaseReferenceHash],
    );
    await pool.query(
      `
        insert into deidentified_case_summaries (
          case_transfer_request_id, portfolio_id, case_date_bucket, educational_summary,
          excluded_identifiers_jsonb, redaction_status, approved_by_user_id, approved_at
        )
        values ($1, $2, $3, $4, $5, 'passed', $6, now())
      `,
      [
        input.transfer.id,
        input.transfer.portfolio.id,
        input.caseDateBucket,
        input.imported.activity.summary ?? "",
        JSON.stringify(input.excludedIdentifiers),
        input.approvedByUserId,
      ],
    );
    await pool.query(
      `
        insert into case_transfer_approvals (
          case_transfer_request_id, approver_user_id, approver_role, decision
        )
        values ($1, $2, 'educational_supervisor', 'approved')
      `,
      [input.transfer.id, input.approvedByUserId],
    );
    await pool.query(
      `
        insert into activities (
          id, tenant_id, portfolio_id, creator_user_id, owner_user_id, activity_type,
          title, summary, body_jsonb, visibility, submission_status, source_type,
          source_system, source_reference, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'ehr', $12, $13, $14)
        on conflict (id) do nothing
      `,
      [
        input.imported.activity.id,
        input.imported.activity.tenantId,
        input.imported.activity.portfolioId,
        input.imported.activity.creatorUserId,
        input.imported.activity.ownerUserId,
        input.imported.activity.activityType,
        input.imported.activity.title,
        input.imported.activity.summary ?? null,
        input.imported.activity.body,
        input.imported.activity.visibility,
        input.imported.activity.submissionStatus,
        input.transfer.sourceSystem,
        input.transfer.sourceCaseReferenceHash,
        {
          tagIds: input.imported.activity.tagIds,
          fileIds: input.imported.activity.fileIds,
          curriculumNodeIds: input.imported.activity.curriculumNodeIds,
        },
      ],
    );
    await pool.query(
      `
        insert into provenance_records (
          tenant_id, target_resource_type, target_resource_id, source_system,
          source_resource_type, source_reference_hash, activity_type,
          agent_user_id, occurred_at, provenance_jsonb
        )
        values ($1, 'activity', $2, $3, 'case', $4, 'imported', 'hospital_1', now(), $5)
      `,
      [
        input.imported.activity.tenantId,
        input.imported.activity.id,
        input.imported.provenance.sourceSystem,
        input.imported.provenance.sourceReferenceHash,
        { caseTransferRequestId: input.transfer.id },
      ],
    );
    await pool.query("commit");
    return true;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertCaseTransferRequest(
  pool: QueryPool,
  input: {
    transfer: CaseTransferRequest;
    requestedByUserId: string;
    integrationConnectionId?: string;
  },
) {
  await pool.query(
    `
      insert into case_transfer_requests (
        id, tenant_id, portfolio_id, trainee_user_id, integration_connection_id,
        source_system, source_case_reference_hash, requested_by_user_id, status
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      on conflict (id) do update set
        status = excluded.status,
        updated_at = now()
    `,
    [
      input.transfer.id,
      input.transfer.portfolio.tenantId,
      input.transfer.portfolio.id,
      input.transfer.portfolio.ownerUserId,
      input.integrationConnectionId ?? demoIntegrationIds.connectionId,
      input.transfer.sourceSystem,
      input.transfer.sourceCaseReferenceHash,
      input.requestedByUserId,
      input.transfer.status,
    ],
  );
  return true;
}

async function insertSourceResourceReference(
  pool: QueryPool,
  reference: SourceResourceReference,
) {
  const result = await pool.query<SourceResourceReferenceRow>(
    `
      insert into source_resource_references (
        id, case_transfer_request_id, resource_type, external_resource_id_hash,
        resource_version, resource_timestamp, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7)
      on conflict (id) do update set
        resource_type = excluded.resource_type,
        external_resource_id_hash = excluded.external_resource_id_hash,
        resource_version = excluded.resource_version,
        resource_timestamp = excluded.resource_timestamp,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, case_transfer_request_id, resource_type,
                external_resource_id_hash, resource_version,
                resource_timestamp, metadata_jsonb
    `,
    [
      reference.id,
      reference.caseTransferRequestId,
      reference.resourceType,
      reference.externalResourceIdHash,
      reference.resourceVersion ?? null,
      reference.resourceTimestamp ?? null,
      reference.metadata,
    ],
  );

  return sourceResourceReferenceFromRow(result.rows[0]);
}

async function insertLmsAttendanceImport(
  pool: QueryPool,
  imported: LmsAttendanceImport,
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into teaching_sessions (
          id, tenant_id, programme_id, title, session_type, scheduled_start_at,
          scheduled_end_at, location, status, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, 'active', $9)
        on conflict (id) do update set
          title = excluded.title,
          session_type = excluded.session_type,
          scheduled_start_at = excluded.scheduled_start_at,
          scheduled_end_at = excluded.scheduled_end_at,
          location = excluded.location,
          metadata_jsonb = excluded.metadata_jsonb,
          updated_at = now()
      `,
      [
        imported.session.id,
        imported.session.tenantId,
        imported.session.programmeId,
        imported.session.title,
        imported.session.sessionType,
        imported.session.scheduledStartAt,
        imported.session.scheduledEndAt,
        imported.session.location ?? null,
        {
          sourceSystem: imported.session.sourceSystem,
          sourceReferenceHash: imported.session.sourceReferenceHash,
        },
      ],
    );
    await pool.query(
      `
        insert into activities (
          id, tenant_id, portfolio_id, creator_user_id, owner_user_id, activity_type,
          title, summary, body_jsonb, visibility, submission_status, source_type,
          source_system, source_reference, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'lms', $12, $13, $14)
        on conflict (id) do nothing
      `,
      [
        imported.activity.id,
        imported.activity.tenantId,
        imported.activity.portfolioId,
        imported.activity.creatorUserId,
        imported.activity.ownerUserId,
        imported.activity.activityType,
        imported.activity.title,
        imported.activity.summary ?? null,
        imported.activity.body,
        imported.activity.visibility,
        imported.activity.submissionStatus,
        imported.provenance.sourceSystem,
        imported.provenance.sourceReferenceHash,
        {
          tagIds: imported.activity.tagIds,
          fileIds: imported.activity.fileIds,
          curriculumNodeIds: imported.activity.curriculumNodeIds,
        },
      ],
    );
    await pool.query(
      `
        insert into teaching_attendance (
          id, teaching_session_id, user_id, attendance_status, recorded_by_user_id,
          evidence_activity_id, status, metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8)
        on conflict (teaching_session_id, user_id) do update set
          attendance_status = excluded.attendance_status,
          recorded_by_user_id = excluded.recorded_by_user_id,
          evidence_activity_id = excluded.evidence_activity_id,
          status = excluded.status,
          metadata_jsonb = excluded.metadata_jsonb,
          updated_at = now()
      `,
      [
        imported.attendance.id,
        imported.attendance.teachingSessionId,
        imported.attendance.userId,
        imported.attendance.attendanceStatus,
        imported.attendance.recordedByUserId ?? null,
        imported.attendance.evidenceActivityId,
        imported.attendance.status,
        imported.attendance.metadata,
      ],
    );
    await pool.query(
      `
        insert into provenance_records (
          tenant_id, target_resource_type, target_resource_id, source_system,
          source_resource_type, source_reference_hash, activity_type,
          agent_user_id, occurred_at, provenance_jsonb
        )
        values ($1, 'activity', $2, $3, 'lms_teaching_session', $4, 'imported', $5, now(), $6)
      `,
      [
        imported.activity.tenantId,
        imported.activity.id,
        imported.provenance.sourceSystem,
        imported.provenance.sourceReferenceHash,
        imported.activity.creatorUserId,
        {
          teachingSessionId: imported.session.id,
          attendanceId: imported.attendance.id,
        },
      ],
    );
    await pool.query("commit");
    return imported;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function insertHrPlacementImport(
  pool: QueryPool,
  imported: HrPlacementImport,
) {
  await pool.query("begin");
  try {
    await pool.query(
      `
        insert into placements (
          id, portfolio_id, organisation_id, programme_id, placement_title,
          specialty, placement_type, starts_on, ends_on, ltft_percent,
          supervisor_user_id, educational_supervisor_user_id, status,
          metadata_jsonb
        )
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        on conflict (id) do update set
          organisation_id = excluded.organisation_id,
          programme_id = excluded.programme_id,
          placement_title = excluded.placement_title,
          specialty = excluded.specialty,
          placement_type = excluded.placement_type,
          starts_on = excluded.starts_on,
          ends_on = excluded.ends_on,
          ltft_percent = excluded.ltft_percent,
          supervisor_user_id = excluded.supervisor_user_id,
          educational_supervisor_user_id = excluded.educational_supervisor_user_id,
          status = excluded.status,
          metadata_jsonb = excluded.metadata_jsonb,
          updated_at = now()
      `,
      [
        imported.placement.id,
        imported.placement.portfolioId,
        imported.placement.organisationId ?? null,
        imported.placement.programmeId ?? null,
        imported.placement.placementTitle,
        imported.placement.specialty ?? null,
        imported.placement.placementType,
        imported.placement.startsOn,
        imported.placement.endsOn ?? null,
        imported.placement.ltftPercent,
        imported.placement.supervisorUserId ?? null,
        imported.placement.educationalSupervisorUserId ?? null,
        imported.placement.status,
        imported.placement.metadata,
      ],
    );
    await pool.query(
      `
        insert into provenance_records (
          tenant_id, target_resource_type, target_resource_id, source_system,
          source_resource_type, source_reference_hash, activity_type,
          agent_user_id, occurred_at, provenance_jsonb
        )
        select p.tenant_id, 'placement', $1, $2, 'hr_placement', $3, 'imported',
               'admin_1', now(), $4
        from portfolios p
        where p.id = $5
      `,
      [
        imported.placement.id,
        imported.provenance.sourceSystem,
        imported.provenance.sourceReferenceHash,
        {
          placementTitle: imported.placement.placementTitle,
          startsOn: imported.placement.startsOn,
          endsOn: imported.placement.endsOn,
        },
        imported.placement.portfolioId,
      ],
    );
    await pool.query("commit");
    return imported;
  } catch (error) {
    await pool.query("rollback");
    throw error;
  }
}

async function updateImportedCasesForAgreementRevocation(
  pool: QueryPool,
  input: {
    tenantId: string;
    portfolioId: string;
    agreementId: string;
    revokedAt: string;
    reason: string;
  },
) {
  await pool.query(
    `
      update activities
      set body_jsonb = body_jsonb || jsonb_build_object(
        'dataSharingAgreementStatus', 'disabled',
        'revokedAt', $4::text,
        'revocationReason', $5::text
      ),
      updated_at = now()
      where tenant_id = $1
        and portfolio_id = $2
        and body_jsonb->>'dataSharingAgreementId' = $3
    `,
    [
      input.tenantId,
      input.portfolioId,
      input.agreementId,
      input.revokedAt,
      input.reason,
    ],
  );
}

async function updateImportedCaseReview(
  pool: QueryPool,
  input: {
    tenantId: string;
    portfolioId: string;
    imported: ImportedCaseEvidence;
  },
) {
  await pool.query(
    `
      update activities
      set body_jsonb = $4::jsonb,
          updated_at = now()
      where tenant_id = $1
        and portfolio_id = $2
        and id = $3
    `,
    [
      input.tenantId,
      input.portfolioId,
      input.imported.activity.id,
      JSON.stringify(input.imported.activity.body),
    ],
  );
}

async function selectWebhookEvents(
  pool: QueryPool,
  input: { integrationConnectionId?: string },
) {
  const result = await pool.query<WebhookEventRow>(
    `
      select id, integration_connection_id, event_type, external_event_id,
             received_at, payload_hash, processing_status, error_message,
             metadata_jsonb
      from integration_webhook_events
      where ($1::uuid is null or integration_connection_id = $1::uuid)
      order by received_at desc
      limit 50
    `,
    [input.integrationConnectionId ?? null],
  );

  return result.rows.map(webhookEventFromRow);
}

async function selectSyncRuns(
  pool: QueryPool,
  input: { integrationConnectionId?: string },
) {
  const result = await pool.query<IntegrationSyncRunRow>(
    `
      select id, integration_connection_id, sync_type, started_at, completed_at,
             status, records_processed, records_failed, error_summary, metadata_jsonb
      from integration_sync_runs
      where ($1::uuid is null or integration_connection_id = $1::uuid)
      order by started_at desc
      limit 50
    `,
    [input.integrationConnectionId ?? null],
  );

  return result.rows.map(integrationSyncRunFromRow);
}

async function selectServiceAccounts(
  pool: QueryPool,
  input: { integrationConnectionId?: string },
) {
  const result = await pool.query<IntegrationServiceAccountRow>(
    `
      select id, integration_connection_id, name, external_client_id,
             scope_jsonb, token_status, last_rotated_at, status, metadata_jsonb
      from integration_service_accounts
      where ($1::uuid is null or integration_connection_id = $1::uuid)
      order by name asc
      limit 50
    `,
    [input.integrationConnectionId ?? null],
  );

  return result.rows.map(integrationServiceAccountFromRow);
}

async function selectIntegrationConnections(
  pool: QueryPool,
  input: {
    tenantId: string;
    connectionType?: IntegrationConnection["connectionType"];
  },
) {
  const result = await pool.query<IntegrationConnectionRow>(
    `
      select id, tenant_id, organisation_id, connection_type, vendor_name,
             protocol, base_url, status, config_jsonb, created_by_user_id,
             metadata_jsonb
      from integration_connections
      where tenant_id = $1 and ($2::text is null or connection_type = $2)
      order by vendor_name asc
      limit 50
    `,
    [input.tenantId, input.connectionType ?? null],
  );

  return result.rows.map(integrationConnectionFromRow);
}

async function selectExternalIdentityLinks(
  pool: QueryPool,
  input: { tenantId: string; userId?: string },
) {
  const result = await pool.query<ExternalIdentityLinkRow>(
    `
      select id, tenant_id, user_id, integration_connection_id, external_user_id,
             external_identifier_type, external_identifier_value, verified_at,
             status, metadata_jsonb
      from external_identity_links
      where tenant_id = $1 and ($2::text is null or user_id = $2)
      order by user_id asc
      limit 50
    `,
    [input.tenantId, input.userId ?? null],
  );

  return result.rows.map(externalIdentityLinkFromRow);
}

async function selectDataSharingAgreements(
  pool: QueryPool,
  input: { tenantId: string },
) {
  const result = await pool.query<DataSharingAgreementRow>(
    `
      select id, tenant_id, source_organisation_id, target_organisation_id,
             agreement_type, allowed_data_categories_jsonb,
             prohibited_data_categories_jsonb, effective_from, effective_to,
             status, metadata_jsonb
      from data_sharing_agreements
      where tenant_id = $1
      order by effective_from desc
      limit 50
    `,
    [input.tenantId],
  );

  return result.rows.map(dataSharingAgreementFromRow);
}

async function selectProvenanceRecords(
  pool: QueryPool,
  input: {
    tenantId: string;
    portfolioId?: string;
    targetResourceId?: string;
  },
) {
  const result = await pool.query<ProvenanceRecordRow>(
    `
      select p.id, p.tenant_id, p.target_resource_type, p.target_resource_id,
             p.source_system, p.source_resource_type, p.source_reference_hash,
             p.activity_type, p.agent_user_id, p.agent_organisation_id,
             p.occurred_at, p.recorded_at, p.provenance_jsonb,
             p.metadata_jsonb
      from provenance_records p
      left join activities a
        on p.target_resource_type = 'activity' and a.id = p.target_resource_id
      left join placements pl
        on p.target_resource_type = 'placement' and pl.id = p.target_resource_id
      where p.tenant_id = $1
        and ($2::uuid is null or a.portfolio_id = $2::uuid or pl.portfolio_id = $2::uuid)
        and ($3::uuid is null or p.target_resource_id = $3::uuid)
      order by p.recorded_at desc
      limit 100
    `,
    [input.tenantId, input.portfolioId ?? null, input.targetResourceId ?? null],
  );

  return result.rows.map(provenanceRecordFromRow);
}

async function insertDataSharingAgreement(
  pool: QueryPool,
  agreement: DataSharingAgreement,
) {
  const result = await pool.query<DataSharingAgreementRow>(
    `
      insert into data_sharing_agreements (
        id, tenant_id, source_organisation_id, target_organisation_id,
        agreement_type, allowed_data_categories_jsonb,
        prohibited_data_categories_jsonb, effective_from, effective_to,
        status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      on conflict (id) do update set
        source_organisation_id = excluded.source_organisation_id,
        target_organisation_id = excluded.target_organisation_id,
        allowed_data_categories_jsonb = excluded.allowed_data_categories_jsonb,
        prohibited_data_categories_jsonb = excluded.prohibited_data_categories_jsonb,
        effective_to = excluded.effective_to,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, tenant_id, source_organisation_id, target_organisation_id,
                agreement_type, allowed_data_categories_jsonb,
                prohibited_data_categories_jsonb, effective_from, effective_to,
                status, metadata_jsonb
    `,
    [
      agreement.id,
      agreement.tenantId,
      agreement.sourceOrganisationId ?? null,
      agreement.targetOrganisationId ?? null,
      agreement.agreementType,
      agreement.allowedDataCategories,
      agreement.prohibitedDataCategories,
      agreement.effectiveFrom,
      agreement.effectiveTo ?? null,
      agreement.status,
      agreement.metadata,
    ],
  );

  return dataSharingAgreementFromRow(result.rows[0]);
}

async function insertExternalIdentityLink(
  pool: QueryPool,
  link: ExternalIdentityLink,
) {
  const result = await pool.query<ExternalIdentityLinkRow>(
    `
      insert into external_identity_links (
        id, tenant_id, user_id, integration_connection_id, external_user_id,
        external_identifier_type, external_identifier_value, verified_at,
        status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      on conflict (id) do update set
        external_user_id = excluded.external_user_id,
        external_identifier_type = excluded.external_identifier_type,
        external_identifier_value = excluded.external_identifier_value,
        verified_at = excluded.verified_at,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, tenant_id, user_id, integration_connection_id, external_user_id,
                external_identifier_type, external_identifier_value, verified_at,
                status, metadata_jsonb
    `,
    [
      link.id,
      link.tenantId,
      link.userId,
      link.integrationConnectionId,
      link.externalUserId,
      link.externalIdentifierType ?? null,
      link.externalIdentifierValue ?? null,
      link.verifiedAt ?? null,
      link.status,
      link.metadata,
    ],
  );

  return externalIdentityLinkFromRow(result.rows[0]);
}

async function insertIntegrationConnection(
  pool: QueryPool,
  connection: IntegrationConnection,
) {
  const result = await pool.query<IntegrationConnectionRow>(
    `
      insert into integration_connections (
        id, tenant_id, organisation_id, connection_type, vendor_name,
        protocol, base_url, status, config_jsonb, created_by_user_id,
        metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      on conflict (id) do update set
        organisation_id = excluded.organisation_id,
        connection_type = excluded.connection_type,
        vendor_name = excluded.vendor_name,
        protocol = excluded.protocol,
        base_url = excluded.base_url,
        status = excluded.status,
        config_jsonb = excluded.config_jsonb,
        created_by_user_id = excluded.created_by_user_id,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, tenant_id, organisation_id, connection_type, vendor_name,
                protocol, base_url, status, config_jsonb, created_by_user_id,
                metadata_jsonb
    `,
    [
      connection.id,
      connection.tenantId,
      connection.organisationId ?? null,
      connection.connectionType,
      connection.vendorName,
      connection.protocol,
      connection.baseUrl ?? null,
      connection.status,
      connection.config,
      connection.createdByUserId ?? null,
      connection.metadata,
    ],
  );

  return integrationConnectionFromRow(result.rows[0]);
}

async function insertServiceAccount(
  pool: QueryPool,
  account: IntegrationServiceAccount,
) {
  const result = await pool.query<IntegrationServiceAccountRow>(
    `
      insert into integration_service_accounts (
        id, integration_connection_id, name, external_client_id, scope_jsonb,
        token_status, last_rotated_at, status, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      on conflict (id) do update set
        name = excluded.name,
        external_client_id = excluded.external_client_id,
        scope_jsonb = excluded.scope_jsonb,
        token_status = excluded.token_status,
        last_rotated_at = excluded.last_rotated_at,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, integration_connection_id, name, external_client_id,
                scope_jsonb, token_status, last_rotated_at, status, metadata_jsonb
    `,
    [
      account.id,
      account.integrationConnectionId,
      account.name,
      account.externalClientId ?? null,
      account.scopes,
      account.tokenStatus,
      account.lastRotatedAt ?? null,
      account.status,
      account.metadata,
    ],
  );

  return integrationServiceAccountFromRow(result.rows[0]);
}

async function insertSyncRun(pool: QueryPool, run: IntegrationSyncRun) {
  const result = await pool.query<IntegrationSyncRunRow>(
    `
      insert into integration_sync_runs (
        id, integration_connection_id, sync_type, started_at, completed_at,
        status, records_processed, records_failed, error_summary, metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      on conflict (id) do update set
        completed_at = excluded.completed_at,
        status = excluded.status,
        records_processed = excluded.records_processed,
        records_failed = excluded.records_failed,
        error_summary = excluded.error_summary,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
      returning id, integration_connection_id, sync_type, started_at, completed_at,
                status, records_processed, records_failed, error_summary, metadata_jsonb
    `,
    [
      run.id,
      run.integrationConnectionId,
      run.syncType,
      run.startedAt,
      run.completedAt ?? null,
      run.status,
      run.recordsProcessed,
      run.recordsFailed,
      run.errorSummary ?? null,
      run.metadata,
    ],
  );

  return integrationSyncRunFromRow(result.rows[0]);
}

async function insertSmartLaunchSession(
  pool: QueryPool,
  session: SmartLaunchSession,
) {
  const eventType =
    session.status === "authorized"
      ? "smart.launch.authorized"
      : "smart.launch.started";
  const event: WebhookEvent = {
    id: randomUUID(),
    integrationConnectionId: session.integrationConnectionId,
    eventType,
    externalEventId: `${session.id}:${session.status}`,
    receivedAt:
      typeof session.metadata.authorizedAt === "string"
        ? session.metadata.authorizedAt
        : new Date().toISOString(),
    payloadHash: hashValue(`${session.id}:${session.status}`),
    processingStatus: "processed",
    metadata: { session },
  };

  await insertWebhookEvent(pool, event);
  return session;
}

async function insertWebhookEvent(pool: QueryPool, event: WebhookEvent) {
  const result = await pool.query<WebhookEventRow>(
    `
      insert into integration_webhook_events (
        id, integration_connection_id, event_type, external_event_id,
        received_at, payload_hash, processing_status, error_message,
        metadata_jsonb
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      on conflict (integration_connection_id, external_event_id) do update set
        processing_status = 'duplicate',
        updated_at = now()
      returning id, integration_connection_id, event_type, external_event_id,
                received_at, payload_hash, processing_status, error_message,
                metadata_jsonb
    `,
    [
      event.id,
      event.integrationConnectionId,
      event.eventType,
      event.externalEventId,
      event.receivedAt,
      event.payloadHash,
      event.processingStatus,
      event.errorMessage ?? null,
      event.metadata,
    ],
  );

  return webhookEventFromRow(result.rows[0]);
}

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

type ImportedCaseRow = {
  id: string;
  tenant_id: string;
  portfolio_id: string;
  creator_user_id: string;
  owner_user_id: string;
  activity_type: string;
  title: string;
  summary: string | null;
  body_jsonb: Record<string, unknown>;
  visibility: ImportedCaseEvidence["activity"]["visibility"];
  submission_status: ImportedCaseEvidence["activity"]["submissionStatus"];
  metadata_jsonb: Record<string, unknown> | null;
  source_system: string;
  source_reference_hash: string;
};

type LmsAttendanceImportRow = {
  session_id: string;
  tenant_id: string;
  programme_id: string;
  session_title: string;
  session_type: string;
  scheduled_start_at: string | Date;
  scheduled_end_at: string | Date;
  location: string | null;
  session_metadata_jsonb: Record<string, unknown> | null;
  attendance_id: string;
  user_id: string;
  attendance_status: string;
  recorded_by_user_id: string | null;
  evidence_activity_id: string;
  attendance_row_status: string;
  attendance_metadata_jsonb: Record<string, unknown> | null;
  activity_id: string;
  portfolio_id: string;
  creator_user_id: string;
  owner_user_id: string;
  activity_type: string;
  activity_title: string;
  summary: string | null;
  body_jsonb: Record<string, unknown>;
  visibility: LmsAttendanceImport["activity"]["visibility"];
  submission_status: LmsAttendanceImport["activity"]["submissionStatus"];
  activity_metadata_jsonb: Record<string, unknown> | null;
  source_system: string | null;
  source_reference_hash: string | null;
};

type HrPlacementImportRow = {
  id: string;
  portfolio_id: string;
  organisation_id: string | null;
  programme_id: string | null;
  placement_title: string;
  specialty: string | null;
  placement_type: string;
  starts_on: string | Date | null;
  ends_on: string | Date | null;
  ltft_percent: number;
  supervisor_user_id: string | null;
  educational_supervisor_user_id: string | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
  source_system: string | null;
  source_reference_hash: string | null;
};

type McpInvocationRow = {
  id: string;
  tool_name: string;
  status: McpInvocation["status"];
  human_approval_required: boolean;
};

type McpClientRow = {
  id: string;
  tenant_id: string;
  name: string;
  client_type: string;
  owner_user_id: string | null;
  status: string;
  allowed_scopes_jsonb: string[] | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type McpToolDefinitionRow = {
  id: string;
  tenant_id: string;
  tool_name: string;
  description: string | null;
  input_schema_jsonb: Record<string, unknown> | null;
  output_schema_jsonb: Record<string, unknown> | null;
  risk_level: McpToolDefinition["riskLevel"];
  requires_human_approval: boolean;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type McpToolPermissionRow = {
  id: string;
  tenant_id: string;
  mcp_client_id: string;
  mcp_tool_definition_id: string;
  permission_key: string;
  scope_type: string;
  scope_id: string;
  starts_at: string | Date | null;
  ends_at: string | Date | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type ExternalIdentityLinkRow = {
  id: string;
  tenant_id: string;
  user_id: string;
  integration_connection_id: string;
  external_user_id: string;
  external_identifier_type: string | null;
  external_identifier_value: string | null;
  verified_at: string | Date | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type IntegrationConnectionRow = {
  id: string;
  tenant_id: string;
  organisation_id: string | null;
  connection_type: string;
  vendor_name: string;
  protocol: string;
  base_url: string | null;
  status: string;
  config_jsonb: Record<string, unknown> | null;
  created_by_user_id: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type DataSharingAgreementRow = {
  id: string;
  tenant_id: string;
  source_organisation_id: string | null;
  target_organisation_id: string | null;
  agreement_type: string;
  allowed_data_categories_jsonb: unknown;
  prohibited_data_categories_jsonb: unknown;
  effective_from: string | Date;
  effective_to: string | Date | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type ProvenanceRecordRow = {
  id: string;
  tenant_id: string;
  target_resource_type: string;
  target_resource_id: string;
  source_system: string;
  source_resource_type: string;
  source_reference_hash: string;
  activity_type: string;
  agent_user_id: string | null;
  agent_organisation_id: string | null;
  occurred_at: string | Date;
  recorded_at: string | Date;
  provenance_jsonb: Record<string, unknown> | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type IntegrationServiceAccountRow = {
  id: string;
  integration_connection_id: string;
  name: string;
  external_client_id: string | null;
  scope_jsonb: unknown;
  token_status: string;
  last_rotated_at: string | Date | null;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type IntegrationSyncRunRow = {
  id: string;
  integration_connection_id: string;
  sync_type: string;
  started_at: string | Date;
  completed_at: string | Date | null;
  status: string;
  records_processed: number;
  records_failed: number;
  error_summary: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type WebhookEventRow = {
  id: string;
  integration_connection_id: string;
  event_type: string;
  external_event_id: string;
  received_at: string | Date;
  payload_hash: string;
  processing_status: string;
  error_message: string | null;
  metadata_jsonb: Record<string, unknown> | null;
};

type SmartLaunchSessionRow = {
  metadata_jsonb: Record<string, unknown> | null;
};

type SourceResourceReferenceRow = {
  id: string;
  case_transfer_request_id: string;
  resource_type: string;
  external_resource_id_hash: string;
  resource_version: string | null;
  resource_timestamp: string | Date | null;
  metadata_jsonb: Record<string, unknown> | null;
};

function importedCaseFromRow(row: ImportedCaseRow): ImportedCaseEvidence {
  const metadata = row.metadata_jsonb ?? {};

  return {
    activity: {
      id: row.id,
      tenantId: row.tenant_id,
      portfolioId: row.portfolio_id,
      creatorUserId: row.creator_user_id,
      ownerUserId: row.owner_user_id,
      activityType: row.activity_type,
      title: row.title,
      summary: row.summary ?? undefined,
      body: row.body_jsonb,
      visibility: row.visibility,
      submissionStatus: row.submission_status,
      redactionStatus: "passed",
      tagIds: stringArray(metadata.tagIds),
      fileIds: stringArray(metadata.fileIds),
      curriculumNodeIds: stringArray(metadata.curriculumNodeIds),
    },
    provenance: {
      targetResourceId: row.id,
      sourceSystem: row.source_system,
      sourceReferenceHash: row.source_reference_hash,
    },
  };
}

function lmsAttendanceImportFromRow(
  row: LmsAttendanceImportRow,
): LmsAttendanceImport {
  const activityMetadata = row.activity_metadata_jsonb ?? {};
  const sessionMetadata = row.session_metadata_jsonb ?? {};
  const attendanceMetadata = row.attendance_metadata_jsonb ?? {};
  const sourceSystem =
    row.source_system ??
    stringValue(sessionMetadata.sourceSystem) ??
    stringValue(attendanceMetadata.sourceSystem) ??
    "lms";
  const sourceReferenceHash =
    row.source_reference_hash ??
    stringValue(sessionMetadata.sourceReferenceHash) ??
    stringValue(attendanceMetadata.sourceReferenceHash) ??
    "";

  return {
    session: {
      id: row.session_id,
      tenantId: row.tenant_id,
      programmeId: row.programme_id,
      title: row.session_title,
      sessionType: row.session_type,
      scheduledStartAt: dateString(row.scheduled_start_at),
      scheduledEndAt: dateString(row.scheduled_end_at),
      location: row.location ?? undefined,
      sourceSystem,
      sourceReferenceHash,
    },
    attendance: {
      id: row.attendance_id,
      teachingSessionId: row.session_id,
      userId: row.user_id,
      attendanceStatus: lmsAttendanceStatus(row.attendance_status),
      recordedByUserId: row.recorded_by_user_id ?? undefined,
      evidenceActivityId: row.evidence_activity_id,
      status: lmsAttendanceRowStatus(row.attendance_row_status),
      metadata: attendanceMetadata,
    },
    activity: {
      id: row.activity_id,
      tenantId: row.tenant_id,
      portfolioId: row.portfolio_id,
      creatorUserId: row.creator_user_id,
      ownerUserId: row.owner_user_id,
      activityType: row.activity_type,
      title: row.activity_title,
      summary: row.summary ?? undefined,
      body: row.body_jsonb,
      visibility: row.visibility,
      submissionStatus: row.submission_status,
      redactionStatus: "passed",
      tagIds: stringArray(activityMetadata.tagIds),
      fileIds: stringArray(activityMetadata.fileIds),
      curriculumNodeIds: stringArray(activityMetadata.curriculumNodeIds),
    },
    provenance: {
      targetResourceId: row.activity_id,
      sourceSystem,
      sourceReferenceHash,
    },
  };
}

function hrPlacementImportFromRow(
  row: HrPlacementImportRow,
): HrPlacementImport {
  const metadata = row.metadata_jsonb ?? {};
  const sourceSystem =
    row.source_system ?? stringValue(metadata.sourceSystem) ?? "demo_hr";
  const sourceReferenceHash =
    row.source_reference_hash ??
    stringValue(metadata.sourceReferenceHash) ??
    "";

  return {
    placement: {
      id: row.id,
      portfolioId: row.portfolio_id,
      organisationId: row.organisation_id ?? undefined,
      programmeId: row.programme_id ?? undefined,
      placementTitle: row.placement_title,
      specialty: row.specialty ?? undefined,
      placementType: placementType(row.placement_type),
      startsOn: row.starts_on ? dateOnlyString(row.starts_on) : "",
      endsOn: row.ends_on ? dateOnlyString(row.ends_on) : undefined,
      ltftPercent: row.ltft_percent,
      supervisorUserId: row.supervisor_user_id ?? undefined,
      educationalSupervisorUserId:
        row.educational_supervisor_user_id ?? undefined,
      status: placementStatus(row.status),
      metadata,
    },
    provenance: {
      targetResourceId: row.id,
      sourceSystem,
      sourceReferenceHash,
    },
  };
}

function mcpInvocationFromRow(row: McpInvocationRow): McpInvocation {
  return {
    id: row.id,
    toolId: row.tool_name,
    status: row.status,
    humanApprovalRequired: row.human_approval_required,
  };
}

function mcpClientFromRow(row: McpClientRow): McpClient {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    clientType: mcpClientType(row.client_type),
    ownerUserId: row.owner_user_id ?? undefined,
    allowedScopes: row.allowed_scopes_jsonb ?? [],
    status: managedStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function mcpToolDefinitionFromRow(
  row: McpToolDefinitionRow,
): McpToolDefinition {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    toolName: row.tool_name,
    description: row.description ?? undefined,
    inputSchema: row.input_schema_jsonb ?? {},
    outputSchema: row.output_schema_jsonb ?? {},
    riskLevel: row.risk_level,
    requiresHumanApproval: row.requires_human_approval,
    status: managedStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function mcpToolPermissionFromRow(
  row: McpToolPermissionRow,
): McpToolPermission {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    mcpClientId: row.mcp_client_id,
    mcpToolDefinitionId: row.mcp_tool_definition_id,
    permissionKey: row.permission_key,
    scopeType: row.scope_type,
    scopeId: row.scope_id,
    startsAt: dateValue(row.starts_at),
    endsAt: dateValue(row.ends_at),
    status: managedStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function externalIdentityLinkFromRow(
  row: ExternalIdentityLinkRow,
): ExternalIdentityLink {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    userId: row.user_id,
    integrationConnectionId: row.integration_connection_id,
    externalUserId: row.external_user_id,
    externalIdentifierType: row.external_identifier_type ?? undefined,
    externalIdentifierValue: row.external_identifier_value ?? undefined,
    verifiedAt: row.verified_at ? dateString(row.verified_at) : undefined,
    status: externalIdentityLinkStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function integrationConnectionFromRow(
  row: IntegrationConnectionRow,
): IntegrationConnection {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    organisationId: row.organisation_id ?? undefined,
    connectionType: integrationConnectionType(row.connection_type),
    vendorName: row.vendor_name,
    protocol: integrationConnectionProtocol(row.protocol),
    baseUrl: row.base_url ?? undefined,
    status: integrationConnectionStatus(row.status),
    config: row.config_jsonb ?? {},
    createdByUserId: row.created_by_user_id ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function dataSharingAgreementFromRow(
  row: DataSharingAgreementRow,
): DataSharingAgreement {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    sourceOrganisationId: row.source_organisation_id ?? undefined,
    targetOrganisationId: row.target_organisation_id ?? undefined,
    agreementType: dataSharingAgreementType(row.agreement_type),
    allowedDataCategories: stringArray(row.allowed_data_categories_jsonb),
    prohibitedDataCategories: stringArray(row.prohibited_data_categories_jsonb),
    effectiveFrom: dateOnlyString(row.effective_from),
    effectiveTo: row.effective_to
      ? dateOnlyString(row.effective_to)
      : undefined,
    status: dataSharingAgreementStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function provenanceRecordFromRow(row: ProvenanceRecordRow): ProvenanceRecord {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    targetResourceType: row.target_resource_type,
    targetResourceId: row.target_resource_id,
    sourceSystem: row.source_system,
    sourceResourceType: row.source_resource_type,
    sourceReferenceHash: row.source_reference_hash,
    activityType: provenanceActivityType(row.activity_type),
    agentUserId: row.agent_user_id ?? undefined,
    agentOrganisationId: row.agent_organisation_id ?? undefined,
    occurredAt: dateString(row.occurred_at),
    recordedAt: dateString(row.recorded_at),
    provenance: row.provenance_jsonb ?? {},
    metadata: row.metadata_jsonb ?? {},
  };
}

function integrationServiceAccountFromRow(
  row: IntegrationServiceAccountRow,
): IntegrationServiceAccount {
  return {
    id: row.id,
    integrationConnectionId: row.integration_connection_id,
    name: row.name,
    externalClientId: row.external_client_id ?? undefined,
    scopes: stringArray(row.scope_jsonb),
    tokenStatus: integrationTokenStatus(row.token_status),
    lastRotatedAt: row.last_rotated_at
      ? dateString(row.last_rotated_at)
      : undefined,
    status: row.status === "disabled" ? "disabled" : "active",
    metadata: row.metadata_jsonb ?? {},
  };
}

function integrationSyncRunFromRow(
  row: IntegrationSyncRunRow,
): IntegrationSyncRun {
  return {
    id: row.id,
    integrationConnectionId: row.integration_connection_id,
    syncType: integrationSyncType(row.sync_type),
    startedAt: dateString(row.started_at),
    completedAt: row.completed_at ? dateString(row.completed_at) : undefined,
    status: integrationSyncStatus(row.status),
    recordsProcessed: row.records_processed,
    recordsFailed: row.records_failed,
    errorSummary: row.error_summary ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function webhookEventFromRow(row: WebhookEventRow): WebhookEvent {
  return {
    id: row.id,
    integrationConnectionId: row.integration_connection_id,
    eventType: row.event_type,
    externalEventId: row.external_event_id,
    receivedAt: dateString(row.received_at),
    payloadHash: row.payload_hash,
    processingStatus: webhookProcessingStatus(row.processing_status),
    errorMessage: row.error_message ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function smartLaunchSessionFromRow(
  row: SmartLaunchSessionRow,
): SmartLaunchSession[] {
  const session = row.metadata_jsonb?.session;
  if (!session || typeof session !== "object") return [];
  const value = session as Record<string, unknown>;

  return [
    {
      id: stringValue(value.id) ?? "",
      tenantId: stringValue(value.tenantId) ?? "",
      integrationConnectionId: stringValue(value.integrationConnectionId) ?? "",
      portfolioId: stringValue(value.portfolioId) ?? "",
      userId: stringValue(value.userId) ?? "",
      launchContext: stringValue(value.launchContext) ?? "",
      issuer: stringValue(value.issuer) ?? "",
      fhirBaseUrl: stringValue(value.fhirBaseUrl) ?? "",
      clientId: stringValue(value.clientId) ?? "",
      redirectUri: stringValue(value.redirectUri) ?? "",
      scope: stringArray(value.scope),
      state: stringValue(value.state) ?? "",
      codeChallenge: stringValue(value.codeChallenge) ?? "",
      authorizationUrl: stringValue(value.authorizationUrl) ?? "",
      status: smartLaunchStatus(stringValue(value.status) ?? ""),
      metadata: recordValue(value.metadata),
    },
  ].filter((item) => item.id && item.integrationConnectionId);
}

function sourceResourceReferenceFromRow(
  row: SourceResourceReferenceRow,
): SourceResourceReference {
  return {
    id: row.id,
    caseTransferRequestId: row.case_transfer_request_id,
    resourceType: sourceResourceType(row.resource_type),
    externalResourceIdHash: row.external_resource_id_hash,
    resourceVersion: row.resource_version ?? undefined,
    resourceTimestamp: row.resource_timestamp
      ? dateString(row.resource_timestamp)
      : undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function dedupeSmartLaunchSessions(sessions: SmartLaunchSession[]) {
  const byId = new Map<string, SmartLaunchSession>();
  for (const session of sessions) {
    if (!byId.has(session.id)) byId.set(session.id, session);
  }
  return [...byId.values()];
}

function dateString(value: string | Date) {
  return value instanceof Date ? value.toISOString() : value;
}

function dateValue(value: string | Date | null) {
  return value == null ? undefined : dateString(value);
}

function dateOnlyString(value: string | Date) {
  return dateString(value).slice(0, 10);
}

function managedStatus(status: string): "active" | "disabled" | "archived" {
  return ["active", "disabled", "archived"].includes(status)
    ? (status as "active" | "disabled" | "archived")
    : "active";
}

function mcpClientType(type: string): McpClient["clientType"] {
  return ["service_account", "interactive", "agent", "external"].includes(type)
    ? (type as McpClient["clientType"])
    : "service_account";
}

function integrationSyncType(syncType: string): IntegrationSyncRun["syncType"] {
  return [
    "users",
    "placements",
    "exam_results",
    "teaching_attendance",
    "hospital_cases",
  ].includes(syncType)
    ? (syncType as IntegrationSyncRun["syncType"])
    : "hospital_cases";
}

function integrationSyncStatus(status: string): IntegrationSyncRun["status"] {
  return ["running", "completed", "failed"].includes(status)
    ? (status as IntegrationSyncRun["status"])
    : "running";
}

function integrationTokenStatus(
  status: string,
): IntegrationServiceAccount["tokenStatus"] {
  return ["active", "rotation_due", "revoked"].includes(status)
    ? (status as IntegrationServiceAccount["tokenStatus"])
    : "active";
}

function externalIdentityLinkStatus(
  status: string,
): ExternalIdentityLink["status"] {
  return ["pending", "verified", "disabled"].includes(status)
    ? (status as ExternalIdentityLink["status"])
    : "pending";
}

function integrationConnectionType(
  type: string,
): IntegrationConnection["connectionType"] {
  return [
    "ehr",
    "lms",
    "hr",
    "identity_provider",
    "exam_system",
    "hospital_case_system",
  ].includes(type)
    ? (type as IntegrationConnection["connectionType"])
    : "ehr";
}

function integrationConnectionProtocol(
  protocol: string,
): IntegrationConnection["protocol"] {
  return [
    "fhir",
    "smart_on_fhir",
    "oauth2",
    "saml",
    "oidc",
    "csv",
    "sftp",
    "api",
    "custom_api",
  ].includes(protocol)
    ? (protocol as IntegrationConnection["protocol"])
    : "custom_api";
}

function integrationConnectionStatus(
  status: string,
): IntegrationConnection["status"] {
  return ["active", "disabled", "archived"].includes(status)
    ? (status as IntegrationConnection["status"])
    : "active";
}

function dataSharingAgreementType(
  agreementType: string,
): DataSharingAgreement["agreementType"] {
  return [
    "ehr_to_portfolio",
    "lms_to_portfolio",
    "hr_to_portfolio",
    "college_reporting",
  ].includes(agreementType)
    ? (agreementType as DataSharingAgreement["agreementType"])
    : "ehr_to_portfolio";
}

function dataSharingAgreementStatus(
  status: string,
): DataSharingAgreement["status"] {
  return ["active", "expired", "disabled"].includes(status)
    ? (status as DataSharingAgreement["status"])
    : "active";
}

function provenanceActivityType(
  type: string,
): ProvenanceRecord["activityType"] {
  return ["imported", "redacted", "approved", "attested", "synced"].includes(
    type,
  )
    ? (type as ProvenanceRecord["activityType"])
    : "imported";
}

function webhookProcessingStatus(
  status: string,
): WebhookEvent["processingStatus"] {
  return ["received", "duplicate", "processed", "failed"].includes(status)
    ? (status as WebhookEvent["processingStatus"])
    : "received";
}

function smartLaunchStatus(status: string): SmartLaunchSession["status"] {
  return ["launch_started", "authorized", "failed"].includes(status)
    ? (status as SmartLaunchSession["status"])
    : "launch_started";
}

function sourceResourceType(
  type: string,
): SourceResourceReference["resourceType"] {
  return [
    "FHIR_DocumentReference",
    "FHIR_Encounter",
    "FHIR_Observation",
    "FHIR_Provenance",
    "local_case",
  ].includes(type)
    ? (type as SourceResourceReference["resourceType"])
    : "local_case";
}

function lmsAttendanceStatus(
  status: string,
): LmsAttendanceImport["attendance"]["attendanceStatus"] {
  return ["attended", "absent", "excused"].includes(status)
    ? (status as LmsAttendanceImport["attendance"]["attendanceStatus"])
    : "attended";
}

function lmsAttendanceRowStatus(
  status: string,
): LmsAttendanceImport["attendance"]["status"] {
  return ["active", "inactive", "archived"].includes(status)
    ? (status as LmsAttendanceImport["attendance"]["status"])
    : "active";
}

function placementStatus(
  status: string,
): HrPlacementImport["placement"]["status"] {
  return ["active", "inactive", "archived"].includes(status)
    ? (status as HrPlacementImport["placement"]["status"])
    : "active";
}

function placementType(
  type: string,
): HrPlacementImport["placement"]["placementType"] {
  return [
    "hospital",
    "community",
    "academic",
    "simulation",
    "research",
    "primary_care",
  ].includes(type)
    ? (type as HrPlacementImport["placement"]["placementType"])
    : "hospital";
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function stringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function recordValue(value: unknown) {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}
