CREATE TABLE "activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"activity_template_version_id" uuid,
	"folder_id" uuid,
	"training_stage_id" uuid,
	"review_period_id" uuid,
	"placement_id" uuid,
	"creator_user_id" text NOT NULL,
	"owner_user_id" text NOT NULL,
	"activity_type" text NOT NULL,
	"title" text NOT NULL,
	"occurred_on" date,
	"summary" text,
	"body_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"body_text_search" text,
	"visibility" text DEFAULT 'private' NOT NULL,
	"submission_status" text DEFAULT 'draft' NOT NULL,
	"redaction_status" text DEFAULT 'not_checked' NOT NULL,
	"source_type" text DEFAULT 'manual' NOT NULL,
	"source_system" text,
	"source_reference" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "activity_attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid NOT NULL,
	"file_id" uuid NOT NULL,
	"attachment_type" text NOT NULL,
	"caption" text,
	"redaction_status" text DEFAULT 'not_checked' NOT NULL,
	"virus_scan_status" text DEFAULT 'pending' NOT NULL,
	"uploaded_by_user_id" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "activity_comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid NOT NULL,
	"author_user_id" text NOT NULL,
	"comment_text" text NOT NULL,
	"visibility" text DEFAULT 'supervisor_visible' NOT NULL,
	"parent_comment_id" uuid,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "activity_curriculum_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid NOT NULL,
	"curriculum_node_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"curriculum_version_id" uuid NOT NULL,
	"mapping_source" text DEFAULT 'trainee' NOT NULL,
	"confidence" integer,
	"mapped_by_user_id" text,
	"verified_by_user_id" text,
	"verified_at" timestamp with time zone,
	"status" text DEFAULT 'accepted' NOT NULL,
	"notes" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "activity_flags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid NOT NULL,
	"flag_type" text NOT NULL,
	"severity" text DEFAULT 'warning' NOT NULL,
	"raised_by_user_id" text,
	"source_type" text DEFAULT 'user' NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"resolved_by_user_id" text,
	"resolved_at" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "activity_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_activity_id" uuid NOT NULL,
	"target_activity_id" uuid NOT NULL,
	"link_type" text NOT NULL,
	"created_by_user_id" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "activity_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid NOT NULL,
	"revision_number" integer NOT NULL,
	"changed_by_user_id" text NOT NULL,
	"change_type" text NOT NULL,
	"before_jsonb" jsonb,
	"after_jsonb" jsonb,
	"change_reason" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "activity_tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	"tagged_by_user_id" text,
	"source_type" text DEFAULT 'user' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "activity_template_visibility_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_template_version_id" uuid NOT NULL,
	"role_key" text NOT NULL,
	"can_create" boolean DEFAULT false NOT NULL,
	"can_view" boolean DEFAULT false NOT NULL,
	"can_edit_before_submit" boolean DEFAULT false NOT NULL,
	"can_comment" boolean DEFAULT false NOT NULL,
	"can_map_to_curriculum" boolean DEFAULT false NOT NULL,
	"constraints_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "career_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"entry_type" text NOT NULL,
	"title" text NOT NULL,
	"organisation_id" uuid,
	"department_id" uuid,
	"starts_on" date,
	"ends_on" date,
	"ltft_percent" integer DEFAULT 100 NOT NULL,
	"description" text,
	"verified_by_user_id" text,
	"verified_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "coverage_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"curriculum_version_id" uuid NOT NULL,
	"review_period_id" uuid,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"coverage_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"generated_by" text NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"storage_provider" text NOT NULL,
	"storage_bucket" text,
	"storage_key" text NOT NULL,
	"original_filename" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"sha256_hash" text NOT NULL,
	"encryption_key_reference" text,
	"virus_scan_status" text DEFAULT 'pending' NOT NULL,
	"created_by_user_id" text NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pdp_actions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pdp_item_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"due_date" date,
	"assigned_to_user_id" text,
	"status" text DEFAULT 'open' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pdp_curriculum_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pdp_item_id" uuid NOT NULL,
	"curriculum_node_id" uuid NOT NULL,
	"mapped_by_user_id" text,
	"status" text DEFAULT 'accepted' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pdp_evidence_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pdp_item_id" uuid NOT NULL,
	"activity_id" uuid NOT NULL,
	"link_reason" text,
	"linked_by_user_id" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pdp_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"placement_id" uuid,
	"review_period_id" uuid,
	"title" text NOT NULL,
	"learning_need" text,
	"objective" text NOT NULL,
	"action_plan" text,
	"success_criteria" text,
	"target_date" date,
	"priority" text DEFAULT 'normal' NOT NULL,
	"status" text DEFAULT 'planned' NOT NULL,
	"created_by_user_id" text NOT NULL,
	"reviewed_by_user_id" text,
	"achieved_at" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pdp_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pdp_item_id" uuid NOT NULL,
	"reviewer_user_id" text NOT NULL,
	"review_date" date NOT NULL,
	"comment" text,
	"outcome" text NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "placement_opportunities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"placement_id" uuid NOT NULL,
	"curriculum_node_id" uuid,
	"opportunity_type" text NOT NULL,
	"description" text,
	"expected_exposure_level" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "placements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"career_entry_id" uuid,
	"organisation_id" uuid,
	"training_site_id" uuid,
	"department_id" uuid,
	"programme_id" uuid,
	"placement_title" text NOT NULL,
	"specialty" text,
	"placement_type" text NOT NULL,
	"starts_on" date,
	"ends_on" date,
	"ltft_percent" integer DEFAULT 100 NOT NULL,
	"supervisor_user_id" text,
	"educational_supervisor_user_id" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "portfolio_folders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"training_stage_id" uuid,
	"parent_folder_id" uuid,
	"folder_type" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"starts_on" date,
	"ends_on" date,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"included_in_reviews_by_default" boolean DEFAULT true NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "portfolio_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"allow_supervisor_comments" boolean DEFAULT true NOT NULL,
	"allow_trainee_private_reflections" boolean DEFAULT true NOT NULL,
	"allow_external_assessors" boolean DEFAULT true NOT NULL,
	"require_ai_redaction_before_submit" boolean DEFAULT false NOT NULL,
	"require_supervisor_attestation_for_case_import" boolean DEFAULT true NOT NULL,
	"settings_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "portfolios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"portfolio_type_id" uuid NOT NULL,
	"portfolio_type_version_id" uuid,
	"owner_user_id" text NOT NULL,
	"programme_id" uuid,
	"programme_version_id" uuid,
	"cohort_id" uuid,
	"title" text NOT NULL,
	"training_start_date" date,
	"expected_completion_date" date,
	"actual_completion_date" date,
	"portfolio_status" text DEFAULT 'active' NOT NULL,
	"visibility_status" text DEFAULT 'private' NOT NULL,
	"current_training_level" text,
	"current_curriculum_version_id" uuid,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "requirement_progress_snapshots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"requirement_set_id" uuid NOT NULL,
	"review_period_id" uuid,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"progress_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"missing_items_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"blocking_items_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "review_periods" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"training_stage_id" uuid,
	"folder_id" uuid,
	"name" text NOT NULL,
	"review_type" text NOT NULL,
	"starts_on" date,
	"ends_on" date,
	"lock_status" text DEFAULT 'open' NOT NULL,
	"locked_at" timestamp with time zone,
	"locked_by_user_id" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "supervisor_relationship_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"supervisor_relationship_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"actor_user_id" text,
	"event_at" timestamp with time zone DEFAULT now() NOT NULL,
	"notes" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "supervisor_relationships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"trainee_user_id" text NOT NULL,
	"supervisor_user_id" text NOT NULL,
	"supervisor_role" text NOT NULL,
	"placement_id" uuid,
	"starts_on" date,
	"ends_on" date,
	"nominated_by_user_id" text,
	"accepted_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"ended_by_user_id" text,
	"status" text DEFAULT 'nominated' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" text NOT NULL,
	"tag_type" text DEFAULT 'personal' NOT NULL,
	"colour_key" text,
	"created_by_user_id" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "training_stages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"curriculum_version_id" uuid,
	"code" text NOT NULL,
	"title" text NOT NULL,
	"starts_on" date,
	"ends_on" date,
	"ltft_percent" integer DEFAULT 100 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "activity_template_versions" ADD COLUMN "effective_from" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "activity_template_versions" ADD COLUMN "effective_to" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "activity_templates" ADD COLUMN "portfolio_type_id" uuid;--> statement-breakpoint
ALTER TABLE "activity_templates" ADD COLUMN "icon_key" text;--> statement-breakpoint
ALTER TABLE "portfolio_type_versions" ADD COLUMN "effective_from" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "portfolio_type_versions" ADD COLUMN "effective_to" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "portfolio_type_versions" ADD COLUMN "default_layout_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_type_versions" ADD COLUMN "default_folder_rules_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_type_versions" ADD COLUMN "default_activity_templates_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_type_versions" ADD COLUMN "default_permissions_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_types" ADD COLUMN "owner_role_key" text DEFAULT 'trainee' NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_types" ADD COLUMN "default_curriculum_framework_id" uuid;--> statement-breakpoint
ALTER TABLE "portfolio_types" ADD COLUMN "default_form_pack_id" uuid;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_activity_template_version_id_activity_template_versions_id_fk" FOREIGN KEY ("activity_template_version_id") REFERENCES "public"."activity_template_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_folder_id_portfolio_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."portfolio_folders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_training_stage_id_training_stages_id_fk" FOREIGN KEY ("training_stage_id") REFERENCES "public"."training_stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_review_period_id_review_periods_id_fk" FOREIGN KEY ("review_period_id") REFERENCES "public"."review_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_creator_user_id_user_profiles_user_id_fk" FOREIGN KEY ("creator_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activities" ADD CONSTRAINT "activities_owner_user_id_user_profiles_user_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_attachments" ADD CONSTRAINT "activity_attachments_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_attachments" ADD CONSTRAINT "activity_attachments_file_id_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."files"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_attachments" ADD CONSTRAINT "activity_attachments_uploaded_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("uploaded_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_comments" ADD CONSTRAINT "activity_comments_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_comments" ADD CONSTRAINT "activity_comments_author_user_id_user_profiles_user_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_comments" ADD CONSTRAINT "activity_comments_parent_comment_id_activity_comments_id_fk" FOREIGN KEY ("parent_comment_id") REFERENCES "public"."activity_comments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_curriculum_mappings" ADD CONSTRAINT "activity_curriculum_mappings_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_curriculum_mappings" ADD CONSTRAINT "activity_curriculum_mappings_curriculum_node_id_curriculum_nodes_id_fk" FOREIGN KEY ("curriculum_node_id") REFERENCES "public"."curriculum_nodes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_curriculum_mappings" ADD CONSTRAINT "activity_curriculum_mappings_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_curriculum_mappings" ADD CONSTRAINT "activity_curriculum_mappings_curriculum_version_id_curriculum_versions_id_fk" FOREIGN KEY ("curriculum_version_id") REFERENCES "public"."curriculum_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_curriculum_mappings" ADD CONSTRAINT "activity_curriculum_mappings_mapped_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("mapped_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_curriculum_mappings" ADD CONSTRAINT "activity_curriculum_mappings_verified_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("verified_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_flags" ADD CONSTRAINT "activity_flags_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_flags" ADD CONSTRAINT "activity_flags_raised_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("raised_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_flags" ADD CONSTRAINT "activity_flags_resolved_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("resolved_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_links" ADD CONSTRAINT "activity_links_source_activity_id_activities_id_fk" FOREIGN KEY ("source_activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_links" ADD CONSTRAINT "activity_links_target_activity_id_activities_id_fk" FOREIGN KEY ("target_activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_links" ADD CONSTRAINT "activity_links_created_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_revisions" ADD CONSTRAINT "activity_revisions_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_revisions" ADD CONSTRAINT "activity_revisions_changed_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_tags" ADD CONSTRAINT "activity_tags_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_tags" ADD CONSTRAINT "activity_tags_tag_id_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."tags"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_tags" ADD CONSTRAINT "activity_tags_tagged_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("tagged_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity_template_visibility_rules" ADD CONSTRAINT "activity_template_visibility_rules_activity_template_version_id_activity_template_versions_id_fk" FOREIGN KEY ("activity_template_version_id") REFERENCES "public"."activity_template_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "career_entries" ADD CONSTRAINT "career_entries_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "career_entries" ADD CONSTRAINT "career_entries_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "career_entries" ADD CONSTRAINT "career_entries_verified_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("verified_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coverage_snapshots" ADD CONSTRAINT "coverage_snapshots_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coverage_snapshots" ADD CONSTRAINT "coverage_snapshots_curriculum_version_id_curriculum_versions_id_fk" FOREIGN KEY ("curriculum_version_id") REFERENCES "public"."curriculum_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coverage_snapshots" ADD CONSTRAINT "coverage_snapshots_review_period_id_review_periods_id_fk" FOREIGN KEY ("review_period_id") REFERENCES "public"."review_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "files" ADD CONSTRAINT "files_created_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_actions" ADD CONSTRAINT "pdp_actions_pdp_item_id_pdp_items_id_fk" FOREIGN KEY ("pdp_item_id") REFERENCES "public"."pdp_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_actions" ADD CONSTRAINT "pdp_actions_assigned_to_user_id_user_profiles_user_id_fk" FOREIGN KEY ("assigned_to_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_curriculum_mappings" ADD CONSTRAINT "pdp_curriculum_mappings_pdp_item_id_pdp_items_id_fk" FOREIGN KEY ("pdp_item_id") REFERENCES "public"."pdp_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_curriculum_mappings" ADD CONSTRAINT "pdp_curriculum_mappings_curriculum_node_id_curriculum_nodes_id_fk" FOREIGN KEY ("curriculum_node_id") REFERENCES "public"."curriculum_nodes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_curriculum_mappings" ADD CONSTRAINT "pdp_curriculum_mappings_mapped_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("mapped_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_evidence_links" ADD CONSTRAINT "pdp_evidence_links_pdp_item_id_pdp_items_id_fk" FOREIGN KEY ("pdp_item_id") REFERENCES "public"."pdp_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_evidence_links" ADD CONSTRAINT "pdp_evidence_links_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_evidence_links" ADD CONSTRAINT "pdp_evidence_links_linked_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("linked_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_items" ADD CONSTRAINT "pdp_items_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_items" ADD CONSTRAINT "pdp_items_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_items" ADD CONSTRAINT "pdp_items_review_period_id_review_periods_id_fk" FOREIGN KEY ("review_period_id") REFERENCES "public"."review_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_items" ADD CONSTRAINT "pdp_items_created_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_items" ADD CONSTRAINT "pdp_items_reviewed_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_reviews" ADD CONSTRAINT "pdp_reviews_pdp_item_id_pdp_items_id_fk" FOREIGN KEY ("pdp_item_id") REFERENCES "public"."pdp_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pdp_reviews" ADD CONSTRAINT "pdp_reviews_reviewer_user_id_user_profiles_user_id_fk" FOREIGN KEY ("reviewer_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placement_opportunities" ADD CONSTRAINT "placement_opportunities_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placement_opportunities" ADD CONSTRAINT "placement_opportunities_curriculum_node_id_curriculum_nodes_id_fk" FOREIGN KEY ("curriculum_node_id") REFERENCES "public"."curriculum_nodes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_career_entry_id_career_entries_id_fk" FOREIGN KEY ("career_entry_id") REFERENCES "public"."career_entries"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_programme_id_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."programmes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_supervisor_user_id_user_profiles_user_id_fk" FOREIGN KEY ("supervisor_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_educational_supervisor_user_id_user_profiles_user_id_fk" FOREIGN KEY ("educational_supervisor_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_folders" ADD CONSTRAINT "portfolio_folders_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_folders" ADD CONSTRAINT "portfolio_folders_training_stage_id_training_stages_id_fk" FOREIGN KEY ("training_stage_id") REFERENCES "public"."training_stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_folders" ADD CONSTRAINT "portfolio_folders_parent_folder_id_portfolio_folders_id_fk" FOREIGN KEY ("parent_folder_id") REFERENCES "public"."portfolio_folders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_settings" ADD CONSTRAINT "portfolio_settings_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_portfolio_type_id_portfolio_types_id_fk" FOREIGN KEY ("portfolio_type_id") REFERENCES "public"."portfolio_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_portfolio_type_version_id_portfolio_type_versions_id_fk" FOREIGN KEY ("portfolio_type_version_id") REFERENCES "public"."portfolio_type_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_owner_user_id_user_profiles_user_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_programme_id_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."programmes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_programme_version_id_programme_versions_id_fk" FOREIGN KEY ("programme_version_id") REFERENCES "public"."programme_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "public"."cohorts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_current_curriculum_version_id_curriculum_versions_id_fk" FOREIGN KEY ("current_curriculum_version_id") REFERENCES "public"."curriculum_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requirement_progress_snapshots" ADD CONSTRAINT "requirement_progress_snapshots_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requirement_progress_snapshots" ADD CONSTRAINT "requirement_progress_snapshots_requirement_set_id_requirement_sets_id_fk" FOREIGN KEY ("requirement_set_id") REFERENCES "public"."requirement_sets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requirement_progress_snapshots" ADD CONSTRAINT "requirement_progress_snapshots_review_period_id_review_periods_id_fk" FOREIGN KEY ("review_period_id") REFERENCES "public"."review_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_periods" ADD CONSTRAINT "review_periods_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_periods" ADD CONSTRAINT "review_periods_training_stage_id_training_stages_id_fk" FOREIGN KEY ("training_stage_id") REFERENCES "public"."training_stages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_periods" ADD CONSTRAINT "review_periods_folder_id_portfolio_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."portfolio_folders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "review_periods" ADD CONSTRAINT "review_periods_locked_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("locked_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_relationship_events" ADD CONSTRAINT "supervisor_relationship_events_supervisor_relationship_id_supervisor_relationships_id_fk" FOREIGN KEY ("supervisor_relationship_id") REFERENCES "public"."supervisor_relationships"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_relationship_events" ADD CONSTRAINT "supervisor_relationship_events_actor_user_id_user_profiles_user_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_relationships" ADD CONSTRAINT "supervisor_relationships_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_relationships" ADD CONSTRAINT "supervisor_relationships_trainee_user_id_user_profiles_user_id_fk" FOREIGN KEY ("trainee_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_relationships" ADD CONSTRAINT "supervisor_relationships_supervisor_user_id_user_profiles_user_id_fk" FOREIGN KEY ("supervisor_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_relationships" ADD CONSTRAINT "supervisor_relationships_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_relationships" ADD CONSTRAINT "supervisor_relationships_nominated_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("nominated_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "supervisor_relationships" ADD CONSTRAINT "supervisor_relationships_ended_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("ended_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tags" ADD CONSTRAINT "tags_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tags" ADD CONSTRAINT "tags_created_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_stages" ADD CONSTRAINT "training_stages_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_stages" ADD CONSTRAINT "training_stages_curriculum_version_id_curriculum_versions_id_fk" FOREIGN KEY ("curriculum_version_id") REFERENCES "public"."curriculum_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activities_portfolio_idx" ON "activities" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "activities_owner_idx" ON "activities" USING btree ("owner_user_id");--> statement-breakpoint
CREATE INDEX "activities_status_idx" ON "activities" USING btree ("submission_status");--> statement-breakpoint
CREATE INDEX "activity_attachments_activity_idx" ON "activity_attachments" USING btree ("activity_id");--> statement-breakpoint
CREATE INDEX "activity_comments_activity_idx" ON "activity_comments" USING btree ("activity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "activity_curriculum_mappings_activity_node_idx" ON "activity_curriculum_mappings" USING btree ("activity_id","curriculum_node_id");--> statement-breakpoint
CREATE INDEX "activity_curriculum_mappings_portfolio_idx" ON "activity_curriculum_mappings" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "activity_flags_activity_idx" ON "activity_flags" USING btree ("activity_id");--> statement-breakpoint
CREATE INDEX "activity_links_source_idx" ON "activity_links" USING btree ("source_activity_id");--> statement-breakpoint
CREATE INDEX "activity_links_target_idx" ON "activity_links" USING btree ("target_activity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "activity_revisions_activity_number_idx" ON "activity_revisions" USING btree ("activity_id","revision_number");--> statement-breakpoint
CREATE UNIQUE INDEX "activity_tags_activity_tag_idx" ON "activity_tags" USING btree ("activity_id","tag_id");--> statement-breakpoint
CREATE UNIQUE INDEX "activity_template_visibility_rules_version_role_idx" ON "activity_template_visibility_rules" USING btree ("activity_template_version_id","role_key");--> statement-breakpoint
CREATE INDEX "career_entries_portfolio_idx" ON "career_entries" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "coverage_snapshots_portfolio_idx" ON "coverage_snapshots" USING btree ("portfolio_id");--> statement-breakpoint
CREATE UNIQUE INDEX "files_storage_key_idx" ON "files" USING btree ("storage_provider","storage_bucket","storage_key");--> statement-breakpoint
CREATE INDEX "pdp_actions_item_idx" ON "pdp_actions" USING btree ("pdp_item_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pdp_curriculum_mappings_item_node_idx" ON "pdp_curriculum_mappings" USING btree ("pdp_item_id","curriculum_node_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pdp_evidence_links_item_activity_idx" ON "pdp_evidence_links" USING btree ("pdp_item_id","activity_id");--> statement-breakpoint
CREATE INDEX "pdp_items_portfolio_idx" ON "pdp_items" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "pdp_reviews_item_idx" ON "pdp_reviews" USING btree ("pdp_item_id");--> statement-breakpoint
CREATE INDEX "placement_opportunities_placement_idx" ON "placement_opportunities" USING btree ("placement_id");--> statement-breakpoint
CREATE INDEX "placements_portfolio_idx" ON "placements" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "portfolio_folders_portfolio_idx" ON "portfolio_folders" USING btree ("portfolio_id");--> statement-breakpoint
CREATE UNIQUE INDEX "portfolio_settings_portfolio_idx" ON "portfolio_settings" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "portfolios_owner_idx" ON "portfolios" USING btree ("owner_user_id");--> statement-breakpoint
CREATE INDEX "portfolios_programme_idx" ON "portfolios" USING btree ("programme_id");--> statement-breakpoint
CREATE INDEX "requirement_progress_snapshots_portfolio_idx" ON "requirement_progress_snapshots" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "review_periods_portfolio_idx" ON "review_periods" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "supervisor_relationship_events_relationship_idx" ON "supervisor_relationship_events" USING btree ("supervisor_relationship_id");--> statement-breakpoint
CREATE INDEX "supervisor_relationships_portfolio_idx" ON "supervisor_relationships" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "supervisor_relationships_supervisor_idx" ON "supervisor_relationships" USING btree ("supervisor_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "tags_tenant_name_idx" ON "tags" USING btree ("tenant_id","name");--> statement-breakpoint
CREATE UNIQUE INDEX "training_stages_portfolio_code_idx" ON "training_stages" USING btree ("portfolio_id","code");--> statement-breakpoint
ALTER TABLE "activity_templates" ADD CONSTRAINT "activity_templates_portfolio_type_id_portfolio_types_id_fk" FOREIGN KEY ("portfolio_type_id") REFERENCES "public"."portfolio_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_types" ADD CONSTRAINT "portfolio_types_default_curriculum_framework_id_curriculum_frameworks_id_fk" FOREIGN KEY ("default_curriculum_framework_id") REFERENCES "public"."curriculum_frameworks"("id") ON DELETE no action ON UPDATE no action;