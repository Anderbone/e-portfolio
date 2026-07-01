CREATE TABLE "assessment_case_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_request_id" uuid NOT NULL,
	"case_log_activity_id" uuid NOT NULL,
	"linked_by_user_id" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "assessment_reminders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_request_id" uuid NOT NULL,
	"reminder_type" text NOT NULL,
	"scheduled_at" timestamp with time zone NOT NULL,
	"sent_at" timestamp with time zone,
	"sent_by_user_id" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "assessment_request_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_request_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"actor_user_id" text,
	"event_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "assessment_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"trainee_user_id" text NOT NULL,
	"assessment_type_id" uuid NOT NULL,
	"placement_id" uuid,
	"case_log_activity_id" uuid,
	"requested_by_user_id" text NOT NULL,
	"assessor_user_id" text,
	"assessor_email" text,
	"assessor_name" text,
	"assessor_role_label" text,
	"request_message" text,
	"due_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"token_hash" text,
	"submitted_form_submission_id" uuid,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "assessment_type_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assessment_type_id" uuid NOT NULL,
	"form_template_version_id" uuid NOT NULL,
	"effective_from" timestamp with time zone,
	"effective_to" timestamp with time zone,
	"rule_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "assessment_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"assessment_category" text NOT NULL,
	"form_template_id" uuid NOT NULL,
	"requires_case_log" boolean DEFAULT false NOT NULL,
	"allows_external_assessor" boolean DEFAULT true NOT NULL,
	"allows_trainee_initiated" boolean DEFAULT true NOT NULL,
	"allows_assessor_initiated" boolean DEFAULT false NOT NULL,
	"max_curriculum_mappings" integer,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "form_answers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_submission_id" uuid NOT NULL,
	"field_key" text NOT NULL,
	"value_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"value_text_search" text,
	"answered_by_user_id" text,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "form_signatures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_submission_id" uuid NOT NULL,
	"signer_user_id" text,
	"signer_role" text NOT NULL,
	"signature_meaning" text NOT NULL,
	"signed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_address" text,
	"signature_hash" text NOT NULL,
	"revoked_at" timestamp with time zone,
	"revoke_reason" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "form_submission_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"form_submission_id" uuid NOT NULL,
	"revision_number" integer NOT NULL,
	"changed_by_user_id" text NOT NULL,
	"change_type" text NOT NULL,
	"before_jsonb" jsonb,
	"after_jsonb" jsonb,
	"reason" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "form_submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"form_template_version_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"subject_user_id" text NOT NULL,
	"completed_by_user_id" text,
	"activity_id" uuid,
	"assessment_request_id" uuid,
	"status" text DEFAULT 'draft' NOT NULL,
	"submitted_at" timestamp with time zone,
	"locked_at" timestamp with time zone,
	"locked_by_user_id" text,
	"voided_at" timestamp with time zone,
	"void_reason" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "assessment_case_links" ADD CONSTRAINT "assessment_case_links_assessment_request_id_assessment_requests_id_fk" FOREIGN KEY ("assessment_request_id") REFERENCES "public"."assessment_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_case_links" ADD CONSTRAINT "assessment_case_links_case_log_activity_id_activities_id_fk" FOREIGN KEY ("case_log_activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_case_links" ADD CONSTRAINT "assessment_case_links_linked_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("linked_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_reminders" ADD CONSTRAINT "assessment_reminders_assessment_request_id_assessment_requests_id_fk" FOREIGN KEY ("assessment_request_id") REFERENCES "public"."assessment_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_reminders" ADD CONSTRAINT "assessment_reminders_sent_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("sent_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_request_events" ADD CONSTRAINT "assessment_request_events_assessment_request_id_assessment_requests_id_fk" FOREIGN KEY ("assessment_request_id") REFERENCES "public"."assessment_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_request_events" ADD CONSTRAINT "assessment_request_events_actor_user_id_user_profiles_user_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_requests" ADD CONSTRAINT "assessment_requests_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_requests" ADD CONSTRAINT "assessment_requests_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_requests" ADD CONSTRAINT "assessment_requests_trainee_user_id_user_profiles_user_id_fk" FOREIGN KEY ("trainee_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_requests" ADD CONSTRAINT "assessment_requests_assessment_type_id_assessment_types_id_fk" FOREIGN KEY ("assessment_type_id") REFERENCES "public"."assessment_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_requests" ADD CONSTRAINT "assessment_requests_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_requests" ADD CONSTRAINT "assessment_requests_case_log_activity_id_activities_id_fk" FOREIGN KEY ("case_log_activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_requests" ADD CONSTRAINT "assessment_requests_requested_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("requested_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_requests" ADD CONSTRAINT "assessment_requests_assessor_user_id_user_profiles_user_id_fk" FOREIGN KEY ("assessor_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_type_versions" ADD CONSTRAINT "assessment_type_versions_assessment_type_id_assessment_types_id_fk" FOREIGN KEY ("assessment_type_id") REFERENCES "public"."assessment_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_type_versions" ADD CONSTRAINT "assessment_type_versions_form_template_version_id_form_template_versions_id_fk" FOREIGN KEY ("form_template_version_id") REFERENCES "public"."form_template_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_types" ADD CONSTRAINT "assessment_types_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_types" ADD CONSTRAINT "assessment_types_form_template_id_form_templates_id_fk" FOREIGN KEY ("form_template_id") REFERENCES "public"."form_templates"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_answers" ADD CONSTRAINT "form_answers_form_submission_id_form_submissions_id_fk" FOREIGN KEY ("form_submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_answers" ADD CONSTRAINT "form_answers_answered_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("answered_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_signatures" ADD CONSTRAINT "form_signatures_form_submission_id_form_submissions_id_fk" FOREIGN KEY ("form_submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_signatures" ADD CONSTRAINT "form_signatures_signer_user_id_user_profiles_user_id_fk" FOREIGN KEY ("signer_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submission_revisions" ADD CONSTRAINT "form_submission_revisions_form_submission_id_form_submissions_id_fk" FOREIGN KEY ("form_submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submission_revisions" ADD CONSTRAINT "form_submission_revisions_changed_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_form_template_version_id_form_template_versions_id_fk" FOREIGN KEY ("form_template_version_id") REFERENCES "public"."form_template_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_subject_user_id_user_profiles_user_id_fk" FOREIGN KEY ("subject_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_completed_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("completed_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_assessment_request_id_assessment_requests_id_fk" FOREIGN KEY ("assessment_request_id") REFERENCES "public"."assessment_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_locked_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("locked_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "assessment_case_links_request_case_idx" ON "assessment_case_links" USING btree ("assessment_request_id","case_log_activity_id");--> statement-breakpoint
CREATE INDEX "assessment_reminders_request_idx" ON "assessment_reminders" USING btree ("assessment_request_id");--> statement-breakpoint
CREATE INDEX "assessment_request_events_request_idx" ON "assessment_request_events" USING btree ("assessment_request_id");--> statement-breakpoint
CREATE INDEX "assessment_requests_portfolio_idx" ON "assessment_requests" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "assessment_requests_token_hash_idx" ON "assessment_requests" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "assessment_type_versions_type_idx" ON "assessment_type_versions" USING btree ("assessment_type_id");--> statement-breakpoint
CREATE UNIQUE INDEX "assessment_types_tenant_code_idx" ON "assessment_types" USING btree ("tenant_id","code");--> statement-breakpoint
CREATE UNIQUE INDEX "form_answers_submission_field_idx" ON "form_answers" USING btree ("form_submission_id","field_key");--> statement-breakpoint
CREATE INDEX "form_signatures_submission_idx" ON "form_signatures" USING btree ("form_submission_id");--> statement-breakpoint
CREATE UNIQUE INDEX "form_submission_revisions_submission_number_idx" ON "form_submission_revisions" USING btree ("form_submission_id","revision_number");--> statement-breakpoint
CREATE INDEX "form_submissions_portfolio_idx" ON "form_submissions" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "form_submissions_request_idx" ON "form_submissions" USING btree ("assessment_request_id");