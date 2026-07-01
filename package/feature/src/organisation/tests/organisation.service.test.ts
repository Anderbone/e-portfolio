import { describe, expect, it } from "vitest";
import {
  createDepartment,
  createOrganisationMembership,
  createOrganisationPlacement,
  createPlacementOpportunity,
  createTrainingSite,
  endOrganisationMembership,
  summarizeOrganisationGovernance,
} from "../service/index.js";
import type { Organisation } from "../types/index.js";

const tenantId = "10000000-0000-0000-0000-000000000001";
const organisation: Organisation = {
  id: "10000000-0000-0000-0000-000000000002",
  tenantId,
  name: "Demo School",
  slug: "demo-school",
  organisationType: "school",
  countryCode: "GB",
  address: {},
  status: "active",
  metadata: {},
};

describe("organisation service", () => {
  it("creates and ends organisation memberships", () => {
    const membership = createOrganisationMembership({
      tenantId,
      organisation,
      userId: "auditor_1",
      membershipType: "auditor",
      jobTitle: "External auditor",
      startsAt: "2026-06-30T09:00:00.000Z",
      sourceType: "manual",
      sourceReference: "ORG-1001",
    });

    expect(membership.userId).toBe("auditor_1");
    expect(membership.membershipType).toBe("auditor");
    expect(membership.status).toBe("active");

    const ended = endOrganisationMembership(membership, {
      endsAt: "2026-07-01T09:00:00.000Z",
      reason: "rotation_ended",
    });

    expect(ended.status).toBe("inactive");
    expect(ended.endsAt).toBe("2026-07-01T09:00:00.000Z");
    expect(ended.metadata.endReason).toBe("rotation_ended");
  });

  it("summarizes organisation governance coverage", () => {
    const trainingSite = createTrainingSite({
      tenantId,
      organisation,
      name: "Demo Training Hospital Main Site",
      siteType: "hospital",
    });
    const department = createDepartment({
      tenantId,
      organisation,
      trainingSite,
      name: "General Adult Psychiatry",
      specialty: "Psychiatry",
      code: "GAP",
    });
    const placement = createOrganisationPlacement({
      tenantId,
      portfolioId: "10000000-0000-0000-0000-000000000005",
      programmeId: "10000000-0000-0000-0000-000000000004",
      organisation,
      trainingSite,
      department,
      placementTitle: "General adult psychiatry placement capacity",
      placementType: "hospital",
      ltftPercent: 100,
    });
    const opportunity = createPlacementOpportunity({
      placement,
      opportunityType: "clinic",
      expectedExposureLevel: "regular",
    });
    const summary = summarizeOrganisationGovernance({
      organisations: [organisation],
      organisationEdges: [
        {
          id: "edge_1",
          tenantId,
          parentOrganisationId: organisation.id,
          childOrganisationId: "10000000-0000-0000-0000-000000000127",
          relationshipType: "hosts_training",
          status: "active",
          metadata: {},
        },
      ],
      organisationMemberships: [
        {
          id: "membership_1",
          tenantId,
          organisationId: organisation.id,
          userId: "admin_1",
          membershipType: "admin",
          status: "active",
          metadata: {},
        },
      ],
      trainingSites: [trainingSite],
      departments: [department],
      placements: [placement],
      placementOpportunities: [opportunity],
    });

    expect(summary).toMatchObject({
      organisations: 1,
      activeOrganisations: 1,
      organisationEdges: 1,
      activeOrganisationEdges: 1,
      organisationMemberships: 1,
      activeOrganisationMemberships: 1,
      trainingSites: 1,
      activeTrainingSites: 1,
      departments: 1,
      activeDepartments: 1,
      placements: 1,
      activePlacements: 1,
      placementOpportunities: 1,
      activePlacementOpportunities: 1,
      placementCapacityLtft: 100,
      organisationTypes: 1,
      membershipTypes: 1,
    });
  });

  it("creates training sites and departments for an active organisation", () => {
    const trainingSite = createTrainingSite({
      tenantId,
      organisation,
      name: "Demo Simulation Centre",
      siteType: "simulation_centre",
      contactUserId: "admin_1",
    });
    const department = createDepartment({
      tenantId,
      organisation,
      trainingSite,
      name: "Liaison Psychiatry",
      specialty: "Psychiatry",
      code: "LIAISON",
    });

    expect(trainingSite).toMatchObject({
      organisationId: organisation.id,
      name: "Demo Simulation Centre",
      siteType: "simulation_centre",
      status: "active",
    });
    expect(department).toMatchObject({
      organisationId: organisation.id,
      trainingSiteId: trainingSite.id,
      name: "Liaison Psychiatry",
      code: "LIAISON",
      status: "active",
    });
  });

  it("creates placement capacity and opportunities", () => {
    const trainingSite = createTrainingSite({
      tenantId,
      organisation,
      name: "Demo Simulation Centre",
      siteType: "simulation_centre",
    });
    const department = createDepartment({
      tenantId,
      organisation,
      trainingSite,
      name: "Liaison Psychiatry",
      code: "LIAISON",
    });
    const placement = createOrganisationPlacement({
      tenantId,
      portfolioId: "10000000-0000-0000-0000-000000000005",
      organisation,
      trainingSite,
      department,
      placementTitle: "Community liaison placement capacity",
      placementType: "community",
      startsOn: "2027-02-04",
      endsOn: "2027-08-03",
      ltftPercent: 80,
    });
    const opportunity = createPlacementOpportunity({
      placement,
      opportunityType: "teaching",
      description: "Community liaison teaching.",
      expectedExposureLevel: "regular",
    });

    expect(placement).toMatchObject({
      organisationId: organisation.id,
      trainingSiteId: trainingSite.id,
      departmentId: department.id,
      placementTitle: "Community liaison placement capacity",
      placementType: "community",
      ltftPercent: 80,
      status: "active",
    });
    expect(opportunity).toMatchObject({
      placementId: placement.id,
      opportunityType: "teaching",
      expectedExposureLevel: "regular",
      status: "active",
    });
  });
});
