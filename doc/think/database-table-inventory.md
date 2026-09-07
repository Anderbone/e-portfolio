status: in-progress
created_at: 2026-07-01T15:52:00+01:00
updated_at: 2026-07-01T15:52:00+01:00

# Database Table Inventory

Reference counts come from repo/API/worker/db source search, excluding schema declarations and migrations. They are a triage signal, not a product metric.

Decisions:

- keep: required by seed data, active DB repos, or a visible workflow boundary.
- merge: can move into an existing generic table without losing the demo behavior.
- defer: low or no active runtime use; keep until the demo database/migration reset question is settled.
- delete: remove with no replacement. None in this pass.

## First Merge Batch

| Table | Owner | Refs | Seed | Decision | Replacement |
| --- | --- | ---: | --- | --- | --- |
| audit_read_events | identity/audit | 95 before removal | no | merge, done in migration `0019` | `audit_events` with `action = 'ai_governance_read'` and read reason in `after_jsonb.reason` |

## Identity And Organisation

| Table | Refs | Seed | Decision |
| --- | ---: | --- | --- |
| tenants | 1 | yes | keep |
| user_profiles | 31 | yes | keep |
| user_identifiers | 16 | no | defer |
| professional_registrations | 16 | no | defer |
| organisations | 44 | yes | keep |
| organisation_edges | 18 | no | defer |
| organisation_memberships | 30 | no | keep |
| training_sites | 31 | no | defer |
| departments | 32 | no | defer |
| programmes | 26 | yes | keep |
| programme_versions | 0 | no | defer |
| cohorts | 22 | no | defer |
| cohort_memberships | 27 | no | defer |
| role_definitions | 21 | no | keep |
| permission_definitions | 18 | no | keep |
| role_permission_defaults | 17 | no | keep |
| role_bindings | 24 | no | keep |
| access_grants | 17 | no | keep |
| access_grant_events | 15 | no | merge candidate |
| delegations | 29 | no | defer |
| support_access_sessions | 29 | no | defer |
| audit_events | 59 | no | keep |
| security_events | 16 | no | keep |
| notifications | 104 | no | keep |
| notification_templates | 6 | no | keep |
| notification_preferences | 6 | no | keep |

## Curriculum And Forms

| Table | Refs | Seed | Decision |
| --- | ---: | --- | --- |
| curriculum_frameworks | 3 | no | keep |
| curriculum_versions | 3 | no | keep |
| curriculum_nodes | 0 | no | defer |
| curriculum_node_edges | 0 | no | defer |
| curriculum_descriptors | 0 | no | defer |
| curriculum_tags | 0 | no | defer |
| curriculum_node_tags | 0 | no | defer |
| rating_scales | 0 | no | defer |
| rating_scale_versions | 0 | no | defer |
| rating_scale_options | 0 | no | defer |
| requirement_sets | 16 | no | keep |
| requirement_rules | 11 | no | keep |
| requirement_rule_conditions | 0 | no | merge candidate |
| requirement_rule_exemptions | 0 | no | defer |
| course_schedule_versions | 0 | no | defer |
| course_schedule_periods | 0 | no | defer |
| course_schedule_items | 0 | no | defer |
| teaching_sessions | 3 | no | defer |
| teaching_attendance | 13 | no | defer |
| curriculum_crosswalks | 0 | no | defer |
| curriculum_crosswalk_items | 0 | no | defer |
| portfolio_curriculum_assignments | 0 | no | defer |
| form_templates | 10 | yes | keep |
| form_template_versions | 10 | yes | keep |
| form_sections | 7 | yes | keep |
| form_fields | 9 | yes | keep |
| form_field_options | 7 | yes | keep |
| form_calculation_rules | 7 | yes | keep |

## Portfolio And Activities

| Table | Refs | Seed | Decision |
| --- | ---: | --- | --- |
| portfolio_types | 24 | yes | keep |
| portfolio_type_versions | 20 | no | defer |
| activity_templates | 32 | no | keep |
| activity_template_versions | 21 | no | defer |
| portfolios | 151 | yes | keep |
| portfolio_settings | 20 | no | defer |
| training_stages | 19 | no | defer |
| portfolio_folders | 19 | no | defer |
| review_periods | 25 | no | keep |
| career_entries | 20 | no | defer |
| placements | 51 | no | keep |
| placement_opportunities | 25 | no | defer |
| supervisor_relationships | 19 | no | keep |
| supervisor_relationship_events | 11 | no | merge candidate |
| activity_template_visibility_rules | 20 | no | defer |
| activities | 247 | yes | keep |
| case_logs | 6 | yes | keep |
| case_log_safety_checks | 15 | no | defer |
| activity_revisions | 19 | no | merge candidate |
| files | 49 | no | keep |
| activity_attachments | 15 | no | keep |
| tags | 21 | no | keep |
| activity_tags | 2 | no | keep |
| activity_links | 15 | no | keep |
| activity_comments | 15 | no | keep |
| activity_flags | 15 | no | keep |
| activity_curriculum_mappings | 19 | no | keep |
| pdp_items | 26 | no | keep |
| pdp_actions | 22 | no | keep |
| pdp_evidence_links | 19 | no | keep |
| pdp_curriculum_mappings | 19 | no | keep |
| pdp_reviews | 20 | no | defer |
| coverage_snapshots | 18 | no | keep |
| requirement_progress_snapshots | 15 | no | keep |

## Assessments And Supervision

| Table | Refs | Seed | Decision |
| --- | ---: | --- | --- |
| assessment_types | 8 | yes | keep |
| assessment_type_versions | 7 | yes | keep |
| assessment_requests | 31 | no | keep |
| assessment_request_events | 7 | no | merge candidate |
| assessment_reminders | 8 | no | merge candidate |
| assessment_case_links | 8 | no | merge candidate |
| form_submissions | 16 | no | keep |
| form_curriculum_mappings | 13 | no | keep |
| form_answers | 2 | no | keep |
| form_submission_revisions | 13 | no | merge candidate |
| form_signatures | 13 | no | keep |
| review_requests | 36 | no | keep |
| review_request_events | 14 | no | merge candidate |
| supervision_meetings | 16 | no | keep |
| supervision_meeting_attendees | 13 | no | keep |
| supervision_actions | 13 | no | keep |
| supervisor_reports | 40 | no | keep |
| tasks | 42 | no | keep |
| workflow_events | 17 | no | keep |
| workflow_rules | 7 | no | keep |

## MSF And Patient Feedback

| Table | Refs | Seed | Decision |
| --- | ---: | --- | --- |
| msf_cycles | 13 | no | keep |
| msf_rater_nominations | 11 | no | keep |
| msf_responses | 4 | no | keep |
| msf_reports | 28 | no | keep |
| msf_release_events | 6 | no | merge candidate |

## ARCP

| Table | Refs | Seed | Decision |
| --- | ---: | --- | --- |
| arcp_events | 35 | no | keep |
| arcp_panels | 6 | no | defer |
| arcp_panel_members | 6 | no | defer |
| arcp_reviewer_assignments | 5 | no | keep |
| arcp_access_windows | 7 | no | keep |
| arcp_preparation_checks | 8 | no | keep |
| arcp_evidence_packages | 7 | no | keep |
| arcp_reviewer_notes | 6 | no | keep |
| arcp_outcome_forms | 5 | no | keep |
| arcp_outcomes | 20 | no | keep |
| arcp_signoffs | 7 | no | keep |
| arcp_release_events | 7 | no | merge candidate |
| arcp_acknowledgements | 2 | no | keep |
| arcp_appeals | 11 | no | keep |
| arcp_action_items | 11 | no | keep |

## Compliance And Imports/Exports

| Table | Refs | Seed | Decision |
| --- | ---: | --- | --- |
| exam_types | 24 | no | keep |
| exam_diets | 22 | no | keep |
| exam_results | 30 | no | keep |
| mandatory_evidence_items | 21 | no | keep |
| certification_records | 24 | no | keep |
| training_time_records | 15 | no | keep |
| compliance_passport_snapshots | 0 | no | defer |
| import_mapping_templates | 6 | yes | keep |
| import_batches | 26 | no | keep |
| import_rows | 19 | no | keep |
| export_jobs | 65 | no | keep |
| data_retention_policies | 4 | no | keep |
| archive_jobs | 15 | no | keep |
| organisation_dashboard_snapshots | 10 | no | merge candidate |
| programme_dashboard_snapshots | 10 | no | merge candidate |
| portfolio_dashboard_snapshots | 10 | no | merge candidate |

## AI, MCP, Integrations, Workflow, Reporting

| Table | Refs | Seed | Decision |
| --- | ---: | --- | --- |
| ai_policies | 2 | yes | keep |
| ai_model_profiles | 2 | yes | keep |
| ai_prompt_templates | 2 | yes | keep |
| ai_jobs | 6 | no | keep |
| ai_model_runs | 3 | no | keep |
| ai_suggestions | 32 | no | keep |
| ai_redaction_findings | 5 | no | keep |
| ai_evidence_summaries | 2 | no | keep |
| ai_usage_ledger | 3 | no | keep |
| mcp_clients | 14 | yes | keep |
| mcp_servers | 0 | no | defer |
| mcp_tool_definitions | 14 | yes | keep |
| mcp_tool_permissions | 12 | no | defer |
| mcp_sessions | 1 | no | keep |
| mcp_tool_invocations | 2 | no | keep |
| mcp_resource_exposures | 0 | no | defer |
| mcp_approval_requests | 3 | no | keep |
| integration_connections | 33 | yes | keep |
| integration_service_accounts | 9 | no | defer |
| external_identity_links | 25 | no | defer |
| integration_sync_runs | 9 | no | defer |
| integration_webhook_events | 9 | no | defer |
| case_transfer_requests | 4 | no | keep |
| source_resource_references | 24 | no | keep |
| deidentified_case_summaries | 1 | no | keep |
| case_transfer_approvals | 1 | no | keep |
| provenance_records | 14 | no | keep |
| data_sharing_agreements | 33 | no | keep |

## Next Lowest-Risk Batches

1. Merge lifecycle event tables that duplicate `workflow_events` or `audit_events`: `access_grant_events`, `assessment_request_events`, `review_request_events`, `supervisor_relationship_events`, `msf_release_events`, and `arcp_release_events`.
2. Remove or merge zero-reference schema tables after the local DB reset decision: curriculum tags/descriptors/crosswalk child tables, course schedule tables, `mcp_resource_exposures`, and `mcp_servers`.
3. Re-check snapshot tables after reporting pages settle; dashboard snapshots are low-volume demo rows and can likely become one consolidated `reporting_snapshots` table if persisted snapshots remain useful.
