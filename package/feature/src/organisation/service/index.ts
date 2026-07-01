import { randomUUID } from "node:crypto";
import {
  organisationFeatureName,
  type Department,
  type Organisation,
  type OrganisationGovernanceState,
  type OrganisationMembership,
  type OrganisationPlacement,
  type PlacementOpportunity,
  type TrainingSite,
} from "../types/index.js";

export function createOrganisationService() {
  return {
    feature: organisationFeatureName,
    createOrganisationMembership,
    createTrainingSite,
    createDepartment,
    createOrganisationPlacement,
    createPlacementOpportunity,
    endOrganisationMembership,
    summarizeOrganisationGovernance,
  };
}

export function createOrganisationMembership(input: {
  tenantId: string;
  organisation: Organisation;
  userId: string;
  membershipType: string;
  jobTitle?: string;
  startsAt?: string;
  sourceType?: string;
  sourceReference?: string;
  metadata?: Record<string, unknown>;
}): OrganisationMembership {
  if (input.organisation.status !== "active") {
    throw new Error("Organisation memberships require an active organisation.");
  }
  if (!input.userId.trim()) throw new Error("Organisation membership user is required.");
  if (!input.membershipType.trim()) {
    throw new Error("Organisation membership type is required.");
  }

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    organisationId: input.organisation.id,
    userId: input.userId.trim(),
    membershipType: input.membershipType.trim(),
    jobTitle: input.jobTitle?.trim() || undefined,
    startsAt: input.startsAt ?? new Date().toISOString(),
    sourceType: input.sourceType?.trim() || "manual",
    sourceReference: input.sourceReference?.trim() || undefined,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function endOrganisationMembership(
  membership: OrganisationMembership,
  input: { endsAt?: string; reason?: string },
): OrganisationMembership {
  if (membership.status !== "active") {
    throw new Error("Only active organisation memberships can be ended.");
  }

  return {
    ...membership,
    endsAt: input.endsAt ?? new Date().toISOString(),
    status: "inactive",
    metadata: {
      ...membership.metadata,
      endReason: input.reason?.trim() || "organisation_governance_update",
    },
  };
}

export function createTrainingSite(input: {
  tenantId: string;
  organisation: Organisation;
  name: string;
  siteType: string;
  address?: Record<string, unknown>;
  contactUserId?: string;
  metadata?: Record<string, unknown>;
}): TrainingSite {
  if (input.organisation.status !== "active") {
    throw new Error("Training sites require an active organisation.");
  }
  if (!input.name.trim()) throw new Error("Training site name is required.");
  if (!input.siteType.trim()) throw new Error("Training site type is required.");

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    organisationId: input.organisation.id,
    name: input.name.trim(),
    siteType: input.siteType.trim(),
    address: input.address ?? {},
    contactUserId: input.contactUserId?.trim() || undefined,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createDepartment(input: {
  tenantId: string;
  organisation: Organisation;
  trainingSite?: TrainingSite;
  name: string;
  specialty?: string;
  code?: string;
  metadata?: Record<string, unknown>;
}): Department {
  if (input.organisation.status !== "active") {
    throw new Error("Departments require an active organisation.");
  }
  if (input.trainingSite?.status && input.trainingSite.status !== "active") {
    throw new Error("Departments require an active training site.");
  }
  if (
    input.trainingSite &&
    input.trainingSite.organisationId !== input.organisation.id
  ) {
    throw new Error("Department training site must belong to the organisation.");
  }
  if (!input.name.trim()) throw new Error("Department name is required.");

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    organisationId: input.organisation.id,
    trainingSiteId: input.trainingSite?.id,
    name: input.name.trim(),
    specialty: input.specialty?.trim() || undefined,
    code: input.code?.trim() || undefined,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createOrganisationPlacement(input: {
  tenantId: string;
  portfolioId: string;
  programmeId?: string;
  organisation: Organisation;
  trainingSite?: TrainingSite;
  department?: Department;
  placementTitle: string;
  specialty?: string;
  placementType: OrganisationPlacement["placementType"];
  startsOn?: string;
  endsOn?: string;
  ltftPercent?: number;
  supervisorUserId?: string;
  educationalSupervisorUserId?: string;
  metadata?: Record<string, unknown>;
}): OrganisationPlacement {
  if (input.organisation.status !== "active") {
    throw new Error("Placements require an active organisation.");
  }
  if (input.trainingSite?.status && input.trainingSite.status !== "active") {
    throw new Error("Placements require an active training site.");
  }
  if (input.department?.status && input.department.status !== "active") {
    throw new Error("Placements require an active department.");
  }
  if (
    input.trainingSite &&
    input.trainingSite.organisationId !== input.organisation.id
  ) {
    throw new Error("Placement training site must belong to the organisation.");
  }
  if (
    input.department &&
    input.department.organisationId !== input.organisation.id
  ) {
    throw new Error("Placement department must belong to the organisation.");
  }
  if (!input.portfolioId.trim()) throw new Error("Placement portfolio is required.");
  if (!input.placementTitle.trim()) {
    throw new Error("Placement title is required.");
  }
  if (input.endsOn && input.startsOn && input.endsOn < input.startsOn) {
    throw new Error("Placement end date must be on or after the start date.");
  }
  const ltftPercent = input.ltftPercent ?? 100;
  if (ltftPercent <= 0 || ltftPercent > 100) {
    throw new Error("Placement LTFT percent must be between 1 and 100.");
  }

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    portfolioId: input.portfolioId,
    organisationId: input.organisation.id,
    trainingSiteId: input.trainingSite?.id,
    departmentId: input.department?.id,
    programmeId: input.programmeId,
    placementTitle: input.placementTitle.trim(),
    specialty: input.specialty?.trim() || undefined,
    placementType: input.placementType,
    startsOn: input.startsOn,
    endsOn: input.endsOn,
    ltftPercent,
    supervisorUserId: input.supervisorUserId?.trim() || undefined,
    educationalSupervisorUserId:
      input.educationalSupervisorUserId?.trim() || undefined,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function createPlacementOpportunity(input: {
  placement: OrganisationPlacement;
  curriculumNodeId?: string;
  opportunityType: string;
  description?: string;
  expectedExposureLevel?: string;
  metadata?: Record<string, unknown>;
}): PlacementOpportunity {
  if (input.placement.status !== "active") {
    throw new Error("Placement opportunities require an active placement.");
  }
  if (!input.opportunityType.trim()) {
    throw new Error("Placement opportunity type is required.");
  }

  return {
    id: randomUUID(),
    placementId: input.placement.id,
    curriculumNodeId: input.curriculumNodeId?.trim() || undefined,
    opportunityType: input.opportunityType.trim(),
    description: input.description?.trim() || undefined,
    expectedExposureLevel: input.expectedExposureLevel?.trim() || undefined,
    status: "active",
    metadata: input.metadata ?? {},
  };
}

export function summarizeOrganisationGovernance(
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
