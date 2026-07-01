CREATE TABLE "case_log_safety_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_log_id" uuid,
	"case_log_activity_id" uuid NOT NULL,
	"check_type" text NOT NULL,
	"result" text NOT NULL,
	"findings_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"checked_by_user_id" text,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "case_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"activity_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"placement_id" uuid,
	"case_date" date,
	"case_date_precision" text DEFAULT 'unknown' NOT NULL,
	"specialty" text,
	"setting" text,
	"patient_age_band" text,
	"patient_gender_code" text,
	"clinical_theme" text,
	"diagnosis_category" text,
	"procedure_category" text,
	"complexity_level" text,
	"trainee_role" text,
	"reflection_summary" text,
	"deidentified_confirmed" boolean DEFAULT false NOT NULL,
	"deidentified_by_user_id" text,
	"deidentified_at" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "case_log_safety_checks" ADD CONSTRAINT "case_log_safety_checks_case_log_id_case_logs_id_fk" FOREIGN KEY ("case_log_id") REFERENCES "public"."case_logs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_log_safety_checks" ADD CONSTRAINT "case_log_safety_checks_case_log_activity_id_activities_id_fk" FOREIGN KEY ("case_log_activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_log_safety_checks" ADD CONSTRAINT "case_log_safety_checks_checked_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("checked_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_logs" ADD CONSTRAINT "case_logs_activity_id_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_logs" ADD CONSTRAINT "case_logs_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_logs" ADD CONSTRAINT "case_logs_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_logs" ADD CONSTRAINT "case_logs_deidentified_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("deidentified_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "case_log_safety_checks_case_log_idx" ON "case_log_safety_checks" USING btree ("case_log_id");--> statement-breakpoint
CREATE INDEX "case_log_safety_checks_activity_idx" ON "case_log_safety_checks" USING btree ("case_log_activity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "case_logs_activity_idx" ON "case_logs" USING btree ("activity_id");--> statement-breakpoint
CREATE INDEX "case_logs_portfolio_idx" ON "case_logs" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "case_logs_placement_idx" ON "case_logs" USING btree ("placement_id");--> statement-breakpoint
CREATE INDEX "case_logs_case_date_idx" ON "case_logs" USING btree ("case_date");