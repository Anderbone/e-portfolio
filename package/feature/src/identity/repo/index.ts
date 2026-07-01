import { createPool } from "@eportfolio/db";
import type {
  AccessGrant,
  AccessGrantEvent,
  Cohort,
  CohortMembership,
  Delegation,
  IdentityGovernanceState,
  PermissionDefinition,
  ProfessionalRegistration,
  Programme,
  RoleBinding,
  RoleDefinition,
  RolePermissionDefault,
  SupportAccessSession,
  UserIdentifier,
  UserProfile,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export function createIdentityRepo(input: {
  userProfiles: UserProfile[];
  userIdentifiers: UserIdentifier[];
  professionalRegistrations: ProfessionalRegistration[];
  programmes: Programme[];
  cohorts: Cohort[];
  cohortMemberships: CohortMembership[];
  roleDefinitions: RoleDefinition[];
  permissionDefinitions: PermissionDefinition[];
  rolePermissionDefaults: RolePermissionDefault[];
  roleBindings: RoleBinding[];
  accessGrants: AccessGrant[];
  accessGrantEvents: AccessGrantEvent[];
  delegations: Delegation[];
  supportAccessSessions: SupportAccessSession[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listGovernanceState(inputValue: {
      tenantId: string;
    }): Promise<IdentityGovernanceState> {
      if (pool) {
        const state = await ignoreDbErrors(() =>
          selectIdentityGovernanceState(pool, inputValue.tenantId),
        );
        if (state) return state;
      }

      const state = {
        userProfiles: input.userProfiles.filter(
          (profile) => profile.tenantId === inputValue.tenantId,
        ),
        userIdentifiers: input.userIdentifiers,
        professionalRegistrations: input.professionalRegistrations,
        programmes: input.programmes.filter(
          (programme) => programme.tenantId === inputValue.tenantId,
        ),
        cohorts: input.cohorts.filter(
          (cohort) => cohort.tenantId === inputValue.tenantId,
        ),
        cohortMemberships: input.cohortMemberships,
        roleDefinitions: input.roleDefinitions.filter(
          (role) => !role.tenantId || role.tenantId === inputValue.tenantId,
        ),
        permissionDefinitions: input.permissionDefinitions,
        rolePermissionDefaults: input.rolePermissionDefaults,
        roleBindings: input.roleBindings,
        accessGrants: input.accessGrants,
        accessGrantEvents: input.accessGrantEvents,
        delegations: input.delegations,
        supportAccessSessions: input.supportAccessSessions,
      };

      return {
        summary: summarizeIdentityGovernance(state),
        ...state,
      };
    },
    async saveRoleBinding(binding: RoleBinding) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          insertRoleBinding(pool, binding),
        );
        if (saved) return saved;
      }

      const existingIndex = input.roleBindings.findIndex(
        (item) => item.id === binding.id,
      );
      if (existingIndex >= 0) {
        input.roleBindings[existingIndex] = binding;
      } else {
        input.roleBindings.unshift(binding);
      }

      return binding;
    },
    async saveCohortMembership(membership: CohortMembership) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertCohortMembership(pool, membership),
        );
        if (saved) return saved;
      }

      const existingIndex = input.cohortMemberships.findIndex(
        (item) => item.id === membership.id,
      );
      if (existingIndex >= 0) {
        input.cohortMemberships[existingIndex] = membership;
      } else {
        input.cohortMemberships.unshift(membership);
      }

      return membership;
    },
    async saveDelegation(delegation: Delegation) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertDelegation(pool, delegation),
        );
        if (saved) return saved;
      }

      const existingIndex = input.delegations.findIndex(
        (item) => item.id === delegation.id,
      );
      if (existingIndex >= 0) {
        input.delegations[existingIndex] = delegation;
      } else {
        input.delegations.unshift(delegation);
      }

      return delegation;
    },
    async saveSupportAccessSession(session: SupportAccessSession) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertSupportAccessSession(pool, session),
        );
        if (saved) return saved;
      }

      const existingIndex = input.supportAccessSessions.findIndex(
        (item) => item.id === session.id,
      );
      if (existingIndex >= 0) {
        input.supportAccessSessions[existingIndex] = session;
      } else {
        input.supportAccessSessions.unshift(session);
      }

      return session;
    },
  };
}

async function selectIdentityGovernanceState(
  pool: QueryPool,
  tenantId: string,
): Promise<IdentityGovernanceState> {
  const [
    userProfiles,
    userIdentifiers,
    professionalRegistrations,
    roleDefinitions,
    programmes,
    cohorts,
    cohortMemberships,
    permissionDefinitions,
    rolePermissionDefaults,
    roleBindings,
    accessGrants,
    accessGrantEvents,
    delegations,
    supportAccessSessions,
  ] = await Promise.all([
    pool.query<UserProfileRow>(
      `
        select user_id, tenant_id::text, full_name, preferred_name,
          display_name, primary_email, phone, timezone, locale, status,
          onboarding_status, profile_completed_at::text, metadata_jsonb
        from user_profiles
        where tenant_id = $1
        order by display_name
      `,
      [tenantId],
    ),
    pool.query<UserIdentifierRow>(
      `
        select ui.id::text, ui.user_id, ui.identifier_type,
          ui.identifier_value, ui.issuing_body, ui.verified_at::text,
          ui.verified_by_user_id, ui.expires_at::text, ui.is_primary,
          ui.status, ui.metadata_jsonb
        from user_identifiers ui
        join user_profiles up on up.user_id = ui.user_id
        where up.tenant_id = $1
        order by ui.identifier_type, ui.user_id
      `,
      [tenantId],
    ),
    pool.query<ProfessionalRegistrationRow>(
      `
        select pr.id::text, pr.user_id, pr.profession, pr.regulator,
          pr.registration_number, pr.registration_status,
          pr.valid_from::text, pr.valid_to::text, pr.specialty, pr.grade,
          pr.verified_at::text, pr.status, pr.metadata_jsonb
        from professional_registrations pr
        join user_profiles up on up.user_id = pr.user_id
        where up.tenant_id = $1
        order by pr.user_id, pr.regulator
      `,
      [tenantId],
    ),
    pool.query<RoleDefinitionRow>(
      `
        select id::text, tenant_id::text, key, name, description,
          is_system_role, is_assignable_by_admin, is_assignable_by_trainee,
          status, metadata_jsonb
        from role_definitions
        where tenant_id = $1 or tenant_id is null
        order by key
      `,
      [tenantId],
    ),
    pool.query<ProgrammeRow>(
      `
        select id::text, tenant_id::text, organisation_id::text, name,
          programme_type, specialty, qualification_awarded, status,
          metadata_jsonb
        from programmes
        where tenant_id = $1
        order by name
      `,
      [tenantId],
    ),
    pool.query<CohortRow>(
      `
        select id::text, tenant_id::text, programme_id::text, name,
          intake_date::text, expected_completion_date::text, status,
          metadata_jsonb
        from cohorts
        where tenant_id = $1
        order by intake_date desc nulls last, name
      `,
      [tenantId],
    ),
    pool.query<CohortMembershipRow>(
      `
        select cm.id::text, cm.cohort_id::text, c.programme_id::text,
          cm.user_id, cm.portfolio_id::text, cm.joined_at::text,
          cm.left_at::text, cm.status, cm.metadata_jsonb
        from cohort_memberships cm
        join cohorts c on c.id = cm.cohort_id
        join user_profiles up on up.user_id = cm.user_id
        where up.tenant_id = $1
        order by cm.joined_at desc nulls last, cm.created_at desc
      `,
      [tenantId],
    ),
    pool.query<PermissionDefinitionRow>(
      `
        select id::text, key, resource_type, action, description, risk_level,
          status, metadata_jsonb
        from permission_definitions
        order by key
      `,
    ),
    pool.query<RolePermissionDefaultRow>(
      `
        select rpd.id::text, rpd.role_definition_id::text,
          rpd.permission_definition_id::text, rpd.allowed,
          rpd.constraints_jsonb, rpd.status, rpd.metadata_jsonb
        from role_permission_defaults rpd
        join role_definitions rd on rd.id = rpd.role_definition_id
        where rd.tenant_id = $1 or rd.tenant_id is null
        order by rpd.role_definition_id::text, rpd.permission_definition_id::text
      `,
      [tenantId],
    ),
    pool.query<RoleBindingRow>(
      `
        select rb.id::text, rb.user_id, rb.role_definition_id::text,
          rd.key as role_key, rb.scope_type, rb.scope_id::text,
          rb.starts_at::text, rb.ends_at::text, rb.assigned_by_user_id,
          rb.assignment_reason, rb.status, rb.metadata_jsonb
        from role_bindings rb
        join role_definitions rd on rd.id = rb.role_definition_id
        join user_profiles up on up.user_id = rb.user_id
        where up.tenant_id = $1
        order by rb.created_at desc
      `,
      [tenantId],
    ),
    pool.query<AccessGrantRow>(
      `
        select ag.id::text, ag.grantee_user_id, ag.resource_type,
          ag.resource_id::text, ag.permission_key, ag.grant_type,
          ag.starts_at::text, ag.ends_at::text, ag.granted_by_user_id,
          ag.accepted_at::text, ag.revoked_at::text, ag.revoked_by_user_id,
          ag.revoke_reason, ag.status, ag.metadata_jsonb
        from access_grants ag
        join user_profiles up on up.user_id = ag.grantee_user_id
        where up.tenant_id = $1
        order by ag.created_at desc
      `,
      [tenantId],
    ),
    pool.query<AccessGrantEventRow>(
      `
        select age.id::text, age.access_grant_id::text, age.event_type,
          age.actor_user_id, age.event_at::text, age.before_jsonb,
          age.after_jsonb, age.metadata_jsonb
        from access_grant_events age
        join access_grants ag on ag.id = age.access_grant_id
        join user_profiles up on up.user_id = ag.grantee_user_id
        where up.tenant_id = $1
        order by age.event_at desc
      `,
      [tenantId],
    ),
    pool.query<DelegationRow>(
      `
        select d.id::text, d.from_user_id, d.to_user_id, d.scope_type,
          d.scope_id::text, d.permission_key, d.starts_at::text,
          d.ends_at::text, d.reason, d.approved_by_user_id, d.status,
          d.metadata_jsonb
        from delegations d
        join user_profiles up on up.user_id = d.from_user_id
        where up.tenant_id = $1
        order by d.created_at desc
      `,
      [tenantId],
    ),
    pool.query<SupportAccessSessionRow>(
      `
        select sas.id::text, sas.support_user_id, sas.target_user_id,
          sas.reason, sas.ticket_reference, sas.starts_at::text,
          sas.ends_at::text, sas.approved_by_user_id, sas.status,
          sas.read_only, sas.metadata_jsonb
        from support_access_sessions sas
        join user_profiles up on up.user_id = sas.target_user_id
        where up.tenant_id = $1
        order by sas.starts_at desc
      `,
      [tenantId],
    ),
  ]);

  const state = {
    userProfiles: userProfiles.rows.map(userProfileFromRow),
    userIdentifiers: userIdentifiers.rows.map(userIdentifierFromRow),
    professionalRegistrations: professionalRegistrations.rows.map(
      professionalRegistrationFromRow,
    ),
    roleDefinitions: roleDefinitions.rows.map(roleDefinitionFromRow),
    programmes: programmes.rows.map(programmeFromRow),
    cohorts: cohorts.rows.map(cohortFromRow),
    cohortMemberships: cohortMemberships.rows.map(cohortMembershipFromRow),
    permissionDefinitions: permissionDefinitions.rows.map(
      permissionDefinitionFromRow,
    ),
    rolePermissionDefaults: rolePermissionDefaults.rows.map(
      rolePermissionDefaultFromRow,
    ),
    roleBindings: roleBindings.rows.map(roleBindingFromRow),
    accessGrants: accessGrants.rows.map(accessGrantFromRow),
    accessGrantEvents: accessGrantEvents.rows.map(accessGrantEventFromRow),
    delegations: delegations.rows.map(delegationFromRow),
    supportAccessSessions: supportAccessSessions.rows.map(
      supportAccessSessionFromRow,
    ),
  };

  return {
    summary: summarizeIdentityGovernance(state),
    ...state,
  };
}

async function insertRoleBinding(pool: QueryPool, binding: RoleBinding) {
  await pool.query(
    `
      insert into role_bindings (
        id, user_id, role_definition_id, scope_type, scope_id, starts_at,
        ends_at, assigned_by_user_id, assignment_reason, status, metadata_jsonb
      )
      values ($1::uuid, $2, $3::uuid, $4, $5::uuid, $6::timestamptz,
        $7::timestamptz, $8, $9, $10, $11::jsonb)
      on conflict (id) do update set
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      binding.id,
      binding.userId,
      binding.roleDefinitionId,
      binding.scopeType,
      binding.scopeId,
      binding.startsAt ?? null,
      binding.endsAt ?? null,
      binding.assignedByUserId ?? null,
      binding.assignmentReason ?? null,
      binding.status,
      JSON.stringify(binding.metadata),
    ],
  );
  return binding;
}

async function upsertCohortMembership(
  pool: QueryPool,
  membership: CohortMembership,
) {
  await pool.query(
    `
      insert into cohort_memberships (
        id, cohort_id, user_id, portfolio_id, joined_at, left_at, status,
        metadata_jsonb
      )
      values ($1::uuid, $2::uuid, $3, $4::uuid, $5::timestamptz,
        $6::timestamptz, $7, $8::jsonb)
      on conflict (id) do update set
        joined_at = excluded.joined_at,
        left_at = excluded.left_at,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      membership.id,
      membership.cohortId,
      membership.userId,
      membership.portfolioId ?? null,
      membership.joinedAt ?? null,
      membership.leftAt ?? null,
      membership.status,
      JSON.stringify(membership.metadata),
    ],
  );
  return membership;
}

async function upsertDelegation(pool: QueryPool, delegation: Delegation) {
  await pool.query(
    `
      insert into delegations (
        id, from_user_id, to_user_id, scope_type, scope_id, permission_key,
        starts_at, ends_at, reason, approved_by_user_id, status, metadata_jsonb
      )
      values ($1::uuid, $2, $3, $4, $5::uuid, $6, $7::timestamptz,
        $8::timestamptz, $9, $10, $11, $12::jsonb)
      on conflict (id) do update set
        starts_at = excluded.starts_at,
        ends_at = excluded.ends_at,
        reason = excluded.reason,
        approved_by_user_id = excluded.approved_by_user_id,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      delegation.id,
      delegation.fromUserId,
      delegation.toUserId,
      delegation.scopeType,
      delegation.scopeId,
      delegation.permissionKey,
      delegation.startsAt ?? null,
      delegation.endsAt ?? null,
      delegation.reason ?? null,
      delegation.approvedByUserId ?? null,
      delegation.status,
      JSON.stringify(delegation.metadata),
    ],
  );
  return delegation;
}

async function upsertSupportAccessSession(
  pool: QueryPool,
  session: SupportAccessSession,
) {
  await pool.query(
    `
      insert into support_access_sessions (
        id, support_user_id, target_user_id, reason, ticket_reference,
        starts_at, ends_at, approved_by_user_id, status, read_only,
        metadata_jsonb
      )
      values ($1::uuid, $2, $3, $4, $5, $6::timestamptz, $7::timestamptz,
        $8, $9, $10, $11::jsonb)
      on conflict (id) do update set
        reason = excluded.reason,
        ticket_reference = excluded.ticket_reference,
        starts_at = excluded.starts_at,
        ends_at = excluded.ends_at,
        approved_by_user_id = excluded.approved_by_user_id,
        status = excluded.status,
        read_only = excluded.read_only,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      session.id,
      session.supportUserId,
      session.targetUserId,
      session.reason,
      session.ticketReference ?? null,
      session.startsAt,
      session.endsAt,
      session.approvedByUserId ?? null,
      session.status,
      session.readOnly,
      JSON.stringify(session.metadata),
    ],
  );
  return session;
}

async function ignoreDbErrors<T>(fn: () => Promise<T>) {
  try {
    return await fn();
  } catch {
    return undefined;
  }
}

type UserProfileRow = {
  user_id: string;
  tenant_id: string;
  full_name: string;
  preferred_name?: string | null;
  display_name: string;
  primary_email: string;
  phone?: string | null;
  timezone: string;
  locale: string;
  status: string;
  onboarding_status: string;
  profile_completed_at?: string | null;
  metadata_jsonb?: Record<string, unknown> | null;
};

type UserIdentifierRow = {
  id: string;
  user_id: string;
  identifier_type: string;
  identifier_value: string;
  issuing_body?: string | null;
  verified_at?: string | null;
  verified_by_user_id?: string | null;
  expires_at?: string | null;
  is_primary: boolean;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type ProfessionalRegistrationRow = {
  id: string;
  user_id: string;
  profession: string;
  regulator: string;
  registration_number: string;
  registration_status: string;
  valid_from?: string | null;
  valid_to?: string | null;
  specialty?: string | null;
  grade?: string | null;
  verified_at?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type ProgrammeRow = {
  id: string;
  tenant_id: string;
  organisation_id: string;
  name: string;
  programme_type: string;
  specialty?: string | null;
  qualification_awarded?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type CohortRow = {
  id: string;
  tenant_id: string;
  programme_id: string;
  name: string;
  intake_date?: string | null;
  expected_completion_date?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type CohortMembershipRow = {
  id: string;
  cohort_id: string;
  programme_id?: string | null;
  user_id: string;
  portfolio_id?: string | null;
  joined_at?: string | null;
  left_at?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type RoleDefinitionRow = {
  id: string;
  tenant_id?: string | null;
  key: string;
  name: string;
  description?: string | null;
  is_system_role: boolean;
  is_assignable_by_admin: boolean;
  is_assignable_by_trainee: boolean;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type PermissionDefinitionRow = {
  id: string;
  key: string;
  resource_type: string;
  action: string;
  description?: string | null;
  risk_level: string;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type RolePermissionDefaultRow = {
  id: string;
  role_definition_id: string;
  permission_definition_id: string;
  allowed: boolean;
  constraints_jsonb?: Record<string, unknown> | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type RoleBindingRow = {
  id: string;
  user_id: string;
  role_definition_id: string;
  role_key?: string | null;
  scope_type: string;
  scope_id: string;
  starts_at?: string | null;
  ends_at?: string | null;
  assigned_by_user_id?: string | null;
  assignment_reason?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type AccessGrantRow = {
  id: string;
  grantee_user_id: string;
  resource_type: string;
  resource_id: string;
  permission_key: string;
  grant_type: string;
  starts_at?: string | null;
  ends_at?: string | null;
  granted_by_user_id?: string | null;
  accepted_at?: string | null;
  revoked_at?: string | null;
  revoked_by_user_id?: string | null;
  revoke_reason?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type AccessGrantEventRow = {
  id: string;
  access_grant_id: string;
  event_type: string;
  actor_user_id?: string | null;
  event_at: string;
  before_jsonb?: Record<string, unknown> | null;
  after_jsonb?: Record<string, unknown> | null;
  metadata_jsonb?: Record<string, unknown> | null;
};

type DelegationRow = {
  id: string;
  from_user_id: string;
  to_user_id: string;
  scope_type: string;
  scope_id: string;
  permission_key: string;
  starts_at?: string | null;
  ends_at?: string | null;
  reason?: string | null;
  approved_by_user_id?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type SupportAccessSessionRow = {
  id: string;
  support_user_id: string;
  target_user_id: string;
  reason: string;
  ticket_reference?: string | null;
  starts_at: string;
  ends_at: string;
  approved_by_user_id?: string | null;
  status: string;
  read_only: boolean;
  metadata_jsonb?: Record<string, unknown> | null;
};

function userProfileFromRow(row: UserProfileRow): UserProfile {
  return {
    userId: row.user_id,
    tenantId: row.tenant_id,
    fullName: row.full_name,
    preferredName: row.preferred_name ?? undefined,
    displayName: row.display_name,
    primaryEmail: row.primary_email,
    phone: row.phone ?? undefined,
    timezone: row.timezone,
    locale: row.locale,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    onboardingStatus: statusValue(row.onboarding_status, [
      "pending",
      "complete",
      "blocked",
    ]),
    profileCompletedAt: row.profile_completed_at ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function userIdentifierFromRow(row: UserIdentifierRow): UserIdentifier {
  return {
    id: row.id,
    userId: row.user_id,
    identifierType: row.identifier_type,
    identifierValue: row.identifier_value,
    issuingBody: row.issuing_body ?? undefined,
    verifiedAt: row.verified_at ?? undefined,
    verifiedByUserId: row.verified_by_user_id ?? undefined,
    expiresAt: row.expires_at ?? undefined,
    isPrimary: row.is_primary,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function professionalRegistrationFromRow(
  row: ProfessionalRegistrationRow,
): ProfessionalRegistration {
  return {
    id: row.id,
    userId: row.user_id,
    profession: row.profession,
    regulator: row.regulator,
    registrationNumber: row.registration_number,
    registrationStatus: statusValue(row.registration_status, [
      "active",
      "inactive",
      "expired",
      "suspended",
    ]),
    validFrom: row.valid_from ?? undefined,
    validTo: row.valid_to ?? undefined,
    specialty: row.specialty ?? undefined,
    grade: row.grade ?? undefined,
    verifiedAt: row.verified_at ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function programmeFromRow(row: ProgrammeRow): Programme {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    organisationId: row.organisation_id,
    name: row.name,
    programmeType: row.programme_type,
    specialty: row.specialty ?? undefined,
    qualificationAwarded: row.qualification_awarded ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function cohortFromRow(row: CohortRow): Cohort {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    programmeId: row.programme_id,
    name: row.name,
    intakeDate: row.intake_date ?? undefined,
    expectedCompletionDate: row.expected_completion_date ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function cohortMembershipFromRow(row: CohortMembershipRow): CohortMembership {
  return {
    id: row.id,
    cohortId: row.cohort_id,
    programmeId: row.programme_id ?? undefined,
    userId: row.user_id,
    portfolioId: row.portfolio_id ?? undefined,
    joinedAt: row.joined_at ?? undefined,
    leftAt: row.left_at ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function roleDefinitionFromRow(row: RoleDefinitionRow): RoleDefinition {
  return {
    id: row.id,
    tenantId: row.tenant_id ?? undefined,
    key: row.key,
    name: row.name,
    description: row.description ?? undefined,
    isSystemRole: row.is_system_role,
    isAssignableByAdmin: row.is_assignable_by_admin,
    isAssignableByTrainee: row.is_assignable_by_trainee,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function permissionDefinitionFromRow(
  row: PermissionDefinitionRow,
): PermissionDefinition {
  return {
    id: row.id,
    key: row.key,
    resourceType: row.resource_type,
    action: row.action,
    description: row.description ?? undefined,
    riskLevel: statusValue(row.risk_level, [
      "low",
      "medium",
      "high",
      "restricted",
    ]),
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function rolePermissionDefaultFromRow(
  row: RolePermissionDefaultRow,
): RolePermissionDefault {
  return {
    id: row.id,
    roleDefinitionId: row.role_definition_id,
    permissionDefinitionId: row.permission_definition_id,
    allowed: row.allowed,
    constraints: row.constraints_jsonb ?? {},
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function roleBindingFromRow(row: RoleBindingRow): RoleBinding {
  return {
    id: row.id,
    userId: row.user_id,
    roleDefinitionId: row.role_definition_id,
    roleKey: row.role_key ?? undefined,
    scopeType: row.scope_type,
    scopeId: row.scope_id,
    startsAt: row.starts_at ?? undefined,
    endsAt: row.ends_at ?? undefined,
    assignedByUserId: row.assigned_by_user_id ?? undefined,
    assignmentReason: row.assignment_reason ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "revoked", "expired"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function accessGrantFromRow(row: AccessGrantRow): AccessGrant {
  return {
    id: row.id,
    granteeUserId: row.grantee_user_id,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    permissionKey: row.permission_key,
    grantType: row.grant_type,
    startsAt: row.starts_at ?? undefined,
    endsAt: row.ends_at ?? undefined,
    grantedByUserId: row.granted_by_user_id ?? undefined,
    acceptedAt: row.accepted_at ?? undefined,
    revokedAt: row.revoked_at ?? undefined,
    revokedByUserId: row.revoked_by_user_id ?? undefined,
    revokeReason: row.revoke_reason ?? undefined,
    status: statusValue(row.status, ["active", "pending", "revoked", "expired"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function accessGrantEventFromRow(row: AccessGrantEventRow): AccessGrantEvent {
  return {
    id: row.id,
    accessGrantId: row.access_grant_id,
    eventType: statusValue(row.event_type, [
      "created",
      "accepted",
      "extended",
      "narrowed",
      "revoked",
      "expired",
    ]),
    actorUserId: row.actor_user_id ?? undefined,
    eventAt: row.event_at,
    before: row.before_jsonb ?? undefined,
    after: row.after_jsonb ?? undefined,
    metadata: row.metadata_jsonb ?? {},
  };
}

function delegationFromRow(row: DelegationRow): Delegation {
  return {
    id: row.id,
    fromUserId: row.from_user_id,
    toUserId: row.to_user_id,
    scopeType: row.scope_type,
    scopeId: row.scope_id,
    permissionKey: row.permission_key,
    startsAt: row.starts_at ?? undefined,
    endsAt: row.ends_at ?? undefined,
    reason: row.reason ?? undefined,
    approvedByUserId: row.approved_by_user_id ?? undefined,
    status: statusValue(row.status, ["active", "pending", "revoked", "expired"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function supportAccessSessionFromRow(
  row: SupportAccessSessionRow,
): SupportAccessSession {
  return {
    id: row.id,
    supportUserId: row.support_user_id,
    targetUserId: row.target_user_id,
    reason: row.reason,
    ticketReference: row.ticket_reference ?? undefined,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    approvedByUserId: row.approved_by_user_id ?? undefined,
    status: statusValue(row.status, ["active", "pending", "revoked", "expired"]),
    readOnly: row.read_only,
    metadata: row.metadata_jsonb ?? {},
  };
}

function statusValue<const T extends readonly string[]>(
  value: string,
  allowed: T,
): T[number] {
  return (allowed as readonly string[]).includes(value) ? value : allowed[0];
}

function summarizeIdentityGovernance(
  state: Omit<IdentityGovernanceState, "summary">,
) {
  return {
    userProfiles: state.userProfiles.length,
    activeUsers: state.userProfiles.filter((profile) => profile.status === "active")
      .length,
    completedProfiles: state.userProfiles.filter(
      (profile) => profile.onboardingStatus === "complete",
    ).length,
    verifiedIdentifiers: state.userIdentifiers.filter((identifier) =>
      Boolean(identifier.verifiedAt),
    ).length,
    activeProfessionalRegistrations: state.professionalRegistrations.filter(
      (registration) => registration.registrationStatus === "active",
    ).length,
    roleDefinitions: state.roleDefinitions.length,
    permissionDefinitions: state.permissionDefinitions.length,
    highRiskPermissions: state.permissionDefinitions.filter(
      (permission) =>
        permission.riskLevel === "high" || permission.riskLevel === "restricted",
    ).length,
    rolePermissionDefaults: state.rolePermissionDefaults.length,
    activeRoleBindings: state.roleBindings.filter(
      (binding) => binding.status === "active",
    ).length,
    activeAccessGrants: state.accessGrants.filter((grant) => grant.status === "active")
      .length,
    activeDelegations: state.delegations.filter(
      (delegation) => delegation.status === "active",
    ).length,
    activeSupportSessions: state.supportAccessSessions.filter(
      (session) => session.status === "active",
    ).length,
    programmes: state.programmes.length,
    cohorts: state.cohorts.length,
    activeCohortMemberships: state.cohortMemberships.filter(
      (membership) => membership.status === "active",
    ).length,
  };
}
