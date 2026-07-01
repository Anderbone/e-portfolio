CREATE TABLE "arcp_access_windows" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"access_starts_at" timestamp with time zone NOT NULL,
	"access_ends_at" timestamp with time zone NOT NULL,
	"permissions_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"granted_by_user_id" text NOT NULL,
	"revoked_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_acknowledgements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"trainee_user_id" text NOT NULL,
	"acknowledged_at" timestamp with time zone DEFAULT now() NOT NULL,
	"acknowledgement_text" text,
	"understands_not_accepts_boolean" boolean DEFAULT true NOT NULL,
	"appeal_intent" boolean DEFAULT false NOT NULL,
	"signature_hash" text NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_action_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"assigned_to_user_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"due_date" date,
	"status" text DEFAULT 'open' NOT NULL,
	"linked_pdp_item_id" uuid,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_appeals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"raised_by_user_id" text NOT NULL,
	"raised_at" timestamp with time zone DEFAULT now() NOT NULL,
	"appeal_reason" text NOT NULL,
	"status" text DEFAULT 'submitted' NOT NULL,
	"outcome_notes" text,
	"resolved_at" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"programme_id" uuid,
	"organisation_id" uuid,
	"review_period_id" uuid,
	"arcp_type" text NOT NULL,
	"review_date" date NOT NULL,
	"review_period_start" date NOT NULL,
	"review_period_end" date NOT NULL,
	"status" text DEFAULT 'scheduled' NOT NULL,
	"scheduled_by_user_id" text NOT NULL,
	"scheduled_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_evidence_packages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"generated_by_user_id" text NOT NULL,
	"included_folder_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"included_review_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"included_activity_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"included_requirement_snapshot_id" uuid,
	"package_status" text DEFAULT 'draft' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_outcome_forms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"form_submission_id" uuid NOT NULL,
	"generated_by_user_id" text NOT NULL,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"validation_status" text DEFAULT 'pending' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_outcomes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"outcome_code" text NOT NULL,
	"outcome_label" text NOT NULL,
	"recommendations" text,
	"conditions" text,
	"next_review_date" date,
	"extension_required" boolean DEFAULT false NOT NULL,
	"additional_training_time" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_panel_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_panel_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"panel_role" text NOT NULL,
	"attendance_status" text DEFAULT 'expected' NOT NULL,
	"can_sign" boolean DEFAULT false NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_panels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"organisation_id" uuid,
	"programme_id" uuid,
	"panel_date" date NOT NULL,
	"name" text NOT NULL,
	"chair_user_id" text,
	"status" text DEFAULT 'planned' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_preparation_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"check_key" text NOT NULL,
	"check_status" text NOT NULL,
	"message" text,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_release_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"released_by_user_id" text NOT NULL,
	"released_at" timestamp with time zone DEFAULT now() NOT NULL,
	"release_note" text,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_reviewer_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"arcp_panel_id" uuid,
	"reviewer_user_id" text NOT NULL,
	"assigned_by_user_id" text NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_reviewer_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"reviewer_user_id" text NOT NULL,
	"note_text" text NOT NULL,
	"visibility" text DEFAULT 'private_to_reviewer' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "arcp_signoffs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"arcp_event_id" uuid NOT NULL,
	"form_submission_id" uuid NOT NULL,
	"signer_user_id" text NOT NULL,
	"signer_role" text NOT NULL,
	"signed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"signature_hash" text NOT NULL,
	"revoked_at" timestamp with time zone,
	"revoke_reason" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "arcp_access_windows" ADD CONSTRAINT "arcp_access_windows_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_access_windows" ADD CONSTRAINT "arcp_access_windows_user_id_user_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_access_windows" ADD CONSTRAINT "arcp_access_windows_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_access_windows" ADD CONSTRAINT "arcp_access_windows_granted_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("granted_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_acknowledgements" ADD CONSTRAINT "arcp_acknowledgements_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_acknowledgements" ADD CONSTRAINT "arcp_acknowledgements_trainee_user_id_user_profiles_user_id_fk" FOREIGN KEY ("trainee_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_action_items" ADD CONSTRAINT "arcp_action_items_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_action_items" ADD CONSTRAINT "arcp_action_items_assigned_to_user_id_user_profiles_user_id_fk" FOREIGN KEY ("assigned_to_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_action_items" ADD CONSTRAINT "arcp_action_items_linked_pdp_item_id_pdp_items_id_fk" FOREIGN KEY ("linked_pdp_item_id") REFERENCES "public"."pdp_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_appeals" ADD CONSTRAINT "arcp_appeals_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_appeals" ADD CONSTRAINT "arcp_appeals_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_appeals" ADD CONSTRAINT "arcp_appeals_raised_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("raised_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_events" ADD CONSTRAINT "arcp_events_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_events" ADD CONSTRAINT "arcp_events_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_events" ADD CONSTRAINT "arcp_events_programme_id_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."programmes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_events" ADD CONSTRAINT "arcp_events_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_events" ADD CONSTRAINT "arcp_events_review_period_id_review_periods_id_fk" FOREIGN KEY ("review_period_id") REFERENCES "public"."review_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_events" ADD CONSTRAINT "arcp_events_scheduled_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("scheduled_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_evidence_packages" ADD CONSTRAINT "arcp_evidence_packages_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_evidence_packages" ADD CONSTRAINT "arcp_evidence_packages_generated_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("generated_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_evidence_packages" ADD CONSTRAINT "arcp_evidence_packages_included_requirement_snapshot_id_requirement_progress_snapshots_id_fk" FOREIGN KEY ("included_requirement_snapshot_id") REFERENCES "public"."requirement_progress_snapshots"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_outcome_forms" ADD CONSTRAINT "arcp_outcome_forms_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_outcome_forms" ADD CONSTRAINT "arcp_outcome_forms_form_submission_id_form_submissions_id_fk" FOREIGN KEY ("form_submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_outcome_forms" ADD CONSTRAINT "arcp_outcome_forms_generated_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("generated_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_outcomes" ADD CONSTRAINT "arcp_outcomes_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_panel_members" ADD CONSTRAINT "arcp_panel_members_arcp_panel_id_arcp_panels_id_fk" FOREIGN KEY ("arcp_panel_id") REFERENCES "public"."arcp_panels"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_panel_members" ADD CONSTRAINT "arcp_panel_members_user_id_user_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_panels" ADD CONSTRAINT "arcp_panels_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_panels" ADD CONSTRAINT "arcp_panels_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_panels" ADD CONSTRAINT "arcp_panels_programme_id_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."programmes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_panels" ADD CONSTRAINT "arcp_panels_chair_user_id_user_profiles_user_id_fk" FOREIGN KEY ("chair_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_preparation_checks" ADD CONSTRAINT "arcp_preparation_checks_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_release_events" ADD CONSTRAINT "arcp_release_events_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_release_events" ADD CONSTRAINT "arcp_release_events_released_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("released_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_reviewer_assignments" ADD CONSTRAINT "arcp_reviewer_assignments_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_reviewer_assignments" ADD CONSTRAINT "arcp_reviewer_assignments_arcp_panel_id_arcp_panels_id_fk" FOREIGN KEY ("arcp_panel_id") REFERENCES "public"."arcp_panels"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_reviewer_assignments" ADD CONSTRAINT "arcp_reviewer_assignments_reviewer_user_id_user_profiles_user_id_fk" FOREIGN KEY ("reviewer_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_reviewer_assignments" ADD CONSTRAINT "arcp_reviewer_assignments_assigned_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("assigned_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_reviewer_notes" ADD CONSTRAINT "arcp_reviewer_notes_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_reviewer_notes" ADD CONSTRAINT "arcp_reviewer_notes_reviewer_user_id_user_profiles_user_id_fk" FOREIGN KEY ("reviewer_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_signoffs" ADD CONSTRAINT "arcp_signoffs_arcp_event_id_arcp_events_id_fk" FOREIGN KEY ("arcp_event_id") REFERENCES "public"."arcp_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_signoffs" ADD CONSTRAINT "arcp_signoffs_form_submission_id_form_submissions_id_fk" FOREIGN KEY ("form_submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "arcp_signoffs" ADD CONSTRAINT "arcp_signoffs_signer_user_id_user_profiles_user_id_fk" FOREIGN KEY ("signer_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "arcp_access_windows_user_portfolio_idx" ON "arcp_access_windows" USING btree ("user_id","portfolio_id");--> statement-breakpoint
CREATE UNIQUE INDEX "arcp_acknowledgements_event_trainee_idx" ON "arcp_acknowledgements" USING btree ("arcp_event_id","trainee_user_id");--> statement-breakpoint
CREATE INDEX "arcp_action_items_event_idx" ON "arcp_action_items" USING btree ("arcp_event_id");--> statement-breakpoint
CREATE INDEX "arcp_appeals_event_idx" ON "arcp_appeals" USING btree ("arcp_event_id");--> statement-breakpoint
CREATE INDEX "arcp_events_portfolio_idx" ON "arcp_events" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "arcp_evidence_packages_event_idx" ON "arcp_evidence_packages" USING btree ("arcp_event_id");--> statement-breakpoint
CREATE INDEX "arcp_outcome_forms_event_idx" ON "arcp_outcome_forms" USING btree ("arcp_event_id");--> statement-breakpoint
CREATE INDEX "arcp_outcomes_event_idx" ON "arcp_outcomes" USING btree ("arcp_event_id");--> statement-breakpoint
CREATE UNIQUE INDEX "arcp_panel_members_panel_user_idx" ON "arcp_panel_members" USING btree ("arcp_panel_id","user_id");--> statement-breakpoint
CREATE INDEX "arcp_panels_programme_date_idx" ON "arcp_panels" USING btree ("programme_id","panel_date");--> statement-breakpoint
CREATE UNIQUE INDEX "arcp_preparation_checks_event_key_idx" ON "arcp_preparation_checks" USING btree ("arcp_event_id","check_key");--> statement-breakpoint
CREATE INDEX "arcp_release_events_event_idx" ON "arcp_release_events" USING btree ("arcp_event_id");--> statement-breakpoint
CREATE INDEX "arcp_reviewer_assignments_event_idx" ON "arcp_reviewer_assignments" USING btree ("arcp_event_id");--> statement-breakpoint
CREATE INDEX "arcp_reviewer_notes_event_idx" ON "arcp_reviewer_notes" USING btree ("arcp_event_id");--> statement-breakpoint
CREATE INDEX "arcp_signoffs_event_idx" ON "arcp_signoffs" USING btree ("arcp_event_id");