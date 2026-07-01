import { describe, expect, it } from "vitest";
import {
  createOrganisationDashboardSnapshot,
  createPortfolioDashboardSnapshot,
  createProgrammeDashboardSnapshot,
} from "../service/index.js";

describe("reporting dashboard snapshots", () => {
  it("captures portfolio metrics with snapshot dates", () => {
    const snapshot = createPortfolioDashboardSnapshot({
      portfolioId: "portfolio_1",
      metrics: { activities: 3, supervisorReports: 1 },
      at: new Date("2026-06-29T12:00:00.000Z"),
    });

    expect(snapshot).toMatchObject({
      portfolioId: "portfolio_1",
      snapshotDate: "2026-06-29",
      generatedAt: "2026-06-29T12:00:00.000Z",
      metrics: { activities: 3, supervisorReports: 1 },
    });
  });

  it("captures programme metrics with snapshot dates", () => {
    const snapshot = createProgrammeDashboardSnapshot({
      tenantId: "tenant_1",
      programmeId: "programme_1",
      cohortId: "cohort_1",
      metrics: { arcpEvents: 2, releasedOutcomes: 1 },
      at: new Date("2026-06-29T13:00:00.000Z"),
    });

    expect(snapshot).toMatchObject({
      tenantId: "tenant_1",
      programmeId: "programme_1",
      cohortId: "cohort_1",
      snapshotDate: "2026-06-29",
      generatedAt: "2026-06-29T13:00:00.000Z",
      metrics: { arcpEvents: 2, releasedOutcomes: 1 },
    });
  });

  it("captures organisation metrics with snapshot dates", () => {
    const snapshot = createOrganisationDashboardSnapshot({
      tenantId: "tenant_1",
      organisationId: "organisation_1",
      metrics: { programmes: 1, activePortfolios: 12 },
      at: new Date("2026-06-29T14:00:00.000Z"),
    });

    expect(snapshot).toMatchObject({
      tenantId: "tenant_1",
      organisationId: "organisation_1",
      snapshotDate: "2026-06-29",
      generatedAt: "2026-06-29T14:00:00.000Z",
      metrics: { programmes: 1, activePortfolios: 12 },
    });
  });
});
