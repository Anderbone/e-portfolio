import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true })
};

const status = (name = "status") => text(name).notNull().default("active");
const metadata = jsonb("metadata_jsonb").$type<Record<string, unknown>>().notNull().default({});

export const tenants = pgTable(
  "tenants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    tenantType: text("tenant_type").notNull(),
    legalEntityName: text("legal_entity_name"),
    countryCode: text("country_code").notNull().default("GB"),
    defaultTimezone: text("default_timezone").notNull().default("Europe/London"),
    defaultLocale: text("default_locale").notNull().default("en-GB"),
    supportEmail: text("support_email"),
    dataControllerName: text("data_controller_name"),
    status: status(),
    settingsJsonb: jsonb("settings_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("tenants_slug_idx").on(table.slug)]
);

export const userProfiles = pgTable(
  "user_profiles",
  {
    userId: text("user_id").primaryKey(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    fullName: text("full_name").notNull(),
    preferredName: text("preferred_name"),
    displayName: text("display_name").notNull(),
    primaryEmail: text("primary_email").notNull(),
    phone: text("phone"),
    timezone: text("timezone").notNull().default("Europe/London"),
    locale: text("locale").notNull().default("en-GB"),
    avatarFileId: uuid("avatar_file_id"),
    status: status(),
    onboardingStatus: text("onboarding_status").notNull().default("pending"),
    profileCompletedAt: timestamp("profile_completed_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("user_profiles_tenant_idx").on(table.tenantId),
    uniqueIndex("user_profiles_tenant_email_idx").on(table.tenantId, table.primaryEmail)
  ]
);

export const userIdentifiers = pgTable(
  "user_identifiers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    identifierType: text("identifier_type").notNull(),
    identifierValue: text("identifier_value").notNull(),
    issuingBody: text("issuing_body"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    verifiedByUserId: text("verified_by_user_id").references(() => userProfiles.userId),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    isPrimary: boolean("is_primary").notNull().default(false),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("user_identifiers_user_idx").on(table.userId),
    uniqueIndex("user_identifiers_type_value_idx").on(table.identifierType, table.identifierValue)
  ]
);

export const professionalRegistrations = pgTable(
  "professional_registrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    profession: text("profession").notNull(),
    regulator: text("regulator").notNull(),
    registrationNumber: text("registration_number").notNull(),
    registrationStatus: text("registration_status").notNull(),
    validFrom: timestamp("valid_from", { withTimezone: true }),
    validTo: timestamp("valid_to", { withTimezone: true }),
    specialty: text("specialty"),
    grade: text("grade"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("professional_registrations_user_idx").on(table.userId),
    uniqueIndex("professional_registrations_reg_number_idx").on(
      table.regulator,
      table.registrationNumber
    )
  ]
);

export const organisations = pgTable(
  "organisations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    parentOrganisationId: uuid("parent_organisation_id").references(
      (): AnyPgColumn => organisations.id
    ),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    organisationType: text("organisation_type").notNull(),
    externalCode: text("external_code"),
    countryCode: text("country_code").notNull().default("GB"),
    addressJsonb: jsonb("address_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    contactEmail: text("contact_email"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("organisations_tenant_idx").on(table.tenantId),
    uniqueIndex("organisations_tenant_slug_idx").on(table.tenantId, table.slug)
  ]
);

export const organisationEdges = pgTable(
  "organisation_edges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    parentOrganisationId: uuid("parent_organisation_id")
      .notNull()
      .references(() => organisations.id),
    childOrganisationId: uuid("child_organisation_id")
      .notNull()
      .references(() => organisations.id),
    relationshipType: text("relationship_type").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("organisation_edges_parent_idx").on(table.parentOrganisationId),
    index("organisation_edges_child_idx").on(table.childOrganisationId)
  ]
);

export const organisationMemberships = pgTable(
  "organisation_memberships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    organisationId: uuid("organisation_id").notNull().references(() => organisations.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    membershipType: text("membership_type").notNull(),
    jobTitle: text("job_title"),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    sourceType: text("source_type"),
    sourceReference: text("source_reference"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("organisation_memberships_org_idx").on(table.organisationId),
    index("organisation_memberships_user_idx").on(table.userId)
  ]
);

export const trainingSites = pgTable(
  "training_sites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    organisationId: uuid("organisation_id").notNull().references(() => organisations.id),
    name: text("name").notNull(),
    siteType: text("site_type").notNull(),
    addressJsonb: jsonb("address_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    contactUserId: text("contact_user_id").references(() => userProfiles.userId),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("training_sites_tenant_idx").on(table.tenantId),
    index("training_sites_organisation_idx").on(table.organisationId)
  ]
);

export const departments = pgTable(
  "departments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    organisationId: uuid("organisation_id").notNull().references(() => organisations.id),
    trainingSiteId: uuid("training_site_id").references(() => trainingSites.id),
    name: text("name").notNull(),
    specialty: text("specialty"),
    code: text("code"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("departments_tenant_idx").on(table.tenantId),
    index("departments_organisation_idx").on(table.organisationId),
    index("departments_training_site_idx").on(table.trainingSiteId)
  ]
);

export const programmes = pgTable(
  "programmes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    organisationId: uuid("organisation_id").notNull().references(() => organisations.id),
    name: text("name").notNull(),
    programmeType: text("programme_type").notNull(),
    specialty: text("specialty"),
    qualificationAwarded: text("qualification_awarded"),
    defaultPortfolioTypeId: uuid("default_portfolio_type_id"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("programmes_tenant_idx").on(table.tenantId),
    index("programmes_organisation_idx").on(table.organisationId)
  ]
);

export const programmeVersions = pgTable(
  "programme_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    programmeId: uuid("programme_id").notNull().references(() => programmes.id),
    versionLabel: text("version_label").notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    curriculumVersionId: uuid("curriculum_version_id"),
    courseScheduleVersionId: uuid("course_schedule_version_id"),
    status: text("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedByUserId: text("published_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("programme_versions_label_idx").on(table.programmeId, table.versionLabel)]
);

export const cohorts = pgTable(
  "cohorts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    programmeId: uuid("programme_id").notNull().references(() => programmes.id),
    name: text("name").notNull(),
    intakeDate: timestamp("intake_date", { withTimezone: true }),
    expectedCompletionDate: timestamp("expected_completion_date", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("cohorts_programme_idx").on(table.programmeId)]
);

export const cohortMemberships = pgTable(
  "cohort_memberships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cohortId: uuid("cohort_id").notNull().references(() => cohorts.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    portfolioId: uuid("portfolio_id"),
    joinedAt: timestamp("joined_at", { withTimezone: true }),
    leftAt: timestamp("left_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("cohort_memberships_cohort_idx").on(table.cohortId),
    index("cohort_memberships_user_idx").on(table.userId)
  ]
);

export const roleDefinitions = pgTable(
  "role_definitions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").references(() => tenants.id),
    key: text("key").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    isSystemRole: boolean("is_system_role").notNull().default(false),
    isAssignableByAdmin: boolean("is_assignable_by_admin").notNull().default(true),
    isAssignableByTrainee: boolean("is_assignable_by_trainee").notNull().default(false),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("role_definitions_tenant_key_idx").on(table.tenantId, table.key)]
);

export const permissionDefinitions = pgTable(
  "permission_definitions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    resourceType: text("resource_type").notNull(),
    action: text("action").notNull(),
    description: text("description"),
    riskLevel: text("risk_level").notNull().default("low"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("permission_definitions_key_idx").on(table.key)]
);

export const rolePermissionDefaults = pgTable(
  "role_permission_defaults",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roleDefinitionId: uuid("role_definition_id").notNull().references(() => roleDefinitions.id),
    permissionDefinitionId: uuid("permission_definition_id")
      .notNull()
      .references(() => permissionDefinitions.id),
    allowed: boolean("allowed").notNull().default(true),
    constraintsJsonb: jsonb("constraints_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("role_permission_defaults_role_permission_idx").on(
      table.roleDefinitionId,
      table.permissionDefinitionId
    )
  ]
);

export const roleBindings = pgTable(
  "role_bindings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    roleDefinitionId: uuid("role_definition_id").notNull().references(() => roleDefinitions.id),
    scopeType: text("scope_type").notNull(),
    scopeId: uuid("scope_id").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    assignedByUserId: text("assigned_by_user_id").references(() => userProfiles.userId),
    assignmentReason: text("assignment_reason"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("role_bindings_user_idx").on(table.userId),
    index("role_bindings_scope_idx").on(table.scopeType, table.scopeId)
  ]
);

export const accessGrants = pgTable(
  "access_grants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    granteeUserId: text("grantee_user_id").notNull().references(() => userProfiles.userId),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id").notNull(),
    permissionKey: text("permission_key").notNull(),
    grantType: text("grant_type").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    grantedByUserId: text("granted_by_user_id").references(() => userProfiles.userId),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    revokedByUserId: text("revoked_by_user_id").references(() => userProfiles.userId),
    revokeReason: text("revoke_reason"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("access_grants_grantee_idx").on(table.granteeUserId),
    index("access_grants_resource_idx").on(table.resourceType, table.resourceId)
  ]
);

export const accessGrantEvents = pgTable(
  "access_grant_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    accessGrantId: uuid("access_grant_id").notNull().references(() => accessGrants.id),
    eventType: text("event_type").notNull(),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    eventAt: timestamp("event_at", { withTimezone: true }).notNull().defaultNow(),
    beforeJsonb: jsonb("before_jsonb").$type<Record<string, unknown>>(),
    afterJsonb: jsonb("after_jsonb").$type<Record<string, unknown>>(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("access_grant_events_grant_idx").on(table.accessGrantId)]
);

export const delegations = pgTable(
  "delegations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fromUserId: text("from_user_id").notNull().references(() => userProfiles.userId),
    toUserId: text("to_user_id").notNull().references(() => userProfiles.userId),
    scopeType: text("scope_type").notNull(),
    scopeId: uuid("scope_id").notNull(),
    permissionKey: text("permission_key").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    reason: text("reason"),
    approvedByUserId: text("approved_by_user_id").references(() => userProfiles.userId),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("delegations_from_idx").on(table.fromUserId),
    index("delegations_to_idx").on(table.toUserId)
  ]
);

export const supportAccessSessions = pgTable(
  "support_access_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    supportUserId: text("support_user_id").notNull().references(() => userProfiles.userId),
    targetUserId: text("target_user_id").notNull().references(() => userProfiles.userId),
    reason: text("reason").notNull(),
    ticketReference: text("ticket_reference"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    approvedByUserId: text("approved_by_user_id").references(() => userProfiles.userId),
    status: status(),
    readOnly: boolean("read_only").notNull().default(true),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("support_access_sessions_support_idx").on(table.supportUserId),
    index("support_access_sessions_target_idx").on(table.targetUserId)
  ]
);

export const auditEvents = pgTable(
  "audit_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").references(() => tenants.id),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    actorRoleKey: text("actor_role_key"),
    action: text("action").notNull(),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id"),
    portfolioId: uuid("portfolio_id").references(() => portfolios.id),
    organisationId: uuid("organisation_id").references(() => organisations.id),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
    sourceType: text("source_type").notNull().default("manual"),
    sourceSystem: text("source_system"),
    sourceReference: text("source_reference"),
    sourceVersion: text("source_version"),
    sourceHash: text("source_hash"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    requestId: text("request_id"),
    beforeJsonb: jsonb("before_jsonb").$type<Record<string, unknown>>(),
    afterJsonb: jsonb("after_jsonb").$type<Record<string, unknown>>(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("audit_events_tenant_idx").on(table.tenantId),
    index("audit_events_actor_role_idx").on(table.actorRoleKey),
    index("audit_events_resource_idx").on(table.resourceType, table.resourceId),
    index("audit_events_portfolio_idx").on(table.portfolioId),
    index("audit_events_organisation_idx").on(table.organisationId),
    index("audit_events_request_idx").on(table.requestId),
    index("audit_events_occurred_at_idx").on(table.occurredAt)
  ]
);

export const auditReadEvents = pgTable(
  "audit_read_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").references(() => tenants.id),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id"),
    portfolioId: uuid("portfolio_id").references(() => portfolios.id),
    reason: text("reason"),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text("ip_address"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("audit_read_events_tenant_idx").on(table.tenantId),
    index("audit_read_events_actor_idx").on(table.actorUserId),
    index("audit_read_events_resource_idx").on(table.resourceType, table.resourceId),
    index("audit_read_events_portfolio_idx").on(table.portfolioId),
    index("audit_read_events_occurred_at_idx").on(table.occurredAt)
  ]
);

export const securityEvents = pgTable(
  "security_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").references(() => tenants.id),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    eventType: text("event_type").notNull(),
    riskLevel: text("risk_level").notNull().default("medium"),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    detailsJsonb: jsonb("details_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("security_events_tenant_time_idx").on(table.tenantId, table.occurredAt)]
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").references(() => tenants.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    notificationType: text("notification_type").notNull(),
    channel: text("channel").notNull().default("in_app"),
    templateKey: text("template_key"),
    subject: text("subject"),
    title: text("title").notNull(),
    body: text("body"),
    resourceType: text("resource_type"),
    resourceId: uuid("resource_id"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    status: text("status").notNull().default("pending"),
    readAt: timestamp("read_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("notifications_user_status_idx").on(table.userId, table.status),
    index("notifications_channel_status_idx").on(table.channel, table.status),
    index("notifications_resource_idx").on(table.resourceType, table.resourceId)
  ]
);

export const notificationTemplates = pgTable(
  "notification_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    key: text("key").notNull(),
    channel: text("channel").notNull().default("in_app"),
    subjectTemplate: text("subject_template").notNull(),
    bodyTemplate: text("body_template").notNull(),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("notification_templates_tenant_key_channel_idx").on(
      table.tenantId,
      table.key,
      table.channel
    ),
    index("notification_templates_tenant_status_idx").on(table.tenantId, table.status)
  ]
);

export const notificationPreferences = pgTable(
  "notification_preferences",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    notificationType: text("notification_type").notNull(),
    emailEnabled: boolean("email_enabled").notNull().default(true),
    inAppEnabled: boolean("in_app_enabled").notNull().default(true),
    smsEnabled: boolean("sms_enabled").notNull().default(false),
    digestFrequency: text("digest_frequency").notNull().default("instant"),
    quietHoursJsonb: jsonb("quiet_hours_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("notification_preferences_user_type_idx").on(
      table.userId,
      table.notificationType
    )
  ]
);

export const curriculumFrameworks = pgTable(
  "curriculum_frameworks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    description: text("description"),
    profession: text("profession").notNull(),
    specialty: text("specialty"),
    owningOrganisationId: uuid("owning_organisation_id").references(() => organisations.id),
    externalReference: text("external_reference"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("curriculum_frameworks_tenant_idx").on(table.tenantId)]
);

export const curriculumVersions = pgTable(
  "curriculum_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    curriculumFrameworkId: uuid("curriculum_framework_id")
      .notNull()
      .references(() => curriculumFrameworks.id),
    versionLabel: text("version_label").notNull(),
    versionNumber: integer("version_number").notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    publicationStatus: text("publication_status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedByUserId: text("published_by_user_id").references(() => userProfiles.userId),
    changeSummary: text("change_summary"),
    migrationNotes: text("migration_notes"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("curriculum_versions_framework_label_idx").on(
      table.curriculumFrameworkId,
      table.versionLabel
    )
  ]
);

export const curriculumNodes = pgTable(
  "curriculum_nodes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    curriculumVersionId: uuid("curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    parentNodeId: uuid("parent_node_id").references((): AnyPgColumn => curriculumNodes.id),
    code: text("code").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    nodeType: text("node_type").notNull(),
    trainingLevel: text("training_level"),
    required: boolean("required").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("curriculum_nodes_version_idx").on(table.curriculumVersionId),
    uniqueIndex("curriculum_nodes_version_code_idx").on(table.curriculumVersionId, table.code)
  ]
);

export const curriculumNodeEdges = pgTable(
  "curriculum_node_edges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    curriculumVersionId: uuid("curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    parentNodeId: uuid("parent_node_id").notNull().references(() => curriculumNodes.id),
    childNodeId: uuid("child_node_id").notNull().references(() => curriculumNodes.id),
    relationshipType: text("relationship_type").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("curriculum_node_edges_parent_idx").on(table.parentNodeId),
    index("curriculum_node_edges_child_idx").on(table.childNodeId)
  ]
);

export const curriculumDescriptors = pgTable(
  "curriculum_descriptors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    curriculumNodeId: uuid("curriculum_node_id").notNull().references(() => curriculumNodes.id),
    descriptorType: text("descriptor_type").notNull(),
    text: text("text").notNull(),
    levelLabel: text("level_label"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("curriculum_descriptors_node_idx").on(table.curriculumNodeId)]
);

export const curriculumTags = pgTable(
  "curriculum_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    tagType: text("tag_type").notNull(),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("curriculum_tags_tenant_name_idx").on(table.tenantId, table.name)]
);

export const curriculumNodeTags = pgTable(
  "curriculum_node_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    curriculumNodeId: uuid("curriculum_node_id").notNull().references(() => curriculumNodes.id),
    curriculumTagId: uuid("curriculum_tag_id").notNull().references(() => curriculumTags.id),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("curriculum_node_tags_node_tag_idx").on(
      table.curriculumNodeId,
      table.curriculumTagId
    )
  ]
);

export const ratingScales = pgTable(
  "rating_scales",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    scaleType: text("scale_type").notNull(),
    description: text("description"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("rating_scales_tenant_idx").on(table.tenantId)]
);

export const ratingScaleVersions = pgTable(
  "rating_scale_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ratingScaleId: uuid("rating_scale_id").notNull().references(() => ratingScales.id),
    versionLabel: text("version_label").notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    status: text("status").notNull().default("draft"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("rating_scale_versions_scale_label_idx").on(
      table.ratingScaleId,
      table.versionLabel
    )
  ]
);

export const ratingScaleOptions = pgTable(
  "rating_scale_options",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ratingScaleVersionId: uuid("rating_scale_version_id")
      .notNull()
      .references(() => ratingScaleVersions.id),
    value: text("value").notNull(),
    label: text("label").notNull(),
    description: text("description"),
    score: integer("score"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("rating_scale_options_version_idx").on(table.ratingScaleVersionId)]
);

export const requirementSets = pgTable(
  "requirement_sets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    programmeVersionId: uuid("programme_version_id")
      .notNull()
      .references(() => programmeVersions.id),
    curriculumVersionId: uuid("curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    name: text("name").notNull(),
    appliesToLevel: text("applies_to_level").notNull().default("all"),
    reviewPeriodType: text("review_period_type").notNull(),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("requirement_sets_programme_version_idx").on(table.programmeVersionId),
    index("requirement_sets_curriculum_version_idx").on(table.curriculumVersionId)
  ]
);

export const requirementRules = pgTable(
  "requirement_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requirementSetId: uuid("requirement_set_id").notNull().references(() => requirementSets.id),
    ruleKey: text("rule_key").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    ruleType: text("rule_type").notNull(),
    evidenceType: text("evidence_type"),
    assessmentTypeId: uuid("assessment_type_id"),
    curriculumNodeId: uuid("curriculum_node_id").references(() => curriculumNodes.id),
    minimumCount: integer("minimum_count"),
    maximumCount: integer("maximum_count"),
    minimumUniqueAssessors: integer("minimum_unique_assessors"),
    minimumUniquePlacements: integer("minimum_unique_placements"),
    dueOffsetDays: integer("due_offset_days"),
    severity: text("severity").notNull().default("info"),
    ruleJsonb: jsonb("rule_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("requirement_rules_set_key_idx").on(table.requirementSetId, table.ruleKey)]
);

export const requirementRuleConditions = pgTable(
  "requirement_rule_conditions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requirementRuleId: uuid("requirement_rule_id")
      .notNull()
      .references(() => requirementRules.id),
    conditionType: text("condition_type").notNull(),
    operator: text("operator").notNull(),
    valueJsonb: jsonb("value_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("requirement_rule_conditions_rule_idx").on(table.requirementRuleId)]
);

export const requirementRuleExemptions = pgTable(
  "requirement_rule_exemptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requirementRuleId: uuid("requirement_rule_id")
      .notNull()
      .references(() => requirementRules.id),
    portfolioId: uuid("portfolio_id").notNull(),
    grantedByUserId: text("granted_by_user_id").notNull().references(() => userProfiles.userId),
    reason: text("reason").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("requirement_rule_exemptions_rule_idx").on(table.requirementRuleId),
    index("requirement_rule_exemptions_portfolio_idx").on(table.portfolioId)
  ]
);

export const courseScheduleVersions = pgTable(
  "course_schedule_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    programmeId: uuid("programme_id").notNull().references(() => programmes.id),
    curriculumVersionId: uuid("curriculum_version_id").references(() => curriculumVersions.id),
    name: text("name").notNull(),
    versionLabel: text("version_label").notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    publicationStatus: text("publication_status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedByUserId: text("published_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("course_schedule_versions_programme_label_idx").on(
      table.programmeId,
      table.versionLabel
    )
  ]
);

export const courseSchedulePeriods = pgTable(
  "course_schedule_periods",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseScheduleVersionId: uuid("course_schedule_version_id")
      .notNull()
      .references(() => courseScheduleVersions.id),
    code: text("code").notNull(),
    title: text("title").notNull(),
    periodType: text("period_type").notNull(),
    startsAfterDays: integer("starts_after_days").notNull().default(0),
    durationDays: integer("duration_days").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("course_schedule_periods_version_code_idx").on(
      table.courseScheduleVersionId,
      table.code
    )
  ]
);

export const courseScheduleItems = pgTable(
  "course_schedule_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseSchedulePeriodId: uuid("course_schedule_period_id")
      .notNull()
      .references(() => courseSchedulePeriods.id),
    title: text("title").notNull(),
    description: text("description"),
    itemType: text("item_type").notNull(),
    required: boolean("required").notNull().default(false),
    recommendedStartDay: integer("recommended_start_day"),
    recommendedDueDay: integer("recommended_due_day"),
    placementType: text("placement_type"),
    organisationType: text("organisation_type"),
    curriculumNodeId: uuid("curriculum_node_id").references(() => curriculumNodes.id),
    requirementRuleId: uuid("requirement_rule_id").references(() => requirementRules.id),
    sortOrder: integer("sort_order").notNull().default(0),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("course_schedule_items_period_idx").on(table.courseSchedulePeriodId)]
);

export const teachingSessions = pgTable(
  "teaching_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    programmeId: uuid("programme_id").notNull().references(() => programmes.id),
    courseScheduleItemId: uuid("course_schedule_item_id").references(() => courseScheduleItems.id),
    title: text("title").notNull(),
    description: text("description"),
    sessionType: text("session_type").notNull(),
    scheduledStartAt: timestamp("scheduled_start_at", { withTimezone: true }).notNull(),
    scheduledEndAt: timestamp("scheduled_end_at", { withTimezone: true }).notNull(),
    location: text("location"),
    onlineUrl: text("online_url"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("teaching_sessions_programme_time_idx").on(table.programmeId, table.scheduledStartAt)]
);

export const teachingAttendance = pgTable(
  "teaching_attendance",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teachingSessionId: uuid("teaching_session_id").notNull().references(() => teachingSessions.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    attendanceStatus: text("attendance_status").notNull(),
    recordedByUserId: text("recorded_by_user_id").references(() => userProfiles.userId),
    evidenceActivityId: uuid("evidence_activity_id"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("teaching_attendance_session_user_idx").on(table.teachingSessionId, table.userId)
  ]
);

export const curriculumCrosswalks = pgTable(
  "curriculum_crosswalks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fromCurriculumVersionId: uuid("from_curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    toCurriculumVersionId: uuid("to_curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    name: text("name").notNull(),
    status: text("status").notNull().default("draft"),
    approvedByUserId: text("approved_by_user_id").references(() => userProfiles.userId),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("curriculum_crosswalks_from_idx").on(table.fromCurriculumVersionId),
    index("curriculum_crosswalks_to_idx").on(table.toCurriculumVersionId)
  ]
);

export const curriculumCrosswalkItems = pgTable(
  "curriculum_crosswalk_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    curriculumCrosswalkId: uuid("curriculum_crosswalk_id")
      .notNull()
      .references(() => curriculumCrosswalks.id),
    fromCurriculumNodeId: uuid("from_curriculum_node_id")
      .notNull()
      .references(() => curriculumNodes.id),
    toCurriculumNodeId: uuid("to_curriculum_node_id")
      .notNull()
      .references(() => curriculumNodes.id),
    mappingType: text("mapping_type").notNull(),
    confidence: integer("confidence"),
    rationale: text("rationale"),
    requiresHumanReview: boolean("requires_human_review").notNull().default(false),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("curriculum_crosswalk_items_crosswalk_idx").on(table.curriculumCrosswalkId)]
);

export const portfolioCurriculumAssignments = pgTable(
  "portfolio_curriculum_assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull(),
    curriculumVersionId: uuid("curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    assignedFrom: timestamp("assigned_from", { withTimezone: true }).notNull(),
    assignedTo: timestamp("assigned_to", { withTimezone: true }),
    assignmentReason: text("assignment_reason").notNull(),
    assignedByUserId: text("assigned_by_user_id").references(() => userProfiles.userId),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("portfolio_curriculum_assignments_portfolio_idx").on(table.portfolioId)]
);

export const portfolioTypes = pgTable(
  "portfolio_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    description: text("description"),
    ownerRoleKey: text("owner_role_key").notNull().default("trainee"),
    defaultCurriculumFrameworkId: uuid("default_curriculum_framework_id").references(
      () => curriculumFrameworks.id
    ),
    defaultFormPackId: uuid("default_form_pack_id"),
    ownerOrganisationId: uuid("owner_organisation_id").references(() => organisations.id),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("portfolio_types_tenant_idx").on(table.tenantId)]
);

export const portfolioTypeVersions = pgTable(
  "portfolio_type_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioTypeId: uuid("portfolio_type_id").notNull().references(() => portfolioTypes.id),
    versionLabel: text("version_label").notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    defaultLayoutJsonb: jsonb("default_layout_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    defaultFolderRulesJsonb: jsonb("default_folder_rules_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    defaultActivityTemplatesJsonb: jsonb("default_activity_templates_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    defaultPermissionsJsonb: jsonb("default_permissions_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    schemaJsonb: jsonb("schema_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    publicationStatus: text("publication_status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedByUserId: text("published_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("portfolio_type_versions_type_label_idx").on(
      table.portfolioTypeId,
      table.versionLabel
    )
  ]
);

export const activityTemplates = pgTable(
  "activity_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    portfolioTypeId: uuid("portfolio_type_id").references(() => portfolioTypes.id),
    activityType: text("activity_type").notNull(),
    description: text("description"),
    iconKey: text("icon_key"),
    ownerOrganisationId: uuid("owner_organisation_id").references(() => organisations.id),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("activity_templates_tenant_idx").on(table.tenantId)]
);

export const activityTemplateVersions = pgTable(
  "activity_template_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityTemplateId: uuid("activity_template_id")
      .notNull()
      .references(() => activityTemplates.id),
    versionLabel: text("version_label").notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    schemaJsonb: jsonb("schema_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    publicationStatus: text("publication_status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedByUserId: text("published_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("activity_template_versions_template_label_idx").on(
      table.activityTemplateId,
      table.versionLabel
    )
  ]
);

export const formTemplates = pgTable(
  "form_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    formType: text("form_type").notNull(),
    description: text("description"),
    ownerOrganisationId: uuid("owner_organisation_id").references(() => organisations.id),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("form_templates_tenant_idx").on(table.tenantId)]
);

export const formTemplateVersions = pgTable(
  "form_template_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formTemplateId: uuid("form_template_id").notNull().references(() => formTemplates.id),
    versionLabel: text("version_label").notNull(),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    schemaJsonb: jsonb("schema_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    printSchemaJsonb: jsonb("print_schema_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    publicationStatus: text("publication_status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    publishedByUserId: text("published_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("form_template_versions_template_label_idx").on(
      table.formTemplateId,
      table.versionLabel
    )
  ]
);

export const formSections = pgTable(
  "form_sections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formTemplateVersionId: uuid("form_template_version_id")
      .notNull()
      .references(() => formTemplateVersions.id),
    parentSectionId: uuid("parent_section_id").references((): AnyPgColumn => formSections.id),
    key: text("key").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    sortOrder: integer("sort_order").notNull().default(0),
    visibilityRuleJsonb: jsonb("visibility_rule_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("form_sections_version_key_idx").on(table.formTemplateVersionId, table.key)
  ]
);

export const formFields = pgTable(
  "form_fields",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formTemplateVersionId: uuid("form_template_version_id")
      .notNull()
      .references(() => formTemplateVersions.id),
    sectionId: uuid("section_id").notNull().references(() => formSections.id),
    key: text("key").notNull(),
    label: text("label").notNull(),
    helpText: text("help_text"),
    fieldType: text("field_type").notNull(),
    required: boolean("required").notNull().default(false),
    readOnlyRoleKeys: jsonb("read_only_role_keys").$type<string[]>().notNull().default([]),
    editableRoleKeys: jsonb("editable_role_keys").$type<string[]>().notNull().default([]),
    validationJsonb: jsonb("validation_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    defaultValueJsonb: jsonb("default_value_jsonb"),
    sortOrder: integer("sort_order").notNull().default(0),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("form_fields_version_key_idx").on(table.formTemplateVersionId, table.key),
    index("form_fields_section_idx").on(table.sectionId)
  ]
);

export const formFieldOptions = pgTable(
  "form_field_options",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formFieldId: uuid("form_field_id").notNull().references(() => formFields.id),
    value: text("value").notNull(),
    label: text("label").notNull(),
    score: integer("score"),
    sortOrder: integer("sort_order").notNull().default(0),
    active: boolean("active").notNull().default(true),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("form_field_options_field_value_idx").on(table.formFieldId, table.value)]
);

export const formCalculationRules = pgTable(
  "form_calculation_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formTemplateVersionId: uuid("form_template_version_id")
      .notNull()
      .references(() => formTemplateVersions.id),
    ruleKey: text("rule_key").notNull(),
    ruleType: text("rule_type").notNull(),
    expressionJsonb: jsonb("expression_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    errorMessage: text("error_message"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("form_calculation_rules_version_key_idx").on(
      table.formTemplateVersionId,
      table.ruleKey
    )
  ]
);

export const portfolios = pgTable(
  "portfolios",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    portfolioTypeId: uuid("portfolio_type_id").notNull().references(() => portfolioTypes.id),
    portfolioTypeVersionId: uuid("portfolio_type_version_id").references(
      () => portfolioTypeVersions.id
    ),
    ownerUserId: text("owner_user_id").notNull().references(() => userProfiles.userId),
    programmeId: uuid("programme_id").references(() => programmes.id),
    programmeVersionId: uuid("programme_version_id").references(() => programmeVersions.id),
    cohortId: uuid("cohort_id").references(() => cohorts.id),
    title: text("title").notNull(),
    trainingStartDate: date("training_start_date"),
    expectedCompletionDate: date("expected_completion_date"),
    actualCompletionDate: date("actual_completion_date"),
    portfolioStatus: text("portfolio_status").notNull().default("active"),
    visibilityStatus: text("visibility_status").notNull().default("private"),
    currentTrainingLevel: text("current_training_level"),
    currentCurriculumVersionId: uuid("current_curriculum_version_id").references(
      () => curriculumVersions.id
    ),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("portfolios_owner_idx").on(table.ownerUserId),
    index("portfolios_programme_idx").on(table.programmeId)
  ]
);

export const portfolioSettings = pgTable(
  "portfolio_settings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    allowSupervisorComments: boolean("allow_supervisor_comments").notNull().default(true),
    allowTraineePrivateReflections: boolean("allow_trainee_private_reflections")
      .notNull()
      .default(true),
    allowExternalAssessors: boolean("allow_external_assessors").notNull().default(true),
    requireAiRedactionBeforeSubmit: boolean("require_ai_redaction_before_submit")
      .notNull()
      .default(false),
    requireSupervisorAttestationForCaseImport: boolean(
      "require_supervisor_attestation_for_case_import"
    )
      .notNull()
      .default(true),
    settingsJsonb: jsonb("settings_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("portfolio_settings_portfolio_idx").on(table.portfolioId)]
);

export const trainingStages = pgTable(
  "training_stages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    curriculumVersionId: uuid("curriculum_version_id").references(() => curriculumVersions.id),
    code: text("code").notNull(),
    title: text("title").notNull(),
    startsOn: date("starts_on"),
    endsOn: date("ends_on"),
    ltftPercent: integer("ltft_percent").notNull().default(100),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("training_stages_portfolio_code_idx").on(table.portfolioId, table.code)]
);

export const portfolioFolders = pgTable(
  "portfolio_folders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    trainingStageId: uuid("training_stage_id").references(() => trainingStages.id),
    parentFolderId: uuid("parent_folder_id").references((): AnyPgColumn => portfolioFolders.id),
    folderType: text("folder_type").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    startsOn: date("starts_on"),
    endsOn: date("ends_on"),
    sortOrder: integer("sort_order").notNull().default(0),
    includedInReviewsByDefault: boolean("included_in_reviews_by_default").notNull().default(true),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("portfolio_folders_portfolio_idx").on(table.portfolioId)]
);

export const reviewPeriods = pgTable(
  "review_periods",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    trainingStageId: uuid("training_stage_id").references(() => trainingStages.id),
    folderId: uuid("folder_id").references(() => portfolioFolders.id),
    name: text("name").notNull(),
    reviewType: text("review_type").notNull(),
    startsOn: date("starts_on"),
    endsOn: date("ends_on"),
    lockStatus: text("lock_status").notNull().default("open"),
    lockedAt: timestamp("locked_at", { withTimezone: true }),
    lockedByUserId: text("locked_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("review_periods_portfolio_idx").on(table.portfolioId)]
);

export const careerEntries = pgTable(
  "career_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    entryType: text("entry_type").notNull(),
    title: text("title").notNull(),
    organisationId: uuid("organisation_id").references(() => organisations.id),
    departmentId: uuid("department_id").references(() => departments.id),
    startsOn: date("starts_on"),
    endsOn: date("ends_on"),
    ltftPercent: integer("ltft_percent").notNull().default(100),
    description: text("description"),
    verifiedByUserId: text("verified_by_user_id").references(() => userProfiles.userId),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("career_entries_portfolio_idx").on(table.portfolioId)]
);

export const placements = pgTable(
  "placements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    careerEntryId: uuid("career_entry_id").references(() => careerEntries.id),
    organisationId: uuid("organisation_id").references(() => organisations.id),
    trainingSiteId: uuid("training_site_id").references(() => trainingSites.id),
    departmentId: uuid("department_id").references(() => departments.id),
    programmeId: uuid("programme_id").references(() => programmes.id),
    placementTitle: text("placement_title").notNull(),
    specialty: text("specialty"),
    placementType: text("placement_type").notNull(),
    startsOn: date("starts_on"),
    endsOn: date("ends_on"),
    ltftPercent: integer("ltft_percent").notNull().default(100),
    supervisorUserId: text("supervisor_user_id").references(() => userProfiles.userId),
    educationalSupervisorUserId: text("educational_supervisor_user_id").references(
      () => userProfiles.userId
    ),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("placements_portfolio_idx").on(table.portfolioId)]
);

export const placementOpportunities = pgTable(
  "placement_opportunities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    placementId: uuid("placement_id").notNull().references(() => placements.id),
    curriculumNodeId: uuid("curriculum_node_id").references(() => curriculumNodes.id),
    opportunityType: text("opportunity_type").notNull(),
    description: text("description"),
    expectedExposureLevel: text("expected_exposure_level"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("placement_opportunities_placement_idx").on(table.placementId)]
);

export const supervisorRelationships = pgTable(
  "supervisor_relationships",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    traineeUserId: text("trainee_user_id").notNull().references(() => userProfiles.userId),
    supervisorUserId: text("supervisor_user_id").notNull().references(() => userProfiles.userId),
    supervisorRole: text("supervisor_role").notNull(),
    placementId: uuid("placement_id").references(() => placements.id),
    startsOn: date("starts_on"),
    endsOn: date("ends_on"),
    nominatedByUserId: text("nominated_by_user_id").references(() => userProfiles.userId),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    endedByUserId: text("ended_by_user_id").references(() => userProfiles.userId),
    status: text("status").notNull().default("nominated"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("supervisor_relationships_portfolio_idx").on(table.portfolioId),
    index("supervisor_relationships_supervisor_idx").on(table.supervisorUserId)
  ]
);

export const supervisorRelationshipEvents = pgTable(
  "supervisor_relationship_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    supervisorRelationshipId: uuid("supervisor_relationship_id")
      .notNull()
      .references(() => supervisorRelationships.id),
    eventType: text("event_type").notNull(),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    eventAt: timestamp("event_at", { withTimezone: true }).notNull().defaultNow(),
    notes: text("notes"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("supervisor_relationship_events_relationship_idx").on(table.supervisorRelationshipId)
  ]
);

export const activityTemplateVisibilityRules = pgTable(
  "activity_template_visibility_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityTemplateVersionId: uuid("activity_template_version_id")
      .notNull()
      .references(() => activityTemplateVersions.id),
    roleKey: text("role_key").notNull(),
    canCreate: boolean("can_create").notNull().default(false),
    canView: boolean("can_view").notNull().default(false),
    canEditBeforeSubmit: boolean("can_edit_before_submit").notNull().default(false),
    canComment: boolean("can_comment").notNull().default(false),
    canMapToCurriculum: boolean("can_map_to_curriculum").notNull().default(false),
    constraintsJsonb: jsonb("constraints_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("activity_template_visibility_rules_version_role_idx").on(
      table.activityTemplateVersionId,
      table.roleKey
    )
  ]
);

export const activities = pgTable(
  "activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    activityTemplateVersionId: uuid("activity_template_version_id").references(
      () => activityTemplateVersions.id
    ),
    folderId: uuid("folder_id").references(() => portfolioFolders.id),
    trainingStageId: uuid("training_stage_id").references(() => trainingStages.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    placementId: uuid("placement_id").references(() => placements.id),
    creatorUserId: text("creator_user_id").notNull().references(() => userProfiles.userId),
    ownerUserId: text("owner_user_id").notNull().references(() => userProfiles.userId),
    activityType: text("activity_type").notNull(),
    title: text("title").notNull(),
    occurredOn: date("occurred_on"),
    summary: text("summary"),
    bodyJsonb: jsonb("body_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    bodyTextSearch: text("body_text_search"),
    visibility: text("visibility").notNull().default("private"),
    submissionStatus: text("submission_status").notNull().default("draft"),
    redactionStatus: text("redaction_status").notNull().default("not_checked"),
    sourceType: text("source_type").notNull().default("manual"),
    sourceSystem: text("source_system"),
    sourceReference: text("source_reference"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("activities_portfolio_idx").on(table.portfolioId),
    index("activities_owner_idx").on(table.ownerUserId),
    index("activities_status_idx").on(table.submissionStatus)
  ]
);

export const caseLogs = pgTable(
  "case_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    placementId: uuid("placement_id").references(() => placements.id),
    caseDate: date("case_date"),
    caseDatePrecision: text("case_date_precision").notNull().default("unknown"),
    specialty: text("specialty"),
    setting: text("setting"),
    patientAgeBand: text("patient_age_band"),
    patientGenderCode: text("patient_gender_code"),
    clinicalTheme: text("clinical_theme"),
    diagnosisCategory: text("diagnosis_category"),
    procedureCategory: text("procedure_category"),
    complexityLevel: text("complexity_level"),
    traineeRole: text("trainee_role"),
    reflectionSummary: text("reflection_summary"),
    deidentifiedConfirmed: boolean("deidentified_confirmed").notNull().default(false),
    deidentifiedByUserId: text("deidentified_by_user_id").references(() => userProfiles.userId),
    deidentifiedAt: timestamp("deidentified_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("case_logs_activity_idx").on(table.activityId),
    index("case_logs_portfolio_idx").on(table.portfolioId),
    index("case_logs_placement_idx").on(table.placementId),
    index("case_logs_case_date_idx").on(table.caseDate)
  ]
);

export const caseLogSafetyChecks = pgTable(
  "case_log_safety_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    caseLogId: uuid("case_log_id").references(() => caseLogs.id),
    caseLogActivityId: uuid("case_log_activity_id").notNull().references(() => activities.id),
    checkType: text("check_type").notNull(),
    result: text("result").notNull(),
    findingsJsonb: jsonb("findings_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    checkedByUserId: text("checked_by_user_id").references(() => userProfiles.userId),
    checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("case_log_safety_checks_case_log_idx").on(table.caseLogId),
    index("case_log_safety_checks_activity_idx").on(table.caseLogActivityId)
  ]
);

export const activityRevisions = pgTable(
  "activity_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    revisionNumber: integer("revision_number").notNull(),
    changedByUserId: text("changed_by_user_id").notNull().references(() => userProfiles.userId),
    changeType: text("change_type").notNull(),
    beforeJsonb: jsonb("before_jsonb").$type<Record<string, unknown>>(),
    afterJsonb: jsonb("after_jsonb").$type<Record<string, unknown>>(),
    changeReason: text("change_reason"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("activity_revisions_activity_number_idx").on(
      table.activityId,
      table.revisionNumber
    )
  ]
);

export const files = pgTable(
  "files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    storageProvider: text("storage_provider").notNull(),
    storageBucket: text("storage_bucket"),
    storageKey: text("storage_key").notNull(),
    originalFilename: text("original_filename").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    sha256Hash: text("sha256_hash").notNull(),
    encryptionKeyReference: text("encryption_key_reference"),
    virusScanStatus: text("virus_scan_status").notNull().default("pending"),
    createdByUserId: text("created_by_user_id").notNull().references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("files_storage_key_idx").on(table.storageProvider, table.storageBucket, table.storageKey)
  ]
);

export const activityAttachments = pgTable(
  "activity_attachments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    fileId: uuid("file_id").notNull().references(() => files.id),
    attachmentType: text("attachment_type").notNull(),
    caption: text("caption"),
    redactionStatus: text("redaction_status").notNull().default("not_checked"),
    virusScanStatus: text("virus_scan_status").notNull().default("pending"),
    uploadedByUserId: text("uploaded_by_user_id").notNull().references(() => userProfiles.userId),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("activity_attachments_activity_idx").on(table.activityId)]
);

export const tags = pgTable(
  "tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    tagType: text("tag_type").notNull().default("personal"),
    colourKey: text("colour_key"),
    createdByUserId: text("created_by_user_id").references(() => userProfiles.userId),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("tags_tenant_name_idx").on(table.tenantId, table.name)]
);

export const activityTags = pgTable(
  "activity_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    tagId: uuid("tag_id").notNull().references(() => tags.id),
    taggedByUserId: text("tagged_by_user_id").references(() => userProfiles.userId),
    sourceType: text("source_type").notNull().default("user"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("activity_tags_activity_tag_idx").on(table.activityId, table.tagId)]
);

export const activityLinks = pgTable(
  "activity_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceActivityId: uuid("source_activity_id").notNull().references(() => activities.id),
    targetActivityId: uuid("target_activity_id").notNull().references(() => activities.id),
    linkType: text("link_type").notNull(),
    createdByUserId: text("created_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("activity_links_source_idx").on(table.sourceActivityId),
    index("activity_links_target_idx").on(table.targetActivityId)
  ]
);

export const activityComments = pgTable(
  "activity_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    authorUserId: text("author_user_id").notNull().references(() => userProfiles.userId),
    commentText: text("comment_text").notNull(),
    visibility: text("visibility").notNull().default("supervisor_visible"),
    parentCommentId: uuid("parent_comment_id").references((): AnyPgColumn => activityComments.id),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("activity_comments_activity_idx").on(table.activityId)]
);

export const activityFlags = pgTable(
  "activity_flags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    flagType: text("flag_type").notNull(),
    severity: text("severity").notNull().default("warning"),
    raisedByUserId: text("raised_by_user_id").references(() => userProfiles.userId),
    sourceType: text("source_type").notNull().default("user"),
    status: status(),
    resolvedByUserId: text("resolved_by_user_id").references(() => userProfiles.userId),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("activity_flags_activity_idx").on(table.activityId)]
);

export const activityCurriculumMappings = pgTable(
  "activity_curriculum_mappings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    curriculumNodeId: uuid("curriculum_node_id").notNull().references(() => curriculumNodes.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    curriculumVersionId: uuid("curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    mappingSource: text("mapping_source").notNull().default("trainee"),
    confidence: integer("confidence"),
    mappedByUserId: text("mapped_by_user_id").references(() => userProfiles.userId),
    verifiedByUserId: text("verified_by_user_id").references(() => userProfiles.userId),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    status: text("status").notNull().default("accepted"),
    notes: text("notes"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("activity_curriculum_mappings_activity_node_idx").on(
      table.activityId,
      table.curriculumNodeId
    ),
    index("activity_curriculum_mappings_portfolio_idx").on(table.portfolioId)
  ]
);

export const pdpItems = pgTable(
  "pdp_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    placementId: uuid("placement_id").references(() => placements.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    title: text("title").notNull(),
    learningNeed: text("learning_need"),
    objective: text("objective").notNull(),
    actionPlan: text("action_plan"),
    successCriteria: text("success_criteria"),
    targetDate: date("target_date"),
    priority: text("priority").notNull().default("normal"),
    status: text("status").notNull().default("planned"),
    createdByUserId: text("created_by_user_id").notNull().references(() => userProfiles.userId),
    reviewedByUserId: text("reviewed_by_user_id").references(() => userProfiles.userId),
    achievedAt: timestamp("achieved_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("pdp_items_portfolio_idx").on(table.portfolioId)]
);

export const pdpActions = pgTable(
  "pdp_actions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pdpItemId: uuid("pdp_item_id").notNull().references(() => pdpItems.id),
    title: text("title").notNull(),
    description: text("description"),
    dueDate: date("due_date"),
    assignedToUserId: text("assigned_to_user_id").references(() => userProfiles.userId),
    status: text("status").notNull().default("open"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("pdp_actions_item_idx").on(table.pdpItemId)]
);

export const pdpEvidenceLinks = pgTable(
  "pdp_evidence_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pdpItemId: uuid("pdp_item_id").notNull().references(() => pdpItems.id),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    linkReason: text("link_reason"),
    linkedByUserId: text("linked_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("pdp_evidence_links_item_activity_idx").on(table.pdpItemId, table.activityId)]
);

export const pdpCurriculumMappings = pgTable(
  "pdp_curriculum_mappings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pdpItemId: uuid("pdp_item_id").notNull().references(() => pdpItems.id),
    curriculumNodeId: uuid("curriculum_node_id").notNull().references(() => curriculumNodes.id),
    mappedByUserId: text("mapped_by_user_id").references(() => userProfiles.userId),
    status: text("status").notNull().default("accepted"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("pdp_curriculum_mappings_item_node_idx").on(table.pdpItemId, table.curriculumNodeId)]
);

export const pdpReviews = pgTable(
  "pdp_reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pdpItemId: uuid("pdp_item_id").notNull().references(() => pdpItems.id),
    reviewerUserId: text("reviewer_user_id").notNull().references(() => userProfiles.userId),
    reviewDate: date("review_date").notNull(),
    comment: text("comment"),
    outcome: text("outcome").notNull(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("pdp_reviews_item_idx").on(table.pdpItemId)]
);

export const coverageSnapshots = pgTable(
  "coverage_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    curriculumVersionId: uuid("curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    coverageJsonb: jsonb("coverage_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    generatedBy: text("generated_by").notNull(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("coverage_snapshots_portfolio_idx").on(table.portfolioId)]
);

export const requirementProgressSnapshots = pgTable(
  "requirement_progress_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    requirementSetId: uuid("requirement_set_id").notNull().references(() => requirementSets.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    progressJsonb: jsonb("progress_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    missingItemsJsonb: jsonb("missing_items_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    blockingItemsJsonb: jsonb("blocking_items_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("requirement_progress_snapshots_portfolio_idx").on(table.portfolioId)]
);

export const assessmentTypes = pgTable(
  "assessment_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    assessmentCategory: text("assessment_category").notNull(),
    formTemplateId: uuid("form_template_id").notNull().references(() => formTemplates.id),
    requiresCaseLog: boolean("requires_case_log").notNull().default(false),
    allowsExternalAssessor: boolean("allows_external_assessor").notNull().default(true),
    allowsTraineeInitiated: boolean("allows_trainee_initiated").notNull().default(true),
    allowsAssessorInitiated: boolean("allows_assessor_initiated").notNull().default(false),
    maxCurriculumMappings: integer("max_curriculum_mappings"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("assessment_types_tenant_code_idx").on(table.tenantId, table.code)]
);

export const assessmentTypeVersions = pgTable(
  "assessment_type_versions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assessmentTypeId: uuid("assessment_type_id").notNull().references(() => assessmentTypes.id),
    formTemplateVersionId: uuid("form_template_version_id")
      .notNull()
      .references(() => formTemplateVersions.id),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    ruleJsonb: jsonb("rule_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("assessment_type_versions_type_idx").on(table.assessmentTypeId)]
);

export const assessmentRequests = pgTable(
  "assessment_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    traineeUserId: text("trainee_user_id").notNull().references(() => userProfiles.userId),
    assessmentTypeId: uuid("assessment_type_id").notNull().references(() => assessmentTypes.id),
    placementId: uuid("placement_id").references(() => placements.id),
    caseLogActivityId: uuid("case_log_activity_id").references(() => activities.id),
    requestedByUserId: text("requested_by_user_id").notNull().references(() => userProfiles.userId),
    assessorUserId: text("assessor_user_id").references(() => userProfiles.userId),
    assessorEmail: text("assessor_email"),
    assessorName: text("assessor_name"),
    assessorRoleLabel: text("assessor_role_label"),
    requestMessage: text("request_message"),
    dueAt: timestamp("due_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    status: text("status").notNull().default("draft"),
    tokenHash: text("token_hash"),
    submittedFormSubmissionId: uuid("submitted_form_submission_id"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("assessment_requests_portfolio_idx").on(table.portfolioId),
    index("assessment_requests_token_hash_idx").on(table.tokenHash)
  ]
);

export const assessmentRequestEvents = pgTable(
  "assessment_request_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assessmentRequestId: uuid("assessment_request_id")
      .notNull()
      .references(() => assessmentRequests.id),
    eventType: text("event_type").notNull(),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    eventAt: timestamp("event_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("assessment_request_events_request_idx").on(table.assessmentRequestId)]
);

export const assessmentReminders = pgTable(
  "assessment_reminders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assessmentRequestId: uuid("assessment_request_id")
      .notNull()
      .references(() => assessmentRequests.id),
    reminderType: text("reminder_type").notNull(),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    sentByUserId: text("sent_by_user_id").references(() => userProfiles.userId),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("assessment_reminders_request_idx").on(table.assessmentRequestId)]
);

export const assessmentCaseLinks = pgTable(
  "assessment_case_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assessmentRequestId: uuid("assessment_request_id")
      .notNull()
      .references(() => assessmentRequests.id),
    caseLogActivityId: uuid("case_log_activity_id").notNull().references(() => activities.id),
    linkedByUserId: text("linked_by_user_id").references(() => userProfiles.userId),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("assessment_case_links_request_case_idx").on(
      table.assessmentRequestId,
      table.caseLogActivityId
    )
  ]
);

export const formSubmissions = pgTable(
  "form_submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    formTemplateVersionId: uuid("form_template_version_id")
      .notNull()
      .references(() => formTemplateVersions.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    subjectUserId: text("subject_user_id").notNull().references(() => userProfiles.userId),
    completedByUserId: text("completed_by_user_id").references(() => userProfiles.userId),
    activityId: uuid("activity_id").references(() => activities.id),
    assessmentRequestId: uuid("assessment_request_id").references(() => assessmentRequests.id),
    status: text("status").notNull().default("draft"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    lockedAt: timestamp("locked_at", { withTimezone: true }),
    lockedByUserId: text("locked_by_user_id").references(() => userProfiles.userId),
    voidedAt: timestamp("voided_at", { withTimezone: true }),
    voidReason: text("void_reason"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("form_submissions_portfolio_idx").on(table.portfolioId),
    index("form_submissions_request_idx").on(table.assessmentRequestId)
  ]
);

export const formCurriculumMappings = pgTable(
  "form_curriculum_mappings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formSubmissionId: uuid("form_submission_id").notNull().references(() => formSubmissions.id),
    curriculumNodeId: uuid("curriculum_node_id").notNull().references(() => curriculumNodes.id),
    mappedByUserId: text("mapped_by_user_id").references(() => userProfiles.userId),
    status: text("status").notNull().default("accepted"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("form_curriculum_mappings_submission_node_idx").on(
      table.formSubmissionId,
      table.curriculumNodeId
    )
  ]
);

export const formAnswers = pgTable(
  "form_answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formSubmissionId: uuid("form_submission_id").notNull().references(() => formSubmissions.id),
    fieldKey: text("field_key").notNull(),
    valueJsonb: jsonb("value_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    valueTextSearch: text("value_text_search"),
    answeredByUserId: text("answered_by_user_id").references(() => userProfiles.userId),
    answeredAt: timestamp("answered_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("form_answers_submission_field_idx").on(table.formSubmissionId, table.fieldKey)
  ]
);

export const formSubmissionRevisions = pgTable(
  "form_submission_revisions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formSubmissionId: uuid("form_submission_id").notNull().references(() => formSubmissions.id),
    revisionNumber: integer("revision_number").notNull(),
    changedByUserId: text("changed_by_user_id").notNull().references(() => userProfiles.userId),
    changeType: text("change_type").notNull(),
    beforeJsonb: jsonb("before_jsonb").$type<Record<string, unknown>>(),
    afterJsonb: jsonb("after_jsonb").$type<Record<string, unknown>>(),
    reason: text("reason"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("form_submission_revisions_submission_number_idx").on(
      table.formSubmissionId,
      table.revisionNumber
    )
  ]
);

export const formSignatures = pgTable(
  "form_signatures",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    formSubmissionId: uuid("form_submission_id").notNull().references(() => formSubmissions.id),
    signerUserId: text("signer_user_id").references(() => userProfiles.userId),
    signerRole: text("signer_role").notNull(),
    signatureMeaning: text("signature_meaning").notNull(),
    signedAt: timestamp("signed_at", { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text("ip_address"),
    signatureHash: text("signature_hash").notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    revokeReason: text("revoke_reason"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("form_signatures_submission_idx").on(table.formSubmissionId)]
);

export const reviewRequests = pgTable(
  "review_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    reviewType: text("review_type").notNull(),
    requestedByUserId: text("requested_by_user_id").notNull().references(() => userProfiles.userId),
    reviewerUserId: text("reviewer_user_id").references(() => userProfiles.userId),
    reviewerEmail: text("reviewer_email"),
    placementId: uuid("placement_id").references(() => placements.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    message: text("message"),
    dueAt: timestamp("due_at", { withTimezone: true }),
    status: text("status").notNull().default("draft"),
    formSubmissionId: uuid("form_submission_id").references(() => formSubmissions.id),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("review_requests_portfolio_idx").on(table.portfolioId)]
);

export const reviewRequestEvents = pgTable(
  "review_request_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reviewRequestId: uuid("review_request_id").notNull().references(() => reviewRequests.id),
    eventType: text("event_type").notNull(),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    eventAt: timestamp("event_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("review_request_events_request_idx").on(table.reviewRequestId)]
);

export const supervisionMeetings = pgTable(
  "supervision_meetings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    placementId: uuid("placement_id").references(() => placements.id),
    supervisorUserId: text("supervisor_user_id").notNull().references(() => userProfiles.userId),
    meetingType: text("meeting_type").notNull(),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    occurredAt: timestamp("occurred_at", { withTimezone: true }),
    location: text("location"),
    status: text("status").notNull().default("scheduled"),
    summary: text("summary"),
    agreedActions: text("agreed_actions"),
    activityId: uuid("activity_id").references(() => activities.id),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("supervision_meetings_portfolio_idx").on(table.portfolioId)]
);

export const supervisionMeetingAttendees = pgTable(
  "supervision_meeting_attendees",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    supervisionMeetingId: uuid("supervision_meeting_id")
      .notNull()
      .references(() => supervisionMeetings.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    attendeeRole: text("attendee_role").notNull(),
    attendanceStatus: text("attendance_status").notNull().default("expected"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("supervision_meeting_attendees_meeting_user_idx").on(
      table.supervisionMeetingId,
      table.userId
    )
  ]
);

export const supervisionActions = pgTable(
  "supervision_actions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    supervisionMeetingId: uuid("supervision_meeting_id")
      .notNull()
      .references(() => supervisionMeetings.id),
    title: text("title").notNull(),
    description: text("description"),
    assignedToUserId: text("assigned_to_user_id").references(() => userProfiles.userId),
    dueDate: date("due_date"),
    status: text("status").notNull().default("open"),
    linkedPdpItemId: uuid("linked_pdp_item_id").references(() => pdpItems.id),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("supervision_actions_meeting_idx").on(table.supervisionMeetingId)]
);

export const supervisorReports = pgTable(
  "supervisor_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    placementId: uuid("placement_id").references(() => placements.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    reportType: text("report_type").notNull(),
    supervisorUserId: text("supervisor_user_id").notNull().references(() => userProfiles.userId),
    formSubmissionId: uuid("form_submission_id").notNull().references(() => formSubmissions.id),
    status: text("status").notNull().default("draft"),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("supervisor_reports_portfolio_idx").on(table.portfolioId),
    index("supervisor_reports_period_idx").on(table.reviewPeriodId)
  ]
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").references(() => tenants.id),
    assignedToUserId: text("assigned_to_user_id").notNull().references(() => userProfiles.userId),
    createdByUserId: text("created_by_user_id").references(() => userProfiles.userId),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id").notNull(),
    title: text("title").notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }),
    status: text("status").notNull().default("open"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("tasks_assignee_status_idx").on(table.assignedToUserId, table.status),
    index("tasks_resource_idx").on(table.resourceType, table.resourceId)
  ]
);

export const workflowEvents = pgTable(
  "workflow_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    workflowKey: text("workflow_key").notNull(),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id").notNull(),
    eventType: text("event_type").notNull(),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
    payloadJsonb: jsonb("payload_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("workflow_events_tenant_type_idx").on(table.tenantId, table.eventType),
    index("workflow_events_resource_idx").on(table.resourceType, table.resourceId)
  ]
);

export const workflowRules = pgTable(
  "workflow_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    ruleKey: text("rule_key").notNull(),
    triggerEventType: text("trigger_event_type").notNull(),
    conditionJsonb: jsonb("condition_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    actionJsonb: jsonb("action_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("workflow_rules_tenant_key_idx").on(table.tenantId, table.ruleKey),
    index("workflow_rules_trigger_idx").on(table.triggerEventType, table.status)
  ]
);

export const msfCycles = pgTable(
  "msf_cycles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    placementId: uuid("placement_id").references(() => placements.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    msfType: text("msf_type").notNull(),
    formTemplateVersionId: uuid("form_template_version_id")
      .notNull()
      .references(() => formTemplateVersions.id),
    openedByUserId: text("opened_by_user_id").notNull().references(() => userProfiles.userId),
    openedAt: timestamp("opened_at", { withTimezone: true }).notNull().defaultNow(),
    targetResponseCount: integer("target_response_count").notNull(),
    minimumResponseCount: integer("minimum_response_count").notNull(),
    status: text("status").notNull().default("draft"),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    releasedByUserId: text("released_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("msf_cycles_portfolio_idx").on(table.portfolioId)]
);

export const msfRaterNominations = pgTable(
  "msf_rater_nominations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    msfCycleId: uuid("msf_cycle_id").notNull().references(() => msfCycles.id),
    nominatedByUserId: text("nominated_by_user_id").notNull().references(() => userProfiles.userId),
    raterUserId: text("rater_user_id").references(() => userProfiles.userId),
    raterEmail: text("rater_email"),
    raterName: text("rater_name"),
    raterRoleLabel: text("rater_role_label"),
    raterGroup: text("rater_group").notNull(),
    tokenHash: text("token_hash").notNull(),
    invitedAt: timestamp("invited_at", { withTimezone: true }),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
    status: text("status").notNull().default("nominated"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    index("msf_rater_nominations_cycle_idx").on(table.msfCycleId),
    index("msf_rater_nominations_token_hash_idx").on(table.tokenHash)
  ]
);

export const msfResponses = pgTable(
  "msf_responses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    msfCycleId: uuid("msf_cycle_id").notNull().references(() => msfCycles.id),
    raterNominationId: uuid("rater_nomination_id")
      .notNull()
      .references(() => msfRaterNominations.id),
    formSubmissionId: uuid("form_submission_id").notNull().references(() => formSubmissions.id),
    isSelfAssessment: boolean("is_self_assessment").notNull().default(false),
    anonymityGroupKey: text("anonymity_group_key").notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
    includedInReport: boolean("included_in_report").notNull().default(true),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [
    uniqueIndex("msf_responses_nomination_idx").on(table.raterNominationId),
    index("msf_responses_cycle_idx").on(table.msfCycleId)
  ]
);

export const msfReports = pgTable(
  "msf_reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    msfCycleId: uuid("msf_cycle_id").notNull().references(() => msfCycles.id),
    activityId: uuid("activity_id").references(() => activities.id),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    responseCount: integer("response_count").notNull(),
    reportJsonb: jsonb("report_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    narrativeSummary: text("narrative_summary"),
    releaseStatus: text("release_status").notNull().default("withheld"),
    releasedByUserId: text("released_by_user_id").references(() => userProfiles.userId),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("msf_reports_cycle_idx").on(table.msfCycleId)]
);

export const msfReleaseEvents = pgTable(
  "msf_release_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    msfReportId: uuid("msf_report_id").notNull().references(() => msfReports.id),
    eventType: text("event_type").notNull(),
    actorUserId: text("actor_user_id").references(() => userProfiles.userId),
    eventAt: timestamp("event_at", { withTimezone: true }).notNull().defaultNow(),
    reason: text("reason"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("msf_release_events_report_idx").on(table.msfReportId)]
);

export const arcpEvents = pgTable(
  "arcp_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    programmeId: uuid("programme_id").references(() => programmes.id),
    organisationId: uuid("organisation_id").references(() => organisations.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    arcpType: text("arcp_type").notNull(),
    reviewDate: date("review_date").notNull(),
    reviewPeriodStart: date("review_period_start").notNull(),
    reviewPeriodEnd: date("review_period_end").notNull(),
    status: text("status").notNull().default("scheduled"),
    scheduledByUserId: text("scheduled_by_user_id").notNull().references(() => userProfiles.userId),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_events_portfolio_idx").on(table.portfolioId)]
);

export const arcpPanels = pgTable(
  "arcp_panels",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    organisationId: uuid("organisation_id").references(() => organisations.id),
    programmeId: uuid("programme_id").references(() => programmes.id),
    panelDate: date("panel_date").notNull(),
    name: text("name").notNull(),
    chairUserId: text("chair_user_id").references(() => userProfiles.userId),
    status: text("status").notNull().default("planned"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_panels_programme_date_idx").on(table.programmeId, table.panelDate)]
);

export const arcpPanelMembers = pgTable(
  "arcp_panel_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpPanelId: uuid("arcp_panel_id").notNull().references(() => arcpPanels.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    panelRole: text("panel_role").notNull(),
    attendanceStatus: text("attendance_status").notNull().default("expected"),
    canSign: boolean("can_sign").notNull().default(false),
    assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("arcp_panel_members_panel_user_idx").on(table.arcpPanelId, table.userId)]
);

export const arcpReviewerAssignments = pgTable(
  "arcp_reviewer_assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    arcpPanelId: uuid("arcp_panel_id").references(() => arcpPanels.id),
    reviewerUserId: text("reviewer_user_id").notNull().references(() => userProfiles.userId),
    assignedByUserId: text("assigned_by_user_id").notNull().references(() => userProfiles.userId),
    assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_reviewer_assignments_event_idx").on(table.arcpEventId)]
);

export const arcpAccessWindows = pgTable(
  "arcp_access_windows",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    accessStartsAt: timestamp("access_starts_at", { withTimezone: true }).notNull(),
    accessEndsAt: timestamp("access_ends_at", { withTimezone: true }).notNull(),
    permissionsJsonb: jsonb("permissions_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    grantedByUserId: text("granted_by_user_id").notNull().references(() => userProfiles.userId),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_access_windows_user_portfolio_idx").on(table.userId, table.portfolioId)]
);

export const arcpPreparationChecks = pgTable(
  "arcp_preparation_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    checkKey: text("check_key").notNull(),
    checkStatus: text("check_status").notNull(),
    message: text("message"),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("arcp_preparation_checks_event_key_idx").on(table.arcpEventId, table.checkKey)]
);

export const arcpEvidencePackages = pgTable(
  "arcp_evidence_packages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    generatedByUserId: text("generated_by_user_id").notNull().references(() => userProfiles.userId),
    includedFolderIds: jsonb("included_folder_ids").$type<string[]>().notNull().default([]),
    includedReviewIds: jsonb("included_review_ids").$type<string[]>().notNull().default([]),
    includedActivityIds: jsonb("included_activity_ids").$type<string[]>().notNull().default([]),
    includedRequirementSnapshotId: uuid("included_requirement_snapshot_id").references(
      () => requirementProgressSnapshots.id
    ),
    packageStatus: text("package_status").notNull().default("draft"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_evidence_packages_event_idx").on(table.arcpEventId)]
);

export const arcpReviewerNotes = pgTable(
  "arcp_reviewer_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    reviewerUserId: text("reviewer_user_id").notNull().references(() => userProfiles.userId),
    noteText: text("note_text").notNull(),
    visibility: text("visibility").notNull().default("private_to_reviewer"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_reviewer_notes_event_idx").on(table.arcpEventId)]
);

export const arcpOutcomeForms = pgTable(
  "arcp_outcome_forms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    formSubmissionId: uuid("form_submission_id").notNull().references(() => formSubmissions.id),
    generatedByUserId: text("generated_by_user_id").notNull().references(() => userProfiles.userId),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    status: text("status").notNull().default("draft"),
    validationStatus: text("validation_status").notNull().default("pending"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_outcome_forms_event_idx").on(table.arcpEventId)]
);

export const arcpOutcomes = pgTable(
  "arcp_outcomes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    outcomeCode: text("outcome_code").notNull(),
    outcomeLabel: text("outcome_label").notNull(),
    recommendations: text("recommendations"),
    conditions: text("conditions"),
    nextReviewDate: date("next_review_date"),
    extensionRequired: boolean("extension_required").notNull().default(false),
    additionalTrainingTime: text("additional_training_time"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_outcomes_event_idx").on(table.arcpEventId)]
);

export const arcpSignoffs = pgTable(
  "arcp_signoffs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    formSubmissionId: uuid("form_submission_id").notNull().references(() => formSubmissions.id),
    signerUserId: text("signer_user_id").notNull().references(() => userProfiles.userId),
    signerRole: text("signer_role").notNull(),
    signedAt: timestamp("signed_at", { withTimezone: true }).notNull().defaultNow(),
    signatureHash: text("signature_hash").notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    revokeReason: text("revoke_reason"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_signoffs_event_idx").on(table.arcpEventId)]
);

export const arcpReleaseEvents = pgTable(
  "arcp_release_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    releasedByUserId: text("released_by_user_id").notNull().references(() => userProfiles.userId),
    releasedAt: timestamp("released_at", { withTimezone: true }).notNull().defaultNow(),
    releaseNote: text("release_note"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_release_events_event_idx").on(table.arcpEventId)]
);

export const arcpAcknowledgements = pgTable(
  "arcp_acknowledgements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    traineeUserId: text("trainee_user_id").notNull().references(() => userProfiles.userId),
    acknowledgedAt: timestamp("acknowledged_at", { withTimezone: true }).notNull().defaultNow(),
    acknowledgementText: text("acknowledgement_text"),
    understandsNotAcceptsBoolean: boolean("understands_not_accepts_boolean").notNull().default(true),
    appealIntent: boolean("appeal_intent").notNull().default(false),
    signatureHash: text("signature_hash").notNull(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("arcp_acknowledgements_event_trainee_idx").on(table.arcpEventId, table.traineeUserId)]
);

export const arcpAppeals = pgTable(
  "arcp_appeals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    raisedByUserId: text("raised_by_user_id").notNull().references(() => userProfiles.userId),
    raisedAt: timestamp("raised_at", { withTimezone: true }).notNull().defaultNow(),
    appealReason: text("appeal_reason").notNull(),
    status: text("status").notNull().default("submitted"),
    outcomeNotes: text("outcome_notes"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_appeals_event_idx").on(table.arcpEventId)]
);

export const arcpActionItems = pgTable(
  "arcp_action_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    arcpEventId: uuid("arcp_event_id").notNull().references(() => arcpEvents.id),
    assignedToUserId: text("assigned_to_user_id").notNull().references(() => userProfiles.userId),
    title: text("title").notNull(),
    description: text("description"),
    dueDate: date("due_date"),
    status: text("status").notNull().default("open"),
    linkedPdpItemId: uuid("linked_pdp_item_id").references(() => pdpItems.id),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("arcp_action_items_event_idx").on(table.arcpEventId)]
);

export const examTypes = pgTable(
  "exam_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("exam_types_tenant_code_idx").on(table.tenantId, table.code)]
);

export const examDiets = pgTable(
  "exam_diets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    examTypeId: uuid("exam_type_id").notNull().references(() => examTypes.id),
    dietLabel: text("diet_label").notNull(),
    opensOn: date("opens_on"),
    closesOn: date("closes_on"),
    examDate: date("exam_date"),
    resultsReleaseDate: date("results_release_date"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("exam_diets_type_idx").on(table.examTypeId)]
);

export const examResults = pgTable(
  "exam_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    examTypeId: uuid("exam_type_id").notNull().references(() => examTypes.id),
    examDietId: uuid("exam_diet_id").references(() => examDiets.id),
    resultStatus: text("result_status").notNull(),
    score: text("score"),
    resultDate: date("result_date"),
    importedByUserId: text("imported_by_user_id").references(() => userProfiles.userId),
    sourceReference: text("source_reference").notNull(),
    visibleToTrainee: boolean("visible_to_trainee").notNull().default(false),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("exam_results_portfolio_idx").on(table.portfolioId)]
);

export const mandatoryEvidenceItems = pgTable(
  "mandatory_evidence_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    programmeVersionId: uuid("programme_version_id").references(() => programmeVersions.id),
    requirementRuleId: uuid("requirement_rule_id").references(() => requirementRules.id),
    name: text("name").notNull(),
    description: text("description"),
    renewalIntervalMonths: integer("renewal_interval_months"),
    acceptedActivityTypesJsonb: jsonb("accepted_activity_types_jsonb")
      .$type<string[]>()
      .notNull()
      .default([]),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("mandatory_evidence_items_tenant_idx").on(table.tenantId)]
);

export const certificationRecords = pgTable(
  "certification_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    mandatoryEvidenceItemId: uuid("mandatory_evidence_item_id").references(
      () => mandatoryEvidenceItems.id
    ),
    activityId: uuid("activity_id").references(() => activities.id),
    certificateName: text("certificate_name").notNull(),
    provider: text("provider"),
    issuedOn: date("issued_on"),
    expiresOn: date("expires_on"),
    verificationStatus: text("verification_status").notNull().default("pending"),
    verifiedByUserId: text("verified_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("certification_records_portfolio_idx").on(table.portfolioId)]
);

export const trainingTimeRecords = pgTable(
  "training_time_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    recordType: text("record_type").notNull(),
    startsOn: date("starts_on").notNull(),
    endsOn: date("ends_on"),
    percentage: integer("percentage").notNull().default(100),
    reason: text("reason"),
    approvedByUserId: text("approved_by_user_id").references(() => userProfiles.userId),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("training_time_records_portfolio_idx").on(table.portfolioId)]
);

export const compliancePassportSnapshots = pgTable(
  "compliance_passport_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    complianceJsonb: jsonb("compliance_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: text("status").notNull(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("compliance_passport_snapshots_portfolio_idx").on(table.portfolioId)]
);

export const importMappingTemplates = pgTable(
  "import_mapping_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    importType: text("import_type").notNull(),
    columnMappingJsonb: jsonb("column_mapping_jsonb")
      .$type<Record<string, string>>()
      .notNull()
      .default({}),
    validationRulesJsonb: jsonb("validation_rules_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("import_mapping_templates_tenant_idx").on(table.tenantId)]
);

export const importBatches = pgTable(
  "import_batches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    importType: text("import_type").notNull(),
    sourceSystem: text("source_system").notNull(),
    uploadedFileId: uuid("uploaded_file_id").references(() => files.id),
    mappingTemplateId: uuid("mapping_template_id").references(() => importMappingTemplates.id),
    startedByUserId: text("started_by_user_id").notNull().references(() => userProfiles.userId),
    status: text("status").notNull().default("uploaded"),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("import_batches_tenant_idx").on(table.tenantId)]
);

export const importRows = pgTable(
  "import_rows",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    importBatchId: uuid("import_batch_id").notNull().references(() => importBatches.id),
    rowNumber: integer("row_number").notNull(),
    sourceIdentifier: text("source_identifier").notNull(),
    rawJsonb: jsonb("raw_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    mappedJsonb: jsonb("mapped_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    validationStatus: text("validation_status").notNull().default("pending"),
    importStatus: text("import_status").notNull().default("pending"),
    errorMessage: text("error_message"),
    targetResourceType: text("target_resource_type"),
    targetResourceId: uuid("target_resource_id"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("import_rows_batch_idx").on(table.importBatchId)]
);

export const exportJobs = pgTable(
  "export_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    requestedByUserId: text("requested_by_user_id").notNull().references(() => userProfiles.userId),
    exportType: text("export_type").notNull(),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id").notNull(),
    filtersJsonb: jsonb("filters_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: text("status").notNull().default("queued"),
    fileId: uuid("file_id").references(() => files.id),
    requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("export_jobs_resource_idx").on(table.resourceType, table.resourceId)]
);

export const dataRetentionPolicies = pgTable(
  "data_retention_policies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    resourceType: text("resource_type").notNull(),
    retentionPeriodMonths: integer("retention_period_months").notNull(),
    archiveAfterMonths: integer("archive_after_months"),
    deleteAfterMonths: integer("delete_after_months"),
    legalBasis: text("legal_basis").notNull(),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("data_retention_policies_tenant_idx").on(table.tenantId)]
);

export const archiveJobs = pgTable(
  "archive_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id").notNull(),
    policyId: uuid("policy_id").references(() => dataRetentionPolicies.id),
    status: text("status").notNull().default("queued"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("archive_jobs_resource_idx").on(table.resourceType, table.resourceId)]
);

export const organisationDashboardSnapshots = pgTable(
  "organisation_dashboard_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    organisationId: uuid("organisation_id").notNull().references(() => organisations.id),
    snapshotDate: date("snapshot_date").notNull(),
    metricsJsonb: jsonb("metrics_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("organisation_dashboard_snapshots_org_date_idx").on(table.organisationId, table.snapshotDate)]
);

export const programmeDashboardSnapshots = pgTable(
  "programme_dashboard_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    programmeId: uuid("programme_id").notNull().references(() => programmes.id),
    cohortId: uuid("cohort_id").references(() => cohorts.id),
    snapshotDate: date("snapshot_date").notNull(),
    metricsJsonb: jsonb("metrics_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("programme_dashboard_snapshots_programme_date_idx").on(table.programmeId, table.snapshotDate)]
);

export const portfolioDashboardSnapshots = pgTable(
  "portfolio_dashboard_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    snapshotDate: date("snapshot_date").notNull(),
    metricsJsonb: jsonb("metrics_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("portfolio_dashboard_snapshots_portfolio_date_idx").on(table.portfolioId, table.snapshotDate)]
);

export const aiPolicies = pgTable(
  "ai_policies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    policyKey: text("policy_key").notNull(),
    allowedPurposesJsonb: jsonb("allowed_purposes_jsonb").$type<string[]>().notNull().default([]),
    prohibitedDataJsonb: jsonb("prohibited_data_jsonb").$type<string[]>().notNull().default([]),
    requireHumanReview: boolean("require_human_review").notNull().default(true),
    allowExternalModel: boolean("allow_external_model").notNull().default(false),
    dataRetentionDays: integer("data_retention_days").notNull().default(30),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("ai_policies_tenant_key_idx").on(table.tenantId, table.policyKey)]
);

export const aiModelProfiles = pgTable(
  "ai_model_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    provider: text("provider").notNull(),
    modelName: text("model_name").notNull(),
    modelVersion: text("model_version"),
    dataRegion: text("data_region"),
    allowedForPhi: boolean("allowed_for_phi").notNull().default(false),
    allowedForStudentData: boolean("allowed_for_student_data").notNull().default(true),
    maxTokens: integer("max_tokens"),
    costPolicyJsonb: jsonb("cost_policy_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("ai_model_profiles_tenant_idx").on(table.tenantId)]
);

export const aiPromptTemplates = pgTable(
  "ai_prompt_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    key: text("key").notNull(),
    purpose: text("purpose").notNull(),
    versionLabel: text("version_label").notNull(),
    systemPrompt: text("system_prompt").notNull(),
    userPromptTemplate: text("user_prompt_template").notNull(),
    outputSchemaJsonb: jsonb("output_schema_jsonb")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("ai_prompt_templates_tenant_key_version_idx").on(table.tenantId, table.key, table.versionLabel)]
);

export const aiJobs = pgTable(
  "ai_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    portfolioId: uuid("portfolio_id").references(() => portfolios.id),
    requestedByUserId: text("requested_by_user_id").notNull().references(() => userProfiles.userId),
    aiPolicyId: uuid("ai_policy_id").notNull().references(() => aiPolicies.id),
    aiModelProfileId: uuid("ai_model_profile_id").notNull().references(() => aiModelProfiles.id),
    promptTemplateId: uuid("prompt_template_id").notNull().references(() => aiPromptTemplates.id),
    purpose: text("purpose").notNull(),
    inputResourceType: text("input_resource_type").notNull(),
    inputResourceId: uuid("input_resource_id").notNull(),
    status: text("status").notNull().default("queued"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    errorMessage: text("error_message"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("ai_jobs_resource_idx").on(table.inputResourceType, table.inputResourceId)]
);

export const aiModelRuns = pgTable(
  "ai_model_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    aiJobId: uuid("ai_job_id").notNull().references(() => aiJobs.id),
    modelProvider: text("model_provider").notNull(),
    modelName: text("model_name").notNull(),
    promptVersion: text("prompt_version").notNull(),
    inputHash: text("input_hash").notNull(),
    outputHash: text("output_hash").notNull(),
    tokenInputCount: integer("token_input_count").notNull().default(0),
    tokenOutputCount: integer("token_output_count").notNull().default(0),
    estimatedCost: text("estimated_cost"),
    latencyMs: integer("latency_ms"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("ai_model_runs_job_idx").on(table.aiJobId)]
);

export const aiSuggestions = pgTable(
  "ai_suggestions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    aiJobId: uuid("ai_job_id").notNull().references(() => aiJobs.id),
    portfolioId: uuid("portfolio_id").references(() => portfolios.id),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id").notNull(),
    suggestionType: text("suggestion_type").notNull(),
    suggestionJsonb: jsonb("suggestion_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    confidence: integer("confidence"),
    status: text("status").notNull().default("pending"),
    reviewedByUserId: text("reviewed_by_user_id").references(() => userProfiles.userId),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("ai_suggestions_resource_idx").on(table.resourceType, table.resourceId)]
);

export const aiRedactionFindings = pgTable(
  "ai_redaction_findings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    aiJobId: uuid("ai_job_id").notNull().references(() => aiJobs.id),
    activityId: uuid("activity_id").notNull().references(() => activities.id),
    findingType: text("finding_type").notNull(),
    severity: text("severity").notNull(),
    textSpanHash: text("text_span_hash").notNull(),
    suggestedReplacement: text("suggested_replacement"),
    status: text("status").notNull().default("open"),
    reviewedByUserId: text("reviewed_by_user_id").references(() => userProfiles.userId),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("ai_redaction_findings_activity_idx").on(table.activityId)]
);

export const aiEvidenceSummaries = pgTable(
  "ai_evidence_summaries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    reviewPeriodId: uuid("review_period_id").references(() => reviewPeriods.id),
    generatedByAiJobId: uuid("generated_by_ai_job_id").notNull().references(() => aiJobs.id),
    summaryType: text("summary_type").notNull(),
    summaryText: text("summary_text").notNull(),
    citedActivityIds: jsonb("cited_activity_ids").$type<string[]>().notNull().default([]),
    citedFormSubmissionIds: jsonb("cited_form_submission_ids").$type<string[]>().notNull().default([]),
    status: text("status").notNull().default("draft"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("ai_evidence_summaries_portfolio_idx").on(table.portfolioId)]
);

export const aiUsageLedger = pgTable(
  "ai_usage_ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    aiJobId: uuid("ai_job_id").notNull().references(() => aiJobs.id),
    purpose: text("purpose").notNull(),
    tokenCount: integer("token_count").notNull().default(0),
    estimatedCost: text("estimated_cost"),
    billable: boolean("billable").notNull().default(true),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("ai_usage_ledger_user_idx").on(table.userId)]
);

export const mcpClients = pgTable(
  "mcp_clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    clientType: text("client_type").notNull(),
    ownerUserId: text("owner_user_id").references(() => userProfiles.userId),
    status: status(),
    allowedScopesJsonb: jsonb("allowed_scopes_jsonb").$type<string[]>().notNull().default([]),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("mcp_clients_tenant_idx").on(table.tenantId)]
);

export const mcpServers = pgTable(
  "mcp_servers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    name: text("name").notNull(),
    description: text("description"),
    baseUrl: text("base_url").notNull(),
    status: status(),
    registeredByUserId: text("registered_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("mcp_servers_tenant_idx").on(table.tenantId)]
);

export const mcpToolDefinitions = pgTable(
  "mcp_tool_definitions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    toolName: text("tool_name").notNull(),
    description: text("description"),
    inputSchemaJsonb: jsonb("input_schema_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    outputSchemaJsonb: jsonb("output_schema_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    riskLevel: text("risk_level").notNull().default("low"),
    requiresHumanApproval: boolean("requires_human_approval").notNull().default(false),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("mcp_tool_definitions_tenant_name_idx").on(table.tenantId, table.toolName)]
);

export const mcpToolPermissions = pgTable(
  "mcp_tool_permissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    mcpClientId: uuid("mcp_client_id").notNull().references(() => mcpClients.id),
    mcpToolDefinitionId: uuid("mcp_tool_definition_id").notNull().references(() => mcpToolDefinitions.id),
    permissionKey: text("permission_key").notNull(),
    scopeType: text("scope_type").notNull(),
    scopeId: uuid("scope_id").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("mcp_tool_permissions_client_idx").on(table.mcpClientId)]
);

export const mcpSessions = pgTable(
  "mcp_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    mcpClientId: uuid("mcp_client_id").notNull().references(() => mcpClients.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    sessionContextJsonb: jsonb("session_context_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("mcp_sessions_client_user_idx").on(table.mcpClientId, table.userId)]
);

export const mcpToolInvocations = pgTable(
  "mcp_tool_invocations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    mcpSessionId: uuid("mcp_session_id").notNull().references(() => mcpSessions.id),
    mcpToolDefinitionId: uuid("mcp_tool_definition_id").notNull().references(() => mcpToolDefinitions.id),
    invokedByUserId: text("invoked_by_user_id").notNull().references(() => userProfiles.userId),
    inputHash: text("input_hash").notNull(),
    outputHash: text("output_hash"),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id").notNull(),
    status: text("status").notNull().default("requested"),
    riskLevel: text("risk_level").notNull(),
    humanApprovalId: uuid("human_approval_id"),
    invokedAt: timestamp("invoked_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("mcp_tool_invocations_session_idx").on(table.mcpSessionId)]
);

export const mcpResourceExposures = pgTable(
  "mcp_resource_exposures",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    resourceType: text("resource_type").notNull(),
    resourceId: uuid("resource_id").notNull(),
    exposureUri: text("exposure_uri").notNull(),
    allowedClientId: uuid("allowed_client_id").references(() => mcpClients.id),
    allowedUserId: text("allowed_user_id").references(() => userProfiles.userId),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    redactionPolicyId: uuid("redaction_policy_id").references(() => aiPolicies.id),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("mcp_resource_exposures_resource_idx").on(table.resourceType, table.resourceId)]
);

export const mcpApprovalRequests = pgTable(
  "mcp_approval_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    mcpToolInvocationId: uuid("mcp_tool_invocation_id").notNull().references(() => mcpToolInvocations.id),
    requestedByUserId: text("requested_by_user_id").notNull().references(() => userProfiles.userId),
    approverUserId: text("approver_user_id").references(() => userProfiles.userId),
    approvalStatus: text("approval_status").notNull().default("pending"),
    approvalReason: text("approval_reason"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("mcp_approval_requests_invocation_idx").on(table.mcpToolInvocationId)]
);

export const integrationConnections = pgTable(
  "integration_connections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    organisationId: uuid("organisation_id").references(() => organisations.id),
    connectionType: text("connection_type").notNull(),
    vendorName: text("vendor_name").notNull(),
    protocol: text("protocol").notNull(),
    baseUrl: text("base_url"),
    status: status(),
    configJsonb: jsonb("config_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    createdByUserId: text("created_by_user_id").references(() => userProfiles.userId),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("integration_connections_tenant_idx").on(table.tenantId)]
);

export const integrationServiceAccounts = pgTable(
  "integration_service_accounts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    integrationConnectionId: uuid("integration_connection_id").notNull().references(() => integrationConnections.id),
    name: text("name").notNull(),
    externalClientId: text("external_client_id"),
    scopeJsonb: jsonb("scope_jsonb").$type<string[]>().notNull().default([]),
    tokenStatus: text("token_status").notNull().default("active"),
    lastRotatedAt: timestamp("last_rotated_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("integration_service_accounts_connection_idx").on(table.integrationConnectionId)]
);

export const externalIdentityLinks = pgTable(
  "external_identity_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    userId: text("user_id").notNull().references(() => userProfiles.userId),
    integrationConnectionId: uuid("integration_connection_id").notNull().references(() => integrationConnections.id),
    externalUserId: text("external_user_id").notNull(),
    externalIdentifierType: text("external_identifier_type"),
    externalIdentifierValue: text("external_identifier_value"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("external_identity_links_user_idx").on(table.userId)]
);

export const integrationSyncRuns = pgTable(
  "integration_sync_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    integrationConnectionId: uuid("integration_connection_id").notNull().references(() => integrationConnections.id),
    syncType: text("sync_type").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    status: status(),
    recordsProcessed: integer("records_processed").notNull().default(0),
    recordsFailed: integer("records_failed").notNull().default(0),
    errorSummary: text("error_summary"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("integration_sync_runs_connection_idx").on(table.integrationConnectionId)]
);

export const integrationWebhookEvents = pgTable(
  "integration_webhook_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    integrationConnectionId: uuid("integration_connection_id").notNull().references(() => integrationConnections.id),
    eventType: text("event_type").notNull(),
    externalEventId: text("external_event_id").notNull(),
    receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
    payloadHash: text("payload_hash").notNull(),
    processingStatus: text("processing_status").notNull().default("received"),
    errorMessage: text("error_message"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [uniqueIndex("integration_webhook_events_external_idx").on(table.integrationConnectionId, table.externalEventId)]
);

export const caseTransferRequests = pgTable(
  "case_transfer_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    traineeUserId: text("trainee_user_id").notNull().references(() => userProfiles.userId),
    integrationConnectionId: uuid("integration_connection_id").notNull().references(() => integrationConnections.id),
    sourceSystem: text("source_system").notNull(),
    sourceCaseReferenceHash: text("source_case_reference_hash").notNull(),
    requestedByUserId: text("requested_by_user_id").notNull().references(() => userProfiles.userId),
    requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
    status: text("status").notNull().default("requested"),
    rejectionReason: text("rejection_reason"),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("case_transfer_requests_portfolio_idx").on(table.portfolioId)]
);

export const sourceResourceReferences = pgTable(
  "source_resource_references",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    caseTransferRequestId: uuid("case_transfer_request_id").notNull().references(() => caseTransferRequests.id),
    resourceType: text("resource_type").notNull(),
    externalResourceIdHash: text("external_resource_id_hash").notNull(),
    resourceVersion: text("resource_version"),
    resourceTimestamp: timestamp("resource_timestamp", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("source_resource_references_request_idx").on(table.caseTransferRequestId)]
);

export const deidentifiedCaseSummaries = pgTable(
  "deidentified_case_summaries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    caseTransferRequestId: uuid("case_transfer_request_id").notNull().references(() => caseTransferRequests.id),
    portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id),
    placementId: uuid("placement_id").references(() => placements.id),
    specialty: text("specialty"),
    setting: text("setting"),
    caseDateBucket: text("case_date_bucket").notNull(),
    educationalSummary: text("educational_summary").notNull(),
    traineeRole: text("trainee_role"),
    learningPoints: text("learning_points"),
    excludedIdentifiersJsonb: jsonb("excluded_identifiers_jsonb").$type<string[]>().notNull().default([]),
    redactionStatus: text("redaction_status").notNull().default("pending"),
    approvedByUserId: text("approved_by_user_id").references(() => userProfiles.userId),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("deidentified_case_summaries_request_idx").on(table.caseTransferRequestId)]
);

export const caseTransferApprovals = pgTable(
  "case_transfer_approvals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    caseTransferRequestId: uuid("case_transfer_request_id").notNull().references(() => caseTransferRequests.id),
    approverUserId: text("approver_user_id").notNull().references(() => userProfiles.userId),
    approverRole: text("approver_role").notNull(),
    decision: text("decision").notNull(),
    decisionReason: text("decision_reason"),
    decidedAt: timestamp("decided_at", { withTimezone: true }).notNull().defaultNow(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("case_transfer_approvals_request_idx").on(table.caseTransferRequestId)]
);

export const provenanceRecords = pgTable(
  "provenance_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    targetResourceType: text("target_resource_type").notNull(),
    targetResourceId: uuid("target_resource_id").notNull(),
    sourceSystem: text("source_system").notNull(),
    sourceResourceType: text("source_resource_type").notNull(),
    sourceReferenceHash: text("source_reference_hash").notNull(),
    activityType: text("activity_type").notNull(),
    agentUserId: text("agent_user_id").references(() => userProfiles.userId),
    agentOrganisationId: uuid("agent_organisation_id").references(() => organisations.id),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
    provenanceJsonb: jsonb("provenance_jsonb").$type<Record<string, unknown>>().notNull().default({}),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("provenance_records_target_idx").on(table.targetResourceType, table.targetResourceId)]
);

export const dataSharingAgreements = pgTable(
  "data_sharing_agreements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
    sourceOrganisationId: uuid("source_organisation_id").references(() => organisations.id),
    targetOrganisationId: uuid("target_organisation_id").references(() => organisations.id),
    agreementType: text("agreement_type").notNull(),
    allowedDataCategoriesJsonb: jsonb("allowed_data_categories_jsonb").$type<string[]>().notNull().default([]),
    prohibitedDataCategoriesJsonb: jsonb("prohibited_data_categories_jsonb").$type<string[]>().notNull().default([]),
    effectiveFrom: date("effective_from").notNull(),
    effectiveTo: date("effective_to"),
    status: status(),
    metadataJsonb: metadata,
    ...timestamps
  },
  (table) => [index("data_sharing_agreements_tenant_idx").on(table.tenantId)]
);

export const phaseOneTableNames = [
  "user_profiles",
  "user_identifiers",
  "professional_registrations",
  "tenants",
  "organisations",
  "organisation_edges",
  "organisation_memberships",
  "training_sites",
  "departments",
  "programmes",
  "programme_versions",
  "cohorts",
  "cohort_memberships",
  "role_definitions",
  "permission_definitions",
  "role_permission_defaults",
  "role_bindings",
  "access_grants",
  "access_grant_events",
  "delegations",
  "support_access_sessions",
  "audit_events",
  "audit_read_events",
  "security_events",
  "notifications",
  "notification_preferences"
] as const;

export const phaseTwoTableNames = [
  "curriculum_frameworks",
  "curriculum_versions",
  "curriculum_nodes",
  "curriculum_node_edges",
  "curriculum_descriptors",
  "curriculum_tags",
  "curriculum_node_tags",
  "rating_scales",
  "rating_scale_versions",
  "rating_scale_options",
  "requirement_sets",
  "requirement_rules",
  "requirement_rule_conditions",
  "requirement_rule_exemptions",
  "course_schedule_versions",
  "course_schedule_periods",
  "course_schedule_items",
  "teaching_sessions",
  "teaching_attendance",
  "curriculum_crosswalks",
  "curriculum_crosswalk_items",
  "portfolio_curriculum_assignments",
  "portfolio_types",
  "portfolio_type_versions",
  "activity_templates",
  "activity_template_versions",
  "form_templates",
  "form_template_versions",
  "form_sections",
  "form_fields",
  "form_field_options",
  "form_calculation_rules"
] as const;

export const phaseThreeTableNames = [
  "portfolios",
  "portfolio_settings",
  "training_stages",
  "portfolio_folders",
  "review_periods",
  "career_entries",
  "placements",
  "placement_opportunities",
  "supervisor_relationships",
  "supervisor_relationship_events",
  "activity_template_visibility_rules",
  "activities",
  "case_logs",
  "case_log_safety_checks",
  "activity_revisions",
  "files",
  "activity_attachments",
  "tags",
  "activity_tags",
  "activity_links",
  "activity_comments",
  "activity_flags",
  "activity_curriculum_mappings",
  "pdp_items",
  "pdp_actions",
  "pdp_evidence_links",
  "pdp_curriculum_mappings",
  "pdp_reviews",
  "coverage_snapshots",
  "requirement_progress_snapshots"
] as const;

export const phaseFourTableNames = [
  "assessment_types",
  "assessment_type_versions",
  "assessment_requests",
  "assessment_request_events",
  "assessment_reminders",
  "assessment_case_links",
  "form_submissions",
  "form_curriculum_mappings",
  "form_answers",
  "form_submission_revisions",
  "form_signatures"
] as const;

export const phaseFiveTableNames = [
  "review_requests",
  "review_request_events",
  "supervision_meetings",
  "supervision_meeting_attendees",
  "supervision_actions",
  "supervisor_reports",
  "tasks"
] as const;

export const phaseSixTableNames = [
  "msf_cycles",
  "msf_rater_nominations",
  "msf_responses",
  "msf_reports",
  "msf_release_events"
] as const;

export const phaseSevenTableNames = [
  "arcp_events",
  "arcp_panels",
  "arcp_panel_members",
  "arcp_reviewer_assignments",
  "arcp_access_windows",
  "arcp_preparation_checks",
  "arcp_evidence_packages",
  "arcp_reviewer_notes",
  "arcp_outcome_forms",
  "arcp_outcomes",
  "arcp_signoffs",
  "arcp_release_events",
  "arcp_acknowledgements",
  "arcp_appeals",
  "arcp_action_items"
] as const;

export const phaseEightTableNames = [
  "exam_types",
  "exam_diets",
  "exam_results",
  "mandatory_evidence_items",
  "certification_records",
  "training_time_records",
  "compliance_passport_snapshots",
  "import_batches",
  "import_rows",
  "import_mapping_templates",
  "export_jobs",
  "data_retention_policies",
  "archive_jobs",
  "organisation_dashboard_snapshots",
  "programme_dashboard_snapshots",
  "portfolio_dashboard_snapshots"
] as const;

export const phaseNineTableNames = [
  "ai_policies",
  "ai_model_profiles",
  "ai_prompt_templates",
  "ai_jobs",
  "ai_model_runs",
  "ai_suggestions",
  "ai_redaction_findings",
  "ai_evidence_summaries",
  "ai_usage_ledger"
] as const;

export const phaseTenTableNames = [
  "mcp_clients",
  "mcp_servers",
  "mcp_tool_definitions",
  "mcp_tool_permissions",
  "mcp_sessions",
  "mcp_tool_invocations",
  "mcp_resource_exposures",
  "mcp_approval_requests",
  "integration_connections",
  "integration_service_accounts",
  "external_identity_links",
  "integration_sync_runs",
  "integration_webhook_events",
  "case_transfer_requests",
  "source_resource_references",
  "deidentified_case_summaries",
  "case_transfer_approvals",
  "provenance_records",
  "data_sharing_agreements"
] as const;

export const schema = {
  tenants,
  userProfiles,
  userIdentifiers,
  professionalRegistrations,
  organisations,
  organisationEdges,
  organisationMemberships,
  trainingSites,
  departments,
  programmes,
  programmeVersions,
  cohorts,
  cohortMemberships,
  roleDefinitions,
  permissionDefinitions,
  rolePermissionDefaults,
  roleBindings,
  accessGrants,
  accessGrantEvents,
  delegations,
  supportAccessSessions,
  auditEvents,
  auditReadEvents,
  securityEvents,
  notifications,
  notificationPreferences,
  curriculumFrameworks,
  curriculumVersions,
  curriculumNodes,
  curriculumNodeEdges,
  curriculumDescriptors,
  curriculumTags,
  curriculumNodeTags,
  ratingScales,
  ratingScaleVersions,
  ratingScaleOptions,
  requirementSets,
  requirementRules,
  requirementRuleConditions,
  requirementRuleExemptions,
  courseScheduleVersions,
  courseSchedulePeriods,
  courseScheduleItems,
  teachingSessions,
  teachingAttendance,
  curriculumCrosswalks,
  curriculumCrosswalkItems,
  portfolioCurriculumAssignments,
  portfolioTypes,
  portfolioTypeVersions,
  activityTemplates,
  activityTemplateVersions,
  formTemplates,
  formTemplateVersions,
  formSections,
  formFields,
  formFieldOptions,
  formCalculationRules,
  portfolios,
  portfolioSettings,
  trainingStages,
  portfolioFolders,
  reviewPeriods,
  careerEntries,
  placements,
  placementOpportunities,
  supervisorRelationships,
  supervisorRelationshipEvents,
  activityTemplateVisibilityRules,
  activities,
  caseLogs,
  caseLogSafetyChecks,
  activityRevisions,
  files,
  activityAttachments,
  tags,
  activityTags,
  activityLinks,
  activityComments,
  activityFlags,
  activityCurriculumMappings,
  pdpItems,
  pdpActions,
  pdpEvidenceLinks,
  pdpCurriculumMappings,
  pdpReviews,
  coverageSnapshots,
  requirementProgressSnapshots,
  assessmentTypes,
  assessmentTypeVersions,
  assessmentRequests,
  assessmentRequestEvents,
  assessmentReminders,
  assessmentCaseLinks,
  formSubmissions,
  formCurriculumMappings,
  formAnswers,
  formSubmissionRevisions,
  formSignatures,
  reviewRequests,
  reviewRequestEvents,
  supervisionMeetings,
  supervisionMeetingAttendees,
  supervisionActions,
  supervisorReports,
  tasks,
  msfCycles,
  msfRaterNominations,
  msfResponses,
  msfReports,
  msfReleaseEvents,
  arcpEvents,
  arcpPanels,
  arcpPanelMembers,
  arcpReviewerAssignments,
  arcpAccessWindows,
  arcpPreparationChecks,
  arcpEvidencePackages,
  arcpReviewerNotes,
  arcpOutcomeForms,
  arcpOutcomes,
  arcpSignoffs,
  arcpReleaseEvents,
  arcpAcknowledgements,
  arcpAppeals,
  arcpActionItems,
  examTypes,
  examDiets,
  examResults,
  mandatoryEvidenceItems,
  certificationRecords,
  trainingTimeRecords,
  compliancePassportSnapshots,
  importMappingTemplates,
  importBatches,
  importRows,
  exportJobs,
  dataRetentionPolicies,
  archiveJobs,
  organisationDashboardSnapshots,
  programmeDashboardSnapshots,
  portfolioDashboardSnapshots,
  aiPolicies,
  aiModelProfiles,
  aiPromptTemplates,
  aiJobs,
  aiModelRuns,
  aiSuggestions,
  aiRedactionFindings,
  aiEvidenceSummaries,
  aiUsageLedger,
  mcpClients,
  mcpServers,
  mcpToolDefinitions,
  mcpToolPermissions,
  mcpSessions,
  mcpToolInvocations,
  mcpResourceExposures,
  mcpApprovalRequests,
  integrationConnections,
  integrationServiceAccounts,
  externalIdentityLinks,
  integrationSyncRuns,
  integrationWebhookEvents,
  caseTransferRequests,
  sourceResourceReferences,
  deidentifiedCaseSummaries,
  caseTransferApprovals,
  provenanceRecords,
  dataSharingAgreements
};

export const schemaReadyCheck = sql`select 1`;
