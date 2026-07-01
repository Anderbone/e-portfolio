import { createPool, curriculumFrameworks, curriculumVersions, type Db } from "@eportfolio/db";
import type {
  RequirementProgressSnapshot,
  RequirementRule,
  RequirementSet,
} from "../types/index.js";

export function createCurriculumRepo(db: Db) {
  return {
    listFrameworks: () => db.select().from(curriculumFrameworks),
    listVersions: () => db.select().from(curriculumVersions)
  };
}

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
  end?(): Promise<void>;
};

export type RequirementProgressRepository = {
  listRequirementSets(input: {
    tenantId: string;
    programmeVersionId?: string;
    curriculumVersionId?: string;
  }): Promise<RequirementSet[]>;
  listRequirementRules(requirementSetId: string): Promise<RequirementRule[]>;
  listRequirementProgressSnapshots(
    portfolioId: string,
  ): Promise<RequirementProgressSnapshot[]>;
  saveRequirementProgressSnapshot(
    snapshot: RequirementProgressSnapshot,
  ): Promise<RequirementProgressSnapshot>;
  close(): Promise<void>;
};

export function createRequirementProgressRepository(input: {
  fallback: {
    requirementSets: RequirementSet[];
    requirementRules: RequirementRule[];
    requirementProgressSnapshots: RequirementProgressSnapshot[];
  };
  databaseUrl?: string;
}): RequirementProgressRepository {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;

  if (!databaseUrl) return createMemoryRequirementProgressRepository(input.fallback);

  try {
    return createPostgresRequirementProgressRepository(
      createPool({ connectionString: databaseUrl }),
      input.fallback,
    );
  } catch {
    return createMemoryRequirementProgressRepository(input.fallback);
  }
}

function createMemoryRequirementProgressRepository(input: {
  requirementSets: RequirementSet[];
  requirementRules: RequirementRule[];
  requirementProgressSnapshots: RequirementProgressSnapshot[];
}): RequirementProgressRepository {
  return {
    async listRequirementSets(filter) {
      return input.requirementSets.filter(
        (set) =>
          set.tenantId === filter.tenantId &&
          set.status !== "archived" &&
          (!filter.programmeVersionId ||
            set.programmeVersionId === filter.programmeVersionId) &&
          (!filter.curriculumVersionId ||
            set.curriculumVersionId === filter.curriculumVersionId),
      );
    },
    async listRequirementRules(requirementSetId) {
      return input.requirementRules
        .filter(
          (rule) =>
            rule.requirementSetId === requirementSetId &&
            rule.status !== "archived",
        )
        .sort((left, right) => left.ruleKey.localeCompare(right.ruleKey));
    },
    async listRequirementProgressSnapshots(portfolioId) {
      return input.requirementProgressSnapshots
        .filter((snapshot) => snapshot.portfolioId === portfolioId)
        .sort((left, right) => right.generatedAt.localeCompare(left.generatedAt));
    },
    async saveRequirementProgressSnapshot(snapshot) {
      upsertById(input.requirementProgressSnapshots, snapshot);
      return snapshot;
    },
    async close() {
      return;
    },
  };
}

function createPostgresRequirementProgressRepository(
  pool: QueryPool,
  fallback: {
    requirementSets: RequirementSet[];
    requirementRules: RequirementRule[];
    requirementProgressSnapshots: RequirementProgressSnapshot[];
  },
): RequirementProgressRepository {
  const memory = createMemoryRequirementProgressRepository(fallback);

  return {
    async listRequirementSets(filter) {
      return withFallback(async () => {
        const result = await pool.query<RequirementSetRow>(
          `
            select id, tenant_id, programme_version_id, curriculum_version_id,
                   name, applies_to_level, review_period_type, status,
                   metadata_jsonb
            from requirement_sets
            where tenant_id = $1
              and ($2::uuid is null or programme_version_id = $2::uuid)
              and ($3::uuid is null or curriculum_version_id = $3::uuid)
              and deleted_at is null
            order by name
          `,
          [
            filter.tenantId,
            filter.programmeVersionId ?? null,
            filter.curriculumVersionId ?? null,
          ],
        );
        return result.rows.length > 0
          ? result.rows.map(requirementSetFromRow)
          : memory.listRequirementSets(filter);
      }, () => memory.listRequirementSets(filter));
    },
    async listRequirementRules(requirementSetId) {
      return withFallback(async () => {
        const result = await pool.query<RequirementRuleRow>(
          `
            select id, requirement_set_id, rule_key, title, description,
                   rule_type, evidence_type, curriculum_node_id, minimum_count,
                   severity, status, metadata_jsonb
            from requirement_rules
            where requirement_set_id = $1 and deleted_at is null
            order by rule_key
          `,
          [requirementSetId],
        );
        return result.rows.length > 0
          ? result.rows.map(requirementRuleFromRow)
          : memory.listRequirementRules(requirementSetId);
      }, () => memory.listRequirementRules(requirementSetId));
    },
    async listRequirementProgressSnapshots(portfolioId) {
      return withFallback(async () => {
        const result = await pool.query<RequirementProgressSnapshotRow>(
          `
            select id, portfolio_id, requirement_set_id, review_period_id,
                   generated_at, progress_jsonb, missing_items_jsonb,
                   blocking_items_jsonb, metadata_jsonb
            from requirement_progress_snapshots
            where portfolio_id = $1 and deleted_at is null
            order by generated_at desc
          `,
          [portfolioId],
        );
        return result.rows.map(requirementProgressSnapshotFromRow);
      }, () => memory.listRequirementProgressSnapshots(portfolioId));
    },
    async saveRequirementProgressSnapshot(snapshot) {
      return withFallback(async () => {
        const result = await pool.query<RequirementProgressSnapshotRow>(
          `
            insert into requirement_progress_snapshots (
              id, portfolio_id, requirement_set_id, review_period_id,
              generated_at, progress_jsonb, missing_items_jsonb,
              blocking_items_jsonb, metadata_jsonb
            )
            values ($1, $2, $3, $4::uuid, $5::timestamptz, $6::jsonb, $7::jsonb, $8::jsonb, $9::jsonb)
            on conflict (id) do update set
              review_period_id = excluded.review_period_id,
              generated_at = excluded.generated_at,
              progress_jsonb = excluded.progress_jsonb,
              missing_items_jsonb = excluded.missing_items_jsonb,
              blocking_items_jsonb = excluded.blocking_items_jsonb,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now(),
              deleted_at = null
            returning id, portfolio_id, requirement_set_id, review_period_id,
                      generated_at, progress_jsonb, missing_items_jsonb,
                      blocking_items_jsonb, metadata_jsonb
          `,
          [
            snapshot.id,
            snapshot.portfolioId,
            snapshot.requirementSetId,
            snapshot.reviewPeriodId ?? null,
            snapshot.generatedAt,
            snapshot.progress,
            snapshot.missingItems,
            snapshot.blockingItems,
            snapshot.metadata,
          ],
        );
        return requirementProgressSnapshotFromRow(result.rows[0]);
      }, () => memory.saveRequirementProgressSnapshot(snapshot));
    },
    async close() {
      await pool.end?.();
    },
  };
}

async function withFallback<T>(operation: () => Promise<T>, fallback: () => Promise<T>) {
  try {
    return await operation();
  } catch {
    return fallback();
  }
}

type RequirementSetRow = {
  id: string;
  tenant_id: string;
  programme_version_id: string;
  curriculum_version_id: string;
  name: string;
  applies_to_level: string;
  review_period_type: string;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type RequirementRuleRow = {
  id: string;
  requirement_set_id: string;
  rule_key: string;
  title: string;
  description: string | null;
  rule_type: string;
  evidence_type: string | null;
  curriculum_node_id: string | null;
  minimum_count: number | null;
  severity: string;
  status: string;
  metadata_jsonb: Record<string, unknown> | null;
};

type RequirementProgressSnapshotRow = {
  id: string;
  portfolio_id: string;
  requirement_set_id: string;
  review_period_id: string | null;
  generated_at: string | Date;
  progress_jsonb: RequirementProgressSnapshot["progress"];
  missing_items_jsonb: RequirementProgressSnapshot["missingItems"];
  blocking_items_jsonb: RequirementProgressSnapshot["blockingItems"];
  metadata_jsonb: Record<string, unknown> | null;
};

function requirementSetFromRow(row: RequirementSetRow): RequirementSet {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    programmeVersionId: row.programme_version_id,
    curriculumVersionId: row.curriculum_version_id,
    name: row.name,
    appliesToLevel: row.applies_to_level,
    reviewPeriodType: row.review_period_type,
    status: recordStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function requirementRuleFromRow(row: RequirementRuleRow): RequirementRule {
  return {
    id: row.id,
    requirementSetId: row.requirement_set_id,
    ruleKey: row.rule_key,
    title: row.title,
    description: row.description,
    ruleType: requirementRuleType(row.rule_type),
    evidenceType: row.evidence_type,
    curriculumNodeId: row.curriculum_node_id,
    minimumCount: row.minimum_count,
    severity: requirementSeverity(row.severity),
    status: recordStatus(row.status),
    metadata: row.metadata_jsonb ?? {},
  };
}

function requirementProgressSnapshotFromRow(
  row: RequirementProgressSnapshotRow,
): RequirementProgressSnapshot {
  return {
    id: row.id,
    portfolioId: row.portfolio_id,
    requirementSetId: row.requirement_set_id,
    reviewPeriodId: row.review_period_id ?? undefined,
    generatedAt: timestampFromRow(row.generated_at),
    progress: row.progress_jsonb,
    missingItems: row.missing_items_jsonb,
    blockingItems: row.blocking_items_jsonb,
    metadata: row.metadata_jsonb ?? {},
  };
}

function requirementRuleType(value: string): RequirementRule["ruleType"] {
  return ["min_count", "coverage"].includes(value)
    ? (value as RequirementRule["ruleType"])
    : "min_count";
}

function requirementSeverity(value: string): RequirementRule["severity"] {
  return ["info", "warning", "blocking"].includes(value)
    ? (value as RequirementRule["severity"])
    : "info";
}

function recordStatus(value: string): RequirementSet["status"] {
  return ["active", "inactive", "archived"].includes(value)
    ? (value as RequirementSet["status"])
    : "active";
}

function timestampFromRow(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

function upsertById<T extends { id: string }>(items: T[], item: T) {
  const index = items.findIndex((current) => current.id === item.id);
  if (index === -1) items.unshift(item);
  else items[index] = item;
}
