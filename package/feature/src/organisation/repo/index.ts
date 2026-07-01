import { createPool } from "@eportfolio/db";
import type {
  Department,
  Organisation,
  OrganisationEdge,
  OrganisationGovernanceState,
  OrganisationMembership,
  OrganisationPlacement,
  PlacementOpportunity,
  TrainingSite,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
};

export function createOrganisationRepo(input: {
  organisations: Organisation[];
  organisationEdges: OrganisationEdge[];
  organisationMemberships: OrganisationMembership[];
  trainingSites: TrainingSite[];
  departments: Department[];
  placements: OrganisationPlacement[];
  placementOpportunities: PlacementOpportunity[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listGovernanceState(inputValue: {
      tenantId: string;
    }): Promise<OrganisationGovernanceState> {
      if (pool) {
        const state = await ignoreDbErrors(() =>
          selectOrganisationGovernanceState(pool, inputValue.tenantId),
        );
        if (state) return state;
      }

      const state = {
        organisations: input.organisations.filter(
          (organisation) => organisation.tenantId === inputValue.tenantId,
        ),
        organisationEdges: input.organisationEdges.filter(
          (edge) => edge.tenantId === inputValue.tenantId,
        ),
        organisationMemberships: input.organisationMemberships.filter(
          (membership) => membership.tenantId === inputValue.tenantId,
        ),
        trainingSites: input.trainingSites.filter(
          (site) => site.tenantId === inputValue.tenantId,
        ),
        departments: input.departments.filter(
          (department) => department.tenantId === inputValue.tenantId,
        ),
        placements: input.placements.filter(
          (placement) => placement.tenantId === inputValue.tenantId,
        ),
        placementOpportunities: input.placementOpportunities.filter((opportunity) =>
          input.placements.some(
            (placement) =>
              placement.tenantId === inputValue.tenantId &&
              placement.id === opportunity.placementId,
          ),
        ),
      };

      return {
        summary: summarizeOrganisationGovernance(state),
        ...state,
      };
    },
    async saveOrganisationMembership(membership: OrganisationMembership) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertOrganisationMembership(pool, membership),
        );
        if (saved) return saved;
      }

      const existingIndex = input.organisationMemberships.findIndex(
        (item) => item.id === membership.id,
      );
      if (existingIndex >= 0) {
        input.organisationMemberships[existingIndex] = membership;
      } else {
        input.organisationMemberships.unshift(membership);
      }

      return membership;
    },
    async saveTrainingSite(trainingSite: TrainingSite) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertTrainingSite(pool, trainingSite),
        );
        if (saved) return saved;
      }

      const existingIndex = input.trainingSites.findIndex(
        (item) => item.id === trainingSite.id,
      );
      if (existingIndex >= 0) {
        input.trainingSites[existingIndex] = trainingSite;
      } else {
        input.trainingSites.unshift(trainingSite);
      }

      return trainingSite;
    },
    async saveDepartment(department: Department) {
      if (pool) {
        const saved = await ignoreDbErrors(() => upsertDepartment(pool, department));
        if (saved) return saved;
      }

      const existingIndex = input.departments.findIndex(
        (item) => item.id === department.id,
      );
      if (existingIndex >= 0) {
        input.departments[existingIndex] = department;
      } else {
        input.departments.unshift(department);
      }

      return department;
    },
    async saveOrganisationPlacement(placement: OrganisationPlacement) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertOrganisationPlacement(pool, placement),
        );
        if (saved) return saved;
      }

      const existingIndex = input.placements.findIndex(
        (item) => item.id === placement.id,
      );
      if (existingIndex >= 0) {
        input.placements[existingIndex] = placement;
      } else {
        input.placements.unshift(placement);
      }

      return placement;
    },
    async savePlacementOpportunity(opportunity: PlacementOpportunity) {
      if (pool) {
        const saved = await ignoreDbErrors(() =>
          upsertPlacementOpportunity(pool, opportunity),
        );
        if (saved) return saved;
      }

      const existingIndex = input.placementOpportunities.findIndex(
        (item) => item.id === opportunity.id,
      );
      if (existingIndex >= 0) {
        input.placementOpportunities[existingIndex] = opportunity;
      } else {
        input.placementOpportunities.unshift(opportunity);
      }

      return opportunity;
    },
  };
}

async function selectOrganisationGovernanceState(
  pool: QueryPool,
  tenantId: string,
): Promise<OrganisationGovernanceState> {
  const [
    organisations,
    organisationEdges,
    organisationMemberships,
    trainingSites,
    departments,
    placements,
    placementOpportunities,
  ] =
    await Promise.all([
      pool.query<OrganisationRow>(
        `
          select id::text, tenant_id::text, parent_organisation_id::text, name,
            slug, organisation_type, external_code, country_code, address_jsonb,
            contact_email, status, metadata_jsonb
          from organisations
          where tenant_id = $1
          order by name
        `,
        [tenantId],
      ),
      pool.query<OrganisationEdgeRow>(
        `
          select id::text, tenant_id::text, parent_organisation_id::text,
            child_organisation_id::text, relationship_type, starts_at::text,
            ends_at::text, status, metadata_jsonb
          from organisation_edges
          where tenant_id = $1
          order by relationship_type, starts_at desc nulls last
        `,
        [tenantId],
      ),
      pool.query<OrganisationMembershipRow>(
        `
          select id::text, tenant_id::text, organisation_id::text, user_id,
            membership_type, job_title, starts_at::text, ends_at::text,
            source_type, source_reference, status, metadata_jsonb
          from organisation_memberships
          where tenant_id = $1
          order by starts_at desc nulls last, user_id
        `,
        [tenantId],
      ),
      pool.query<TrainingSiteRow>(
        `
          select id::text, tenant_id::text, organisation_id::text, name,
            site_type, address_jsonb, contact_user_id, status, metadata_jsonb
          from training_sites
          where tenant_id = $1
          order by name
        `,
        [tenantId],
      ),
      pool.query<DepartmentRow>(
        `
          select id::text, tenant_id::text, organisation_id::text,
            training_site_id::text, name, specialty, code, status, metadata_jsonb
          from departments
          where tenant_id = $1
          order by name
        `,
        [tenantId],
      ),
      pool.query<OrganisationPlacementRow>(
        `
          select p.id::text, pf.tenant_id::text, p.portfolio_id::text,
            p.career_entry_id::text, p.organisation_id::text,
            p.training_site_id::text, p.department_id::text, p.programme_id::text,
            p.placement_title, p.specialty, p.placement_type, p.starts_on::text,
            p.ends_on::text, p.ltft_percent, p.supervisor_user_id,
            p.educational_supervisor_user_id, p.status, p.metadata_jsonb
          from placements p
          join portfolios pf on pf.id = p.portfolio_id
          where pf.tenant_id = $1
          order by p.starts_on desc nulls last, p.placement_title
        `,
        [tenantId],
      ),
      pool.query<PlacementOpportunityRow>(
        `
          select po.id::text, po.placement_id::text, po.curriculum_node_id::text,
            po.opportunity_type, po.description, po.expected_exposure_level,
            po.status, po.metadata_jsonb
          from placement_opportunities po
          join placements p on p.id = po.placement_id
          join portfolios pf on pf.id = p.portfolio_id
          where pf.tenant_id = $1
          order by po.opportunity_type
        `,
        [tenantId],
      ),
    ]);

  const state = {
    organisations: organisations.rows.map(organisationFromRow),
    organisationEdges: organisationEdges.rows.map(organisationEdgeFromRow),
    organisationMemberships: organisationMemberships.rows.map(
      organisationMembershipFromRow,
    ),
    trainingSites: trainingSites.rows.map(trainingSiteFromRow),
    departments: departments.rows.map(departmentFromRow),
    placements: placements.rows.map(organisationPlacementFromRow),
    placementOpportunities: placementOpportunities.rows.map(
      placementOpportunityFromRow,
    ),
  };

  return {
    summary: summarizeOrganisationGovernance(state),
    ...state,
  };
}

async function upsertOrganisationMembership(
  pool: QueryPool,
  membership: OrganisationMembership,
) {
  await pool.query(
    `
      insert into organisation_memberships (
        id, tenant_id, organisation_id, user_id, membership_type, job_title,
        starts_at, ends_at, source_type, source_reference, status, metadata_jsonb
      )
      values ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7::timestamptz,
        $8::timestamptz, $9, $10, $11, $12::jsonb)
      on conflict (id) do update set
        job_title = excluded.job_title,
        ends_at = excluded.ends_at,
        source_type = excluded.source_type,
        source_reference = excluded.source_reference,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      membership.id,
      membership.tenantId,
      membership.organisationId,
      membership.userId,
      membership.membershipType,
      membership.jobTitle ?? null,
      membership.startsAt ?? null,
      membership.endsAt ?? null,
      membership.sourceType ?? null,
      membership.sourceReference ?? null,
      membership.status,
      JSON.stringify(membership.metadata),
    ],
  );
  return membership;
}

async function upsertTrainingSite(pool: QueryPool, trainingSite: TrainingSite) {
  await pool.query(
    `
      insert into training_sites (
        id, tenant_id, organisation_id, name, site_type, address_jsonb,
        contact_user_id, status, metadata_jsonb
      )
      values ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6::jsonb, $7, $8, $9::jsonb)
      on conflict (id) do update set
        organisation_id = excluded.organisation_id,
        name = excluded.name,
        site_type = excluded.site_type,
        address_jsonb = excluded.address_jsonb,
        contact_user_id = excluded.contact_user_id,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      trainingSite.id,
      trainingSite.tenantId,
      trainingSite.organisationId,
      trainingSite.name,
      trainingSite.siteType,
      JSON.stringify(trainingSite.address),
      trainingSite.contactUserId ?? null,
      trainingSite.status,
      JSON.stringify(trainingSite.metadata),
    ],
  );
  return trainingSite;
}

async function upsertDepartment(pool: QueryPool, department: Department) {
  await pool.query(
    `
      insert into departments (
        id, tenant_id, organisation_id, training_site_id, name, specialty,
        code, status, metadata_jsonb
      )
      values ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5, $6, $7, $8, $9::jsonb)
      on conflict (id) do update set
        organisation_id = excluded.organisation_id,
        training_site_id = excluded.training_site_id,
        name = excluded.name,
        specialty = excluded.specialty,
        code = excluded.code,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      department.id,
      department.tenantId,
      department.organisationId,
      department.trainingSiteId ?? null,
      department.name,
      department.specialty ?? null,
      department.code ?? null,
      department.status,
      JSON.stringify(department.metadata),
    ],
  );
  return department;
}

async function upsertOrganisationPlacement(
  pool: QueryPool,
  placement: OrganisationPlacement,
) {
  await pool.query(
    `
      insert into placements (
        id, portfolio_id, career_entry_id, organisation_id, training_site_id,
        department_id, programme_id, placement_title, specialty, placement_type,
        starts_on, ends_on, ltft_percent, supervisor_user_id,
        educational_supervisor_user_id, status, metadata_jsonb
      )
      values ($1::uuid, $2::uuid, $3::uuid, $4::uuid, $5::uuid, $6::uuid,
        $7::uuid, $8, $9, $10, $11::date, $12::date, $13, $14, $15, $16, $17::jsonb)
      on conflict (id) do update set
        career_entry_id = excluded.career_entry_id,
        organisation_id = excluded.organisation_id,
        training_site_id = excluded.training_site_id,
        department_id = excluded.department_id,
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
      placement.id,
      placement.portfolioId,
      placement.careerEntryId ?? null,
      placement.organisationId ?? null,
      placement.trainingSiteId ?? null,
      placement.departmentId ?? null,
      placement.programmeId ?? null,
      placement.placementTitle,
      placement.specialty ?? null,
      placement.placementType,
      placement.startsOn ?? null,
      placement.endsOn ?? null,
      placement.ltftPercent,
      placement.supervisorUserId ?? null,
      placement.educationalSupervisorUserId ?? null,
      placement.status,
      JSON.stringify(placement.metadata),
    ],
  );
  return placement;
}

async function upsertPlacementOpportunity(
  pool: QueryPool,
  opportunity: PlacementOpportunity,
) {
  await pool.query(
    `
      insert into placement_opportunities (
        id, placement_id, curriculum_node_id, opportunity_type, description,
        expected_exposure_level, status, metadata_jsonb
      )
      values ($1::uuid, $2::uuid, $3::uuid, $4, $5, $6, $7, $8::jsonb)
      on conflict (id) do update set
        curriculum_node_id = excluded.curriculum_node_id,
        opportunity_type = excluded.opportunity_type,
        description = excluded.description,
        expected_exposure_level = excluded.expected_exposure_level,
        status = excluded.status,
        metadata_jsonb = excluded.metadata_jsonb,
        updated_at = now()
    `,
    [
      opportunity.id,
      opportunity.placementId,
      opportunity.curriculumNodeId ?? null,
      opportunity.opportunityType,
      opportunity.description ?? null,
      opportunity.expectedExposureLevel ?? null,
      opportunity.status,
      JSON.stringify(opportunity.metadata),
    ],
  );
  return opportunity;
}

async function ignoreDbErrors<T>(fn: () => Promise<T>) {
  try {
    return await fn();
  } catch {
    return undefined;
  }
}

type OrganisationRow = {
  id: string;
  tenant_id: string;
  parent_organisation_id?: string | null;
  name: string;
  slug: string;
  organisation_type: string;
  external_code?: string | null;
  country_code: string;
  address_jsonb?: Record<string, unknown> | null;
  contact_email?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type OrganisationEdgeRow = {
  id: string;
  tenant_id: string;
  parent_organisation_id: string;
  child_organisation_id: string;
  relationship_type: string;
  starts_at?: string | null;
  ends_at?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type OrganisationMembershipRow = {
  id: string;
  tenant_id: string;
  organisation_id: string;
  user_id: string;
  membership_type: string;
  job_title?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  source_type?: string | null;
  source_reference?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type TrainingSiteRow = {
  id: string;
  tenant_id: string;
  organisation_id: string;
  name: string;
  site_type: string;
  address_jsonb?: Record<string, unknown> | null;
  contact_user_id?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type DepartmentRow = {
  id: string;
  tenant_id: string;
  organisation_id: string;
  training_site_id?: string | null;
  name: string;
  specialty?: string | null;
  code?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type OrganisationPlacementRow = {
  id: string;
  tenant_id: string;
  portfolio_id: string;
  career_entry_id?: string | null;
  organisation_id?: string | null;
  training_site_id?: string | null;
  department_id?: string | null;
  programme_id?: string | null;
  placement_title: string;
  specialty?: string | null;
  placement_type: string;
  starts_on?: string | null;
  ends_on?: string | null;
  ltft_percent: number;
  supervisor_user_id?: string | null;
  educational_supervisor_user_id?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

type PlacementOpportunityRow = {
  id: string;
  placement_id: string;
  curriculum_node_id?: string | null;
  opportunity_type: string;
  description?: string | null;
  expected_exposure_level?: string | null;
  status: string;
  metadata_jsonb?: Record<string, unknown> | null;
};

function organisationFromRow(row: OrganisationRow): Organisation {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    parentOrganisationId: row.parent_organisation_id ?? undefined,
    name: row.name,
    slug: row.slug,
    organisationType: row.organisation_type,
    externalCode: row.external_code ?? undefined,
    countryCode: row.country_code,
    address: row.address_jsonb ?? {},
    contactEmail: row.contact_email ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function organisationEdgeFromRow(row: OrganisationEdgeRow): OrganisationEdge {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    parentOrganisationId: row.parent_organisation_id,
    childOrganisationId: row.child_organisation_id,
    relationshipType: row.relationship_type,
    startsAt: row.starts_at ?? undefined,
    endsAt: row.ends_at ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function organisationMembershipFromRow(
  row: OrganisationMembershipRow,
): OrganisationMembership {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    organisationId: row.organisation_id,
    userId: row.user_id,
    membershipType: row.membership_type,
    jobTitle: row.job_title ?? undefined,
    startsAt: row.starts_at ?? undefined,
    endsAt: row.ends_at ?? undefined,
    sourceType: row.source_type ?? undefined,
    sourceReference: row.source_reference ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function trainingSiteFromRow(row: TrainingSiteRow): TrainingSite {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    organisationId: row.organisation_id,
    name: row.name,
    siteType: row.site_type,
    address: row.address_jsonb ?? {},
    contactUserId: row.contact_user_id ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function departmentFromRow(row: DepartmentRow): Department {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    organisationId: row.organisation_id,
    trainingSiteId: row.training_site_id ?? undefined,
    name: row.name,
    specialty: row.specialty ?? undefined,
    code: row.code ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function organisationPlacementFromRow(
  row: OrganisationPlacementRow,
): OrganisationPlacement {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    portfolioId: row.portfolio_id,
    careerEntryId: row.career_entry_id ?? undefined,
    organisationId: row.organisation_id ?? undefined,
    trainingSiteId: row.training_site_id ?? undefined,
    departmentId: row.department_id ?? undefined,
    programmeId: row.programme_id ?? undefined,
    placementTitle: row.placement_title,
    specialty: row.specialty ?? undefined,
    placementType: placementTypeValue(row.placement_type),
    startsOn: row.starts_on ?? undefined,
    endsOn: row.ends_on ?? undefined,
    ltftPercent: row.ltft_percent,
    supervisorUserId: row.supervisor_user_id ?? undefined,
    educationalSupervisorUserId: row.educational_supervisor_user_id ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function placementOpportunityFromRow(
  row: PlacementOpportunityRow,
): PlacementOpportunity {
  return {
    id: row.id,
    placementId: row.placement_id,
    curriculumNodeId: row.curriculum_node_id ?? undefined,
    opportunityType: row.opportunity_type,
    description: row.description ?? undefined,
    expectedExposureLevel: row.expected_exposure_level ?? undefined,
    status: statusValue(row.status, ["active", "inactive", "archived"]),
    metadata: row.metadata_jsonb ?? {},
  };
}

function statusValue<const T extends readonly string[]>(
  value: string,
  allowed: T,
): T[number] {
  return (allowed as readonly string[]).includes(value) ? value : allowed[0];
}

function placementTypeValue(value: string): OrganisationPlacement["placementType"] {
  const allowed = [
    "hospital",
    "community",
    "academic",
    "simulation",
    "research",
    "primary_care",
  ] as const;
  return allowed.includes(value as OrganisationPlacement["placementType"])
    ? (value as OrganisationPlacement["placementType"])
    : "hospital";
}

function summarizeOrganisationGovernance(
  state: Omit<OrganisationGovernanceState, "summary">,
) {
  return {
    organisations: state.organisations.length,
    activeOrganisations: state.organisations.filter(
      (organisation) => organisation.status === "active",
    ).length,
    organisationEdges: state.organisationEdges.length,
    activeOrganisationEdges: state.organisationEdges.filter(
      (edge) => edge.status === "active",
    ).length,
    organisationMemberships: state.organisationMemberships.length,
    activeOrganisationMemberships: state.organisationMemberships.filter(
      (membership) => membership.status === "active",
    ).length,
    trainingSites: state.trainingSites.length,
    activeTrainingSites: state.trainingSites.filter((site) => site.status === "active")
      .length,
    departments: state.departments.length,
    activeDepartments: state.departments.filter(
      (department) => department.status === "active",
    ).length,
    placements: state.placements.length,
    activePlacements: state.placements.filter(
      (placement) => placement.status === "active",
    ).length,
    placementOpportunities: state.placementOpportunities.length,
    activePlacementOpportunities: state.placementOpportunities.filter(
      (opportunity) => opportunity.status === "active",
    ).length,
    placementCapacityLtft: state.placements
      .filter((placement) => placement.status === "active")
      .reduce((sum, placement) => sum + placement.ltftPercent, 0),
    organisationTypes: new Set(
      state.organisations.map((organisation) => organisation.organisationType),
    ).size,
    membershipTypes: new Set(
      state.organisationMemberships.map((membership) => membership.membershipType),
    ).size,
  };
}
