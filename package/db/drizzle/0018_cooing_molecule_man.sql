CREATE TABLE "departments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"organisation_id" uuid NOT NULL,
	"training_site_id" uuid,
	"name" text NOT NULL,
	"specialty" text,
	"code" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "form_curriculum_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_submission_id" uuid NOT NULL,
	"curriculum_node_id" uuid NOT NULL,
	"mapped_by_user_id" text,
	"status" text DEFAULT 'accepted' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "training_sites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"organisation_id" uuid NOT NULL,
	"name" text NOT NULL,
	"site_type" text NOT NULL,
	"address_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"contact_user_id" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "departments" ADD CONSTRAINT "departments_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "departments" ADD CONSTRAINT "departments_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "departments" ADD CONSTRAINT "departments_training_site_id_training_sites_id_fk" FOREIGN KEY ("training_site_id") REFERENCES "public"."training_sites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_curriculum_mappings" ADD CONSTRAINT "form_curriculum_mappings_form_submission_id_form_submissions_id_fk" FOREIGN KEY ("form_submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_curriculum_mappings" ADD CONSTRAINT "form_curriculum_mappings_curriculum_node_id_curriculum_nodes_id_fk" FOREIGN KEY ("curriculum_node_id") REFERENCES "public"."curriculum_nodes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_curriculum_mappings" ADD CONSTRAINT "form_curriculum_mappings_mapped_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("mapped_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_sites" ADD CONSTRAINT "training_sites_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_sites" ADD CONSTRAINT "training_sites_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_sites" ADD CONSTRAINT "training_sites_contact_user_id_user_profiles_user_id_fk" FOREIGN KEY ("contact_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "departments_tenant_idx" ON "departments" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "departments_organisation_idx" ON "departments" USING btree ("organisation_id");--> statement-breakpoint
CREATE INDEX "departments_training_site_idx" ON "departments" USING btree ("training_site_id");--> statement-breakpoint
CREATE UNIQUE INDEX "form_curriculum_mappings_submission_node_idx" ON "form_curriculum_mappings" USING btree ("form_submission_id","curriculum_node_id");--> statement-breakpoint
CREATE INDEX "training_sites_tenant_idx" ON "training_sites" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "training_sites_organisation_idx" ON "training_sites" USING btree ("organisation_id");--> statement-breakpoint
ALTER TABLE "career_entries" ADD CONSTRAINT "career_entries_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_training_site_id_training_sites_id_fk" FOREIGN KEY ("training_site_id") REFERENCES "public"."training_sites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;