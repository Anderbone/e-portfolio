CREATE TABLE "audit_read_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid,
	"actor_user_id" text,
	"resource_type" text NOT NULL,
	"resource_id" uuid,
	"portfolio_id" uuid,
	"reason" text,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_address" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "audit_read_events" ADD CONSTRAINT "audit_read_events_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_read_events" ADD CONSTRAINT "audit_read_events_actor_user_id_user_profiles_user_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_read_events" ADD CONSTRAINT "audit_read_events_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_read_events_tenant_idx" ON "audit_read_events" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "audit_read_events_actor_idx" ON "audit_read_events" USING btree ("actor_user_id");--> statement-breakpoint
CREATE INDEX "audit_read_events_resource_idx" ON "audit_read_events" USING btree ("resource_type","resource_id");--> statement-breakpoint
CREATE INDEX "audit_read_events_portfolio_idx" ON "audit_read_events" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "audit_read_events_occurred_at_idx" ON "audit_read_events" USING btree ("occurred_at");