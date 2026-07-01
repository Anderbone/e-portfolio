import { describe, expect, it } from "vitest";
import {
  allowsInAppNotification,
  applyNotificationTemplates,
  completeWorkflowTask,
  createArcpPromptNotifications,
  createDefaultNotificationTemplates,
  createDefaultWorkflowRules,
  createPatientFeedbackResendNotification,
  createReminderNotifications,
  createRoleWorklists,
  createSupervisorRelationshipNotifications,
  createTasksFromNotifications,
  createTasksFromWorkflowEvents,
  createWorklistDetail,
  createWorkflowEventsFromDeliveredNotifications,
  createWorkflowEventsFromFailedNotifications,
  createWorkflowEventsFromRetriedNotifications,
  createWorkflowEventsFromNotifications,
  deliverDueNotifications,
  fanOutNotificationChannels,
  markNotificationDeliveryFailed,
  markNotificationRead,
  retryNotificationDelivery,
  saveNotificationPreference,
} from "../service/index.js";

describe("platform worklists", () => {
  it("maps runtime workflow records into role-specific rows", () => {
    const worklists = createRoleWorklists({
      assessmentRequests: [
        {
          id: "assessment_1",
          tenantId: "tenant_1",
          portfolioId: "portfolio_1",
          traineeUserId: "trainee_1",
          assessmentTypeId: "wpba",
          requestedByUserId: "trainee_1",
          assessorName: "Dr Assessor",
          assessorEmail: "assessor@example.com",
          tokenHash: "token",
          expiresAt: new Date("2026-08-01T00:00:00Z"),
          status: "submitted",
        },
      ],
      reviewRequests: [],
      supervisorReports: [],
      msfReports: [
        {
          id: "msf_1",
          msfCycleId: "cycle_1",
          msfType: "360_feedback",
          generatedAt: new Date("2026-08-01T00:00:00.000Z"),
          responseCount: 2,
          report: { responseCount: 2 },
          releaseStatus: "released_to_trainee",
          narrativeSummary: "Two responses.",
        },
      ],
      arcpEvents: [
        {
          id: "arcp_1",
          tenantId: "tenant_1",
          portfolio: {
            id: "portfolio_1",
            tenantId: "tenant_1",
            ownerUserId: "trainee_1",
            programmeId: "programme_1",
            title: "CT1 Portfolio",
            status: "active",
            visibility: "private",
          },
          programmeId: "programme_1",
          arcpType: "annual",
          reviewDate: new Date("2026-08-01T09:00:00Z"),
          reviewPeriodStart: new Date("2025-08-01T00:00:00Z"),
          reviewPeriodEnd: new Date("2026-07-31T23:59:59Z"),
          status: "acknowledged",
          scheduledByUserId: "admin_1",
          scheduledAt: new Date("2026-07-01T10:00:00Z"),
        },
      ],
      aiSuggestions: [],
      exportJobs: [],
      importedCases: [],
      mcpInvocations: [
        {
          id: "mcp_1",
          toolId: "import_deidentified_case",
          status: "requested",
          humanApprovalRequired: true,
        },
      ],
    });

    expect(worklists.supervisor[0]).toMatchObject({
      label: "WPBA for Dr Assessor",
      status: "submitted",
    });
    expect(worklists.reviewer[0]).toMatchObject({
      label: "ARCP 2026-08-01",
      detail: "CT1 Portfolio",
    });
    expect(worklists.admin[0]).toMatchObject({
      label: "MSF report",
      status: "released_to_trainee",
    });
    expect(worklists.hospital[0]).toMatchObject({
      label: "import_deidentified_case",
      detail: "Human approval required",
    });
    expect(
      createWorklistDetail({
        worklists,
        role: "supervisor",
        rowId: "assessment_1",
      }),
    ).toMatchObject({
      label: "WPBA for Dr Assessor",
      nextAction: "Review completed WPBA and curriculum mapping.",
      fields: expect.arrayContaining([
        { label: "Resource type", value: "assessment_request" },
        { label: "Resource ID", value: "assessment_1" },
      ]),
    });
  });

  it("creates unread notifications for open ARCP prompts", () => {
    const notifications = createArcpPromptNotifications({
      tenantId: "tenant_1",
      prompts: [
        {
          id: "10000000-0000-0000-0000-000000000901",
          arcpEventId: "arcp_1",
          assignedToUserId: "trainee_1",
          title: "Update profile before ARCP",
          dueDate: "2026-09-24",
          status: "open",
        },
        {
          id: "10000000-0000-0000-0000-000000000902",
          arcpEventId: "arcp_1",
          assignedToUserId: "trainee_1",
          title: "Confirm review folders before ARCP",
          status: "complete",
        },
      ],
    });

    expect(notifications).toHaveLength(1);
    expect(notifications[0]).toMatchObject({
      tenantId: "tenant_1",
      userId: "trainee_1",
      notificationType: "arcp.profile_prompt",
      title: "Update profile before ARCP",
      status: "unread",
      resourceType: "arcp_action_item",
    });
    expect(markNotificationRead(notifications[0])).toMatchObject({
      status: "read",
      readAt: expect.any(String),
    });
    expect(
      deliverDueNotifications({
        notifications,
        at: new Date("2026-06-29T12:00:00Z"),
      })[0],
    ).toMatchObject({
      status: "sent",
      sentAt: "2026-06-29T12:00:00.000Z",
    });
    expect(
      createWorkflowEventsFromDeliveredNotifications({
        tenantId: "tenant_1",
        notifications: deliverDueNotifications({
          notifications,
          at: new Date("2026-06-29T12:00:00Z"),
        }),
      })[0],
    ).toMatchObject({
      workflowKey: "notification_delivery",
      eventType: "notification.delivered",
      resourceType: "notification",
      resourceId: notifications[0].id,
      occurredAt: "2026-06-29T12:00:00.000Z",
      payload: {
        userId: "trainee_1",
        notificationType: "arcp.profile_prompt",
        channel: "in_app",
      },
    });
    const failedNotification = markNotificationDeliveryFailed(notifications[0]);
    expect(failedNotification).toMatchObject({ status: "failed" });
    expect(
      createWorkflowEventsFromFailedNotifications({
        tenantId: "tenant_1",
        notifications: [failedNotification],
        reason: "provider rejected",
      })[0],
    ).toMatchObject({
      workflowKey: "notification_delivery",
      eventType: "notification.delivery_failed",
      resourceType: "notification",
      resourceId: notifications[0].id,
      payload: {
        reason: "provider rejected",
        channel: "in_app",
      },
    });
    expect(
      deliverDueNotifications({
        notifications: [failedNotification],
        at: new Date("2026-06-29T12:00:00Z"),
      }),
    ).toHaveLength(0);
    const retriedNotification = retryNotificationDelivery(failedNotification);
    expect(retriedNotification).toMatchObject({
      status: "pending",
      sentAt: undefined,
      readAt: undefined,
    });
    expect(
      createWorkflowEventsFromRetriedNotifications({
        tenantId: "tenant_1",
        notifications: [retriedNotification],
      })[0],
    ).toMatchObject({
      workflowKey: "notification_delivery",
      eventType: "notification.delivery_requeued",
      resourceType: "notification",
      resourceId: notifications[0].id,
      payload: {
        channel: "in_app",
      },
    });
    expect(
      deliverDueNotifications({
        notifications: [retriedNotification],
        at: new Date("2026-06-29T12:00:00Z"),
      })[0],
    ).toMatchObject({ status: "sent" });
    const digestNotification = {
      ...notifications[0],
      createdAt: "2026-06-29T08:00:00.000Z",
    };
    const dailyPreference = {
      id: "preference_1",
      userId: "trainee_1",
      notificationType: "arcp.profile_prompt",
      emailEnabled: true,
      inAppEnabled: true,
      smsEnabled: false,
      digestFrequency: "daily" as const,
      status: "active" as const,
    };
    expect(
      deliverDueNotifications({
        notifications: [digestNotification],
        preferences: [dailyPreference],
        at: new Date("2026-06-29T12:00:00Z"),
      }),
    ).toHaveLength(0);
    expect(
      deliverDueNotifications({
        notifications: [digestNotification],
        preferences: [dailyPreference],
        at: new Date("2026-06-30T09:00:00Z"),
      })[0],
    ).toMatchObject({ status: "sent" });
    expect(
      deliverDueNotifications({
        notifications: [digestNotification],
        preferences: [{
          ...dailyPreference,
          digestFrequency: "weekly",
        }],
        at: new Date("2026-07-06T09:00:00Z"),
      })[0],
    ).toMatchObject({ status: "sent" });
    expect(
      deliverDueNotifications({
        notifications: [digestNotification],
        preferences: [{
          ...dailyPreference,
          digestFrequency: "off",
        }],
        at: new Date("2026-06-30T09:00:00Z"),
      }),
    ).toHaveLength(0);
    expect(
      applyNotificationTemplates({
        notifications,
        templates: createDefaultNotificationTemplates("tenant_1"),
      })[0],
    ).toMatchObject({
      channel: "in_app",
      templateKey: "arcp.profile_prompt",
      subject: "Update profile before ARCP",
    });

    const preference = saveNotificationPreference({
      userId: "trainee_1",
      notificationType: "arcp.profile_prompt",
      emailEnabled: true,
      inAppEnabled: false,
      smsEnabled: true,
      digestFrequency: "daily",
    });
    expect(preference).toMatchObject({
      userId: "trainee_1",
      notificationType: "arcp.profile_prompt",
      emailEnabled: true,
      inAppEnabled: false,
      smsEnabled: true,
      digestFrequency: "daily",
      status: "active",
    });
    expect(
      allowsInAppNotification([preference], "arcp.profile_prompt"),
    ).toBe(false);
    expect(
      fanOutNotificationChannels({
        preferences: [preference],
        notifications,
      }).map((notification) => notification.channel),
    ).toEqual(["email", "sms"]);
  });

  it("creates patient feedback resend notifications with the refreshed link", () => {
    const notification = createPatientFeedbackResendNotification({
      tenantId: "tenant_1",
      traineeUserId: "trainee_1",
      nominationId: "nomination_1",
      raterEmail: "patient@example.com",
      feedbackUrl: "/patient-feedback/patient-token",
      expiresAt: "2026-07-29T00:00:00.000Z",
    });

    expect(notification).toMatchObject({
      tenantId: "tenant_1",
      userId: "trainee_1",
      notificationType: "patient_feedback.link_resent",
      channel: "in_app",
      recipientEmail: "patient@example.com",
      recipientName: "patient@example.com",
      title: "Patient feedback link resent",
      body: "Share /patient-feedback/patient-token with patient@example.com before 2026-07-29.",
      resourceType: "msf_rater_nomination",
      resourceId: "nomination_1",
      status: "unread",
    });
    expect(
      fanOutNotificationChannels({
        preferences: [{
          id: "preference_1",
          userId: "trainee_1",
          notificationType: "patient_feedback.link_resent",
          emailEnabled: true,
          inAppEnabled: true,
          smsEnabled: true,
          digestFrequency: "instant",
          status: "active",
        }],
        notifications: [notification],
      }).map((item) => `${item.channel}:${item.recipientEmail}`),
    ).toEqual([
      "in_app:patient@example.com",
      "email:patient@example.com",
      "sms:patient@example.com",
    ]);
  });

  it("creates reminders from open workflow state", () => {
    const notifications = createReminderNotifications({
      tenantId: "tenant_1",
      portfolioId: "10000000-0000-0000-0000-000000000005",
      traineeUserId: "trainee_1",
      adminUserId: "admin_1",
      assessmentRequests: [
        {
          id: "10000000-0000-0000-0000-000000000101",
          tenantId: "tenant_1",
          portfolioId: "portfolio_1",
          traineeUserId: "trainee_1",
          assessmentTypeId: "wpba",
          requestedByUserId: "trainee_1",
          assessorEmail: "assessor@example.com",
          tokenHash: "token",
          expiresAt: new Date("2026-09-01T00:00:00Z"),
          status: "sent",
        },
      ],
      reviewRequests: [
        {
          id: "10000000-0000-0000-0000-000000000102",
          portfolioId: "portfolio_1",
          reviewType: "esr",
          requestedByUserId: "trainee_1",
          reviewerUserId: "supervisor_1",
          status: "sent",
        },
      ],
      msfReports: [],
      certificationRecords: [
        {
          id: "10000000-0000-0000-0000-000000000103",
          portfolioId: "portfolio_1",
          certificateName: "Basic Life Support",
          expiresOn: "2027-01-15",
          verificationStatus: "verified",
        },
      ],
      arcpEvents: [
        {
          id: "10000000-0000-0000-0000-000000000104",
          tenantId: "tenant_1",
          portfolio: {
            id: "portfolio_1",
            tenantId: "tenant_1",
            ownerUserId: "trainee_1",
            programmeId: "programme_1",
            title: "CT1 Portfolio",
            status: "active",
            visibility: "private",
          },
          programmeId: "programme_1",
          arcpType: "annual",
          reviewDate: new Date("2026-10-01T09:00:00Z"),
          reviewPeriodStart: new Date("2025-10-01T00:00:00Z"),
          reviewPeriodEnd: new Date("2026-09-30T23:59:59Z"),
          status: "scheduled",
          scheduledByUserId: "admin_1",
          scheduledAt: new Date("2026-07-01T10:00:00Z"),
        },
      ],
      arcpPrompts: [
        {
          id: "10000000-0000-0000-0000-000000000105",
          arcpEventId: "10000000-0000-0000-0000-000000000104",
          assignedToUserId: "trainee_1",
          title: "Update profile before ARCP",
          status: "open",
        },
      ],
      at: new Date("2026-06-29T00:00:00Z"),
    });

    expect(notifications.map((item) => item.notificationType)).toEqual(
      expect.arrayContaining([
        "assessment.reminder",
        "supervision.report_due",
        "certificate.expiry",
        "msf.response_reminder",
        "arcp.scheduled",
        "arcp.blocker_escalation",
        "arcp.profile_prompt",
      ]),
    );
    expect(notifications).toContainEqual(
      expect.objectContaining({
        userId: "admin_1",
        notificationType: "arcp.blocker_escalation",
        title: "ARCP blockers remain",
        resourceType: "arcp_event",
        resourceId: "10000000-0000-0000-0000-000000000104",
      }),
    );
  });

  it("creates and completes workflow tasks from unread reminders", () => {
    const notification = {
      id: "notification_1",
      tenantId: "tenant_1",
      userId: "trainee_1",
      notificationType: "assessment.reminder",
      channel: "in_app" as const,
      title: "Assessment request still open",
      body: "Assessor response due by 2026-09-01.",
      resourceType: "assessment_request",
      resourceId: "10000000-0000-0000-0000-000000000101",
      status: "unread" as const,
      createdAt: "2026-06-29T00:00:00.000Z",
    };
    const events = createWorkflowEventsFromNotifications({
      tenantId: "tenant_1",
      actorUserId: "trainee_1",
      notifications: [notification],
    });
    const rules = createDefaultWorkflowRules("tenant_1");
    const tasks = createTasksFromWorkflowEvents({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      createdByUserId: "trainee_1",
      events,
      rules,
    });

    expect(events[0]).toMatchObject({
      workflowKey: "notification_task",
      eventType: "notification.assessment.reminder",
      actorUserId: "trainee_1",
    });
    expect(rules).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          triggerEventType: "notification.assessment.reminder",
          action: { action: "create_task" },
          status: "active",
        }),
      ]),
    );
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toMatchObject({
      portfolioId: "portfolio_1",
      assignedToUserId: "trainee_1",
      createdByUserId: "trainee_1",
      taskType: "complete_assessment",
      title: "Assessment request still open",
      status: "open",
    });
    expect(completeWorkflowTask(tasks[0])).toMatchObject({ status: "done" });
    expect(() => completeWorkflowTask({ ...tasks[0], status: "done" })).toThrow(
      "Only open tasks can be completed.",
    );
    expect(
      createTasksFromNotifications({
        tenantId: "tenant_1",
        portfolioId: "portfolio_1",
        createdByUserId: "trainee_1",
        notifications: [notification],
      }),
    ).toHaveLength(1);
  });

  it("creates supervisor nomination notifications and an acceptance task", () => {
    const notifications = createSupervisorRelationshipNotifications({
      tenantId: "tenant_1",
      traineeUserId: "trainee_1",
      relationship: {
        id: "relationship_1",
        portfolioId: "portfolio_1",
        traineeUserId: "trainee_1",
        supervisorUserId: "supervisor_1",
        supervisorRole: "clinical_supervisor",
        startsOn: "2026-07-01",
        status: "nominated",
      },
    });
    const events = createWorkflowEventsFromNotifications({
      tenantId: "tenant_1",
      actorUserId: "trainee_1",
      notifications,
    });
    const tasks = createTasksFromWorkflowEvents({
      tenantId: "tenant_1",
      portfolioId: "portfolio_1",
      createdByUserId: "trainee_1",
      events,
      rules: createDefaultWorkflowRules("tenant_1"),
    });

    expect(notifications).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          userId: "supervisor_1",
          notificationType: "supervisor.nomination",
          resourceType: "supervisor_relationship",
          resourceId: "relationship_1",
          status: "unread",
        }),
        expect.objectContaining({
          userId: "trainee_1",
          notificationType: "supervisor.nomination_created",
          resourceType: "supervisor_relationship",
          resourceId: "relationship_1",
        }),
      ]),
    );
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      eventType: "notification.supervisor.nomination",
      resourceType: "supervisor_relationship",
      resourceId: "relationship_1",
    });
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toMatchObject({
      assignedToUserId: "supervisor_1",
      taskType: "review_pdp",
      title: "Supervisor nomination pending",
      resourceType: "supervisor_relationship",
      resourceId: "relationship_1",
      status: "open",
    });
  });
});
