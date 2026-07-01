import { randomUUID } from "node:crypto";
import type {
  OrganisationDashboardSnapshot,
  PortfolioDashboardSnapshot,
  ProgrammeDashboardSnapshot,
} from "../types/index.js";

export function createPortfolioDashboardSnapshot(input: {
  portfolioId: string;
  reviewPeriodId?: string;
  metrics: Record<string, unknown>;
  at?: Date;
}): PortfolioDashboardSnapshot {
  const generatedAt = input.at ?? new Date();

  return {
    id: randomUUID(),
    portfolioId: input.portfolioId,
    ...(input.reviewPeriodId ? { reviewPeriodId: input.reviewPeriodId } : {}),
    snapshotDate: generatedAt.toISOString().slice(0, 10),
    metrics: input.metrics,
    generatedAt: generatedAt.toISOString(),
  };
}

export function createProgrammeDashboardSnapshot(input: {
  tenantId: string;
  programmeId: string;
  cohortId?: string;
  metrics: Record<string, unknown>;
  at?: Date;
}): ProgrammeDashboardSnapshot {
  const generatedAt = input.at ?? new Date();

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    programmeId: input.programmeId,
    ...(input.cohortId ? { cohortId: input.cohortId } : {}),
    snapshotDate: generatedAt.toISOString().slice(0, 10),
    metrics: input.metrics,
    generatedAt: generatedAt.toISOString(),
  };
}

export function createOrganisationDashboardSnapshot(input: {
  tenantId: string;
  organisationId: string;
  metrics: Record<string, unknown>;
  at?: Date;
}): OrganisationDashboardSnapshot {
  const generatedAt = input.at ?? new Date();

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    organisationId: input.organisationId,
    snapshotDate: generatedAt.toISOString().slice(0, 10),
    metrics: input.metrics,
    generatedAt: generatedAt.toISOString(),
  };
}
