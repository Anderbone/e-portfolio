import { randomUUID } from "node:crypto";
import type { AiSuggestion } from "../../ai-assist/types/index.js";
import type { ArcpActionItem, ArcpEvent } from "../../arcp/types/index.js";
import type { AssessmentRequest } from "../../assessment/types/index.js";
import type {
  CertificationRecord,
  ExportJob,
} from "../../compliance/types/index.js";
import type {
  ImportedCaseEvidence,
  McpInvocation,
} from "../../integration/types/index.js";
import type { MsfReport } from "../../msf/types/index.js";
import type {
  ReviewRequest,
  SupervisorRelationship,
  SupervisorReport,
} from "../../supervision/types/index.js";
import type {
  Notification,
  NotificationPreference,
  NotificationTemplate,
  SecurityEvent,
  WorkflowEvent,
  WorkflowRule,
  WorkflowTask,
} from "../types/index.js";

export type RoleKey = "supervisor" | "reviewer" | "admin" | "hospital";

export type WorklistRow = {
  id: string;
  label: string;
  status: string;
  detail: string;
  resourceType: string;
};

export type RoleWorklists = Record<RoleKey, WorklistRow[]>;

export type WorklistDetail = WorklistRow & {
  nextAction: string;
  fields: { label: string; value: string }[];
};

export function createSecurityEvent(input: {
  tenantId: string;
  userId?: string;
  eventType: SecurityEvent["eventType"];
  severity?: SecurityEvent["severity"];
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  occurredAt?: string;
}): SecurityEvent {
  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    userId: input.userId,
    eventType: input.eventType,
    severity: input.severity ?? "medium",
    metadata: input.metadata ?? {},
    occurredAt: input.occurredAt ?? new Date().toISOString(),
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
  };
}

export function createArcpPromptNotifications(input: {
  tenantId: string;
  prompts: ArcpActionItem[];
}): Notification[] {
  const createdAt = new Date().toISOString();

  return input.prompts
    .filter((prompt) => prompt.status === "open")
    .map((prompt) => ({
      id: randomUUID(),
      tenantId: input.tenantId,
      userId: prompt.assignedToUserId,
      notificationType: "arcp.profile_prompt",
      channel: "in_app",
      title: prompt.title,
      body: prompt.dueDate
        ? `Complete before ${prompt.dueDate}.`
        : "Complete before ARCP.",
      resourceType: "arcp_action_item",
      resourceId: prompt.id,
      status: "unread",
      createdAt,
    }));
}

export function createPatientFeedbackResendNotification(input: {
  tenantId: string;
  traineeUserId: string;
  nominationId: string;
  raterEmail?: string;
  raterName?: string;
  raterPhone?: string;
  feedbackUrl: string;
  expiresAt?: string;
}): Notification {
  const expiresText = input.expiresAt
    ? ` before ${input.expiresAt.slice(0, 10)}`
    : "";

  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    userId: input.traineeUserId,
    notificationType: "patient_feedback.link_resent",
    channel: "in_app",
    recipientEmail: input.raterEmail,
    recipientPhone: input.raterPhone,
    recipientName: input.raterName ?? input.raterEmail,
    title: "Patient feedback link resent",
    body: `Share ${input.feedbackUrl} with ${
      input.raterEmail ?? "the patient feedback rater"
    }${expiresText}.`,
    resourceType: "msf_rater_nomination",
    resourceId: input.nominationId,
    status: "unread",
    createdAt: new Date().toISOString(),
  };
}

export function createInAppNotification(input: {
  tenantId: string;
  userId: string;
  notificationType: string;
  title: string;
  body?: string;
  resourceType?: string;
  resourceId?: string;
}): Notification {
  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    userId: input.userId,
    notificationType: input.notificationType,
    channel: "in_app",
    title: input.title,
    body: input.body,
    resourceType: input.resourceType,
    resourceId: input.resourceId,
    status: "unread",
    createdAt: new Date().toISOString(),
  };
}

export function createSupervisorRelationshipNotifications(input: {
  tenantId: string;
  traineeUserId: string;
  relationship: SupervisorRelationship;
}): Notification[] {
  const createdAt = new Date().toISOString();
  const roleLabel = input.relationship.supervisorRole.replaceAll("_", " ");

  return [
    {
      id: randomUUID(),
      tenantId: input.tenantId,
      userId: input.relationship.supervisorUserId,
      notificationType: "supervisor.nomination",
      channel: "in_app",
      title: "Supervisor nomination pending",
      body: `You have been nominated as ${roleLabel}.`,
      resourceType: "supervisor_relationship",
      resourceId: input.relationship.id,
      status: "unread",
      createdAt,
    },
    {
      id: randomUUID(),
      tenantId: input.tenantId,
      userId: input.traineeUserId,
      notificationType: "supervisor.nomination_created",
      channel: "in_app",
      title: "Supervisor nomination created",
      body: `${input.relationship.supervisorUserId} has been nominated as ${roleLabel}.`,
      resourceType: "supervisor_relationship",
      resourceId: input.relationship.id,
      status: "unread",
      createdAt,
    },
  ];
}

export function createReminderNotifications(input: {
  tenantId: string;
  portfolioId: string;
  traineeUserId: string;
  adminUserId?: string;
  assessmentRequests: AssessmentRequest[];
  reviewRequests: ReviewRequest[];
  msfReports: MsfReport[];
  patientFeedbackNominations?: {
    id: string;
    raterEmail?: string;
    expiresAt?: string;
  }[];
  pdpActions?: {
    id: string;
    title: string;
    description?: string;
    assignedToUserId?: string;
    status: "open" | "done" | "cancelled";
  }[];
  certificationRecords: CertificationRecord[];
  arcpEvents: ArcpEvent[];
  arcpPrompts: ArcpActionItem[];
  at?: Date;
}): Notification[] {
  const createdAt = new Date().toISOString();
  const at = input.at ?? new Date();
  const notifications: Notification[] = [];
  const reminder = (notification: Omit<Notification, "id" | "tenantId" | "createdAt" | "status" | "channel">) =>
    notifications.push({
      id: randomUUID(),
      tenantId: input.tenantId,
      status: "unread",
      channel: "in_app",
      createdAt,
      ...notification,
    });

  for (const request of input.assessmentRequests) {
    if (["submitted", "expired", "cancelled"].includes(request.status)) continue;
    reminder({
      userId: input.traineeUserId,
      notificationType: "assessment.reminder",
      title: "Assessment request still open",
      body: `Assessor response due by ${request.expiresAt.toISOString().slice(0, 10)}.`,
      resourceType: "assessment_request",
      resourceId: request.id,
    });
  }

  for (const request of input.reviewRequests) {
    if (!["sent", "opened"].includes(request.status)) continue;
    reminder({
      userId: request.reviewerUserId ?? input.traineeUserId,
      notificationType: "supervision.report_due",
      title: `${request.reviewType.toUpperCase()} report due`,
      body: request.dueAt
        ? `Supervisor report due by ${request.dueAt.toISOString().slice(0, 10)}.`
        : "Supervisor report is still outstanding.",
      resourceType: "review_request",
      resourceId: request.id,
    });
  }

  for (const record of input.certificationRecords) {
    if (!record.expiresOn) continue;
    const daysUntilExpiry = Math.ceil(
      (new Date(`${record.expiresOn}T00:00:00Z`).getTime() - at.getTime()) /
        86_400_000,
    );
    if (daysUntilExpiry < 0 || daysUntilExpiry > 365) continue;
    reminder({
      userId: input.traineeUserId,
      notificationType: "certificate.expiry",
      title: `${record.certificateName} expires soon`,
      body: `Certificate expires on ${record.expiresOn}.`,
      resourceType: "certification_record",
      resourceId: record.id,
    });
  }

  if (input.msfReports.length === 0) {
    reminder({
      userId: input.traineeUserId,
      notificationType: "msf.response_reminder",
      title: "MSF responses still needed",
      body: "No released MSF report is available yet.",
      resourceType: "portfolio",
      resourceId: input.portfolioId,
    });
  }

  for (const nomination of input.patientFeedbackNominations ?? []) {
    reminder({
      userId: input.traineeUserId,
      notificationType: "patient_feedback.response_reminder",
      title: "Patient feedback response still outstanding",
      body: `${nomination.raterEmail ?? "Patient feedback rater"} has not submitted feedback${
        nomination.expiresAt
          ? ` before ${nomination.expiresAt.slice(0, 10)}`
          : ""
      }.`,
      resourceType: "msf_rater_nomination",
      resourceId: nomination.id,
    });
  }

  for (const action of input.pdpActions ?? []) {
    if (action.status !== "open") continue;
    reminder({
      userId: action.assignedToUserId ?? input.traineeUserId,
      notificationType: "pdp.action",
      title: action.title,
      body: action.description ?? "PDP action is still open.",
      resourceType: "pdp_action",
      resourceId: action.id,
    });
  }

  for (const event of input.arcpEvents) {
    if (!["scheduled", "preparing"].includes(event.status)) continue;
    reminder({
      userId: event.portfolio.ownerUserId,
      notificationType: "arcp.scheduled",
      title: "ARCP review scheduled",
      body: `ARCP review date is ${event.reviewDate.toISOString().slice(0, 10)}.`,
      resourceType: "arcp_event",
      resourceId: event.id,
    });
  }

  const openArcpBlockers = input.arcpPrompts.filter(
    (prompt) => prompt.status === "open",
  );
  if (openArcpBlockers.length > 0) {
    reminder({
      userId: input.adminUserId ?? "admin_1",
      notificationType: "arcp.blocker_escalation",
      title: "ARCP blockers remain",
      body: `${openArcpBlockers.length} blocking ARCP item(s) remain for portfolio ${input.portfolioId}.`,
      resourceType: "arcp_event",
      resourceId: openArcpBlockers[0].arcpEventId,
    });
  }

  notifications.push(...createArcpPromptNotifications({
    tenantId: input.tenantId,
    prompts: input.arcpPrompts,
  }));

  return notifications;
}

export function markNotificationRead(notification: Notification): Notification {
  if (notification.status === "read") return notification;

  return { ...notification, status: "read", readAt: new Date().toISOString() };
}

export function markNotificationDeliveryFailed(
  notification: Notification,
): Notification {
  if (notification.status === "failed") return notification;

  return { ...notification, status: "failed", sentAt: undefined };
}

export function retryNotificationDelivery(
  notification: Notification,
): Notification {
  if (notification.status !== "failed") return notification;

  return {
    ...notification,
    status: "pending",
    sentAt: undefined,
    readAt: undefined,
  };
}

export function deliverDueNotifications(input: {
  notifications: Notification[];
  preferences?: NotificationPreference[];
  at?: Date;
}): Notification[] {
  const at = input.at ?? new Date();
  const sentAt = at.toISOString();

  return input.notifications
    .filter((notification) => {
      if (!["pending", "unread"].includes(notification.status)) return false;
      if (notification.sentAt) return false;
      if (!notification.scheduledAt) return true;
      return new Date(notification.scheduledAt).getTime() <= at.getTime();
    })
    .filter((notification) =>
      isDigestDue(notification, input.preferences ?? [], at)
    )
    .map((notification) => ({
      ...notification,
      status: "sent",
      sentAt,
    }));
}

export function createDefaultNotificationTemplates(
  tenantId: string,
): NotificationTemplate[] {
  return defaultNotificationTypes.flatMap((key) =>
    notificationChannels.map((channel) => ({
      id: randomUUID(),
      tenantId,
      key,
      channel,
      subjectTemplate: "{{title}}",
      bodyTemplate: "{{body}}",
      status: "active" as const,
    }))
  );
}

export function fanOutNotificationChannels(input: {
  notifications: Notification[];
  preferences: NotificationPreference[];
}): Notification[] {
  return input.notifications.flatMap((notification) => {
    const preference = input.preferences.find(
      (item) =>
        item.status === "active" &&
        item.userId === notification.userId &&
        item.notificationType === notification.notificationType,
    );
    if (preference?.digestFrequency === "off") return [];

    const enabled = {
      in_app: preference?.inAppEnabled ?? true,
      email: preference?.emailEnabled ?? false,
      sms: preference?.smsEnabled ?? false,
    };

    return notificationChannels
      .filter((channel) => enabled[channel])
      .map((channel) => ({
        ...notification,
        id: channel === notification.channel ? notification.id : randomUUID(),
        channel,
        status: channel === "in_app" ? notification.status : "pending",
      }));
  });
}

export function applyNotificationTemplates(input: {
  notifications: Notification[];
  templates: NotificationTemplate[];
}): Notification[] {
  return input.notifications.map((notification) => {
    const template = input.templates.find(
      (item) =>
        item.status === "active" &&
        item.key === notification.notificationType &&
        item.channel === notification.channel,
    );
    if (!template) return notification;

    const values = {
      title: notification.title,
      body: notification.body ?? "",
    };

    return {
      ...notification,
      templateKey: template.key,
      subject: renderTemplate(template.subjectTemplate, values),
      body: renderTemplate(template.bodyTemplate, values),
    };
  });
}

export function createTasksFromNotifications(input: {
  tenantId: string;
  portfolioId: string;
  createdByUserId?: string;
  notifications: Notification[];
}): WorkflowTask[] {
  return createTasksFromWorkflowEvents({
    tenantId: input.tenantId,
    portfolioId: input.portfolioId,
    createdByUserId: input.createdByUserId,
    events: createWorkflowEventsFromNotifications({
      tenantId: input.tenantId,
      actorUserId: input.createdByUserId,
      notifications: input.notifications,
    }),
    rules: createDefaultWorkflowRules(input.tenantId),
  });
}

export function createWorkflowEventsFromNotifications(input: {
  tenantId: string;
  actorUserId?: string;
  notifications: Notification[];
}): WorkflowEvent[] {
  const occurredAt = new Date().toISOString();

  return input.notifications.flatMap((notification) => {
    const taskType = taskTypeByNotificationType[notification.notificationType];
    if (
      !taskType ||
      !["unread", "sent"].includes(notification.status) ||
      !notification.resourceType ||
      !notification.resourceId
    ) {
      return [];
    }

    return [{
      id: randomUUID(),
      tenantId: input.tenantId,
      workflowKey: "notification_task",
      resourceType: notification.resourceType,
      resourceId: notification.resourceId,
      eventType: `notification.${notification.notificationType}`,
      actorUserId: input.actorUserId,
      occurredAt,
      payload: {
        assignedToUserId: notification.userId,
        taskType,
        title: notification.title,
        description: notification.body,
        priority: taskType === "sign_arcp" ? "high" : "normal",
      },
    }];
  });
}

export function createWorkflowEventsFromDeliveredNotifications(input: {
  tenantId: string;
  notifications: Notification[];
}): WorkflowEvent[] {
  return input.notifications
    .filter((notification) => notification.sentAt)
    .map((notification) => ({
      id: randomUUID(),
      tenantId: input.tenantId,
      workflowKey: "notification_delivery",
      resourceType: "notification",
      resourceId: notification.id,
      eventType: "notification.delivered",
      occurredAt: notification.sentAt ?? new Date().toISOString(),
      payload: {
        userId: notification.userId,
        notificationType: notification.notificationType,
        channel: notification.channel,
        templateKey: notification.templateKey,
        recipientEmail: notification.recipientEmail,
        recipientPhone: notification.recipientPhone,
        title: notification.title,
        resourceType: notification.resourceType,
        resourceId: notification.resourceId,
      },
    }));
}

export function createWorkflowEventsFromFailedNotifications(input: {
  tenantId: string;
  notifications: Notification[];
  reason?: string;
}): WorkflowEvent[] {
  const occurredAt = new Date().toISOString();

  return input.notifications
    .filter((notification) => notification.status === "failed")
    .map((notification) => ({
      id: randomUUID(),
      tenantId: input.tenantId,
      workflowKey: "notification_delivery",
      resourceType: "notification",
      resourceId: notification.id,
      eventType: "notification.delivery_failed",
      occurredAt,
      payload: {
        userId: notification.userId,
        notificationType: notification.notificationType,
        channel: notification.channel,
        recipientEmail: notification.recipientEmail,
        recipientPhone: notification.recipientPhone,
        reason: input.reason ?? "provider rejected",
      },
    }));
}

export function createWorkflowEventsFromRetriedNotifications(input: {
  tenantId: string;
  notifications: Notification[];
}): WorkflowEvent[] {
  const occurredAt = new Date().toISOString();

  return input.notifications
    .filter((notification) => notification.status === "pending")
    .map((notification) => ({
      id: randomUUID(),
      tenantId: input.tenantId,
      workflowKey: "notification_delivery",
      resourceType: "notification",
      resourceId: notification.id,
      eventType: "notification.delivery_requeued",
      occurredAt,
      payload: {
        userId: notification.userId,
        notificationType: notification.notificationType,
        channel: notification.channel,
        recipientEmail: notification.recipientEmail,
        recipientPhone: notification.recipientPhone,
      },
    }));
}

export function createDefaultWorkflowRules(tenantId: string): WorkflowRule[] {
  return Object.keys(taskTypeByNotificationType).map((notificationType) => ({
    id: randomUUID(),
    tenantId,
    ruleKey: `create_task_from_${notificationType}`,
    triggerEventType: `notification.${notificationType}`,
    condition: {},
    action: { action: "create_task" },
    status: "active",
  }));
}

export function createTasksFromWorkflowEvents(input: {
  tenantId: string;
  portfolioId: string;
  createdByUserId?: string;
  events: WorkflowEvent[];
  rules: WorkflowRule[];
}): WorkflowTask[] {
  const activeCreateTaskTriggers = new Set(
    input.rules
      .filter(
        (rule) =>
          rule.status === "active" && rule.action.action === "create_task",
      )
      .map((rule) => rule.triggerEventType),
  );

  return input.events.flatMap((event) => {
    if (!activeCreateTaskTriggers.has(event.eventType)) return [];
    const assignedToUserId = stringPayload(event.payload.assignedToUserId);
    const taskType = taskTypePayload(event.payload.taskType);
    const title = stringPayload(event.payload.title);
    if (!assignedToUserId || !taskType || !title) return [];

    return [{
      id: randomUUID(),
      tenantId: input.tenantId,
      portfolioId: input.portfolioId,
      assignedToUserId,
      createdByUserId: input.createdByUserId,
      taskType,
      title,
      description: stringPayload(event.payload.description),
      priority: priorityPayload(event.payload.priority),
      status: "open",
      resourceType: event.resourceType,
      resourceId: event.resourceId,
    }];
  });
}

export function createWorkflowTask(input: {
  tenantId: string;
  portfolioId: string;
  assignedToUserId: string;
  createdByUserId?: string;
  taskType: WorkflowTask["taskType"];
  title: string;
  description?: string;
  priority?: WorkflowTask["priority"];
  resourceType: string;
  resourceId: string;
}): WorkflowTask {
  return {
    id: randomUUID(),
    tenantId: input.tenantId,
    portfolioId: input.portfolioId,
    assignedToUserId: input.assignedToUserId,
    createdByUserId: input.createdByUserId,
    taskType: input.taskType,
    title: input.title,
    description: input.description,
    priority: input.priority ?? "normal",
    status: "open",
    resourceType: input.resourceType,
    resourceId: input.resourceId,
  };
}

export function completeWorkflowTask(task: WorkflowTask): WorkflowTask {
  if (!["open", "overdue"].includes(task.status)) {
    throw new Error("Only open tasks can be completed.");
  }

  return { ...task, status: "done" };
}

export function saveNotificationPreference(input: {
  existing?: NotificationPreference;
  userId: string;
  notificationType: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
  smsEnabled?: boolean;
  digestFrequency?: NotificationPreference["digestFrequency"];
}): NotificationPreference {
  return {
    id: input.existing?.id ?? randomUUID(),
    userId: input.userId,
    notificationType: input.notificationType,
    emailEnabled: input.emailEnabled,
    inAppEnabled: input.inAppEnabled,
    smsEnabled: input.smsEnabled ?? input.existing?.smsEnabled ?? false,
    digestFrequency:
      input.digestFrequency ?? input.existing?.digestFrequency ?? "instant",
    status: "active",
  };
}

export function allowsInAppNotification(
  preferences: NotificationPreference[],
  notificationType: string,
) {
  const preference = preferences.find(
    (item) =>
      item.notificationType === notificationType && item.status === "active",
  );

  return preference?.inAppEnabled ?? true;
}

const taskTypeByNotificationType: Record<string, WorkflowTask["taskType"]> = {
  "assessment.reminder": "complete_assessment",
  "arcp.profile_prompt": "update_profile",
  "supervision.report_due": "review_pdp",
  "certificate.expiry": "upload_certificate",
  "arcp.scheduled": "sign_arcp",
  "supervisor.nomination": "review_pdp",
  "msf.response_reminder": "review_pdp",
  "patient_feedback.response_reminder": "review_pdp",
};
const defaultNotificationTypes = [
  ...Object.keys(taskTypeByNotificationType),
  "arcp.blocker_escalation",
  "patient_feedback.link_resent",
  "supervisor.nomination_created",
];
const notificationChannels = ["in_app", "email", "sms"] as const;

function stringPayload(value: unknown) {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function taskTypePayload(value: unknown): WorkflowTask["taskType"] | undefined {
  return typeof value === "string" &&
    Object.values(taskTypeByNotificationType).includes(
      value as WorkflowTask["taskType"],
    )
    ? (value as WorkflowTask["taskType"])
    : undefined;
}

function priorityPayload(value: unknown): WorkflowTask["priority"] {
  return value === "low" || value === "high" ? value : "normal";
}

function renderTemplate(
  template: string,
  values: { title: string; body: string },
) {
  return template
    .replaceAll("{{title}}", values.title)
    .replaceAll("{{body}}", values.body);
}

function isDigestDue(
  notification: Notification,
  preferences: NotificationPreference[],
  at: Date,
) {
  const preference = preferences.find(
    (item) =>
      item.status === "active" &&
      item.userId === notification.userId &&
      item.notificationType === notification.notificationType,
  );
  if (!preference || preference.digestFrequency === "instant") return true;
  if (preference.digestFrequency === "off") return false;

  const createdAt = new Date(notification.createdAt);
  if (preference.digestFrequency === "daily") {
    return utcDay(at) > utcDay(createdAt);
  }

  return utcWeek(at) > utcWeek(createdAt);
}

function utcDay(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function utcWeek(date: Date) {
  const day = new Date(utcDay(date));
  const daysSinceMonday = (day.getUTCDay() + 6) % 7;
  day.setUTCDate(day.getUTCDate() - daysSinceMonday);
  return day.getTime();
}

export function createRoleWorklists(input: {
  assessmentRequests: AssessmentRequest[];
  reviewRequests: ReviewRequest[];
  supervisorReports: SupervisorReport[];
  msfReports: MsfReport[];
  arcpEvents: ArcpEvent[];
  aiSuggestions: AiSuggestion[];
  exportJobs: ExportJob[];
  importedCases: ImportedCaseEvidence[];
  mcpInvocations: McpInvocation[];
}): RoleWorklists {
  return {
    supervisor: [
      ...input.assessmentRequests.map((request) => ({
        id: request.id,
        label: `WPBA for ${request.assessorName ?? request.assessorEmail ?? "assessor"}`,
        status: request.status,
        detail: request.assessorEmail ?? "No assessor email",
        resourceType: "assessment_request",
      })),
      ...input.reviewRequests.map((request) => ({
        id: request.id,
        label: `${request.reviewType.toUpperCase()} review`,
        status: request.status,
        detail: request.message ?? "No review message",
        resourceType: "review_request",
      })),
      ...input.supervisorReports.map((report) => ({
        id: report.id,
        label: `${report.reportType} report`,
        status: report.status,
        detail: report.activity.title,
        resourceType: "supervisor_report",
      })),
    ],
    reviewer: input.arcpEvents.map((event) => ({
      id: event.id,
      label: `ARCP ${event.reviewDate.toISOString().slice(0, 10)}`,
      status: event.status,
      detail: event.portfolio.title,
      resourceType: "arcp_event",
    })),
    admin: [
      ...input.msfReports.map((report) => ({
        id: report.id,
        label: "MSF report",
        status: report.releaseStatus,
        detail: `${report.responseCount} responses`,
        resourceType: "msf_report",
      })),
      ...input.aiSuggestions.map((suggestion) => ({
        id: suggestion.id,
        label: `${suggestion.suggestionType} suggestion`,
        status: suggestion.status,
        detail: `${suggestion.confidence}% confidence`,
        resourceType: "ai_suggestion",
      })),
      ...input.exportJobs.map((job) => ({
        id: job.id,
        label: `${job.exportType} export`,
        status: job.status,
        detail: job.resourceType,
        resourceType: "export_job",
      })),
    ],
    hospital: [
      ...input.importedCases.map((item) => ({
        id: item.activity.id,
        label: item.activity.title,
        status: item.activity.submissionStatus,
        detail: item.provenance.sourceSystem,
        resourceType: "imported_case",
      })),
      ...input.mcpInvocations.map((invocation) => ({
        id: invocation.id,
        label: invocation.toolId,
        status: invocation.status,
        detail: invocation.humanApprovalRequired
          ? "Human approval required"
          : "No approval required",
        resourceType: "mcp_invocation",
      })),
    ],
  };
}

export function createWorklistDetail(input: {
  worklists: RoleWorklists;
  role: RoleKey;
  rowId: string;
}): WorklistDetail | undefined {
  const row = input.worklists[input.role].find(
    (item) => item.id === input.rowId,
  );
  if (!row) return undefined;

  return {
    ...row,
    nextAction: nextActionFor(row.resourceType),
    fields: [
      { label: "Resource type", value: row.resourceType },
      { label: "Resource ID", value: row.id },
      { label: "Status", value: row.status },
      { label: "Context", value: row.detail },
    ],
  };
}

function nextActionFor(resourceType: string) {
  const actions: Record<string, string> = {
    assessment_request: "Review completed WPBA and curriculum mapping.",
    review_request: "Open the requested supervisor review.",
    supervisor_report: "Use this report in the ARCP evidence pack.",
    arcp_event: "Inspect the review pack and outcome record.",
    msf_report: "Record feedback discussion or release notes.",
    ai_suggestion: "Audit accepted AI output and linked evidence.",
    export_job: "Track export completion and audit trail.",
    imported_case: "Review provenance before portfolio mapping.",
    mcp_invocation: "Decide the high-risk tool approval.",
  };

  return actions[resourceType] ?? "Review this work item.";
}
