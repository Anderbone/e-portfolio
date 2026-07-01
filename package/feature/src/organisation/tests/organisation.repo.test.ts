import { describe, expect, it } from "vitest";
import { createOrganisationRepo } from "../repo/index.js";
import {
  createDepartment,
  createOrganisationMembership,
  createOrganisationPlacement,
  createPlacementOpportunity,
  createTrainingSite,
  endOrganisationMembership,
} from "../service/index.js";
import type {
  Department,
  Organisation,
  OrganisationMembership,
  OrganisationPlacement,
  PlacementOpportunity,
  TrainingSite,
} from "../types/index.js";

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

describe("organisation repo", () => {
  it("lists runtime organisation governance state", async () => {
    const repo = createOrganisationRepo({
      organisations: [organisation],
      organisationEdges: [],
      organisationMemberships: [],
      trainingSites: [],
      departments: [],
      placements: [],
      placementOpportunities: [],
    });

    const state = await repo.listGovernanceState({ tenantId });

    expect(state.organisations[0].name).toBe("Demo School");
    expect(state.summary.activeOrganisations).toBe(1);
  });

  it("saves runtime organisation memberships", async () => {
    const organisationMemberships: OrganisationMembership[] = [];
    const repo = createOrganisationRepo({
      organisations: [organisation],
      organisationEdges: [],
      organisationMemberships,
      trainingSites: [],
      departments: [],
      placements: [],
      placementOpportunities: [],
    });
    const membership = createOrganisationMembership({
      tenantId,
      organisation,
      userId: "auditor_1",
      membershipType: "auditor",
      startsAt: "2026-06-30T09:00:00.000Z",
    });

    await repo.saveOrganisationMembership(membership);
    await repo.saveOrganisationMembership(
      endOrganisationMembership(membership, {
        endsAt: "2026-07-01T09:00:00.000Z",
      }),
    );

    const state = await repo.listGovernanceState({ tenantId });

    expect(organisationMemberships).toHaveLength(1);
    expect(state.organisationMemberships[0].status).toBe("inactive");
    expect(state.summary.activeOrganisationMemberships).toBe(0);
  });

  it("saves runtime training sites and departments", async () => {
    const trainingSites: TrainingSite[] = [];
    const departments: Department[] = [];
    const repo = createOrganisationRepo({
      organisations: [organisation],
      organisationEdges: [],
      organisationMemberships: [],
      trainingSites,
      departments,
      placements: [],
      placementOpportunities: [],
    });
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
      specialty: "Psychiatry",
      code: "LIAISON",
    });

    await repo.saveTrainingSite(trainingSite);
    await repo.saveDepartment(department);

    const state = await repo.listGovernanceState({ tenantId });

    expect(trainingSites).toHaveLength(1);
    expect(departments).toHaveLength(1);
    expect(state.trainingSites[0].name).toBe("Demo Simulation Centre");
    expect(state.departments[0].code).toBe("LIAISON");
    expect(state.summary.activeTrainingSites).toBe(1);
    expect(state.summary.activeDepartments).toBe(1);
  });

  it("saves runtime placement capacity and opportunities", async () => {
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
    const placements: OrganisationPlacement[] = [];
    const placementOpportunities: PlacementOpportunity[] = [];
    const repo = createOrganisationRepo({
      organisations: [organisation],
      organisationEdges: [],
      organisationMemberships: [],
      trainingSites: [trainingSite],
      departments: [department],
      placements,
      placementOpportunities,
    });
    const placement = createOrganisationPlacement({
      tenantId,
      portfolioId: "10000000-0000-0000-0000-000000000005",
      organisation,
      trainingSite,
      department,
      placementTitle: "Community liaison placement capacity",
      placementType: "community",
      ltftPercent: 80,
    });
    const opportunity = createPlacementOpportunity({
      placement,
      opportunityType: "teaching",
      expectedExposureLevel: "regular",
    });

    await repo.saveOrganisationPlacement(placement);
    await repo.savePlacementOpportunity(opportunity);

    const state = await repo.listGovernanceState({ tenantId });

    expect(placements).toHaveLength(1);
    expect(placementOpportunities).toHaveLength(1);
    expect(state.placements[0].placementTitle).toBe(
      "Community liaison placement capacity",
    );
    expect(state.placementOpportunities[0].opportunityType).toBe("teaching");
    expect(state.summary.activePlacements).toBe(1);
    expect(state.summary.activePlacementOpportunities).toBe(1);
    expect(state.summary.placementCapacityLtft).toBe(80);
  });
});
