CREATE TABLE "case_transfer_approvals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_transfer_request_id" uuid NOT NULL,
	"approver_user_id" text NOT NULL,
	"approver_role" text NOT NULL,
	"decision" text NOT NULL,
	"decision_reason" text,
	"decided_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "case_transfer_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"trainee_user_id" text NOT NULL,
	"integration_connection_id" uuid NOT NULL,
	"source_system" text NOT NULL,
	"source_case_reference_hash" text NOT NULL,
	"requested_by_user_id" text NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text DEFAULT 'requested' NOT NULL,
	"rejection_reason" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "data_sharing_agreements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"source_organisation_id" uuid,
	"target_organisation_id" uuid,
	"agreement_type" text NOT NULL,
	"allowed_data_categories_jsonb" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"prohibited_data_categories_jsonb" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"effective_from" date NOT NULL,
	"effective_to" date,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "deidentified_case_summaries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_transfer_request_id" uuid NOT NULL,
	"portfolio_id" uuid NOT NULL,
	"placement_id" uuid,
	"specialty" text,
	"setting" text,
	"case_date_bucket" text NOT NULL,
	"educational_summary" text NOT NULL,
	"trainee_role" text,
	"learning_points" text,
	"excluded_identifiers_jsonb" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"redaction_status" text DEFAULT 'pending' NOT NULL,
	"approved_by_user_id" text,
	"approved_at" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "external_identity_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"integration_connection_id" uuid NOT NULL,
	"external_user_id" text NOT NULL,
	"external_identifier_type" text,
	"external_identifier_value" text,
	"verified_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "integration_connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"organisation_id" uuid,
	"connection_type" text NOT NULL,
	"vendor_name" text NOT NULL,
	"protocol" text NOT NULL,
	"base_url" text,
	"status" text DEFAULT 'active' NOT NULL,
	"config_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_by_user_id" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "integration_service_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"integration_connection_id" uuid NOT NULL,
	"name" text NOT NULL,
	"external_client_id" text,
	"scope_jsonb" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"token_status" text DEFAULT 'active' NOT NULL,
	"last_rotated_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "integration_sync_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"integration_connection_id" uuid NOT NULL,
	"sync_type" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"records_processed" integer DEFAULT 0 NOT NULL,
	"records_failed" integer DEFAULT 0 NOT NULL,
	"error_summary" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "integration_webhook_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"integration_connection_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"external_event_id" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"payload_hash" text NOT NULL,
	"processing_status" text DEFAULT 'received' NOT NULL,
	"error_message" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mcp_approval_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"mcp_tool_invocation_id" uuid NOT NULL,
	"requested_by_user_id" text NOT NULL,
	"approver_user_id" text,
	"approval_status" text DEFAULT 'pending' NOT NULL,
	"approval_reason" text,
	"decided_at" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mcp_clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" text NOT NULL,
	"client_type" text NOT NULL,
	"owner_user_id" text,
	"status" text DEFAULT 'active' NOT NULL,
	"allowed_scopes_jsonb" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mcp_resource_exposures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"resource_type" text NOT NULL,
	"resource_id" uuid NOT NULL,
	"exposure_uri" text NOT NULL,
	"allowed_client_id" uuid,
	"allowed_user_id" text,
	"expires_at" timestamp with time zone NOT NULL,
	"redaction_policy_id" uuid,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mcp_servers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"base_url" text NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"registered_by_user_id" text,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mcp_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"mcp_client_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"session_context_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"starts_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ends_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mcp_tool_definitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"tool_name" text NOT NULL,
	"description" text,
	"input_schema_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"output_schema_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"risk_level" text DEFAULT 'low' NOT NULL,
	"requires_human_approval" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mcp_tool_invocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"mcp_session_id" uuid NOT NULL,
	"mcp_tool_definition_id" uuid NOT NULL,
	"invoked_by_user_id" text NOT NULL,
	"input_hash" text NOT NULL,
	"output_hash" text,
	"resource_type" text NOT NULL,
	"resource_id" uuid NOT NULL,
	"status" text DEFAULT 'requested' NOT NULL,
	"risk_level" text NOT NULL,
	"human_approval_id" uuid,
	"invoked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "mcp_tool_permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"mcp_client_id" uuid NOT NULL,
	"mcp_tool_definition_id" uuid NOT NULL,
	"permission_key" text NOT NULL,
	"scope_type" text NOT NULL,
	"scope_id" uuid NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "provenance_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"target_resource_type" text NOT NULL,
	"target_resource_id" uuid NOT NULL,
	"source_system" text NOT NULL,
	"source_resource_type" text NOT NULL,
	"source_reference_hash" text NOT NULL,
	"activity_type" text NOT NULL,
	"agent_user_id" text,
	"agent_organisation_id" uuid,
	"occurred_at" timestamp with time zone NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL,
	"provenance_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "source_resource_references" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_transfer_request_id" uuid NOT NULL,
	"resource_type" text NOT NULL,
	"external_resource_id_hash" text NOT NULL,
	"resource_version" text,
	"resource_timestamp" timestamp with time zone,
	"metadata_jsonb" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "case_transfer_approvals" ADD CONSTRAINT "case_transfer_approvals_case_transfer_request_id_case_transfer_requests_id_fk" FOREIGN KEY ("case_transfer_request_id") REFERENCES "public"."case_transfer_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_transfer_approvals" ADD CONSTRAINT "case_transfer_approvals_approver_user_id_user_profiles_user_id_fk" FOREIGN KEY ("approver_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_transfer_requests" ADD CONSTRAINT "case_transfer_requests_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_transfer_requests" ADD CONSTRAINT "case_transfer_requests_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_transfer_requests" ADD CONSTRAINT "case_transfer_requests_trainee_user_id_user_profiles_user_id_fk" FOREIGN KEY ("trainee_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_transfer_requests" ADD CONSTRAINT "case_transfer_requests_integration_connection_id_integration_connections_id_fk" FOREIGN KEY ("integration_connection_id") REFERENCES "public"."integration_connections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "case_transfer_requests" ADD CONSTRAINT "case_transfer_requests_requested_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("requested_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_sharing_agreements" ADD CONSTRAINT "data_sharing_agreements_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_sharing_agreements" ADD CONSTRAINT "data_sharing_agreements_source_organisation_id_organisations_id_fk" FOREIGN KEY ("source_organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "data_sharing_agreements" ADD CONSTRAINT "data_sharing_agreements_target_organisation_id_organisations_id_fk" FOREIGN KEY ("target_organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deidentified_case_summaries" ADD CONSTRAINT "deidentified_case_summaries_case_transfer_request_id_case_transfer_requests_id_fk" FOREIGN KEY ("case_transfer_request_id") REFERENCES "public"."case_transfer_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deidentified_case_summaries" ADD CONSTRAINT "deidentified_case_summaries_portfolio_id_portfolios_id_fk" FOREIGN KEY ("portfolio_id") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deidentified_case_summaries" ADD CONSTRAINT "deidentified_case_summaries_placement_id_placements_id_fk" FOREIGN KEY ("placement_id") REFERENCES "public"."placements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deidentified_case_summaries" ADD CONSTRAINT "deidentified_case_summaries_approved_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("approved_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "external_identity_links" ADD CONSTRAINT "external_identity_links_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "external_identity_links" ADD CONSTRAINT "external_identity_links_user_id_user_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "external_identity_links" ADD CONSTRAINT "external_identity_links_integration_connection_id_integration_connections_id_fk" FOREIGN KEY ("integration_connection_id") REFERENCES "public"."integration_connections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_connections" ADD CONSTRAINT "integration_connections_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_connections" ADD CONSTRAINT "integration_connections_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_connections" ADD CONSTRAINT "integration_connections_created_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_service_accounts" ADD CONSTRAINT "integration_service_accounts_integration_connection_id_integration_connections_id_fk" FOREIGN KEY ("integration_connection_id") REFERENCES "public"."integration_connections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_sync_runs" ADD CONSTRAINT "integration_sync_runs_integration_connection_id_integration_connections_id_fk" FOREIGN KEY ("integration_connection_id") REFERENCES "public"."integration_connections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_webhook_events" ADD CONSTRAINT "integration_webhook_events_integration_connection_id_integration_connections_id_fk" FOREIGN KEY ("integration_connection_id") REFERENCES "public"."integration_connections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_approval_requests" ADD CONSTRAINT "mcp_approval_requests_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_approval_requests" ADD CONSTRAINT "mcp_approval_requests_mcp_tool_invocation_id_mcp_tool_invocations_id_fk" FOREIGN KEY ("mcp_tool_invocation_id") REFERENCES "public"."mcp_tool_invocations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_approval_requests" ADD CONSTRAINT "mcp_approval_requests_requested_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("requested_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_approval_requests" ADD CONSTRAINT "mcp_approval_requests_approver_user_id_user_profiles_user_id_fk" FOREIGN KEY ("approver_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_clients" ADD CONSTRAINT "mcp_clients_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_clients" ADD CONSTRAINT "mcp_clients_owner_user_id_user_profiles_user_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_resource_exposures" ADD CONSTRAINT "mcp_resource_exposures_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_resource_exposures" ADD CONSTRAINT "mcp_resource_exposures_allowed_client_id_mcp_clients_id_fk" FOREIGN KEY ("allowed_client_id") REFERENCES "public"."mcp_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_resource_exposures" ADD CONSTRAINT "mcp_resource_exposures_allowed_user_id_user_profiles_user_id_fk" FOREIGN KEY ("allowed_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_resource_exposures" ADD CONSTRAINT "mcp_resource_exposures_redaction_policy_id_ai_policies_id_fk" FOREIGN KEY ("redaction_policy_id") REFERENCES "public"."ai_policies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_servers" ADD CONSTRAINT "mcp_servers_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_servers" ADD CONSTRAINT "mcp_servers_registered_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("registered_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_sessions" ADD CONSTRAINT "mcp_sessions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_sessions" ADD CONSTRAINT "mcp_sessions_mcp_client_id_mcp_clients_id_fk" FOREIGN KEY ("mcp_client_id") REFERENCES "public"."mcp_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_sessions" ADD CONSTRAINT "mcp_sessions_user_id_user_profiles_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_tool_definitions" ADD CONSTRAINT "mcp_tool_definitions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_tool_invocations" ADD CONSTRAINT "mcp_tool_invocations_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_tool_invocations" ADD CONSTRAINT "mcp_tool_invocations_mcp_session_id_mcp_sessions_id_fk" FOREIGN KEY ("mcp_session_id") REFERENCES "public"."mcp_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_tool_invocations" ADD CONSTRAINT "mcp_tool_invocations_mcp_tool_definition_id_mcp_tool_definitions_id_fk" FOREIGN KEY ("mcp_tool_definition_id") REFERENCES "public"."mcp_tool_definitions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_tool_invocations" ADD CONSTRAINT "mcp_tool_invocations_invoked_by_user_id_user_profiles_user_id_fk" FOREIGN KEY ("invoked_by_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_tool_permissions" ADD CONSTRAINT "mcp_tool_permissions_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_tool_permissions" ADD CONSTRAINT "mcp_tool_permissions_mcp_client_id_mcp_clients_id_fk" FOREIGN KEY ("mcp_client_id") REFERENCES "public"."mcp_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mcp_tool_permissions" ADD CONSTRAINT "mcp_tool_permissions_mcp_tool_definition_id_mcp_tool_definitions_id_fk" FOREIGN KEY ("mcp_tool_definition_id") REFERENCES "public"."mcp_tool_definitions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provenance_records" ADD CONSTRAINT "provenance_records_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provenance_records" ADD CONSTRAINT "provenance_records_agent_user_id_user_profiles_user_id_fk" FOREIGN KEY ("agent_user_id") REFERENCES "public"."user_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provenance_records" ADD CONSTRAINT "provenance_records_agent_organisation_id_organisations_id_fk" FOREIGN KEY ("agent_organisation_id") REFERENCES "public"."organisations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "source_resource_references" ADD CONSTRAINT "source_resource_references_case_transfer_request_id_case_transfer_requests_id_fk" FOREIGN KEY ("case_transfer_request_id") REFERENCES "public"."case_transfer_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "case_transfer_approvals_request_idx" ON "case_transfer_approvals" USING btree ("case_transfer_request_id");--> statement-breakpoint
CREATE INDEX "case_transfer_requests_portfolio_idx" ON "case_transfer_requests" USING btree ("portfolio_id");--> statement-breakpoint
CREATE INDEX "data_sharing_agreements_tenant_idx" ON "data_sharing_agreements" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "deidentified_case_summaries_request_idx" ON "deidentified_case_summaries" USING btree ("case_transfer_request_id");--> statement-breakpoint
CREATE INDEX "external_identity_links_user_idx" ON "external_identity_links" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "integration_connections_tenant_idx" ON "integration_connections" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "integration_service_accounts_connection_idx" ON "integration_service_accounts" USING btree ("integration_connection_id");--> statement-breakpoint
CREATE INDEX "integration_sync_runs_connection_idx" ON "integration_sync_runs" USING btree ("integration_connection_id");--> statement-breakpoint
CREATE UNIQUE INDEX "integration_webhook_events_external_idx" ON "integration_webhook_events" USING btree ("integration_connection_id","external_event_id");--> statement-breakpoint
CREATE INDEX "mcp_approval_requests_invocation_idx" ON "mcp_approval_requests" USING btree ("mcp_tool_invocation_id");--> statement-breakpoint
CREATE INDEX "mcp_clients_tenant_idx" ON "mcp_clients" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "mcp_resource_exposures_resource_idx" ON "mcp_resource_exposures" USING btree ("resource_type","resource_id");--> statement-breakpoint
CREATE INDEX "mcp_servers_tenant_idx" ON "mcp_servers" USING btree ("tenant_id");--> statement-breakpoint
CREATE INDEX "mcp_sessions_client_user_idx" ON "mcp_sessions" USING btree ("mcp_client_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "mcp_tool_definitions_tenant_name_idx" ON "mcp_tool_definitions" USING btree ("tenant_id","tool_name");--> statement-breakpoint
CREATE INDEX "mcp_tool_invocations_session_idx" ON "mcp_tool_invocations" USING btree ("mcp_session_id");--> statement-breakpoint
CREATE INDEX "mcp_tool_permissions_client_idx" ON "mcp_tool_permissions" USING btree ("mcp_client_id");--> statement-breakpoint
CREATE INDEX "provenance_records_target_idx" ON "provenance_records" USING btree ("target_resource_type","target_resource_id");--> statement-breakpoint
CREATE INDEX "source_resource_references_request_idx" ON "source_resource_references" USING btree ("case_transfer_request_id");