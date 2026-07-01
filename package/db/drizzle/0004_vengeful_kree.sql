CREATE TABLE "msf_cycles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"placement_id" uuid,
	"review_period_id" uuid,
	"msf_type" text NOT NULL,
	"form_template_version_id" uuid NOT NULL,
	"opened_by_user_id" text NOT NULL,
	"opened_at" timestamp with time zone DEFAULT now() NOT NULL,
	"target_response_count" integer NOT NULL,
	"minimum_response_count" integer NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"closed_at" timestamp with time zone,
	"released_at" timestamp with time zone,
	"released_by_user_id" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "msf_rater_nominations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"msf_cycle_id" uuid NOT NULL,
	"nominated_by_user_id" text NOT NULL,
	"rater_user_id" text,
	"rater_email" text,
	"rater_name" text,
	"rater_role_label" text,
	"rater_group" text NOT NULL,
	"token_hash" text NOT NULL,
	"invited_at" timestamp with time zone,
	"responded_at" timestamp with time zone,
	"status" text DEFAULT 'nominated' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "msf_release_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"msf_report_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"actor_user_id" text,
	"event_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reason" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "msf_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"msf_cycle_id" uuid NOT NULL,
	"activity_id" uuid,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"response_count" integer NOT NULL,
	"report_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"narrative_summary" text,
	"release_status" text DEFAULT 'withheld' NOT NULL,
	"released_by_user_id" text,
	"released_at" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "msf_responses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"msf_cycle_id" uuid NOT NULL,
	"rater_nomination_id" uuid NOT NULL,
	"form_submission_id" uuid NOT NULL,
	"is_self_assessment" boolean DEFAULT false NOT NULL,
	"anonymity_group_key" text NOT NULL,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"included_in_report" boolean DEFAULT true NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "msf_cycles" ADD CONSTRAINT "msf_cycles_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_cycles" ADD CONSTRAINT "msf_cycles_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_cycles" ADD CONSTRAINT "msf_cycles_review_period_id_review_periods_id_fk" FOREIGN KEY ("review_period_id") REFERENCES "public"."review_periods"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_cycles" ADD CONSTRAINT "msf_cycles_form_template_version_id_form_template_versions_id_fk" FOREIGN KEY ("form_template_version_id") REFERENCES "public"."form_template_versions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_cycles" ADD CONSTRAINT "msf_cycles_opened_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("opened_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_cycles" ADD CONSTRAINT "msf_cycles_released_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("released_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_rater_nominations" ADD CONSTRAINT "msf_rater_nominations_msf_cycle_id_msf_cycles_id_fk" FOREIGN KEY ("msf_cycle_id") REFERENCES "public"."msf_cycles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_rater_nominations" ADD CONSTRAINT "msf_rater_nominations_nominated_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("nominated_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_rater_nominations" ADD CONSTRAINT "msf_rater_nominations_rater_user_id_user_profiles_user_id_fk" FOREIGN KEY ("rater_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_release_events" ADD CONSTRAINT "msf_release_events_msf_report_id_msf_reports_id_fk" FOREIGN KEY ("msf_report_id") REFERENCES "public"."msf_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_release_events" ADD CONSTRAINT "msf_release_events_actor_user_id_user_profiles_user_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_reports" ADD CONSTRAINT "msf_reports_msf_cycle_id_msf_cycles_id_fk" FOREIGN KEY ("msf_cycle_id") REFERENCES "public"."msf_cycles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_reports" ADD CONSTRAINT "msf_reports_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_reports" ADD CONSTRAINT "msf_reports_released_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("released_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_responses" ADD CONSTRAINT "msf_responses_msf_cycle_id_msf_cycles_id_fk" FOREIGN KEY ("msf_cycle_id") REFERENCES "public"."msf_cycles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_responses" ADD CONSTRAINT "msf_responses_rater_nomination_id_msf_rater_nominations_id_fk" FOREIGN KEY ("rater_nomination_id") REFERENCES "public"."msf_rater_nominations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "msf_responses" ADD CONSTRAINT "msf_responses_form_submission_id_form_submissions_id_fk" FOREIGN KEY ("form_submission_id") REFERENCES "public"."form_submissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "msf_cycles_portfolio_idx" ON "msf_cycles" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "msf_rater_nominations_cycle_idx" ON "msf_rater_nominations" USING btree ("msf_cycle_id");--> statement-breakpoint
CREATE INDEX "msf_rater_nominations_token_hash_idx" ON "msf_rater_nominations" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "msf_release_events_report_idx" ON "msf_release_events" USING btree ("msf_report_id");--> statement-breakpoint
CREATE INDEX "msf_reports_cycle_idx" ON "msf_reports" USING btree ("msf_cycle_id");--> statement-breakpoint
CREATE UNIQUE INDEX "msf_responses_nomination_idx" ON "msf_responses" USING btree ("rater_nomination_id");--> statement-breakpoint
CREATE INDEX "msf_responses_cycle_idx" ON "msf_responses" USING btree ("msf_cycle_id");