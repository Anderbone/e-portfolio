export type Notification = {
  id: string;
  tenantId: string;
  userId: string;
  notificationType: string;
  channel: "in_app" | "email" | "sms";
  templateKey?: string;
  subject?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  recipientName?: string;
  title: string;
  body?: string;
  resourceType?: string;
  resourceId?: string;
  scheduledAt?: string;
  sentAt?: string;
  status: "pending" | "unread" | "sent" | "read" | "failed";
  createdAt: string;
  readAt?: string;
};

export type NotificationTemplate = {
  id: string;
  tenantId: string;
  key: string;
  channel: "in_app" | "email" | "sms";
  subjectTemplate: string;
  bodyTemplate: string;
  status: "active" | "inactive";
};

export type NotificationPreference = {
  id: string;
  userId: string;
  notificationType: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
  smsEnabled: boolean;
  digestFrequency: "instant" | "daily" | "weekly" | "off";
  status: "active" | "inactive";
};

export type SecurityEvent = {
  id: string;
  tenantId: string;
  userId?: string;
  eventType:
    | "failed_login"
    | "mfa_reset"
    | "suspicious_access"
    | "emergency_access";
  severity: "low" | "medium" | "high" | "critical";
  metadata: Record<string, unknown>;
  occurredAt: string;
  ipAddress?: string;
  userAgent?: string;
};

export type WorkflowTask = {
  id: string;
  tenantId: string;
  portfolioId: string;
  assignedToUserId: string;
  createdByUserId?: string;
  taskType:
    | "complete_assessment"
    | "update_profile"
    | "review_pdp"
    | "sign_arcp"
    | "upload_certificate";
  title: string;
  description?: string;
  dueAt?: string;
  priority: "low" | "normal" | "high";
  status: "open" | "done" | "cancelled" | "overdue";
  resourceType: string;
  resourceId: string;
};

export type WorkflowEvent = {
  id: string;
  tenantId: string;
  workflowKey: string;
  resourceType: string;
  resourceId: string;
  eventType: string;
  actorUserId?: string;
  occurredAt: string;
  payload: Record<string, unknown>;
};

export type WorkflowRule = {
  id: string;
  tenantId: string;
  ruleKey: string;
  triggerEventType: string;
  condition: Record<string, unknown>;
  action: Record<string, unknown>;
  status: "active" | "inactive";
};
