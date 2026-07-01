Below is a **full-platform feature and database blueprint** for a PortfolioBuilder / Portfolio Online-style system, extended with AI, MCP, hospital evidence transfer, curriculum versioning, and full multi-role governance.

This is **not** PortfolioBuilder’s private schema. It is a proposed schema and business model for your own platform, designed from the public workflows and features that are visible. Public docs show the important product shape: PortfolioBuilder supports programmes of work, assessment/appraisal tools such as WPBA, MSF and ARCP, activity templates such as case logs and structured reflection, competency frameworks, and PDP learning goals. ([portfoliobuilder.eu][1]) Portfolio Online docs also show that completed WPBAs become portfolio activities that can be mapped to curricula, supervisors can view portfolios and complete reports/assessments, and ARCP can be scheduled, reviewed, signed off, released, and acknowledged online. ([portfolioonline.zendesk.com][2])

---

# 1. Platform concept

The system should be built around these core objects:

```text
Tenant
  Organisation
    Programme
      Curriculum Version
      Course Schedule Version
      Portfolio Type
        Portfolio
          Training Stage / Folder / Review Period
          Placement / Post
          PDP
          Activities / Evidence
          Assessments / Reviews / MSF / ARCP
```

The key design principle:

```text
Everything important is versioned.
Everything sensitive is permission-scoped.
Everything submitted is auditable.
Everything AI does is suggestion-first unless explicitly approved.
```

The platform should support:

```text
Trainee / learner portfolio
Trainer / supervisor dashboard
Assessor workflow
External assessor token workflow
MSF / 360 feedback
Patient feedback
PDP and learning plans
Case logs
Reflections
Upload evidence
Structured activity templates
Curriculum mapping
Requirement tracking
Course schedule versioning
WPBA
Supervisor reports
ARCP / review panels
Outcome sign-off and release
Trainee acknowledgement
Appeals / outcome follow-up
College / deanery / hospital dashboards
Audit and compliance
Migration/import/export
AI redaction and evidence mapping
MCP-controlled agent workflows
Hospital/EHR evidence transfer
```

Portfolio Online’s public about page says the platform is a web-based tool for psychiatry trainees to build an electronic repository of professional activities, development, achievements and WPBAs, designed around curricula and reflection; it also shows large-scale usage figures: 287k registered users, 17k portfolios, 3.8M forms, 3.3M activities, and 10.7M competency mappings. ([portfolioonline.co.uk][3])

---

# 2. Shared database conventions

Use these on nearly every table unless there is a reason not to:

```text
id
tenant_id
created_at
updated_at
deleted_at
created_by_user_id
updated_by_user_id
status
metadata_jsonb
```

Use `deleted_at` for soft delete. For submitted, signed, released, or audited records, never hard-delete except under a controlled retention/legal process.

Use these common state fields:

```text
status
- draft
- active
- pending
- submitted
- locked
- signed
- released
- acknowledged
- archived
- revoked
- cancelled
```

Use these common time fields where relevant:

```text
starts_at
ends_at
effective_from
effective_to
published_at
submitted_at
locked_at
signed_at
released_at
acknowledged_at
revoked_at
```

Use these common source/provenance fields:

```text
source_type              -- manual, import, api, ehr, lms, ai, migration
source_system
source_reference
source_version
source_hash
```

Use JSONB for flexible form schemas, extracted metadata, AI output, and integration payloads, but keep core relationships relational.

---

# 3. Roles and permission model

Better Auth should handle login/session/authentication. Your application should handle **authorisation** through role bindings and resource-specific grants.

## 3.1 Main roles

```text
system_owner
tenant_admin
college_admin
deanery_admin
school_admin
programme_admin
hospital_admin
department_admin
training_programme_director
director_of_medical_education
head_of_school
portfolio_owner / trainee / learner
clinical_supervisor
educational_supervisor
appraiser
mentor
assessor
external_assessor
msf_rater
patient_feedback_rater
arcp_reviewer
arcp_panel_chair
arcp_lay_representative
auditor
revalidation_officer
support_agent
data_protection_officer
integration_service_account
ai_service_account
mcp_client
```

Important: a person can have multiple roles in different scopes.

Example:

```text
Dr Smith
- clinical_supervisor for Portfolio A during Placement 1
- assessor for Portfolio B for one WPBA only
- arcp_reviewer for School X during June 2027 review window
- programme_admin for Programme Y
```

## 3.2 Permission dimensions

Permissions are not just “role = admin.” They are scoped by:

```text
tenant
organisation
programme
cohort
portfolio
placement
review_period
activity
form_submission
assessment_request
msf_cycle
arcp_event
integration_connection
```

## 3.3 Permission tables

```text
user_profiles
- user_id                         -- Better Auth user id
- tenant_id
- full_name
- preferred_name
- display_name
- primary_email
- phone
- timezone
- locale
- avatar_file_id
- status
- onboarding_status
- profile_completed_at
```

```text
user_identifiers
- id
- user_id
- identifier_type                 -- gmc, rcpsych_membership, staff_number, student_id, nhs_email, local_hr_id
- identifier_value
- issuing_body
- verified_at
- verified_by_user_id
- expires_at
- is_primary
```

```text
professional_registrations
- id
- user_id
- profession
- regulator
- registration_number
- registration_status
- valid_from
- valid_to
- specialty
- grade
- verified_at
```

```text
role_definitions
- id
- tenant_id
- key                             -- trainee, supervisor, arcp_reviewer, deanery_admin
- name
- description
- is_system_role
- is_assignable_by_admin
- is_assignable_by_trainee
- status
```

```text
permission_definitions
- id
- key                             -- portfolio.read, activity.create, arcp.sign, msf.release
- resource_type
- action                          -- read, create, update, submit, sign, release, revoke, export, audit
- description
- risk_level                      -- low, medium, high, restricted
```

```text
role_permission_defaults
- id
- role_definition_id
- permission_definition_id
- allowed
- constraints_jsonb               -- e.g. only own portfolio, only assigned portfolios, only review window
```

```text
role_bindings
- id
- user_id
- role_definition_id
- scope_type                      -- tenant, organisation, programme, portfolio, placement, arcp_event
- scope_id
- starts_at
- ends_at
- assigned_by_user_id
- assignment_reason
- status
```

```text
access_grants
- id
- grantee_user_id
- resource_type                   -- portfolio, activity, form_submission, arcp_event, report
- resource_id
- permission_key
- grant_type                      -- supervisor_nomination, arcp_window, assessor_invite, admin_assignment, emergency_access
- starts_at
- ends_at
- granted_by_user_id
- accepted_at
- revoked_at
- revoked_by_user_id
- revoke_reason
```

```text
access_grant_events
- id
- access_grant_id
- event_type                      -- created, accepted, extended, narrowed, revoked, expired
- actor_user_id
- event_at
- before_jsonb
- after_jsonb
```

```text
delegations
- id
- from_user_id
- to_user_id
- scope_type
- scope_id
- permission_key
- starts_at
- ends_at
- reason
- approved_by_user_id
- status
```

```text
support_access_sessions
- id
- support_user_id
- target_user_id
- reason
- ticket_reference
- starts_at
- ends_at
- approved_by_user_id
- status
- read_only
```

## 3.4 Permission logic

Effective permission should be calculated as:

```text
effective_permissions =
  Better Auth identity is active
  + role bindings
  + organisation/programme membership
  + supervisor/trainee relationship
  + assessment invitation
  + ARCP reviewer assignment/access window
  + explicit access grants
  - expired grants
  - revoked grants
  - denied by locked/released/read-only state
  - denied by data classification
```

## 3.5 Permission rules

```text
Trainee
- can create activities in own portfolio
- can draft reflections and keep them private
- can submit assessment requests
- can nominate supervisors
- can end supervisor access
- can acknowledge ARCP outcome
- cannot edit assessor-submitted content after submission
- cannot see anonymous MSF individual identities

Supervisor
- can view assigned trainee portfolio according to relationship dates
- can create supervision notes
- can complete WPBA, PSR, ESR-style reports
- can release MSF only if policy allows
- cannot access trainee portfolio after relationship ended unless another grant exists

Assessor
- can complete only the requested assessment
- can view only trainee-provided context required for that assessment
- cannot browse full portfolio unless also supervisor/reviewer

External assessor
- can access via secure token or account invitation
- can submit one form or specific allowed forms
- token expires
- cannot view other evidence unless attached to request

Deanery / programme admin
- can manage cohorts, placements, ARCP scheduling, panels, imports, reports
- can generate ARCP outcome forms
- can release outcomes after sign-off
- cannot sign ARCP outcome if policy says only reviewer/head can sign

ARCP reviewer
- can view assigned trainee portfolio during review window
- can complete/review outcome forms
- can sign if panel role allows
- access auto-expires

Auditor
- read-only access to records and audit logs
- may export only if export permission granted
- cannot edit portfolio content

AI service
- can read only scoped inputs for a job
- can create suggestions/findings
- cannot silently alter submitted evidence
- cannot sign, release, or acknowledge anything

MCP client
- can expose resources/tools only under explicit user/session/org policy
- high-risk tools require human confirmation
```

Portfolio Online docs show that supervisees grant supervisors access, and supervisors can then view portfolios, write supervision notes, complete WPBAs, complete reports, release MSF feedback, and view past/partial forms. ([portfolioonline.zendesk.com][4]) The same docs show that supervisor access can be ended when supervision changes. ([portfolioonline.zendesk.com][5])

---

# 4. Tenant, organisation, programme schema

## 4.1 Multi-tenant organisation model

```text
tenants
- id
- name
- slug
- tenant_type                     -- college, hospital_group, university, training_provider, regulator
- legal_entity_name
- country_code
- default_timezone
- default_locale
- support_email
- data_controller_name
- status
- settings_jsonb
```

```text
organisations
- id
- tenant_id
- parent_organisation_id
- name
- slug
- organisation_type               -- college, deanery, school, trust, hospital, department, university, training_site
- external_code
- country_code
- address_jsonb
- contact_email
- status
```

```text
organisation_edges
- id
- tenant_id
- parent_organisation_id
- child_organisation_id
- relationship_type               -- owns, commissions, hosts_training, accredits, manages
- starts_at
- ends_at
```

```text
organisation_memberships
- id
- tenant_id
- organisation_id
- user_id
- membership_type                 -- staff, trainee, supervisor, admin, reviewer, auditor
- job_title
- starts_at
- ends_at
- source_type
- source_reference
- status
```

## 4.2 Programmes and cohorts

```text
programmes
- id
- tenant_id
- organisation_id
- name
- programme_type                  -- specialty_training, credential, appraisal, undergraduate, nursing, allied_health
- specialty
- qualification_awarded
- default_portfolio_type_id
- status
```

```text
programme_versions
- id
- programme_id
- version_label                   -- 2026 intake, v2, curriculum_2026
- effective_from
- effective_to
- curriculum_version_id
- course_schedule_version_id
- status                          -- draft, published, retired
- published_at
- published_by_user_id
```

```text
cohorts
- id
- tenant_id
- programme_id
- name                            -- Aug 2026 CT1, 2027 MSc cohort
- intake_date
- expected_completion_date
- status
```

```text
cohort_memberships
- id
- cohort_id
- user_id
- portfolio_id
- joined_at
- left_at
- status
```

```text
training_sites
- id
- tenant_id
- organisation_id
- name
- site_type                       -- hospital, clinic, community, university, simulation_centre
- address_jsonb
- contact_user_id
- status
```

```text
departments
- id
- tenant_id
- organisation_id
- training_site_id
- name
- specialty
- code
- status
```

## Features supported

```text
- College can manage multiple schools/deaneries.
- Hospital can host trainees from many programmes.
- University/college can run cohorts.
- Programme can switch to new curriculum every 4–5 years.
- Organisations can share training responsibility without sharing all data.
```

---

# 5. Curriculum, objectives, course schedule, requirements

This is one of the most important areas. Do **not** hard-code objectives.

Every curriculum, course schedule, requirement, scale, and form must be versioned. Published versions should become immutable.

Portfolio Online’s public help says activities and assessments are mapped to curricula, portfolio cards visualise curriculum coverage, and coverage can be broken down by training level/folder. ([portfolioonline.zendesk.com][6])

## 5.1 Curriculum tables

```text
curriculum_frameworks
- id
- tenant_id
- name
- description
- profession
- specialty
- owning_organisation_id
- external_reference
- status
```

```text
curriculum_versions
- id
- curriculum_framework_id
- version_label                   -- 2016, 2022, 2026, v3.0
- version_number
- effective_from
- effective_to
- publication_status              -- draft, consultation, pilot, published, retired
- published_at
- published_by_user_id
- change_summary
- migration_notes
```

```text
curriculum_nodes
- id
- curriculum_version_id
- parent_node_id
- code                            -- HLO1, GPC2, EPA3, LO4.1
- title
- description
- node_type                       -- domain, outcome, capability, competency, objective, descriptor, skill
- training_level                  -- CT1, CT2, ST4, year_1, all
- required
- sort_order
- status
```

```text
curriculum_node_edges
- id
- curriculum_version_id
- parent_node_id
- child_node_id
- relationship_type               -- contains, prerequisite, supports, maps_to, replaces
- sort_order
```

```text
curriculum_descriptors
- id
- curriculum_node_id
- descriptor_type                 -- knowledge, skill, behaviour, entrustment, evidence_hint, assessment_hint
- text
- level_label
- sort_order
```

```text
curriculum_tags
- id
- tenant_id
- name
- tag_type                        -- specialty, capability_group, clinical_theme, professional_theme
- status
```

```text
curriculum_node_tags
- id
- curriculum_node_id
- curriculum_tag_id
```

## 5.2 Rating scales and entrustment scales

```text
rating_scales
- id
- tenant_id
- name
- scale_type                      -- likert, entrustability, yes_no, traffic_light, numeric
- description
- status
```

```text
rating_scale_versions
- id
- rating_scale_id
- version_label
- effective_from
- effective_to
- status
```

```text
rating_scale_options
- id
- rating_scale_version_id
- value
- label
- description
- score
- sort_order
```

## 5.3 Requirement engine

```text
requirement_sets
- id
- tenant_id
- programme_version_id
- curriculum_version_id
- name
- applies_to_level                -- CT1, CT2, year_1, all
- review_period_type              -- six_month, annual, placement, final
- status
```

```text
requirement_rules
- id
- requirement_set_id
- rule_key
- title
- description
- rule_type                       -- min_count, coverage, mandatory_document, supervisor_signoff, date_based, composite
- evidence_type                   -- WPBA, reflection, case_log, certificate, MSF, PSR, ESR, QIP
- assessment_type_id
- curriculum_node_id
- minimum_count
- maximum_count
- minimum_unique_assessors
- minimum_unique_placements
- due_offset_days
- severity                        -- info, warning, blocking
- rule_jsonb
- status
```

```text
requirement_rule_conditions
- id
- requirement_rule_id
- condition_type                  -- training_level, ltft_percent, programme_pathway, specialty, placement_type
- operator                        -- equals, in, between, exists, not_exists
- value_jsonb
```

```text
requirement_rule_exemptions
- id
- requirement_rule_id
- portfolio_id
- granted_by_user_id
- reason
- starts_at
- ends_at
- status
```

## 5.4 Course schedule engine

```text
course_schedule_versions
- id
- tenant_id
- programme_id
- curriculum_version_id
- name
- version_label
- effective_from
- effective_to
- publication_status
- published_at
- published_by_user_id
```

```text
course_schedule_periods
- id
- course_schedule_version_id
- code                            -- year_1, CT1, semester_2, block_4
- title
- period_type                     -- year, semester, module, placement_block, review_period
- starts_after_days
- duration_days
- sort_order
```

```text
course_schedule_items
- id
- course_schedule_period_id
- title
- description
- item_type                       -- placement, module, teaching, objective, assessment, review, mandatory_training
- required
- recommended_start_day
- recommended_due_day
- placement_type
- organisation_type
- curriculum_node_id
- requirement_rule_id
- sort_order
```

```text
teaching_sessions
- id
- tenant_id
- programme_id
- course_schedule_item_id
- title
- description
- session_type                    -- lecture, simulation, workshop, clinic, e_learning
- scheduled_start_at
- scheduled_end_at
- location
- online_url
- status
```

```text
teaching_attendance
- id
- teaching_session_id
- user_id
- attendance_status               -- attended, absent, excused, partial
- recorded_by_user_id
- evidence_activity_id
```

## 5.5 Curriculum migration / crosswalk

```text
curriculum_crosswalks
- id
- from_curriculum_version_id
- to_curriculum_version_id
- name
- status                          -- draft, reviewed, approved, published
- approved_by_user_id
- approved_at
```

```text
curriculum_crosswalk_items
- id
- curriculum_crosswalk_id
- from_curriculum_node_id
- to_curriculum_node_id
- mapping_type                    -- equivalent, partial, split, merged, retired, new
- confidence
- rationale
- requires_human_review
```

```text
portfolio_curriculum_assignments
- id
- portfolio_id
- curriculum_version_id
- assigned_from
- assigned_to
- assignment_reason               -- new_portfolio, transition, credential, admin_override
- assigned_by_user_id
- status
```

## Business rules

```text
- Draft curriculum can be edited.
- Published curriculum cannot be edited; publish a new version instead.
- Existing portfolios stay on their assigned curriculum version unless migrated.
- Crosswalks allow old evidence to contribute to new curriculum coverage where approved.
- Requirement rules are evaluated against review periods, training levels, and programme version.
- Course schedules are versioned separately from curricula, because teaching delivery may change faster than objectives.
```

---

# 6. Portfolio, career history, placements, folders

Portfolio Online docs show that trainees create folders for each training level, add posts/placements through career history, create PDPs linked to placements, add activities such as reflections/case logs/supervision notes, and organise activities with tags. ([portfolioonline.zendesk.com][7])

## 6.1 Portfolio type and instance

```text
portfolio_types
- id
- tenant_id
- name                            -- Psychiatry Trainee, FOM Trainee, GP Trainee, Nursing Student, Consultant Credential
- description
- owner_role_key                  -- trainee, student, doctor, appraisee
- default_curriculum_framework_id
- default_form_pack_id
- status
```

```text
portfolio_type_versions
- id
- portfolio_type_id
- version_label
- effective_from
- effective_to
- default_layout_jsonb
- default_folder_rules_jsonb
- default_activity_templates_jsonb
- default_permissions_jsonb
- status
```

```text
portfolios
- id
- tenant_id
- portfolio_type_id
- portfolio_type_version_id
- owner_user_id
- programme_id
- programme_version_id
- cohort_id
- title
- training_start_date
- expected_completion_date
- actual_completion_date
- portfolio_status                -- active, paused, completed, read_only, archived, transferred
- visibility_status               -- private, supervised, review_window, organisation_visible
- current_training_level
- current_curriculum_version_id
```

```text
portfolio_settings
- id
- portfolio_id
- allow_supervisor_comments
- allow_trainee_private_reflections
- allow_external_assessors
- require_ai_redaction_before_submit
- require_supervisor_attestation_for_case_import
- settings_jsonb
```

## 6.2 Training stages, folders, review periods

```text
training_stages
- id
- portfolio_id
- curriculum_version_id
- code                            -- CT1, CT2, ST4, year_1
- title
- starts_on
- ends_on
- ltft_percent
- status
```

```text
portfolio_folders
- id
- portfolio_id
- training_stage_id
- parent_folder_id
- folder_type                     -- training_level, review_period, placement, appraisal_year, custom
- name
- description
- starts_on
- ends_on
- sort_order
- included_in_reviews_by_default
- status
```

```text
review_periods
- id
- portfolio_id
- training_stage_id
- folder_id
- name
- review_type                     -- interim, annual, placement, final, custom
- starts_on
- ends_on
- lock_status                     -- open, locked_by_supervisor, locked_by_arcp, archived
- locked_at
- locked_by_user_id
```

## 6.3 Career history and placements

```text
career_entries
- id
- portfolio_id
- entry_type                      -- training_post, non_training_post, absence, out_of_programme, research, maternity, sickness
- title
- organisation_id
- department_id
- starts_on
- ends_on
- ltft_percent
- description
- verified_by_user_id
- verified_at
- status
```

```text
placements
- id
- portfolio_id
- career_entry_id
- organisation_id
- training_site_id
- department_id
- programme_id
- placement_title
- specialty
- placement_type                  -- hospital, community, academic, simulation, research, primary_care
- starts_on
- ends_on
- ltft_percent
- supervisor_user_id
- educational_supervisor_user_id
- status
```

```text
placement_opportunities
- id
- placement_id
- curriculum_node_id
- opportunity_type                -- clinic, procedure, ward_round, teaching, leadership, research
- description
- expected_exposure_level
```

## 6.4 Supervisor relationships

```text
supervisor_relationships
- id
- portfolio_id
- trainee_user_id
- supervisor_user_id
- supervisor_role                 -- clinical_supervisor, educational_supervisor, mentor, appraiser, tpd
- placement_id
- starts_on
- ends_on
- nominated_by_user_id
- accepted_at
- ended_at
- ended_by_user_id
- status                          -- nominated, active, ended, rejected
```

```text
supervisor_relationship_events
- id
- supervisor_relationship_id
- event_type                      -- nominated, accepted, ended, extended, role_changed
- actor_user_id
- event_at
- notes
```

## Business rules

```text
- Portfolio belongs to the owner, but visible sections depend on permissions.
- Training stages/folders define what evidence belongs to each period.
- Review periods can overlap folders; ARCP form pre-population should include folders overlapping the ARCP period.
- Supervisor access begins only after nomination/assignment and ends automatically on relationship end date.
- Ended supervisors retain access only to forms they authored, unless policy says otherwise.
```

---

# 7. Activities, evidence, uploads, tags

The simplest powerful model:

```text
Everything in the portfolio is an activity.
Some activities are manually created.
Some activities are generated from forms.
Some activities are imported from hospital/LMS/legacy systems.
Some activities are follow-ups to other activities.
```

## 7.1 Activity templates

```text
activity_templates
- id
- tenant_id
- portfolio_type_id
- name                            -- Case Log, Reflection, Supervision Note, Certificate, QIP
- activity_type
- description
- icon_key
- status
```

```text
activity_template_versions
- id
- activity_template_id
- version_label
- effective_from
- effective_to
- schema_jsonb                    -- fields, layout, validation, help text
- publication_status              -- draft, published, retired
- published_at
```

```text
activity_template_visibility_rules
- id
- activity_template_version_id
- role_key
- can_create
- can_view
- can_edit_before_submit
- can_comment
- can_map_to_curriculum
- constraints_jsonb
```

## 7.2 Activity records

```text
activities
- id
- tenant_id
- portfolio_id
- activity_template_version_id
- folder_id
- training_stage_id
- review_period_id
- placement_id
- creator_user_id
- owner_user_id
- activity_type                   -- reflection, case_log, certificate, wpba, msf_report, supervision, arcp_outcome
- title
- occurred_on
- summary
- body_jsonb
- body_text_search
- visibility                      -- private, supervisor_visible, reviewer_visible, organisation_visible
- submission_status               -- draft, submitted, verified, locked, archived
- redaction_status                -- not_checked, pending, passed, warning, blocked, human_approved
- source_type
- source_system
- source_reference
```

```text
activity_revisions
- id
- activity_id
- revision_number
- changed_by_user_id
- change_type                     -- create, edit, submit, lock, redact, admin_correction
- before_jsonb
- after_jsonb
- change_reason
- created_at
```

```text
activity_attachments
- id
- activity_id
- file_id
- attachment_type                 -- upload, generated_pdf, imported_document, image, certificate
- caption
- redaction_status
- virus_scan_status
- uploaded_by_user_id
```

```text
files
- id
- tenant_id
- storage_provider
- storage_bucket
- storage_key
- original_filename
- mime_type
- size_bytes
- sha256_hash
- encryption_key_reference
- virus_scan_status
- created_by_user_id
- created_at
```

## 7.3 Tags and follow-up

```text
tags
- id
- tenant_id
- name
- tag_type                        -- personal, programme_required, deanery_required, system, ai_suggested
- colour_key
- created_by_user_id
- status
```

```text
activity_tags
- id
- activity_id
- tag_id
- tagged_by_user_id
- source_type                     -- user, rule, ai, import
```

```text
activity_links
- id
- source_activity_id
- target_activity_id
- link_type                       -- follow_up, supports, references, correction, replaces, generated_from
- created_by_user_id
```

```text
activity_comments
- id
- activity_id
- author_user_id
- comment_text
- visibility
- parent_comment_id
- submitted_at
- deleted_at
```

```text
activity_flags
- id
- activity_id
- flag_type                       -- identifiable_data, concern, missing_mapping, duplicate, needs_review
- severity
- raised_by_user_id
- source_type                     -- user, ai, rule, auditor
- status
- resolved_by_user_id
- resolved_at
```

## Business rules

```text
- Draft activity visible only to creator/owner unless shared.
- Submitted activity can be included in review.
- Locked activity cannot be edited; only correction/revision note allowed.
- Deleted activity is soft-deleted; linked follow-ups must not become inaccessible.
- Each activity may map to multiple curriculum nodes.
- Programme can define required tags for ARCP preparation.
```

---

# 8. Curriculum mapping and coverage

## 8.1 Mapping tables

```text
activity_curriculum_mappings
- id
- activity_id
- curriculum_node_id
- portfolio_id
- curriculum_version_id
- mapping_source                  -- trainee, supervisor, assessor, rule, ai_suggestion, migration
- confidence
- mapped_by_user_id
- verified_by_user_id
- verified_at
- status                          -- suggested, accepted, rejected, verified, retired
- notes
```

```text
pdp_curriculum_mappings
- id
- pdp_item_id
- curriculum_node_id
- mapped_by_user_id
- status
```

```text
form_curriculum_mappings
- id
- form_submission_id
- curriculum_node_id
- mapped_by_user_id
- status
```

```text
coverage_snapshots
- id
- portfolio_id
- curriculum_version_id
- review_period_id
- generated_at
- coverage_jsonb                  -- counts, mapped activities, gaps, warnings
- generated_by                    -- rule_engine, admin, ai
```

```text
requirement_progress_snapshots
- id
- portfolio_id
- requirement_set_id
- review_period_id
- generated_at
- progress_jsonb
- missing_items_jsonb
- blocking_items_jsonb
```

## Business rules

```text
- Mapping can be suggested by AI, but accepted by trainee/supervisor/reviewer.
- Requirement progress is calculated from submitted/verified activities only unless policy allows draft evidence.
- Coverage snapshots should be recalculated after mapping changes, form submissions, folder date changes, or curriculum assignment changes.
- Reviewers need a frozen snapshot at ARCP form generation time.
```

---

# 9. PDP and learning plan

PortfolioBuilder’s public page says PDP lets users create rolling achievable learning goals linked to framework competencies. ([portfoliobuilder.eu][1])

## 9.1 PDP tables

```text
pdp_items
- id
- portfolio_id
- placement_id
- review_period_id
- title
- learning_need
- objective
- action_plan
- success_criteria
- target_date
- priority                         -- low, normal, high
- status                           -- planned, in_progress, achieved, deferred, cancelled
- created_by_user_id
- reviewed_by_user_id
- achieved_at
```

```text
pdp_actions
- id
- pdp_item_id
- title
- description
- due_date
- assigned_to_user_id
- status                           -- open, done, cancelled
```

```text
pdp_evidence_links
- id
- pdp_item_id
- activity_id
- link_reason
- linked_by_user_id
```

```text
pdp_reviews
- id
- pdp_item_id
- reviewer_user_id
- review_date
- comment
- outcome                          -- continue, achieved, revise, defer
- created_at
```

## Business rules

```text
- PDP item can link to competencies and evidence.
- Placement cannot have PDP if placement record is missing.
- Supervisor can comment/review PDP but should not silently rewrite trainee-owned reflection.
- PDP can generate tasks/reminders.
- ARCP/ESR should pull active and achieved PDP items within review period.
```

---

# 10. Form engine, WPBA, assessments

Do not hard-code forms. Use a versioned form engine.

Portfolio Online docs say WPBAs can be started by trainees or assessors; clinical WPBAs should be linked to a case log; completed WPBAs automatically become portfolio activities and can be mapped to curricula. ([portfolioonline.zendesk.com][2])

## 10.1 Form template schema

```text
form_templates
- id
- tenant_id
- name
- form_type                       -- wpba, msf, review, arcp, patient_feedback, survey, certificate
- description
- owner_organisation_id
- status
```

```text
form_template_versions
- id
- form_template_id
- version_label
- effective_from
- effective_to
- schema_jsonb                    -- sections, fields, validations, branching, scoring
- print_schema_jsonb
- publication_status              -- draft, published, retired
- published_at
- published_by_user_id
```

```text
form_sections
- id
- form_template_version_id
- parent_section_id
- key
- title
- description
- sort_order
- visibility_rule_jsonb
```

```text
form_fields
- id
- form_template_version_id
- section_id
- key
- label
- help_text
- field_type                      -- text, rich_text, select, multi_select, date, rating, file, signature, curriculum_picker
- required
- read_only_role_keys
- editable_role_keys
- validation_jsonb
- default_value_jsonb
- sort_order
```

```text
form_field_options
- id
- form_field_id
- value
- label
- score
- sort_order
- active
```

```text
form_calculation_rules
- id
- form_template_version_id
- rule_key
- rule_type                       -- score, required_if, show_if, warning, outcome_code
- expression_jsonb
- error_message
```

## 10.2 Assessment types

```text
assessment_types
- id
- tenant_id
- code                            -- CBD, ACE, DOPS, MiniCEX, PSR, ESR
- name
- description
- assessment_category             -- clinical, non_clinical, supervisor_report, observed, discussion
- form_template_id
- requires_case_log
- allows_external_assessor
- allows_trainee_initiated
- allows_assessor_initiated
- max_curriculum_mappings
- status
```

```text
assessment_type_versions
- id
- assessment_type_id
- form_template_version_id
- effective_from
- effective_to
- rule_jsonb
- status
```

## 10.3 Assessment requests

```text
assessment_requests
- id
- tenant_id
- portfolio_id
- trainee_user_id
- assessment_type_id
- placement_id
- case_log_activity_id
- requested_by_user_id
- assessor_user_id
- assessor_email
- assessor_name
- assessor_role_label
- request_message
- due_at
- expires_at
- status                          -- draft, sent, opened, in_progress, submitted, expired, cancelled
- token_hash
- submitted_form_submission_id
```

```text
assessment_request_events
- id
- assessment_request_id
- event_type                      -- created, sent, opened, reminder_sent, reassigned, submitted, cancelled, expired
- actor_user_id
- event_at
- metadata_jsonb
```

```text
assessment_reminders
- id
- assessment_request_id
- reminder_type                   -- automatic, manual
- scheduled_at
- sent_at
- sent_by_user_id
- status
```

## 10.4 Form submission tables

```text
form_submissions
- id
- tenant_id
- form_template_version_id
- portfolio_id
- subject_user_id                 -- trainee/appraisee
- completed_by_user_id            -- assessor/supervisor/reviewer
- activity_id                     -- generated activity after submit
- assessment_request_id
- status                          -- draft, submitted, locked, signed, released, voided
- submitted_at
- locked_at
- locked_by_user_id
- voided_at
- void_reason
```

```text
form_answers
- id
- form_submission_id
- field_key
- value_jsonb
- value_text_search
- answered_by_user_id
- answered_at
```

```text
form_submission_revisions
- id
- form_submission_id
- revision_number
- changed_by_user_id
- change_type                     -- draft_edit, submit, correction, admin_unlock, void
- before_jsonb
- after_jsonb
- reason
- created_at
```

```text
form_signatures
- id
- form_submission_id
- signer_user_id
- signer_role
- signature_meaning               -- author, supervisor_approval, panel_signoff, trainee_acknowledgement
- signed_at
- ip_address
- signature_hash
- revoked_at
- revoke_reason
```

## Business rules

```text
- Published form versions are immutable.
- Draft form submission can be saved.
- Assessor sees only their assigned form plus context.
- Submitted form becomes locked according to assessment policy.
- Completed WPBA creates an activity automatically.
- Clinical WPBA should link to case log when required.
- Reopening a locked form requires explicit unlock/correction workflow.
- Every form revision is attributable to a user account.
```

---

# 11. Case logs and clinical evidence

Case logs deserve structured fields because they power WPBA linkage, AI redaction, specialty exposure tracking, and hospital import.

```text
case_logs
- id
- activity_id
- portfolio_id
- placement_id
- case_date                       -- can be approximate or month-only depending policy
- case_date_precision             -- day, month, quarter, year, unknown
- specialty
- setting                         -- inpatient, outpatient, emergency, community, primary_care
- patient_age_band
- patient_gender_code
- clinical_theme
- diagnosis_category
- procedure_category
- complexity_level
- trainee_role                    -- observer, assistant, primary, supervised_primary
- reflection_summary
- deidentified_confirmed
- deidentified_by_user_id
- deidentified_at
```

```text
case_log_safety_checks
- id
- case_log_id
- check_type                      -- ai_phi_scan, human_review, supervisor_attestation
- result                          -- passed, warning, failed, approved
- findings_jsonb
- checked_by_user_id
- checked_at
```

```text
assessment_case_links
- id
- assessment_request_id
- case_log_activity_id
- link_status
- linked_by_user_id
```

Business rules:

```text
- Store educational case data, not patient record data.
- Never require patient name, NHS number, full date of birth, address, or exact identifiers.
- AI should scan case log before submission.
- Supervisor/hospital attestation can confirm case authenticity without revealing patient identity.
```

---

# 12. Reviews and supervision

Portfolio Online docs list online reviews including induction meeting, supervision session, psychiatric supervision report, ARCP educational supervisor summary report, and ARCP. ([portfolioonline.zendesk.com][8])

## 12.1 Review request workflow

```text
review_requests
- id
- portfolio_id
- review_type                     -- induction, supervision_session, psr, esr, arcp_es_summary, custom
- requested_by_user_id
- reviewer_user_id
- reviewer_email
- placement_id
- review_period_id
- message
- due_at
- status                          -- draft, sent, opened, submitted, cancelled, expired
- form_submission_id
```

```text
review_request_events
- id
- review_request_id
- event_type
- actor_user_id
- event_at
- metadata_jsonb
```

## 12.2 Supervision meetings

```text
supervision_meetings
- id
- portfolio_id
- placement_id
- supervisor_user_id
- meeting_type                    -- induction, regular, end_of_post, concern, career, pastoral
- scheduled_at
- occurred_at
- location
- status                          -- scheduled, completed, cancelled, missed
- summary
- agreed_actions
- activity_id                     -- generated supervision activity
```

```text
supervision_meeting_attendees
- id
- supervision_meeting_id
- user_id
- attendee_role                   -- trainee, supervisor, observer
- attendance_status
```

```text
supervision_actions
- id
- supervision_meeting_id
- title
- description
- assigned_to_user_id
- due_date
- status
- linked_pdp_item_id
```

## 12.3 Supervisor reports

```text
supervisor_reports
- id
- portfolio_id
- placement_id
- review_period_id
- report_type                     -- clinical_supervisor_report, educational_supervisor_report, psychiatric_supervision_report
- supervisor_user_id
- form_submission_id
- status                          -- draft, submitted, signed, released
- submitted_at
```

Business rules:

```text
- Trainee can request a review.
- Supervisor can initiate some reviews without trainee request if assigned.
- Trainee-entered supervision note is not the same as supervisor-authored supervision form.
- Supervisor report pulls evidence, PDP items, case logs, WPBAs, attendance, and concerns for the relevant period.
```

---

# 13. MSF / 360 / Mini-PAT / patient feedback

## 13.1 MSF cycle

```text
msf_cycles
- id
- portfolio_id
- placement_id
- review_period_id
- msf_type                        -- mini_pat, 360_feedback, leadership_msf, patient_feedback
- form_template_version_id
- opened_by_user_id
- opened_at
- target_response_count
- minimum_response_count
- status                          -- draft, collecting, closed, report_generated, released, cancelled
- closed_at
- released_at
- released_by_user_id
```

```text
msf_rater_nominations
- id
- msf_cycle_id
- nominated_by_user_id
- rater_user_id
- rater_email
- rater_name
- rater_role_label
- rater_group                     -- consultant, nurse, peer, admin, patient, carer
- token_hash
- invited_at
- responded_at
- status                          -- nominated, invited, opened, responded, bounced, cancelled
```

```text
msf_responses
- id
- msf_cycle_id
- rater_nomination_id
- form_submission_id
- is_self_assessment
- anonymity_group_key
- submitted_at
- included_in_report
```

```text
msf_reports
- id
- msf_cycle_id
- generated_at
- response_count
- report_jsonb
- narrative_summary
- release_status                  -- withheld, supervisor_only, released_to_trainee
- released_by_user_id
- released_at
```

```text
msf_release_events
- id
- msf_report_id
- event_type                      -- generated, withheld, released, retracted
- actor_user_id
- event_at
- reason
```

Business rules:

```text
- Individual MSF responses are hidden from trainee unless policy explicitly allows.
- Report generated only after minimum response count or authorised early closure.
- Rater identity should be protected in small groups.
- Supervisor may review/release report depending programme policy.
- Patient feedback should use stricter anonymity and consent rules.
```

---

# 14. ARCP / annual review / panel workflow

Portfolio Online’s ARCP docs describe the full review flow: registering panel members, scheduling ARCP, assigning reviewers, reviewing portfolio, completing outcome form, signing off, releasing outcome, and trainee acknowledgement. The same docs describe automation: scheduled notifications, review-period setting, pre-population, reviewer access scheduling/revocation, status overviews, and required-field validation. ([portfolioonline.zendesk.com][9])

## 14.1 ARCP event and panel

```text
arcp_events
- id
- tenant_id
- portfolio_id
- programme_id
- organisation_id
- review_period_id
- arcp_type                       -- annual, interim, final, triggered, appeal, extension
- review_date
- review_period_start
- review_period_end
- status                          -- scheduled, preparing, in_review, outcome_draft, submitted, signed, released, acknowledged, appealed, closed
- scheduled_by_user_id
- scheduled_at
```

```text
arcp_panels
- id
- tenant_id
- organisation_id
- programme_id
- panel_date
- name
- chair_user_id
- status                          -- planned, active, completed, cancelled
```

```text
arcp_panel_members
- id
- arcp_panel_id
- user_id
- panel_role                      -- reviewer, chair, head_of_school, lay_rep, admin, external
- attendance_status
- can_sign
- assigned_at
```

```text
arcp_reviewer_assignments
- id
- arcp_event_id
- arcp_panel_id
- reviewer_user_id
- assigned_by_user_id
- assigned_at
- status
```

```text
arcp_access_windows
- id
- arcp_event_id
- user_id
- portfolio_id
- access_starts_at
- access_ends_at
- permissions_jsonb
- granted_by_user_id
- revoked_at
- status
```

## 14.2 ARCP preparation and evidence package

```text
arcp_preparation_checks
- id
- arcp_event_id
- check_key                       -- profile_updated, folders_valid, required_forms_present, msf_complete
- check_status                    -- pass, warning, fail, ignored
- message
- generated_at
- resolved_at
```

```text
arcp_evidence_packages
- id
- arcp_event_id
- generated_at
- generated_by_user_id
- included_folder_ids
- included_review_ids
- included_activity_ids
- included_requirement_snapshot_id
- package_status                  -- draft, frozen, regenerated, archived
```

```text
arcp_reviewer_notes
- id
- arcp_event_id
- reviewer_user_id
- note_text
- visibility                      -- private_to_reviewer, panel, admin
- created_at
```

## 14.3 Outcome form, sign-off, release

```text
arcp_outcome_forms
- id
- arcp_event_id
- form_submission_id
- generated_by_user_id
- generated_at
- status                          -- draft, submitted, signed, voided
- validation_status
```

```text
arcp_outcomes
- id
- arcp_event_id
- outcome_code                    -- programme-specific codes
- outcome_label
- recommendations
- conditions
- next_review_date
- extension_required
- additional_training_time
- status
```

```text
arcp_signoffs
- id
- arcp_event_id
- form_submission_id
- signer_user_id
- signer_role
- signed_at
- signature_hash
- revoked_at
- revoke_reason
```

```text
arcp_release_events
- id
- arcp_event_id
- released_by_user_id
- released_at
- release_note
- status
```

```text
arcp_acknowledgements
- id
- arcp_event_id
- trainee_user_id
- acknowledged_at
- acknowledgement_text
- understands_not_accepts_boolean
- appeal_intent
- signature_hash
```

```text
arcp_appeals
- id
- arcp_event_id
- portfolio_id
- raised_by_user_id
- raised_at
- appeal_reason
- status                          -- submitted, under_review, upheld, rejected, withdrawn
- outcome_notes
- resolved_at
```

```text
arcp_action_items
- id
- arcp_event_id
- assigned_to_user_id
- title
- description
- due_date
- status
- linked_pdp_item_id
```

## ARCP state machine

```text
scheduled
  -> preparing
  -> in_review
  -> outcome_draft
  -> submitted
  -> signed
  -> released
  -> acknowledged
  -> closed
```

Exceptional states:

```text
scheduled -> cancelled
outcome_draft -> returned_to_trainee
signed -> signoff_revoked -> outcome_draft
released -> appealed
acknowledged -> appealed
```

## Business rules

```text
- Only admin can schedule ARCP unless policy allows programme directors.
- Review period is calculated from previous ARCP/training level but can be corrected.
- ARCP evidence package freezes a snapshot of folders, requirements, evidence and mappings.
- Reviewers get time-limited access.
- Outcome form can be edited until submitted/signed.
- Deanery admin can release signed outcome but cannot sign if policy forbids.
- Trainee acknowledgement creates an ARCP outcome activity in portfolio.
- Acknowledgement means “understood,” not necessarily “agreed.”
```

---

# 15. Exams, mandatory evidence, compliance passport

The RCGP portfolio pages show that portfolios can carry exam results and evidence considered at reviews, and final processes can connect to CCT/registration workflows. ([Royal College of General Practitioners][10])

```text
exam_types
- id
- tenant_id
- code
- name
- description
- status
```

```text
exam_diets
- id
- exam_type_id
- diet_label
- opens_on
- closes_on
- exam_date
- results_release_date
- status
```

```text
exam_results
- id
- portfolio_id
- exam_type_id
- exam_diet_id
- result_status                   -- pass, fail, pending, exempt
- score
- result_date
- imported_by_user_id
- source_reference
- visible_to_trainee
```

```text
mandatory_evidence_items
- id
- tenant_id
- programme_version_id
- requirement_rule_id
- name                            -- safeguarding, CPR, BLS, QIP, form R
- description
- renewal_interval_months
- accepted_activity_types_jsonb
- status
```

```text
certification_records
- id
- portfolio_id
- mandatory_evidence_item_id
- activity_id
- certificate_name
- provider
- issued_on
- expires_on
- verification_status
- verified_by_user_id
```

```text
training_time_records
- id
- portfolio_id
- record_type                     -- absence, ltft, out_of_programme, extension, accelerated
- starts_on
- ends_on
- percentage
- reason
- approved_by_user_id
- status
```

```text
compliance_passport_snapshots
- id
- portfolio_id
- review_period_id
- generated_at
- compliance_jsonb
- status                          -- on_track, warnings, blocking
```

Features:

```text
- Compliance passport
- ARCP readiness dashboard
- Missing mandatory evidence warnings
- Certificate expiry reminders
- LTFT-aware requirement calculations
- Exam result import
- Final completion / CCT-style workflow
```

---

# 16. Notifications, tasks, workflow engine

```text
tasks
- id
- tenant_id
- portfolio_id
- assigned_to_user_id
- created_by_user_id
- task_type                       -- complete_assessment, update_profile, review_pdp, sign_arcp, upload_certificate
- title
- description
- due_at
- priority
- status                          -- open, done, cancelled, overdue
- resource_type
- resource_id
```

```text
workflow_events
- id
- tenant_id
- workflow_key
- resource_type
- resource_id
- event_type
- actor_user_id
- occurred_at
- payload_jsonb
```

```text
workflow_rules
- id
- tenant_id
- rule_key
- trigger_event_type
- condition_jsonb
- action_jsonb                    -- create_task, send_notification, grant_access, revoke_access, recalc_snapshot
- status
```

```text
notification_templates
- id
- tenant_id
- key
- channel                         -- email, in_app, sms
- subject_template
- body_template
- status
```

```text
notifications
- id
- tenant_id
- user_id
- channel
- template_key
- subject
- body
- resource_type
- resource_id
- scheduled_at
- sent_at
- read_at
- status
```

```text
notification_preferences
- id
- user_id
- notification_key
- email_enabled
- in_app_enabled
- sms_enabled
- digest_frequency
```

Features:

```text
- Assessment reminders
- ARCP scheduled notification
- Profile update prompt before ARCP
- Supervisor report due reminders
- Certificate expiry warnings
- MSF response reminders
- Admin escalation when blocking ARCP items remain
```

---

# 17. AI layer

RCGP’s current Trainee Portfolio guidance explicitly mentions built-in AI that scans entries for sensitive data, so this is now a real e-portfolio feature category, not a future fantasy. ([Royal College of General Practitioners][11])

AI should support:

```text
Sensitive-data scanning
Curriculum mapping suggestions
Evidence quality feedback
Portfolio gap analysis
Review summary drafts
ARCP pre-review summary
PDP suggestions
Form pre-fill from evidence
Certificate/document extraction
Case log de-identification
Curriculum migration crosswalk suggestions
Admin natural-language reporting
```

## 17.1 AI governance schema

```text
ai_policies
- id
- tenant_id
- policy_key
- allowed_purposes_jsonb
- prohibited_data_jsonb
- require_human_review
- allow_external_model
- data_retention_days
- status
```

```text
ai_model_profiles
- id
- tenant_id
- provider
- model_name
- model_version
- data_region
- allowed_for_phi
- allowed_for_student_data
- max_tokens
- cost_policy_jsonb
- status
```

```text
ai_prompt_templates
- id
- tenant_id
- key
- purpose                         -- redaction, mapping, summary, extraction, feedback
- version_label
- system_prompt
- user_prompt_template
- output_schema_jsonb
- status
```

```text
ai_jobs
- id
- tenant_id
- portfolio_id
- requested_by_user_id
- ai_policy_id
- ai_model_profile_id
- prompt_template_id
- purpose
- input_resource_type
- input_resource_id
- status                          -- queued, running, succeeded, failed, cancelled, human_review_required
- started_at
- completed_at
- error_message
```

```text
ai_model_runs
- id
- ai_job_id
- model_provider
- model_name
- prompt_version
- input_hash
- output_hash
- token_input_count
- token_output_count
- estimated_cost
- latency_ms
- created_at
```

```text
ai_suggestions
- id
- ai_job_id
- portfolio_id
- resource_type                   -- activity, form_submission, pdp_item, curriculum_crosswalk
- resource_id
- suggestion_type                 -- curriculum_mapping, summary, redaction, pdp_goal, requirement_gap
- suggestion_jsonb
- confidence
- status                          -- pending, accepted, edited, rejected, expired
- reviewed_by_user_id
- reviewed_at
```

```text
ai_redaction_findings
- id
- ai_job_id
- activity_id
- finding_type                    -- name, date_of_birth, nhs_number, address, rare_identifier, exact_date
- severity                        -- low, medium, high, blocking
- text_span_hash
- suggested_replacement
- status                          -- open, accepted, false_positive, human_approved
- reviewed_by_user_id
- reviewed_at
```

```text
ai_evidence_summaries
- id
- portfolio_id
- review_period_id
- generated_by_ai_job_id
- summary_type                    -- trainee_dashboard, supervisor_review, arcp_panel
- summary_text
- cited_activity_ids
- cited_form_submission_ids
- status                          -- draft, accepted, rejected
```

```text
ai_usage_ledger
- id
- tenant_id
- user_id
- ai_job_id
- purpose
- token_count
- estimated_cost
- billable
- created_at
```

## AI business rules

```text
- AI can suggest but not certify.
- AI can flag sensitive data before submission.
- AI cannot write final supervisor judgement without supervisor approval.
- AI summary must cite actual evidence IDs.
- AI cannot invent missing evidence.
- AI-generated curriculum mapping remains “suggested” until accepted.
- High-risk AI actions require human review.
- Store model run metadata and hashes for audit.
```

## AI features by role

```text
Trainee
- “Check this reflection for patient-identifiable details”
- “Suggest curriculum mappings”
- “Show my gaps before ARCP”
- “Draft PDP goals from my supervisor feedback”
- “Summarise evidence for my next review”

Supervisor
- “Summarise this trainee’s progress this placement”
- “Show evidence linked to capability X”
- “Find unreviewed PDP items”
- “Highlight weak evidence or missing assessments”

ARCP reviewer
- “Generate review pack summary with citations”
- “Show mandatory evidence gaps”
- “Compare current evidence to previous outcome recommendations”

Admin
- “Which trainees have ARCP in 30 days and missing ESR?”
- “Which programmes are underusing assessment type X?”
- “Find portfolios affected by curriculum migration”

Auditor
- “Show access grants for this portfolio”
- “List AI-generated suggestions accepted without human edit”
```

---

# 18. MCP layer

MCP should be used to let approved AI tools interact with the portfolio system through controlled tools/resources, not direct database access. MCP is an open standard for connecting AI applications to external systems, and MCP tools let servers expose actions such as querying databases or calling APIs to language models. ([Model Context Protocol][12])

## 18.1 MCP schema

```text
mcp_clients
- id
- tenant_id
- name
- client_type                     -- internal_ai_assistant, external_agent, admin_console, hospital_agent
- owner_user_id
- status
- allowed_scopes_jsonb
```

```text
mcp_servers
- id
- tenant_id
- name
- description
- base_url
- status
- registered_by_user_id
```

```text
mcp_tool_definitions
- id
- tenant_id
- tool_name                       -- search_portfolio_evidence, suggest_mappings, create_draft_pdp
- description
- input_schema_jsonb
- output_schema_jsonb
- risk_level                      -- low, medium, high, restricted
- requires_human_approval
- status
```

```text
mcp_tool_permissions
- id
- tenant_id
- mcp_client_id
- mcp_tool_definition_id
- permission_key
- scope_type
- scope_id
- starts_at
- ends_at
- status
```

```text
mcp_sessions
- id
- tenant_id
- mcp_client_id
- user_id
- session_context_jsonb
- starts_at
- ends_at
- status
```

```text
mcp_tool_invocations
- id
- tenant_id
- mcp_session_id
- mcp_tool_definition_id
- invoked_by_user_id
- input_hash
- output_hash
- resource_type
- resource_id
- status                          -- requested, approved, executed, failed, denied
- risk_level
- human_approval_id
- invoked_at
```

```text
mcp_resource_exposures
- id
- tenant_id
- resource_type                   -- portfolio_summary, activity, coverage_snapshot, arcp_pack
- resource_id
- exposure_uri
- allowed_client_id
- allowed_user_id
- expires_at
- redaction_policy_id
- status
```

```text
mcp_approval_requests
- id
- tenant_id
- mcp_tool_invocation_id
- requested_by_user_id
- approver_user_id
- approval_status                 -- pending, approved, rejected, expired
- approval_reason
- decided_at
```

## 18.2 Useful MCP tools

```text
search_portfolio_evidence
- Input: portfolio_id, query, filters
- Output: activities/forms user is allowed to see

get_curriculum_coverage
- Input: portfolio_id, review_period_id
- Output: coverage snapshot and gaps

suggest_curriculum_mappings
- Input: activity_id
- Output: suggested curriculum nodes

check_sensitive_data
- Input: activity_id or text
- Output: redaction findings

draft_supervisor_summary
- Input: portfolio_id, placement_id
- Output: draft report with cited evidence

draft_arcp_summary
- Input: arcp_event_id
- Output: panel summary with gaps and citations

create_draft_pdp_item
- Input: portfolio_id, objective text, competency ids
- Output: draft PDP item, not submitted

prepare_arcp_pack
- Input: arcp_event_id
- Output: frozen draft package, admin must confirm

import_deidentified_case
- Input: hospital evidence package
- Output: draft portfolio activity awaiting approval
```

## MCP rules

```text
- MCP tools must call the same permission engine as normal UI/API.
- No raw SQL tool for ordinary users.
- No tool can bypass review-period locks.
- Write tools should create drafts unless explicitly approved.
- Restricted tools require human approval.
- MCP invocations are audit events.
- MCP resources should expire.
- MCP outputs should be redacted according to user role.
```

---

# 19. Hospital / EHR / linked-system evidence

For hospital integration, do not copy raw patient records into the portfolio. Create a **de-identified educational evidence object** with provenance.

SMART App Launch is the relevant pattern for an app launched from inside or outside an EHR and connecting to FHIR APIs, including provider-launched workflows. ([FHIR Build][13]) FHIR `DocumentReference` is relevant for indexing clinical notes/documents/files, and FHIR `Provenance` is relevant for recording who/what/when/how a resource was created or changed. ([FHIR Build][14])

## 19.1 Integration schema

```text
integration_connections
- id
- tenant_id
- organisation_id
- connection_type                 -- ehr, lms, hr, identity_provider, exam_system, hospital_case_system
- vendor_name
- protocol                        -- fhir, smart_on_fhir, oauth2, saml, oidc, csv, sftp, custom_api
- base_url
- status
- config_jsonb
- created_by_user_id
```

```text
integration_service_accounts
- id
- integration_connection_id
- name
- external_client_id
- scope_jsonb
- token_status
- last_rotated_at
- status
```

```text
external_identity_links
- id
- tenant_id
- user_id
- integration_connection_id
- external_user_id
- external_identifier_type
- external_identifier_value
- verified_at
- status
```

```text
integration_sync_runs
- id
- integration_connection_id
- sync_type                       -- users, placements, exam_results, teaching_attendance, hospital_cases
- started_at
- completed_at
- status
- records_processed
- records_failed
- error_summary
```

```text
integration_webhook_events
- id
- integration_connection_id
- event_type
- external_event_id
- received_at
- payload_hash
- processing_status
- error_message
```

## 19.2 Hospital case evidence transfer

```text
case_transfer_requests
- id
- tenant_id
- portfolio_id
- trainee_user_id
- integration_connection_id
- source_system
- source_case_reference_hash
- requested_by_user_id
- requested_at
- status                          -- requested, fetched, redacting, awaiting_human_review, approved, imported, rejected
- rejection_reason
```

```text
source_resource_references
- id
- case_transfer_request_id
- resource_type                   -- FHIR_DocumentReference, FHIR_Encounter, FHIR_Observation, local_case
- external_resource_id_hash
- resource_version
- resource_timestamp
- metadata_jsonb
```

```text
deidentified_case_summaries
- id
- case_transfer_request_id
- portfolio_id
- placement_id
- specialty
- setting
- case_date_bucket                -- month/quarter, not exact date unless allowed
- educational_summary
- trainee_role
- learning_points
- excluded_identifiers_jsonb
- redaction_status
- approved_by_user_id
- approved_at
```

```text
case_transfer_approvals
- id
- case_transfer_request_id
- approver_user_id
- approver_role                   -- supervisor, hospital_reviewer, information_governance
- decision                        -- approved, rejected, needs_changes
- decision_reason
- decided_at
```

```text
provenance_records
- id
- tenant_id
- target_resource_type            -- activity, file, form_submission, case_summary
- target_resource_id
- source_system
- source_resource_type
- source_reference_hash
- activity_type                   -- imported, redacted, approved, attested
- agent_user_id
- agent_organisation_id
- occurred_at
- recorded_at
- provenance_jsonb
```

```text
data_sharing_agreements
- id
- tenant_id
- source_organisation_id
- target_organisation_id
- agreement_type                  -- ehr_to_portfolio, lms_to_portfolio, college_reporting
- allowed_data_categories_jsonb
- prohibited_data_categories_jsonb
- effective_from
- effective_to
- status
```

## Hospital transfer workflow

```text
1. Trainee selects “Send case to portfolio” in hospital/EHR context.
2. Hospital system sends only permitted source reference and context.
3. Platform creates case_transfer_request.
4. Source data is transformed into de-identified educational summary.
5. AI scans for patient identifiers.
6. Human reviewer approves or rejects.
7. Approved case becomes a case_log activity.
8. Provenance record links activity to hashed source reference.
9. Trainee maps activity to curriculum.
10. Supervisor/reviewer can see provenance/attestation, not patient identity.
```

Business rules:

```text
- Never expose patient identifiers to college/deanery/ARCP reviewers.
- Store hashed source references, not raw patient IDs.
- Exact encounter date should be avoided unless educationally necessary.
- Human approval required before imported case becomes review evidence.
- Hospital can attest authenticity without sharing raw record.
- Imported evidence can be revoked if data-sharing agreement changes.
```

---

# 20. Audit, reporting, exports, migration

## 20.1 Audit

```text
audit_events
- id
- tenant_id
- actor_user_id
- actor_role_key
- action                          -- read, create, update, delete, submit, sign, release, export, ai_run, mcp_invoke
- resource_type
- resource_id
- portfolio_id
- organisation_id
- ip_address
- user_agent
- request_id
- before_jsonb
- after_jsonb
- occurred_at
```

```text
audit_read_events
- id
- tenant_id
- actor_user_id
- resource_type
- resource_id
- portfolio_id
- reason
- occurred_at
- ip_address
```

```text
security_events
- id
- tenant_id
- user_id
- event_type                      -- failed_login, mfa_reset, suspicious_access, emergency_access
- severity
- metadata_jsonb
- occurred_at
```

## 20.2 Imports / migration

Portfolio Online’s home page changelog mentions migration scheduling, read-only enforcement, bulk CSV import, and review date filtering as operational features, which is a useful reminder that import/export and migration should be first-class in your design. ([portfolioonline.co.uk][15])

```text
import_batches
- id
- tenant_id
- import_type                     -- users, portfolios, activities, mappings, forms, placements, curriculum
- source_system
- uploaded_file_id
- mapping_template_id
- started_by_user_id
- status                          -- uploaded, validating, ready, importing, completed, failed, rolled_back
- started_at
- completed_at
```

```text
import_rows
- id
- import_batch_id
- row_number
- source_identifier
- raw_jsonb
- mapped_jsonb
- validation_status
- import_status
- error_message
- target_resource_type
- target_resource_id
```

```text
import_mapping_templates
- id
- tenant_id
- name
- import_type
- column_mapping_jsonb
- validation_rules_jsonb
- status
```

```text
export_jobs
- id
- tenant_id
- requested_by_user_id
- export_type                     -- portfolio_pdf, portfolio_zip, arcp_pack, csv_report, audit_log
- resource_type
- resource_id
- filters_jsonb
- status
- file_id
- requested_at
- completed_at
```

```text
data_retention_policies
- id
- tenant_id
- resource_type
- retention_period_months
- archive_after_months
- delete_after_months
- legal_basis
- status
```

```text
archive_jobs
- id
- tenant_id
- resource_type
- resource_id
- policy_id
- status
- started_at
- completed_at
```

## 20.3 Reporting snapshots

```text
organisation_dashboard_snapshots
- id
- tenant_id
- organisation_id
- snapshot_date
- metrics_jsonb
- generated_at
```

```text
programme_dashboard_snapshots
- id
- tenant_id
- programme_id
- cohort_id
- snapshot_date
- metrics_jsonb
- generated_at
```

```text
portfolio_dashboard_snapshots
- id
- portfolio_id
- review_period_id
- snapshot_date
- metrics_jsonb
- generated_at
```

Reports to support:

```text
- Trainees by ARCP readiness
- Missing ESR/PSR
- Missing MSF
- WPBA counts by type and level
- Curriculum coverage gaps
- Supervisor workload
- Assessor response times
- Placement quality signals
- Certificate expiry
- LTFT adjusted progression
- Outcome distribution
- Appeals and outcome follow-up
- Data access audit
- AI usage and acceptance/rejection
```

---

# 21. Product pages by role

## 21.1 Trainee pages

```text
Dashboard
- upcoming tasks
- ARCP readiness
- missing requirements
- recent feedback
- curriculum coverage
- PDP progress

Portfolio timeline
- all activities
- filters by folder, tag, type, date, curriculum, status

Add activity
- reflection
- case log
- certificate upload
- supervision note
- QIP
- teaching attendance
- imported hospital case

PDP
- goals
- actions
- linked evidence
- supervisor comments

Curriculum map
- capability tree
- mapped evidence
- gaps
- AI suggestions

Assessments
- request WPBA
- pending assessor requests
- completed assessments
- case-linked WPBAs

MSF / feedback
- start cycle
- nominate raters
- monitor responses
- view released report

Reviews
- supervision sessions
- PSR/ESR requests
- ARCP outcomes
- acknowledgement and appeal information

Profile / career history
- posts
- placements
- absences
- LTFT
- supervisors
```

## 21.2 Supervisor pages

```text
Supervisor dashboard
- assigned trainees
- pending requests
- overdue reports
- ARCP upcoming
- concerns

Trainee overview
- training stage
- placement
- PDP
- requirement progress
- curriculum map

Complete assessment
- WPBA forms
- case log context
- feedback
- rating scales
- curriculum mapping

Supervision
- induction meeting
- supervision session notes
- action items
- end-placement report

MSF
- monitor cycle
- release feedback
- record discussion

Reports
- PSR
- ESR
- ARCP educational supervisor summary
```

## 21.3 Assessor pages

```text
Assessment invitation
- verify trainee
- see assessment context
- complete form
- submit
- download own submitted form if allowed

Past forms
- forms completed by assessor
- partially completed forms
```

## 21.4 Admin / college / deanery pages

```text
Organisation dashboard
- programmes
- cohorts
- trainees
- supervisors
- ARCP calendar
- compliance overview

User management
- invite users
- link identifiers
- merge duplicates
- assign roles
- access grants

Curriculum builder
- framework versions
- objective tree
- requirement rules
- schedule items
- migration crosswalk

Form builder
- form templates
- sections
- fields
- validation
- publish version

ARCP management
- schedule reviews
- assign panel
- generate forms
- track status
- release outcomes

Reporting
- exports
- data quality
- audit logs
- AI usage
- programme outcomes

Migration
- import users
- import portfolios
- map legacy evidence
- freeze old system
```

## 21.5 ARCP reviewer pages

```text
Reviewer dashboard
- assigned review dates
- assigned trainees
- missing requirements
- access expiry

Review pack
- frozen evidence package
- portfolio summary
- curriculum coverage
- supervisor reports
- WPBAs
- MSF
- PDP
- previous outcome recommendations

Outcome form
- pre-populated data
- panel notes
- required-field validation
- sign-off
```

## 21.6 Auditor pages

```text
Audit dashboard
- access events
- export events
- permission changes
- ARCP sign-offs
- AI actions
- MCP tool invocations

Data lineage
- imported evidence provenance
- form revisions
- curriculum version history
```

---

# 22. End-to-end workflows

## 22.1 New trainee onboarding

```text
1. Admin imports or creates trainee.
2. Trainee accepts account invitation.
3. User identifiers are verified.
4. Trainee is assigned programme, cohort, portfolio type.
5. Portfolio is created.
6. Current curriculum version is assigned.
7. Course schedule version is assigned.
8. Default folders/review periods are generated.
9. Trainee adds career/post details.
10. Trainee nominates supervisors.
11. Supervisors accept nomination.
12. Dashboard shows first tasks.
```

Tables involved:

```text
user_profiles
user_identifiers
programmes
cohorts
portfolios
portfolio_curriculum_assignments
portfolio_folders
review_periods
placements
supervisor_relationships
tasks
notifications
audit_events
```

## 22.2 New curriculum every 4–5 years

```text
1. Admin duplicates existing curriculum version.
2. Admin edits new draft objectives.
3. Admin updates rating scales and form mappings.
4. Admin updates requirement rules.
5. Admin updates course schedule version.
6. AI suggests crosswalk old -> new.
7. Curriculum committee reviews crosswalk.
8. New version is published.
9. New cohorts receive new version.
10. Existing cohorts stay on old version unless migration policy applies.
11. Migrated portfolios get crosswalked coverage.
12. All old mappings remain historically intact.
```

Tables involved:

```text
curriculum_versions
curriculum_nodes
curriculum_descriptors
rating_scales
requirement_sets
requirement_rules
course_schedule_versions
curriculum_crosswalks
curriculum_crosswalk_items
portfolio_curriculum_assignments
coverage_snapshots
audit_events
```

## 22.3 Trainee adds case log and maps to curriculum

```text
1. Trainee chooses Add Activity -> Case Log.
2. System opens current Case Log template version.
3. Trainee enters de-identified details.
4. AI sensitive-data scanner runs.
5. If blocking identifiers found, trainee must fix or request human approval.
6. Trainee submits case log.
7. System creates activity revision and case_log row.
8. AI suggests curriculum mappings.
9. Trainee accepts/rejects suggestions.
10. Coverage snapshot recalculates.
```

Tables:

```text
activities
activity_revisions
case_logs
ai_jobs
ai_redaction_findings
ai_suggestions
activity_curriculum_mappings
coverage_snapshots
```

## 22.4 Trainee requests WPBA

```text
1. Trainee selects assessment type.
2. System checks if case log is required.
3. Trainee links case log or creates one.
4. Trainee adds assessor email/user.
5. Request is sent.
6. Assessor opens token/account link.
7. Assessor completes assessment form.
8. Form validates required fields.
9. Assessor submits.
10. Form locks.
11. Completed WPBA becomes activity.
12. Activity maps to curriculum directly or through PDP.
13. Requirement progress recalculates.
```

Tables:

```text
assessment_types
assessment_requests
assessment_request_events
form_submissions
form_answers
form_submission_revisions
activities
activity_links
activity_curriculum_mappings
requirement_progress_snapshots
```

## 22.5 Assessor starts assessment without trainee request

```text
1. Assessor searches trainee by allowed identifier.
2. System confirms assessor is allowed to start that assessment.
3. Assessor chooses assessment type.
4. If clinical assessment requires case log, assessor can complete form first but system flags missing case linkage.
5. Trainee later links/creates case log if policy allows.
6. Completed form becomes activity.
```

Business rule:

```text
Assessor-initiated flow must be allowed per assessment_type and programme policy.
```

## 22.6 Supervision report

```text
1. Trainee or supervisor initiates report.
2. System identifies placement/review period.
3. System preloads evidence summary, PDP, WPBA counts, MSF status.
4. Supervisor completes form.
5. Supervisor submits/signs.
6. Report becomes portfolio activity.
7. Report is visible in ARCP review pack.
```

## 22.7 MSF / 360

```text
1. Trainee or supervisor opens MSF cycle.
2. Raters are nominated.
3. Invitations sent.
4. Raters complete forms through token/account.
5. System tracks response count.
6. Cycle closes when threshold met or supervisor closes early.
7. Report generated.
8. Supervisor reviews.
9. Report released to trainee.
10. Trainee can add reflection/follow-up PDP.
```

## 22.8 ARCP

```text
1. Admin schedules ARCP.
2. System calculates review period.
3. Trainee is notified to update profile/folders.
4. System runs preparation checks.
5. Admin assigns panel/reviewers.
6. Reviewer access window opens.
7. Evidence package is generated.
8. Outcome form pre-populates from portfolio.
9. Panel reviews and completes outcome.
10. Form validates required fields.
11. Outcome submitted.
12. Reviewer/head signs.
13. Admin releases outcome.
14. Trainee acknowledges.
15. ARCP outcome activity is created.
16. Follow-up actions/PDP items generated.
17. Reviewer access expires.
```

## 22.9 Hospital case transfer

```text
1. Trainee launches portfolio transfer from hospital context.
2. Hospital sends source reference and permitted summary.
3. Platform creates transfer request.
4. AI redacts/checks.
5. Hospital/supervisor approves.
6. De-identified case log activity is created.
7. Provenance record stores source hash and attestation.
8. Trainee maps activity to curriculum.
```

## 22.10 AI-assisted ARCP summary

```text
1. Reviewer/admin clicks Generate Summary.
2. AI reads frozen ARCP evidence package only.
3. AI generates summary with citations to activities/forms.
4. Reviewer edits or rejects.
5. If accepted, summary is stored as reviewer note or draft outcome text.
6. AI usage and accepted text are audited.
```

## 22.11 MCP-assisted admin query

```text
User asks:
“Which trainees in School A have ARCP next month and no submitted ESR?”

MCP tool calls:
1. get_user_permissions
2. search_arcp_events
3. get_requirement_progress
4. return list with links

Rules:
- tool can only return portfolios user may view
- export requires separate permission
- no silent email/send action
```

---

# 23. Full-platform phased build plan

This is not a small MVP. These phases are **delivery layers** for a complete system.

---

## Phase 1 — Identity, organisations, permissions, audit foundation

### Features

```text
User profiles
Better Auth login mapping
Organisations and hierarchy
Programmes and cohorts
Role definitions
Role bindings
Resource-specific access grants
Supervisor nomination grants
Support access sessions
Audit event capture
Notification foundation
```

### Main pages

```text
Admin > Users
Admin > Organisations
Admin > Programmes
Admin > Roles & Permissions
Admin > Access Grants
Admin > Audit Log
User > Profile
```

### Tables

```text
user_profiles
user_identifiers
professional_registrations
tenants
organisations
organisation_edges
organisation_memberships
programmes
programme_versions
cohorts
cohort_memberships
role_definitions
permission_definitions
role_permission_defaults
role_bindings
access_grants
access_grant_events
delegations
support_access_sessions
audit_events
security_events
notifications
notification_preferences
```

### Must-have business logic

```text
- Users can have many roles in different scopes.
- All access decisions are resource-scoped.
- Access grants can expire.
- Role changes are audited.
- Support access requires reason and expiry.
- No one can access portfolio data solely because they have an account.
```

---

## Phase 2 — Curriculum, course schedule, forms and requirement builder

### Features

```text
Curriculum framework builder
Curriculum version publishing
Objective/capability tree
Rating scales
Requirement rule builder
Course schedule version builder
Portfolio type builder
Activity template builder
Form template builder
Crosswalk builder
```

### Main pages

```text
Admin > Curriculum Frameworks
Admin > Curriculum Version
Admin > Objective Tree
Admin > Requirement Rules
Admin > Course Schedule
Admin > Rating Scales
Admin > Form Builder
Admin > Activity Templates
Admin > Publish Version
Admin > Curriculum Crosswalk
```

### Tables

```text
curriculum_frameworks
curriculum_versions
curriculum_nodes
curriculum_node_edges
curriculum_descriptors
curriculum_tags
curriculum_node_tags
rating_scales
rating_scale_versions
rating_scale_options
requirement_sets
requirement_rules
requirement_rule_conditions
course_schedule_versions
course_schedule_periods
course_schedule_items
portfolio_types
portfolio_type_versions
activity_templates
activity_template_versions
form_templates
form_template_versions
form_sections
form_fields
form_field_options
form_calculation_rules
curriculum_crosswalks
curriculum_crosswalk_items
```

### Business logic

```text
- Draft versions editable.
- Published versions immutable.
- Published form template version cannot be changed.
- Requirement rules can be tested against sample portfolio.
- Course schedule can change without changing curriculum.
- Crosswalk must be approved before migration.
```

---

## Phase 3 — Portfolio container, folders, placements, PDP, activities

### Features

```text
Create portfolio from programme/cohort
Generate default folders
Training stages
Career history
Placements/posts
Supervisor nomination
PDP items
Add activity
Structured case log
Reflection
Certificate upload
Tags
Follow-up activities
Activity comments
Activity visibility
File upload and attachment handling
Portfolio timeline
Curriculum mapping
Coverage snapshot
```

### Main pages

```text
Trainee Dashboard
Portfolio Timeline
Add Activity
Case Log
Reflection
Certificates
Tags
Folders
Career History
Placements
Supervisors
PDP
Curriculum Map
Coverage Dashboard
```

### Tables

```text
portfolios
portfolio_settings
portfolio_curriculum_assignments
training_stages
portfolio_folders
review_periods
career_entries
placements
placement_opportunities
supervisor_relationships
activities
activity_revisions
activity_attachments
files
case_logs
case_log_safety_checks
tags
activity_tags
activity_links
activity_comments
activity_flags
pdp_items
pdp_actions
pdp_evidence_links
pdp_curriculum_mappings
activity_curriculum_mappings
coverage_snapshots
requirement_progress_snapshots
```

### Business logic

```text
- Trainee can keep drafts private.
- Submitted activities can be reviewed.
- Case logs must be de-identified.
- Supervisor access follows relationship dates.
- Activities can map to curriculum nodes.
- Coverage updates after mapping/evidence changes.
```

---

## Phase 4 — Assessments and WPBA

### Features

```text
Assessment type catalogue
Trainee-initiated request
Assessor-initiated assessment
External assessor token access
Clinical assessment linked to case log
Draft/save/submit form
Form validation
Automatic WPBA activity creation
Assessment reminders
Assessor dashboard
Past forms
Correction/unlock workflow
```

### Main pages

```text
Trainee > Request Assessment
Trainee > Pending Assessments
Assessor > Invitation Form
Assessor > My Forms
Supervisor > Complete WPBA
Admin > Assessment Types
```

### Tables

```text
assessment_types
assessment_type_versions
assessment_requests
assessment_request_events
assessment_reminders
assessment_case_links
form_submissions
form_answers
form_submission_revisions
form_signatures
activities
activity_links
activity_curriculum_mappings
```

### Business logic

```text
- External assessor sees one assessment only.
- Submitted form locks.
- Correction requires revision trail.
- Completed WPBA becomes portfolio activity.
- Requirement progress recalculates automatically.
```

---

## Phase 5 — Supervision, reviews, supervisor reports

### Features

```text
Supervisor dashboard
Induction meeting
Supervision session
Review request flow
Clinical supervisor report
Educational supervisor report
Placement/end-of-post report
Trainee comments on supervision document
Follow-up activity from supervision
Supervisor action items
Supervisor summary with evidence links
```

### Main pages

```text
Supervisor Dashboard
Supervisor > Trainee Overview
Supervisor > Supervision Sessions
Supervisor > Reports Due
Trainee > Request Review
Trainee > Reviews
```

### Tables

```text
review_requests
review_request_events
supervision_meetings
supervision_meeting_attendees
supervision_actions
supervisor_reports
form_submissions
form_answers
form_signatures
activities
activity_links
tasks
notifications
```

### Business logic

```text
- Trainee can request a review.
- Supervisor can initiate allowed reports.
- Supervisor report visible to ARCP package.
- Submitted supervisor reports become locked evidence.
- Trainee may add follow-up reflection.
```

---

## Phase 6 — MSF, 360 and patient feedback

### Features

```text
MSF cycle creation
Self-assessment
Rater nomination
Anonymous rater invitation
Response tracking
Minimum response threshold
Early closure policy
Report generation
Supervisor release
Trainee reflection after release
Patient/carer feedback mode
```

### Main pages

```text
Trainee > MSF
Supervisor > MSF Monitor
Rater > Feedback Form
Supervisor > Release MSF
Trainee > MSF Report
```

### Tables

```text
msf_cycles
msf_rater_nominations
msf_responses
msf_reports
msf_release_events
form_submissions
form_answers
notifications
tasks
activities
activity_links
```

### Business logic

```text
- Protect anonymity.
- Do not generate report before threshold unless authorised.
- Rater reminders do not expose other raters.
- Released MSF report becomes portfolio activity.
```

---

## Phase 7 — ARCP / annual review / panels

### Features

```text
ARCP calendar
Schedule individual/bulk ARCP
Automatic review-period calculation
Profile/folder update prompts
ARCP preparation checks
Panel assignment
Reviewer dashboard
Temporary reviewer access
Frozen evidence package
Pre-populated outcome form
Required-field validation
Panel notes
Outcome codes
Sign-off
Release to trainee
Trainee acknowledgement
Appeals
Outcome action items
Reviewer access revocation
```

### Main pages

```text
Admin > ARCP Calendar
Admin > Schedule ARCP
Admin > Panels
Reviewer Dashboard
Reviewer > Evidence Pack
Reviewer > Outcome Form
Admin > Release Outcome
Trainee > ARCP Outcome
Trainee > Acknowledge / Appeal
```

### Tables

```text
arcp_events
arcp_panels
arcp_panel_members
arcp_reviewer_assignments
arcp_access_windows
arcp_preparation_checks
arcp_evidence_packages
arcp_reviewer_notes
arcp_outcome_forms
arcp_outcomes
arcp_signoffs
arcp_release_events
arcp_acknowledgements
arcp_appeals
arcp_action_items
form_submissions
form_answers
form_signatures
activities
access_grants
```

### Business logic

```text
- ARCP reviewer access opens/closes automatically.
- Outcome form pulls frozen data.
- Outcome form editable until submitted/signed.
- Sign-off prevents further changes unless sign-off revoked.
- Admin releases only after sign-off.
- Trainee acknowledgement creates portfolio activity.
```

---

## Phase 8 — Compliance, exams, migration, exports

### Features

```text
Compliance passport
Mandatory evidence tracking
Certificate expiry
Exam result import
Training time / LTFT / absence tracking
Bulk CSV import
Legacy portfolio migration
Portfolio PDF export
Portfolio ZIP export
ARCP pack export
Audit export
Read-only migration mode
Data retention/archive
```

### Main pages

```text
Trainee > Compliance Passport
Admin > Exam Results
Admin > Mandatory Evidence
Admin > Imports
Admin > Exports
Admin > Migration
Admin > Retention
```

### Tables

```text
exam_types
exam_diets
exam_results
mandatory_evidence_items
certification_records
training_time_records
compliance_passport_snapshots
import_batches
import_rows
import_mapping_templates
export_jobs
data_retention_policies
archive_jobs
```

### Business logic

```text
- Imported records must keep source reference.
- Migration can make old portfolio read-only.
- Exports require explicit export permission.
- Audit logs record all exports.
- Compliance calculations must handle LTFT and absences.
```

---

## Phase 9 — AI features

### Features

```text
Sensitive data scanner
AI curriculum mapping
AI evidence quality check
AI portfolio gap summary
AI supervisor summary draft
AI ARCP summary draft
AI PDP suggestion
AI certificate extraction
AI curriculum crosswalk assistant
AI admin reporting assistant
```

### Main pages

```text
Activity > AI Check
Activity > Suggested Mappings
Dashboard > AI Gaps
Supervisor > AI Summary Draft
Reviewer > AI ARCP Summary
Admin > AI Policy
Admin > AI Usage
Admin > Prompt Versions
```

### Tables

```text
ai_policies
ai_model_profiles
ai_prompt_templates
ai_jobs
ai_model_runs
ai_suggestions
ai_redaction_findings
ai_evidence_summaries
ai_usage_ledger
activity_flags
```

### Business logic

```text
- AI never bypasses permissions.
- AI output is labelled.
- AI redaction can block submission.
- AI mapping requires acceptance.
- AI summaries must cite evidence.
- AI usage is audited and cost-tracked.
```

---

## Phase 10 — MCP and integrations

### Features

```text
MCP server for controlled portfolio tools
MCP client registry
MCP tool permissions
MCP session audit
Human approval for high-risk tools
Hospital/EHR de-identified case transfer
LMS attendance import
HR placement import
Identity provider integration
FHIR/SMART launch support
Provenance viewer
Data-sharing agreement registry
```

### Main pages

```text
Admin > Integrations
Admin > MCP Clients
Admin > MCP Tools
Admin > MCP Audit
Hospital > Case Transfer Review
Trainee > Imported Cases
Activity > Provenance
```

### Tables

```text
mcp_clients
mcp_servers
mcp_tool_definitions
mcp_tool_permissions
mcp_sessions
mcp_tool_invocations
mcp_resource_exposures
mcp_approval_requests
integration_connections
integration_service_accounts
external_identity_links
integration_sync_runs
integration_webhook_events
case_transfer_requests
source_resource_references
deidentified_case_summaries
case_transfer_approvals
provenance_records
data_sharing_agreements
```

### Business logic

```text
- MCP uses same permission engine.
- High-risk MCP actions require approval.
- Hospital evidence is de-identified before portfolio import.
- Provenance is visible to authorised supervisors/reviewers.
- Raw patient identifiers are not stored in trainee portfolio.
```

---

# 24. Most important database relationships

```text
user_profiles.user_id
  -> portfolios.owner_user_id
  -> supervisor_relationships.trainee_user_id
  -> role_bindings.user_id
  -> access_grants.grantee_user_id

tenant
  -> organisations
  -> programmes
  -> cohorts
  -> portfolios

programme_version
  -> curriculum_version
  -> course_schedule_version
  -> requirement_sets

portfolio
  -> training_stages
  -> folders
  -> review_periods
  -> placements
  -> activities
  -> pdp_items
  -> assessment_requests
  -> msf_cycles
  -> arcp_events

activity
  -> attachments
  -> tags
  -> comments
  -> curriculum_mappings
  -> links/followups
  -> case_log
  -> generated_from form_submission

form_template
  -> form_template_version
  -> form_sections
  -> form_fields
  -> form_submissions
  -> form_answers

arcp_event
  -> arcp_evidence_package
  -> arcp_outcome_form
  -> arcp_outcome
  -> arcp_signoff
  -> arcp_release
  -> arcp_acknowledgement
```

---

# 25. Non-negotiable business rules

```text
1. Never overwrite published curriculum versions.
2. Never overwrite published form template versions.
3. Never edit submitted/signed/released evidence without revision history.
4. Never expose private trainee drafts unless trainee shares or policy requires.
5. Never expose full portfolio to an assessor who only needs one assessment.
6. Never expose individual MSF rater identities to trainee unless policy allows.
7. Never allow ARCP reviewer access outside approved window.
8. Never let AI sign, release, certify, or acknowledge.
9. Never import raw patient records into the portfolio.
10. Never export without audit.
11. Never hard-delete submitted/signed educational records outside retention workflow.
12. Never calculate review readiness from stale data without showing generated timestamp.
```

---

# 26. What makes this better than current separate systems

The “beyond PortfolioBuilder” features are:

```text
Versioned curriculum + schedule + forms + requirement engine
AI redaction before submission
AI evidence mapping and gap analysis
AI ARCP summary with evidence citations
MCP tools for safe AI workflows
Hospital/EHR de-identified evidence transfer
Provenance records for imported evidence
Cross-system import/export from day one
Data-sharing agreements and integration governance
Permission model based on relationship + role + resource + time window
Frozen ARCP evidence packages
Full revision history for all submitted forms
```

The platform should feel simple to each user, but the data model must be deep enough to handle:

```text
trainee evidence
supervisor judgement
external assessment
multi-source feedback
college/deanery administration
hospital case provenance
auditor inspection
AI assistance
curriculum replacement every 4–5 years
migration from old systems
```

[1]: https://portfoliobuilder.eu/about "
    About
    
  "
[2]: https://portfolioonline.zendesk.com/hc/en-gb/articles/360001526518-Overview-of-Work-Place-Based-Assessments "Overview of Work Place Based Assessments – PortfolioOnline"
[3]: https://portfolioonline.co.uk/about "
    About
    
  "
[4]: https://portfolioonline.zendesk.com/hc/en-gb/articles/360001090077-The-Supervisor-Role-on-Portfolio-Online "The Supervisor Role on Portfolio Online – PortfolioOnline"
[5]: https://portfolioonline.zendesk.com/hc/en-gb/articles/115004443645-End-a-Supervisor-s-Access-to-your-Portfolio "End a Supervisor's Access to your Portfolio – PortfolioOnline"
[6]: https://portfolioonline.zendesk.com/hc/en-gb/articles/115000949945-Mapping-Activities-to-Curricula "Mapping Activities to Curricula – PortfolioOnline"
[7]: https://portfolioonline.zendesk.com/hc/en-gb/articles/34070046783133-Building-your-Portfolio-on-Portfolio-Online "Building your Portfolio on Portfolio Online – PortfolioOnline"
[8]: https://portfolioonline.zendesk.com/hc/en-gb/related/click?data=BAh7CjobZGVzdGluYXRpb25fYXJ0aWNsZV9pZGwrCJFnX%2FY7BzoYcmVmZXJyZXJfYXJ0aWNsZV9pZGwrCL68y9FTADoLbG9jYWxlSSIKZW4tZ2IGOgZFVDoIdXJsSSI4L2hjL2VuLWdiL2FydGljbGVzLzc5NTQxMTc5MTI0NjUtVGhlLU9ubGluZS1SZXZpZXdzBjsIVDoJcmFua2kJ--f0bf62b2cdeedcf7ab33bd32b755653cd71cb74d "The Online Reviews – PortfolioOnline"
[9]: https://portfolioonline.zendesk.com/hc/en-gb/articles/115000979525-The-ARCP-Online "The ARCP Online – PortfolioOnline"
[10]: https://www.rcgp.org.uk/mrcgp-exams/trainee-portfolio/features "Trainee Portfolio features and walkthrough"
[11]: https://www.rcgp.org.uk/mrcgp-exams/trainee-portfolio "MRCGP trainee portfolio"
[12]: https://modelcontextprotocol.io/docs/getting-started/intro "What is the Model Context Protocol (MCP)? - Model Context Protocol"
[13]: https://build.fhir.org/ig/HL7/smart-app-launch/app-launch.html "App Launch: Launch and Authorization - SMART App Launch v2.2.0"
[14]: https://build.fhir.org/documentreference.html "DocumentReference - FHIR v6.0.0-ballot4"
[15]: https://portfolioonline.co.uk/home "
    Portfolio Online
    
  "
