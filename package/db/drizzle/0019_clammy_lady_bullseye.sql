INSERT INTO "audit_events" (
  "id",
  "tenant_id",
  "actor_user_id",
  "action",
  "resource_type",
  "resource_id",
  "portfolio_id",
  "occurred_at",
  "source_type",
  "source_system",
  "ip_address",
  "after_jsonb",
  "metadata_jsonb",
  "created_at",
  "updated_at",
  "deleted_at"
)
SELECT
  "id",
  "tenant_id",
  "actor_user_id",
  'ai_governance_read',
  "resource_type",
  "resource_id",
  "portfolio_id",
  "occurred_at",
  'ai',
  'ai-assist',
  "ip_address",
  jsonb_build_object('reason', "reason"),
  "metadata_jsonb",
  "created_at",
  "updated_at",
  "deleted_at"
FROM "audit_read_events";

DROP TABLE "audit_read_events";
