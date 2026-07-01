export type PortfolioDashboardSnapshot = {
  id: string;
  portfolioId: string;
  reviewPeriodId?: string;
  snapshotDate: string;
  metrics: Record<string, unknown>;
  generatedAt: string;
};

export type ProgrammeDashboardSnapshot = {
  id: string;
  tenantId: string;
  programmeId: string;
  cohortId?: string;
  snapshotDate: string;
  metrics: Record<string, unknown>;
  generatedAt: string;
};

export type OrganisationDashboardSnapshot = {
  id: string;
  tenantId: string;
  organisationId: string;
  snapshotDate: string;
  metrics: Record<string, unknown>;
  generatedAt: string;
};
