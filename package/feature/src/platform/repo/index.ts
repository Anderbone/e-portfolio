import { createPool } from "@eportfolio/db";
import type {
  Notification,
  NotificationPreference,
  NotificationTemplate,
  SecurityEvent,
  WorkflowEvent,
  WorkflowRule,
  WorkflowTask,
} from "../types/index.js";

type RuntimeCounts = Record<string, number>;

type QueryPool = {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    params?: unknown[]
  ): Promise<{ rows: T[] }>;
  end(): Promise<void>;
};

const sourceSystem = "api-v1-platform";

export function createNotificationRepo(input: {
  notifications: Notification[];
  preferences: NotificationPreference[];
  templates: NotificationTemplate[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listForUser(userId: string) {
      if (!pool) {
        return [...input.notifications]
          .filter((item) => item.userId === userId)
          .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<NotificationRow>(
            `
              select id, tenant_id, user_id, notification_type, title, body,
                channel, template_key, subject, resource_type, resource_id,
                scheduled_at, sent_at, status, created_at, read_at,
                metadata_jsonb
              from notifications
              where user_id = $1
              order by created_at desc
            `,
            [userId]
          );
          return result.rows.map(notificationFromRow);
        },
        () => []
      );
    },
    async listTemplates(tenantId: string) {
      if (!pool) {
        return input.templates.filter((item) => item.tenantId === tenantId);
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<NotificationTemplateRow>(
            `
              select id, tenant_id, key, channel, subject_template,
                body_template, status
              from notification_templates
              where tenant_id = $1
              order by key, channel
            `,
            [tenantId]
          );
          return result.rows.map(notificationTemplateFromRow);
        },
        () => []
      );
    },
    async saveTemplates(templates: NotificationTemplate[]) {
      if (!pool) {
        for (const template of templates) {
          const index = input.templates.findIndex(
            (item) =>
              item.tenantId === template.tenantId &&
              item.key === template.key &&
              item.channel === template.channel
          );
          if (index >= 0) input.templates[index] = template;
          else input.templates.push(template);
        }
        return;
      }

      await Promise.all(
        templates.map((template) =>
          ignoreDbErrors(() =>
            pool.query(
              `
                insert into notification_templates (
                  id, tenant_id, key, channel, subject_template,
                  body_template, status
                )
                values ($1, $2, $3, $4, $5, $6, $7)
                on conflict (tenant_id, key, channel)
                do update set
                  subject_template = excluded.subject_template,
                  body_template = excluded.body_template,
                  status = excluded.status,
                  updated_at = now()
              `,
              [
                template.id,
                template.tenantId,
                template.key,
                template.channel,
                template.subjectTemplate,
                template.bodyTemplate,
                template.status,
              ]
            )
          )
        )
      );
    },
    async listPreferencesForUser(userId: string) {
      if (!pool) {
        return input.preferences.filter((item) => item.userId === userId);
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<NotificationPreferenceRow>(
            `
              select id, user_id, notification_type, email_enabled,
                in_app_enabled, sms_enabled, digest_frequency, status
              from notification_preferences
              where user_id = $1
              order by notification_type
            `,
            [userId]
          );
          return result.rows.map(notificationPreferenceFromRow);
        },
        () => []
      );
    },
    async savePreference(preference: NotificationPreference) {
      if (!pool) {
        const index = input.preferences.findIndex(
          (item) =>
            item.userId === preference.userId &&
            item.notificationType === preference.notificationType
        );
        if (index >= 0) input.preferences[index] = preference;
        else input.preferences.push(preference);
        return;
      }

      await ignoreDbErrors(() =>
        pool.query(
          `
            insert into notification_preferences (
              id, user_id, notification_type, email_enabled, in_app_enabled,
              sms_enabled, digest_frequency, status
            )
            values ($1, $2, $3, $4, $5, $6, $7, $8)
            on conflict (user_id, notification_type)
            do update set
              email_enabled = excluded.email_enabled,
              in_app_enabled = excluded.in_app_enabled,
              sms_enabled = excluded.sms_enabled,
              digest_frequency = excluded.digest_frequency,
              status = excluded.status,
              updated_at = now()
          `,
          [
            preference.id,
            preference.userId,
            preference.notificationType,
            preference.emailEnabled,
            preference.inAppEnabled,
            preference.smsEnabled,
            preference.digestFrequency,
            preference.status,
          ]
        )
      );
    },
    async saveMany(notifications: Notification[]) {
      if (!pool) {
        for (const notification of notifications) {
          input.notifications.push(notification);
        }
        return;
      }

      await Promise.all(
        notifications.map((notification) =>
          ignoreDbErrors(() =>
            pool.query(
              `
                insert into notifications (
                  id, tenant_id, user_id, notification_type, title, body,
                  channel, template_key, subject, resource_type, resource_id,
                  scheduled_at, sent_at, status, created_at, read_at,
                  metadata_jsonb
                )
                values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
              `,
              [
                notification.id,
                notification.tenantId,
                notification.userId,
                notification.notificationType,
                notification.title,
                notification.body ?? null,
                notification.channel,
                notification.templateKey ?? null,
                notification.subject ?? null,
                notification.resourceType ?? null,
                notification.resourceId ?? null,
                notification.scheduledAt ?? null,
                notification.sentAt ?? null,
                notification.status,
                notification.createdAt,
                notification.readAt ?? null,
                notificationMetadata(notification),
              ]
            )
          )
        )
      );
    },
    async markRead(notification: Notification) {
      if (!pool) {
        const index = input.notifications.findIndex(
          (item) => item.id === notification.id
        );
        if (index >= 0) input.notifications[index] = notification;
        return;
      }

      await ignoreDbErrors(() =>
        pool.query(
          `
            update notifications
            set status = $2, read_at = $3, updated_at = now()
            where id = $1
          `,
          [notification.id, notification.status, notification.readAt ?? null]
        )
      );
    },
    async markDelivered(notification: Notification) {
      if (!pool) {
        const index = input.notifications.findIndex(
          (item) => item.id === notification.id
        );
        if (index >= 0) input.notifications[index] = notification;
        return;
      }

      await ignoreDbErrors(() =>
        pool.query(
          `
            update notifications
            set status = $2, sent_at = $3, updated_at = now()
            where id = $1
          `,
          [notification.id, notification.status, notification.sentAt ?? null]
        )
      );
    },
    async markFailed(notification: Notification) {
      if (!pool) {
        const index = input.notifications.findIndex(
          (item) => item.id === notification.id
        );
        if (index >= 0) input.notifications[index] = notification;
        return;
      }

      await ignoreDbErrors(() =>
        pool.query(
          `
            update notifications
            set status = $2, sent_at = null, updated_at = now()
            where id = $1
          `,
          [notification.id, notification.status]
        )
      );
    },
    async markRetried(notification: Notification) {
      if (!pool) {
        const index = input.notifications.findIndex(
          (item) => item.id === notification.id
        );
        if (index >= 0) input.notifications[index] = notification;
        return;
      }

      await ignoreDbErrors(() =>
        pool.query(
          `
            update notifications
            set status = $2, sent_at = null, read_at = null, updated_at = now()
            where id = $1
          `,
          [notification.id, notification.status]
        )
      );
    },
    async close() {
      await pool?.end();
    }
  };
}

export function createTaskRepo(input: {
  tasks: WorkflowTask[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listForPortfolio(portfolioId: string) {
      if (!pool) {
        return [...input.tasks]
          .filter((item) => item.portfolioId === portfolioId)
          .sort(taskSort);
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<TaskRow>(
            `
              select id, tenant_id, assigned_to_user_id, created_by_user_id,
                resource_type, resource_id, title, due_at, status, metadata_jsonb
              from tasks
              where metadata_jsonb ->> 'portfolioId' = $1
              order by due_at nulls last, created_at desc
            `,
            [portfolioId]
          );
          return result.rows.map(taskFromRow);
        },
        () => []
      );
    },
    async saveMany(tasks: WorkflowTask[]) {
      if (!pool) {
        input.tasks.push(...tasks);
        return;
      }

      await Promise.all(
        tasks.map((task) =>
          ignoreDbErrors(() =>
            pool.query(
              `
                insert into tasks (
                  id, tenant_id, assigned_to_user_id, created_by_user_id,
                  resource_type, resource_id, title, due_at, status,
                  metadata_jsonb
                )
                values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
              `,
              [
                task.id,
                task.tenantId,
                task.assignedToUserId,
                task.createdByUserId ?? null,
                task.resourceType,
                task.resourceId,
                task.title,
                task.dueAt ?? null,
                task.status,
                taskMetadata(task),
              ]
            )
          )
        )
      );
    },
    async complete(task: WorkflowTask) {
      if (!pool) {
        const index = input.tasks.findIndex((item) => item.id === task.id);
        if (index >= 0) input.tasks[index] = task;
        return;
      }

      await ignoreDbErrors(() =>
        pool.query(
          `
            update tasks
            set status = $2, metadata_jsonb = $3, updated_at = now()
            where id = $1
          `,
          [task.id, task.status, taskMetadata(task)]
        )
      );
    },
    async close() {
      await pool?.end();
    }
  };
}

export function createWorkflowRepo(input: {
  events: WorkflowEvent[];
  rules: WorkflowRule[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listEvents(tenantId: string) {
      if (!pool) {
        return [...input.events]
          .filter((item) => item.tenantId === tenantId)
          .sort((left, right) => right.occurredAt.localeCompare(left.occurredAt));
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<WorkflowEventRow>(
            `
              select id, tenant_id, workflow_key, resource_type, resource_id,
                event_type, actor_user_id, occurred_at, payload_jsonb
              from workflow_events
              where tenant_id = $1
              order by occurred_at desc
            `,
            [tenantId]
          );
          return result.rows.map(workflowEventFromRow);
        },
        () => []
      );
    },
    async listRules(tenantId: string) {
      if (!pool) {
        return input.rules.filter((item) => item.tenantId === tenantId);
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<WorkflowRuleRow>(
            `
              select id, tenant_id, rule_key, trigger_event_type,
                condition_jsonb, action_jsonb, status
              from workflow_rules
              where tenant_id = $1
              order by rule_key
            `,
            [tenantId]
          );
          return result.rows.map(workflowRuleFromRow);
        },
        () => []
      );
    },
    async saveEvents(events: WorkflowEvent[]) {
      if (!pool) {
        input.events.push(...events);
        return;
      }

      await Promise.all(
        events.map((event) =>
          ignoreDbErrors(() =>
            pool.query(
              `
                insert into workflow_events (
                  id, tenant_id, workflow_key, resource_type, resource_id,
                  event_type, actor_user_id, occurred_at, payload_jsonb
                )
                values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
              `,
              [
                event.id,
                event.tenantId,
                event.workflowKey,
                event.resourceType,
                event.resourceId,
                event.eventType,
                event.actorUserId ?? null,
                event.occurredAt,
                event.payload,
              ]
            )
          )
        )
      );
    },
    async saveRules(rules: WorkflowRule[]) {
      if (!pool) {
        for (const rule of rules) {
          const index = input.rules.findIndex(
            (item) =>
              item.tenantId === rule.tenantId && item.ruleKey === rule.ruleKey
          );
          if (index >= 0) input.rules[index] = rule;
          else input.rules.push(rule);
        }
        return;
      }

      await Promise.all(
        rules.map((rule) =>
          ignoreDbErrors(() =>
            pool.query(
              `
                insert into workflow_rules (
                  id, tenant_id, rule_key, trigger_event_type,
                  condition_jsonb, action_jsonb, status
                )
                values ($1, $2, $3, $4, $5, $6, $7)
                on conflict (tenant_id, rule_key)
                do update set
                  trigger_event_type = excluded.trigger_event_type,
                  condition_jsonb = excluded.condition_jsonb,
                  action_jsonb = excluded.action_jsonb,
                  status = excluded.status,
                  updated_at = now()
              `,
              [
                rule.id,
                rule.tenantId,
                rule.ruleKey,
                rule.triggerEventType,
                rule.condition,
                rule.action,
                rule.status,
              ]
            )
          )
        )
      );
    },
    async close() {
      await pool?.end();
    }
  };
}

export function createSecurityEventRepo(input: {
  events: SecurityEvent[];
  databaseUrl?: string;
}) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl
    ? createPool({ connectionString: databaseUrl })
    : undefined;

  return {
    async listForTenant(tenantId: string) {
      if (!pool) {
        return [...input.events]
          .filter((item) => item.tenantId === tenantId)
          .sort((left, right) => right.occurredAt.localeCompare(left.occurredAt));
      }

      return ignoreDbErrors(
        async () => {
          const result = await pool.query<SecurityEventRow>(
            `
              select id, tenant_id, actor_user_id, event_type, risk_level,
                occurred_at, ip_address, user_agent, details_jsonb,
                metadata_jsonb
              from security_events
              where tenant_id = $1
              order by occurred_at desc
            `,
            [tenantId]
          );
          return result.rows.map(securityEventFromRow);
        },
        () => []
      );
    },
    async save(event: SecurityEvent) {
      if (!pool) {
        const index = input.events.findIndex((item) => item.id === event.id);
        if (index >= 0) input.events[index] = event;
        else input.events.push(event);
        return;
      }

      await ignoreDbErrors(() =>
        pool.query(
          `
            insert into security_events (
              id, tenant_id, actor_user_id, event_type, risk_level,
              occurred_at, ip_address, user_agent, details_jsonb,
              metadata_jsonb
            )
            values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9)
            on conflict (id) do update set
              risk_level = excluded.risk_level,
              ip_address = excluded.ip_address,
              user_agent = excluded.user_agent,
              details_jsonb = excluded.details_jsonb,
              metadata_jsonb = excluded.metadata_jsonb,
              updated_at = now()
          `,
          [
            event.id,
            event.tenantId,
            event.userId ?? null,
            event.eventType,
            event.severity,
            event.occurredAt,
            event.ipAddress ?? null,
            event.userAgent ?? null,
            event.metadata,
          ]
        )
      );
    },
    async close() {
      await pool?.end();
    }
  };
}

export function createPlatformEventRepo(input: { counts: () => RuntimeCounts; databaseUrl?: string }) {
  const databaseUrl = input.databaseUrl ?? process.env.DATABASE_URL;
  const pool = databaseUrl ? createPool({ connectionString: databaseUrl }) : undefined;

  return {
    async record(event: {
      action: string;
      resourceType: string;
      resourceId?: string;
      after?: Record<string, unknown>;
    }) {
      if (!pool) return;

      await ignoreDbErrors(() =>
        pool.query(
          `
            insert into audit_events (action, resource_type, resource_id, source_type, source_system, after_jsonb)
            values ($1, $2, $3, 'api', $4, $5)
          `,
          [event.action, event.resourceType, event.resourceId ?? null, sourceSystem, event.after ?? {}]
        )
      );
    },
    async counts() {
      if (!pool) return input.counts();

      return ignoreDbErrors(async () => {
        const result = await pool.query<{ resource_type: string; count: string }>(
          `
            select resource_type, count(*)::text as count
            from audit_events
            where source_system = $1
            group by resource_type
          `,
          [sourceSystem]
        );
        const counts = input.counts();

        for (const row of result.rows) {
          counts[row.resource_type] = Number(row.count);
        }

        return counts;
      }, input.counts);
    },
    async close() {
      await pool?.end();
    }
  };
}

type NotificationRow = {
  id: string;
  tenant_id: string;
  user_id: string;
  notification_type: string;
  channel: Notification["channel"];
  template_key: string | null;
  subject: string | null;
  title: string;
  body: string | null;
  resource_type: string | null;
  resource_id: string | null;
  scheduled_at: Date | null;
  sent_at: Date | null;
  status: Notification["status"];
  created_at: Date;
  read_at: Date | null;
  metadata_jsonb: {
    recipientEmail?: string;
    recipientPhone?: string;
    recipientName?: string;
  } | null;
};

type NotificationTemplateRow = {
  id: string;
  tenant_id: string;
  key: string;
  channel: NotificationTemplate["channel"];
  subject_template: string;
  body_template: string;
  status: NotificationTemplate["status"];
};

type NotificationPreferenceRow = {
  id: string;
  user_id: string;
  notification_type: string;
  email_enabled: boolean;
  in_app_enabled: boolean;
  sms_enabled: boolean;
  digest_frequency: NotificationPreference["digestFrequency"];
  status: NotificationPreference["status"];
};

type TaskRow = {
  id: string;
  tenant_id: string | null;
  assigned_to_user_id: string;
  created_by_user_id: string | null;
  resource_type: string;
  resource_id: string;
  title: string;
  due_at: Date | null;
  status: WorkflowTask["status"];
  metadata_jsonb: {
    portfolioId?: string;
    taskType?: WorkflowTask["taskType"];
    description?: string;
    priority?: WorkflowTask["priority"];
  } | null;
};

type WorkflowEventRow = {
  id: string;
  tenant_id: string;
  workflow_key: string;
  resource_type: string;
  resource_id: string;
  event_type: string;
  actor_user_id: string | null;
  occurred_at: Date;
  payload_jsonb: Record<string, unknown>;
};

type WorkflowRuleRow = {
  id: string;
  tenant_id: string;
  rule_key: string;
  trigger_event_type: string;
  condition_jsonb: Record<string, unknown>;
  action_jsonb: Record<string, unknown>;
  status: WorkflowRule["status"];
};

type SecurityEventRow = {
  id: string;
  tenant_id: string;
  actor_user_id: string | null;
  event_type: SecurityEvent["eventType"];
  risk_level: SecurityEvent["severity"];
  occurred_at: Date;
  ip_address: string | null;
  user_agent: string | null;
  details_jsonb: Record<string, unknown>;
  metadata_jsonb: Record<string, unknown>;
};

function notificationFromRow(row: NotificationRow): Notification {
  const metadata = row.metadata_jsonb ?? {};

  return {
    id: row.id,
    tenantId: row.tenant_id,
    userId: row.user_id,
    notificationType: row.notification_type,
    channel: row.channel,
    templateKey: row.template_key ?? undefined,
    subject: row.subject ?? undefined,
    recipientEmail: metadata.recipientEmail,
    recipientPhone: metadata.recipientPhone,
    recipientName: metadata.recipientName,
    title: row.title,
    body: row.body ?? undefined,
    resourceType: row.resource_type ?? undefined,
    resourceId: row.resource_id ?? undefined,
    scheduledAt: row.scheduled_at?.toISOString(),
    sentAt: row.sent_at?.toISOString(),
    status: row.status,
    createdAt: row.created_at.toISOString(),
    readAt: row.read_at?.toISOString(),
  };
}

function notificationMetadata(notification: Notification) {
  return {
    recipientEmail: notification.recipientEmail,
    recipientPhone: notification.recipientPhone,
    recipientName: notification.recipientName,
  };
}

function notificationTemplateFromRow(
  row: NotificationTemplateRow,
): NotificationTemplate {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    key: row.key,
    channel: row.channel,
    subjectTemplate: row.subject_template,
    bodyTemplate: row.body_template,
    status: row.status,
  };
}

function workflowEventFromRow(row: WorkflowEventRow): WorkflowEvent {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    workflowKey: row.workflow_key,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
    eventType: row.event_type,
    actorUserId: row.actor_user_id ?? undefined,
    occurredAt: row.occurred_at.toISOString(),
    payload: row.payload_jsonb,
  };
}

function workflowRuleFromRow(row: WorkflowRuleRow): WorkflowRule {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    ruleKey: row.rule_key,
    triggerEventType: row.trigger_event_type,
    condition: row.condition_jsonb,
    action: row.action_jsonb,
    status: row.status,
  };
}

function securityEventFromRow(row: SecurityEventRow): SecurityEvent {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    userId: row.actor_user_id ?? undefined,
    eventType: row.event_type,
    severity: row.risk_level,
    metadata: {
      ...(row.metadata_jsonb ?? {}),
      ...(row.details_jsonb ?? {}),
    },
    occurredAt: row.occurred_at.toISOString(),
    ipAddress: row.ip_address ?? undefined,
    userAgent: row.user_agent ?? undefined,
  };
}

function taskFromRow(row: TaskRow): WorkflowTask {
  const metadata = row.metadata_jsonb ?? {};

  return {
    id: row.id,
    tenantId: row.tenant_id ?? "",
    portfolioId: metadata.portfolioId ?? "",
    assignedToUserId: row.assigned_to_user_id,
    createdByUserId: row.created_by_user_id ?? undefined,
    taskType: metadata.taskType ?? "update_profile",
    title: row.title,
    description: metadata.description,
    dueAt: row.due_at?.toISOString(),
    priority: metadata.priority ?? "normal",
    status: row.status,
    resourceType: row.resource_type,
    resourceId: row.resource_id,
  };
}

function taskMetadata(task: WorkflowTask) {
  return {
    portfolioId: task.portfolioId,
    taskType: task.taskType,
    description: task.description,
    priority: task.priority,
  };
}

function taskSort(left: WorkflowTask, right: WorkflowTask) {
  return (
    (left.dueAt ?? "9999").localeCompare(right.dueAt ?? "9999") ||
    left.title.localeCompare(right.title)
  );
}

function notificationPreferenceFromRow(
  row: NotificationPreferenceRow,
): NotificationPreference {
  return {
    id: row.id,
    userId: row.user_id,
    notificationType: row.notification_type,
    emailEnabled: row.email_enabled,
    inAppEnabled: row.in_app_enabled,
    smsEnabled: row.sms_enabled,
    digestFrequency: row.digest_frequency,
    status: row.status,
  };
}

async function ignoreDbErrors<T>(operation: () => Promise<T>, fallback?: () => T): Promise<T | undefined> {
  try {
    return await operation();
  } catch {
    return fallback?.();
  }
}
