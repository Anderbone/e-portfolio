export const seedFixture = {
  tenant: { id: "10000000-0000-0000-0000-000000000001", name: "Demo College" },
  organisation: {
    id: "10000000-0000-0000-0000-000000000002",
    name: "Demo School",
  },
  users: [
    { id: "trainee_1", role: "trainee", name: "Dr Trainee" },
    {
      id: "supervisor_1",
      role: "educational_supervisor",
      name: "Dr Supervisor",
    },
    { id: "reviewer_1", role: "arcp_reviewer", name: "Dr Reviewer" },
    { id: "admin_1", role: "programme_admin", name: "Programme Admin" },
    {
      id: "hospital_1",
      role: "integration_service_account",
      name: "Hospital Case System",
    },
  ],
  portfolioType: {
    id: "10000000-0000-0000-0000-000000000003",
    name: "Psychiatry Trainee",
  },
  programme: {
    id: "10000000-0000-0000-0000-000000000004",
    name: "Psychiatry CT1",
  },
  portfolio: {
    id: "10000000-0000-0000-0000-000000000005",
    ownerUserId: "trainee_1",
    title: "CT1 Psychiatry Portfolio",
  },
  initialActivity: {
    id: "10000000-0000-0000-0000-000000000006",
    title: "Initial de-identified case log",
    summary: "Seeded submitted activity mapped to HLO1.",
  },
  assessment: {
    formTemplateId: "10000000-0000-0000-0000-000000000007",
    formTemplateVersionId: "10000000-0000-0000-0000-000000000008",
    assessmentTypeId: "10000000-0000-0000-0000-000000000009",
    assessmentTypeVersionId: "10000000-0000-0000-0000-00000000000a",
    formSectionId: "10000000-0000-0000-0000-000000000364",
    ratingFieldId: "10000000-0000-0000-0000-000000000365",
    ratingOptionIds: [
      "10000000-0000-0000-0000-000000000366",
      "10000000-0000-0000-0000-000000000367",
      "10000000-0000-0000-0000-000000000368",
      "10000000-0000-0000-0000-000000000369",
      "10000000-0000-0000-0000-000000000370",
    ],
    scoreRuleId: "10000000-0000-0000-0000-000000000371",
    code: "CBD",
    name: "Case Based Discussion",
  },
  supervision: {
    formTemplateId: "10000000-0000-0000-0000-00000000000b",
    formTemplateVersionId: "10000000-0000-0000-0000-00000000000c",
    name: "Educational supervisor report",
  },
  msf: {
    formTemplateId: "10000000-0000-0000-0000-00000000000d",
    formTemplateVersionId: "10000000-0000-0000-0000-00000000000e",
    name: "MSF rater response",
  },
  arcp: {
    formTemplateId: "10000000-0000-0000-0000-00000000000f",
    formTemplateVersionId: "10000000-0000-0000-0000-000000000010",
    name: "ARCP outcome form",
  },
  ai: {
    policyId: "10000000-0000-0000-0000-000000000011",
    modelProfileId: "10000000-0000-0000-0000-000000000012",
    promptTemplateId: "10000000-0000-0000-0000-000000000013",
  },
  mcp: {
    clientId: "10000000-0000-0000-0000-000000000014",
    toolDefinitionId: "10000000-0000-0000-0000-000000000015",
  },
  integration: {
    connectionId: "10000000-0000-0000-0000-000000000016",
    lmsConnectionId: "10000000-0000-0000-0000-000000000017",
    hrConnectionId: "10000000-0000-0000-0000-000000000018",
    identityProviderConnectionId: "10000000-0000-0000-0000-000000000019",
    smartConnectionId: "10000000-0000-0000-0000-000000000020",
  },
  importMappingTemplate: {
    id: "10000000-0000-0000-0000-000000000395",
  },
  curriculumNode: {
    id: "hlo1",
    code: "HLO1",
    title: "Professional clinical assessment",
  },
  workflow: [
    "trainee creates mapped case log",
    "assessor submits WPBA",
    "supervisor submits ESR",
    "MSF report is released",
    "ARCP outcome is acknowledged",
    "hospital imports de-identified case with provenance",
  ],
} as const;

export function createSeedSqlStatements() {
  const aiAllowedPurposes = JSON.stringify([
    "redaction",
    "mapping",
    "evidence_quality",
    "portfolio_gap_summary",
    "supervisor_summary",
    "arcp_summary",
    "pdp_suggestion",
    "certificate_extraction",
    "form_prefill",
    "curriculum_crosswalk",
    "admin_reporting",
    "case_log_deidentification",
  ]);
  const activityBody = JSON.stringify({
    note: seedFixture.initialActivity.summary,
    source: "seed",
    caseDate: "2026-06-18",
    caseDatePrecision: "day",
    specialty: "General adult psychiatry",
    setting: "outpatient",
    patientAgeBand: "18-25",
    diagnosisCategory: "mood disorder",
    traineeRole: "supervised_primary",
    deidentifiedConfirmed: true,
  });
  const activityMetadata = JSON.stringify({
    tagIds: ["case_log"],
    fileIds: [],
    curriculumNodeIds: [seedFixture.curriculumNode.id],
  });
  const userStatements = seedFixture.users.map(
    (user) =>
      `insert into user_profiles (user_id, tenant_id, full_name, display_name, primary_email) values ('${user.id}', '${seedFixture.tenant.id}', '${user.name}', '${user.name}', '${user.id}@example.com') on conflict do nothing;`,
  );

  return [
    `insert into tenants (id, name, slug, tenant_type) values ('${seedFixture.tenant.id}', '${seedFixture.tenant.name}', 'demo-college', 'college') on conflict do nothing;`,
    `insert into organisations (id, tenant_id, name, slug, organisation_type) values ('${seedFixture.organisation.id}', '${seedFixture.tenant.id}', '${seedFixture.organisation.name}', 'demo-school', 'school') on conflict do nothing;`,
    ...userStatements,
    `insert into portfolio_types (id, tenant_id, name) values ('${seedFixture.portfolioType.id}', '${seedFixture.tenant.id}', '${seedFixture.portfolioType.name}') on conflict do nothing;`,
    `insert into programmes (id, tenant_id, organisation_id, name, programme_type) values ('${seedFixture.programme.id}', '${seedFixture.tenant.id}', '${seedFixture.organisation.id}', '${seedFixture.programme.name}', 'specialty_training') on conflict do nothing;`,
    `insert into portfolios (id, tenant_id, portfolio_type_id, owner_user_id, programme_id, title) values ('${seedFixture.portfolio.id}', '${seedFixture.tenant.id}', '${seedFixture.portfolioType.id}', '${seedFixture.portfolio.ownerUserId}', '${seedFixture.programme.id}', '${seedFixture.portfolio.title}') on conflict do nothing;`,
    `insert into form_templates (id, tenant_id, name, form_type) values ('${seedFixture.assessment.formTemplateId}', '${seedFixture.tenant.id}', '${seedFixture.assessment.name}', 'wpba') on conflict do nothing;`,
    `insert into form_template_versions (id, form_template_id, version_label, schema_jsonb, publication_status, published_at, published_by_user_id) values ('${seedFixture.assessment.formTemplateVersionId}', '${seedFixture.assessment.formTemplateId}', '2026.1', '{"fields":["rating"]}'::jsonb, 'published', now(), 'admin_1') on conflict do nothing;`,
    `insert into form_sections (id, form_template_version_id, key, title, description, sort_order, visibility_rule_jsonb) values ('${seedFixture.assessment.formSectionId}', '${seedFixture.assessment.formTemplateVersionId}', 'assessment_details', 'Assessment details', 'Core WPBA scoring fields.', 1, '{}'::jsonb) on conflict do nothing;`,
    `insert into form_fields (id, form_template_version_id, section_id, key, label, help_text, field_type, required, read_only_role_keys, editable_role_keys, validation_jsonb, default_value_jsonb, sort_order) values ('${seedFixture.assessment.ratingFieldId}', '${seedFixture.assessment.formTemplateVersionId}', '${seedFixture.assessment.formSectionId}', 'rating', 'Global rating', 'Overall judgement for this case based discussion.', 'rating', true, '["trainee"]'::jsonb, '["assessor","external_assessor"]'::jsonb, '{"min":1,"max":5}'::jsonb, '{"value":3}'::jsonb, 1) on conflict do nothing;`,
    ...seedFixture.assessment.ratingOptionIds.map((id, index) => {
      const score = index + 1;
      return `insert into form_field_options (id, form_field_id, value, label, score, sort_order, active) values ('${id}', '${seedFixture.assessment.ratingFieldId}', '${score}', '${score}', ${score}, ${score}, true) on conflict do nothing;`;
    }),
    `insert into form_calculation_rules (id, form_template_version_id, rule_key, rule_type, expression_jsonb, status) values ('${seedFixture.assessment.scoreRuleId}', '${seedFixture.assessment.formTemplateVersionId}', 'global_rating_score', 'score', '{"fieldKey":"rating","source":"selected_option_score"}'::jsonb, 'active') on conflict do nothing;`,
    `insert into assessment_types (id, tenant_id, code, name, description, assessment_category, form_template_id, requires_case_log, allows_external_assessor, allows_trainee_initiated, allows_assessor_initiated, max_curriculum_mappings, status) values ('${seedFixture.assessment.assessmentTypeId}', '${seedFixture.tenant.id}', '${seedFixture.assessment.code}', '${seedFixture.assessment.name}', 'Case based discussion WPBA assessment.', 'clinical', '${seedFixture.assessment.formTemplateId}', true, true, true, false, 5, 'active') on conflict do nothing;`,
    `insert into assessment_type_versions (id, assessment_type_id, form_template_version_id, effective_from, rule_jsonb, status) values ('${seedFixture.assessment.assessmentTypeVersionId}', '${seedFixture.assessment.assessmentTypeId}', '${seedFixture.assessment.formTemplateVersionId}', now(), '{"requiresCaseLog":true,"maxCurriculumMappings":5}'::jsonb, 'active') on conflict do nothing;`,
    `insert into form_templates (id, tenant_id, name, form_type) values ('${seedFixture.supervision.formTemplateId}', '${seedFixture.tenant.id}', '${seedFixture.supervision.name}', 'supervisor_report') on conflict do nothing;`,
    `insert into form_template_versions (id, form_template_id, version_label, schema_jsonb, publication_status, published_at, published_by_user_id) values ('${seedFixture.supervision.formTemplateVersionId}', '${seedFixture.supervision.formTemplateId}', '2026.1', '{"fields":["summary"]}'::jsonb, 'published', now(), 'admin_1') on conflict do nothing;`,
    `insert into form_templates (id, tenant_id, name, form_type) values ('${seedFixture.msf.formTemplateId}', '${seedFixture.tenant.id}', '${seedFixture.msf.name}', 'msf_response') on conflict do nothing;`,
    `insert into form_template_versions (id, form_template_id, version_label, schema_jsonb, publication_status, published_at, published_by_user_id) values ('${seedFixture.msf.formTemplateVersionId}', '${seedFixture.msf.formTemplateId}', '2026.1', '{"fields":["feedback"]}'::jsonb, 'published', now(), 'admin_1') on conflict do nothing;`,
    `insert into form_templates (id, tenant_id, name, form_type) values ('${seedFixture.arcp.formTemplateId}', '${seedFixture.tenant.id}', '${seedFixture.arcp.name}', 'arcp_outcome') on conflict do nothing;`,
    `insert into form_template_versions (id, form_template_id, version_label, schema_jsonb, publication_status, published_at, published_by_user_id) values ('${seedFixture.arcp.formTemplateVersionId}', '${seedFixture.arcp.formTemplateId}', '2026.1', '{"fields":["outcome"]}'::jsonb, 'published', now(), 'admin_1') on conflict do nothing;`,
    `insert into ai_policies (id, tenant_id, policy_key, allowed_purposes_jsonb) values ('${seedFixture.ai.policyId}', '${seedFixture.tenant.id}', 'demo-ai-policy', '${aiAllowedPurposes}'::jsonb) on conflict (id) do update set allowed_purposes_jsonb = excluded.allowed_purposes_jsonb;`,
    `insert into ai_model_profiles (id, tenant_id, provider, model_name, model_version, data_region, allowed_for_student_data) values ('${seedFixture.ai.modelProfileId}', '${seedFixture.tenant.id}', 'demo', 'rules-engine', '2026.1', 'local', true) on conflict do nothing;`,
    `insert into ai_prompt_templates (id, tenant_id, key, purpose, version_label, system_prompt, user_prompt_template) values ('${seedFixture.ai.promptTemplateId}', '${seedFixture.tenant.id}', 'evidence-mapping', 'mapping', '2026.1', 'Suggest curriculum mappings only.', 'Map this evidence to curriculum.') on conflict do nothing;`,
    `insert into mcp_clients (id, tenant_id, name, client_type, owner_user_id, allowed_scopes_jsonb) values ('${seedFixture.mcp.clientId}', '${seedFixture.tenant.id}', 'Hospital case import agent', 'service_account', 'hospital_1', '["portfolio.update"]'::jsonb) on conflict do nothing;`,
    `insert into mcp_tool_definitions (id, tenant_id, tool_name, description, risk_level, requires_human_approval) values ('${seedFixture.mcp.toolDefinitionId}', '${seedFixture.tenant.id}', 'import_deidentified_case', 'Import a de-identified hospital case into a portfolio.', 'high', true) on conflict do nothing;`,
    `insert into integration_connections (id, tenant_id, organisation_id, connection_type, vendor_name, protocol, base_url, created_by_user_id) values ('${seedFixture.integration.connectionId}', '${seedFixture.tenant.id}', '${seedFixture.organisation.id}', 'ehr', 'Demo Hospital EHR', 'api', 'https://hospital.example.invalid', 'hospital_1') on conflict do nothing;`,
    `insert into integration_connections (id, tenant_id, organisation_id, connection_type, vendor_name, protocol, base_url, created_by_user_id) values ('${seedFixture.integration.lmsConnectionId}', '${seedFixture.tenant.id}', '${seedFixture.organisation.id}', 'lms', 'Demo LMS', 'api', 'https://lms.example.invalid', 'admin_1') on conflict do nothing;`,
    `insert into integration_connections (id, tenant_id, organisation_id, connection_type, vendor_name, protocol, base_url, created_by_user_id) values ('${seedFixture.integration.hrConnectionId}', '${seedFixture.tenant.id}', '${seedFixture.organisation.id}', 'hr', 'Demo HR Rostering', 'api', 'https://hr.example.invalid', 'admin_1') on conflict do nothing;`,
    `insert into integration_connections (id, tenant_id, organisation_id, connection_type, vendor_name, protocol, base_url, config_jsonb, created_by_user_id) values ('${seedFixture.integration.identityProviderConnectionId}', '${seedFixture.tenant.id}', '${seedFixture.organisation.id}', 'identity_provider', 'Demo College OIDC', 'oidc', 'https://idp.example.invalid', '{"issuer":"https://idp.example.invalid","scopes":["openid","profile","email"],"subjectClaim":"sub","emailClaim":"email"}'::jsonb, 'admin_1') on conflict do nothing;`,
    `insert into integration_connections (id, tenant_id, organisation_id, connection_type, vendor_name, protocol, base_url, config_jsonb, created_by_user_id, metadata_jsonb) values ('${seedFixture.integration.smartConnectionId}', '${seedFixture.tenant.id}', '${seedFixture.organisation.id}', 'ehr', 'Demo SMART EHR', 'smart_on_fhir', 'https://fhir.example.invalid', '{"issuer":"https://ehr.example.invalid","authorizationEndpoint":"https://ehr.example.invalid/authorize","tokenEndpoint":"https://ehr.example.invalid/token","fhirBaseUrl":"https://fhir.example.invalid","clientId":"demo-smart-client","redirectUri":"https://portfolio.example.invalid/api/v1/integrations/smart/callback","scopes":["launch","openid","fhirUser","patient/*.read","DocumentReference.read","Provenance.read"]}'::jsonb, 'hospital_1', '{"sourceSystem":"demo_smart_ehr","patientRecordCopyingAllowed":false}'::jsonb) on conflict do nothing;`,
    `insert into import_mapping_templates (id, tenant_id, name, import_type, column_mapping_jsonb, validation_rules_jsonb, status) values ('${seedFixture.importMappingTemplate.id}', '${seedFixture.tenant.id}', 'Legacy activities CSV', 'activities', '{"legacy_id":"sourceReference","title":"title","result":"resultStatus"}'::jsonb, '{"require":["legacy_id","title"]}'::jsonb, 'active') on conflict do nothing;`,
    `insert into activities (id, tenant_id, portfolio_id, creator_user_id, owner_user_id, activity_type, title, summary, body_jsonb, visibility, submission_status, metadata_jsonb) values ('${seedFixture.initialActivity.id}', '${seedFixture.tenant.id}', '${seedFixture.portfolio.id}', '${seedFixture.portfolio.ownerUserId}', '${seedFixture.portfolio.ownerUserId}', 'case_log', '${seedFixture.initialActivity.title}', '${seedFixture.initialActivity.summary}', '${activityBody}'::jsonb, 'supervisor_visible', 'submitted', '${activityMetadata}'::jsonb) on conflict do nothing;`,
    `insert into case_logs (activity_id, portfolio_id, case_date, case_date_precision, specialty, setting, patient_age_band, diagnosis_category, trainee_role, reflection_summary, deidentified_confirmed, deidentified_by_user_id, deidentified_at, metadata_jsonb) values ('${seedFixture.initialActivity.id}', '${seedFixture.portfolio.id}', '2026-06-18', 'day', 'General adult psychiatry', 'outpatient', '18-25', 'mood disorder', 'supervised_primary', '${seedFixture.initialActivity.summary}', true, '${seedFixture.portfolio.ownerUserId}', now(), '{"source":"seed"}'::jsonb) on conflict (activity_id) do nothing;`,
  ];
}
