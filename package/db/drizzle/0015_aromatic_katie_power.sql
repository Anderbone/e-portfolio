ALTER TABLE "audit_events" ADD COLUMN "actor_role_key" text;--> statement-breakpoint
CREATE INDEX "audit_events_actor_role_idx" ON "audit_events" USING btree ("actor_role_key");