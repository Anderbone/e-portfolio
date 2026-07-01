export const organisationFeatureName = "organisation" as const;

export type Organisation = {
  id: string;
  tenantId: string;
  parentOrganisationId?: string;
  name: string;
  slug: string;
  organisationType: string;
  externalCode?: string;
  countryCode: string;
  address: Record<string, unknown>;
  contactEmail?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type OrganisationEdge = {
  id: string;
  tenantId: string;
  parentOrganisationId: string;
  childOrganisationId: string;
  relationshipType: string;
  startsAt?: string;
  endsAt?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type OrganisationMembership = {
  id: string;
  tenantId: string;
  organisationId: string;
  userId: string;
  membershipType: string;
  jobTitle?: string;
  startsAt?: string;
  endsAt?: string;
  sourceType?: string;
  sourceReference?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type TrainingSite = {
  id: string;
  tenantId: string;
  organisationId: string;
  name: string;
  siteType: string;
  address: Record<string, unknown>;
  contactUserId?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type Department = {
  id: string;
  tenantId: string;
  organisationId: string;
  trainingSiteId?: string;
  name: string;
  specialty?: string;
  code?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type OrganisationPlacement = {
  id: string;
  tenantId: string;
  portfolioId: string;
  careerEntryId?: string;
  organisationId?: string;
  trainingSiteId?: string;
  departmentId?: string;
  programmeId?: string;
  placementTitle: string;
  specialty?: string;
  placementType:
    | "hospital"
    | "community"
    | "academic"
    | "simulation"
    | "research"
    | "primary_care";
  startsOn?: string;
  endsOn?: string;
  ltftPercent: number;
  supervisorUserId?: string;
  educationalSupervisorUserId?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type PlacementOpportunity = {
  id: string;
  placementId: string;
  curriculumNodeId?: string;
  opportunityType: string;
  description?: string;
  expectedExposureLevel?: string;
  status: "active" | "inactive" | "archived";
  metadata: Record<string, unknown>;
};

export type OrganisationGovernanceSummary = {
  organisations: number;
  activeOrganisations: number;
  organisationEdges: number;
  activeOrganisationEdges: number;
  organisationMemberships: number;
  activeOrganisationMemberships: number;
  trainingSites: number;
  activeTrainingSites: number;
  departments: number;
  activeDepartments: number;
  placements: number;
  activePlacements: number;
  placementOpportunities: number;
  activePlacementOpportunities: number;
  placementCapacityLtft: number;
  organisationTypes: number;
  membershipTypes: number;
};

export type OrganisationGovernanceState = {
  summary: OrganisationGovernanceSummary;
  organisations: Organisation[];
  organisationEdges: OrganisationEdge[];
  organisationMemberships: OrganisationMembership[];
  trainingSites: TrainingSite[];
  departments: Department[];
  placements: OrganisationPlacement[];
  placementOpportunities: PlacementOpportunity[];
};
