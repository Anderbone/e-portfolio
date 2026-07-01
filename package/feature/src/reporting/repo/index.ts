import { createPool } from "@eportfolio/db";
import type {
  OrganisationDashboardSnapshot,
  PortfolioDashboardSnapshot,
  ProgrammeDashboardSnapshot,
} from "../types/index.js";

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[]
  ): Promise<{ rows: T[] }>;
  end(): Promise<void>;
};

export function createReportingRepo(input: {
  portfolioDashboardSnapshots: PortfolioDashboardSnapshot[];
  programmeDashboardSnapshots?: ProgrammeDashboardSnapshot[];
  organisationDashboardSnapshots?: OrganisationDashboardSnapshot[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listPortfolioSnapshots(portfolioId: string) {
      if (!pool) {
        return input.portfolioDashboardSnapshots
          .filter((snapshot) => snapshot.portfolioId === portfolioId)
          .sort((left, right) =>
            right.generatedAt.localeCompare(left.generatedAt)
          );
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<PortfolioDashboardSnapshotRow>(
            `
              select id, portfolio_id, review_period_id, snapshot_date,
                metrics_jsonb, generated_at
              from portfolio_dashboard_snapshots
              where portfolio_id = $1
              order by generated_at desc
            `,
            [portfolioId]
          );
          return result.rows.map(portfolioSnapshotFromRow);
        },
        () => []
      );
    },
    async savePortfolioSnapshot(snapshot: PortfolioDashboardSnapshot) {
      if (!pool) {
        input.portfolioDashboardSnapshots.unshift(snapshot);
        return snapshot;
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<PortfolioDashboardSnapshotRow>(
            `
              insert into portfolio_dashboard_snapshots (
                id, portfolio_id, review_period_id, snapshot_date,
                metrics_jsonb, generated_at
              )
              values ($1, $2, $3, $4, $5, $6)
              returning id, portfolio_id, review_period_id, snapshot_date,
                metrics_jsonb, generated_at
            `,
            [
              snapshot.id,
              snapshot.portfolioId,
              snapshot.reviewPeriodId ?? null,
              snapshot.snapshotDate,
              JSON.stringify(snapshot.metrics),
              snapshot.generatedAt,
            ]
          );
          return portfolioSnapshotFromRow(result.rows[0]);
        },
        () => {
          input.portfolioDashboardSnapshots.unshift(snapshot);
          return snapshot;
        }
      );
    },
    async listProgrammeSnapshots(programmeId: string) {
      if (!pool) {
        return (input.programmeDashboardSnapshots ?? [])
          .filter((snapshot) => snapshot.programmeId === programmeId)
          .sort((left, right) =>
            right.generatedAt.localeCompare(left.generatedAt)
          );
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<ProgrammeDashboardSnapshotRow>(
            `
              select id, tenant_id, programme_id, cohort_id, snapshot_date,
                metrics_jsonb, generated_at
              from programme_dashboard_snapshots
              where programme_id = $1
              order by generated_at desc
            `,
            [programmeId]
          );
          return result.rows.map(programmeSnapshotFromRow);
        },
        () => []
      );
    },
    async saveProgrammeSnapshot(snapshot: ProgrammeDashboardSnapshot) {
      if (!pool) {
        input.programmeDashboardSnapshots?.unshift(snapshot);
        return snapshot;
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<ProgrammeDashboardSnapshotRow>(
            `
              insert into programme_dashboard_snapshots (
                id, tenant_id, programme_id, cohort_id, snapshot_date,
                metrics_jsonb, generated_at
              )
              values ($1, $2, $3, $4, $5, $6, $7)
              returning id, tenant_id, programme_id, cohort_id, snapshot_date,
                metrics_jsonb, generated_at
            `,
            [
              snapshot.id,
              snapshot.tenantId,
              snapshot.programmeId,
              snapshot.cohortId ?? null,
              snapshot.snapshotDate,
              JSON.stringify(snapshot.metrics),
              snapshot.generatedAt,
            ]
          );
          return programmeSnapshotFromRow(result.rows[0]);
        },
        () => {
          input.programmeDashboardSnapshots?.unshift(snapshot);
          return snapshot;
        }
      );
    },
    async listOrganisationSnapshots(organisationId: string) {
      if (!pool) {
        return (input.organisationDashboardSnapshots ?? [])
          .filter((snapshot) => snapshot.organisationId === organisationId)
          .sort((left, right) =>
            right.generatedAt.localeCompare(left.generatedAt)
          );
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<OrganisationDashboardSnapshotRow>(
            `
              select id, tenant_id, organisation_id, snapshot_date,
                metrics_jsonb, generated_at
              from organisation_dashboard_snapshots
              where organisation_id = $1
              order by generated_at desc
            `,
            [organisationId]
          );
          return result.rows.map(organisationSnapshotFromRow);
        },
        () => []
      );
    },
    async saveOrganisationSnapshot(snapshot: OrganisationDashboardSnapshot) {
      if (!pool) {
        input.organisationDashboardSnapshots?.unshift(snapshot);
        return snapshot;
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<OrganisationDashboardSnapshotRow>(
            `
              insert into organisation_dashboard_snapshots (
                id, tenant_id, organisation_id, snapshot_date,
                metrics_jsonb, generated_at
              )
              values ($1, $2, $3, $4, $5, $6)
              returning id, tenant_id, organisation_id, snapshot_date,
                metrics_jsonb, generated_at
            `,
            [
              snapshot.id,
              snapshot.tenantId,
              snapshot.organisationId,
              snapshot.snapshotDate,
              JSON.stringify(snapshot.metrics),
              snapshot.generatedAt,
            ]
          );
          return organisationSnapshotFromRow(result.rows[0]);
        },
        () => {
          input.organisationDashboardSnapshots?.unshift(snapshot);
          return snapshot;
        }
      );
    },
    async close() {
      await pool?.end();
    },
  };
}

async function ignoreDbErrors<T>(
  operation: () => Promise<T>,
  fallback: () => T | Promise<T>
) {
  try {
    return await operation();
  } catch {
    return fallback();
  }
}

type PortfolioDashboardSnapshotRow = {
  id: string;
  portfolio_id: string;
  review_period_id: string | null;
  snapshot_date: string | Date;
  metrics_jsonb: Record<string, unknown> | string;
  generated_at: string | Date;
};

type ProgrammeDashboardSnapshotRow = {
  id: string;
  tenant_id: string;
  programme_id: string;
  cohort_id: string | null;
  snapshot_date: string | Date;
  metrics_jsonb: Record<string, unknown> | string;
  generated_at: string | Date;
};

type OrganisationDashboardSnapshotRow = {
  id: string;
  tenant_id: string;
  organisation_id: string;
  snapshot_date: string | Date;
  metrics_jsonb: Record<string, unknown> | string;
  generated_at: string | Date;
};

function portfolioSnapshotFromRow(
  row: PortfolioDashboardSnapshotRow
): PortfolioDashboardSnapshot {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    ...(row.review_period_id ? { reviewPeriodId: row.review_period_id } : {}),
    snapshotDate: toIsoDate(row.snapshot_date),
    metrics:
      typeof row.metrics_jsonb === "string"
        ? JSON.parse(row.metrics_jsonb)
        : row.metrics_jsonb,
    generatedAt:
      row.generated_at instanceof Date
        ? row.generated_at.toISOString()
        : row.generated_at,
  };
}

function programmeSnapshotFromRow(
  row: ProgrammeDashboardSnapshotRow
): ProgrammeDashboardSnapshot {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    programmeId: row.programme_id,
    ...(row.cohort_id ? { cohortId: row.cohort_id } : {}),
    snapshotDate: toIsoDate(row.snapshot_date),
    metrics:
      typeof row.metrics_jsonb === "string"
        ? JSON.parse(row.metrics_jsonb)
        : row.metrics_jsonb,
    generatedAt:
      row.generated_at instanceof Date
        ? row.generated_at.toISOString()
        : row.generated_at,
  };
}

function organisationSnapshotFromRow(
  row: OrganisationDashboardSnapshotRow
): OrganisationDashboardSnapshot {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    organisationId: row.organisation_id,
    snapshotDate: toIsoDate(row.snapshot_date),
    metrics:
      typeof row.metrics_jsonb === "string"
        ? JSON.parse(row.metrics_jsonb)
        : row.metrics_jsonb,
    generatedAt:
      row.generated_at instanceof Date
        ? row.generated_at.toISOString()
        : row.generated_at,
  };
}

function toIsoDate(value: string | Date) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : value;
}
