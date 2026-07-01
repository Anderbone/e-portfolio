export type OpenApiRoute = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  summary: string;
};

export const openApiRoutes: OpenApiRoute[] = [
  { method: "GET", path: "/api/v1/health", summary: "API health check" },
  {
    method: "GET",
    path: "/api/v1/portfolios",
    summary: "List visible portfolios",
  },
  {
    method: "GET",
    path: "/api/v1/portfolio-types",
    summary: "List portfolio types and versions",
  },
  {
    method: "GET",
    path: "/api/v1/activity-templates",
    summary: "List activity templates, versions, and visibility rules",
  },
  {
    method: "POST",
    path: "/api/v1/activity-templates/structured-reflection",
    summary: "Publish a structured reflection activity template",
  },
  {
    method: "POST",
    path: "/api/v1/portfolio-types/psychiatry-trainee-review-layout",
    summary: "Publish a psychiatry trainee review layout version",
  },
  {
    method: "GET",
    path: "/api/v1/identity/governance",
    summary: "Read identity and access governance state",
  },
  {
    method: "GET",
    path: "/api/v1/organisations/governance",
    summary: "Read organisation governance state",
  },
  {
    method: "POST",
    path: "/api/v1/organisations/memberships/auditor",
    summary: "Add an auditor organisation membership",
  },
  {
    method: "POST",
    path: "/api/v1/organisations/memberships/:membershipId/end",
    summary: "End an organisation membership",
  },
  {
    method: "POST",
    path: "/api/v1/organisations/training-sites/simulation-centre",
    summary: "Create a simulation centre training site",
  },
  {
    method: "POST",
    path: "/api/v1/organisations/departments/liaison-psychiatry",
    summary: "Create a liaison psychiatry department",
  },
  {
    method: "POST",
    path: "/api/v1/organisations/placements/community-capacity",
    summary: "Create community placement capacity",
  },
  {
    method: "GET",
    path: "/api/v1/identity/permission-audit",
    summary: "Read derived identity permission audit drill-downs",
  },
  {
    method: "POST",
    path: "/api/v1/identity/role-bindings/auditor",
    summary: "Grant tenant-scoped auditor role binding",
  },
  {
    method: "POST",
    path: "/api/v1/identity/cohort-memberships/trainee",
    summary: "Add trainee to the active cohort",
  },
  {
    method: "POST",
    path: "/api/v1/identity/cohort-memberships/:membershipId/leave",
    summary: "End a cohort membership",
  },
  {
    method: "POST",
    path: "/api/v1/identity/delegations",
    summary: "Create an identity delegation",
  },
  {
    method: "POST",
    path: "/api/v1/identity/delegations/:delegationId/revoke",
    summary: "Revoke an identity delegation",
  },
  {
    method: "POST",
    path: "/api/v1/identity/support-access-sessions",
    summary: "Request a support access session",
  },
  {
    method: "POST",
    path: "/api/v1/identity/support-access-sessions/:sessionId/approve",
    summary: "Approve a support access session",
  },
  {
    method: "POST",
    path: "/api/v1/identity/support-access-sessions/:sessionId/revoke",
    summary: "Revoke a support access session",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id",
    summary: "Read a portfolio",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/career-history",
    summary: "List portfolio career history entries",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/settings",
    summary: "Read portfolio settings",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/settings/strict-submission",
    summary: "Enable strict portfolio submission settings",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/career-history/training-post",
    summary: "Create a verified training-post career entry",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/folder-review-setup",
    summary: "List portfolio training stages, folders, and review periods",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/folder-review-setup/liaison-placement",
    summary: "Create a liaison placement folder and review period",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/activities",
    summary: "List portfolio activities",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/activities",
    summary: "Create portfolio activity",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/coverage-snapshots",
    summary: "List portfolio coverage snapshots",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/coverage-snapshots",
    summary: "Generate portfolio coverage snapshot",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/requirement-progress-snapshots",
    summary: "List requirement progress snapshots",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/requirement-progress-snapshots",
    summary: "Generate requirement progress snapshot",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/activities/:activityId/revisions",
    summary: "List activity revision history",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/activities/:activityId/admin-correction",
    summary: "Record an activity admin correction revision",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/activities/:activityId/curriculum-mappings",
    summary: "List activity curriculum mappings",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/activities/:activityId/curriculum-mappings",
    summary: "Create or update an activity curriculum mapping",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/pdp/:pdpItemId/curriculum-mappings",
    summary: "List PDP curriculum mappings",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/pdp/:pdpItemId/curriculum-mappings",
    summary: "Create or update a PDP curriculum mapping",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/form-submissions/:formSubmissionId/curriculum-mappings",
    summary: "List form submission curriculum mappings",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/form-submissions/:formSubmissionId/curriculum-mappings",
    summary: "Create or update a form submission curriculum mapping",
  },
  {
    method: "POST",
    path: "/api/v1/assessment-requests",
    summary: "Create assessment request",
  },
  {
    method: "POST",
    path: "/api/v1/assessment-requests/:id/submit",
    summary: "Submit assessment",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/review-requests",
    summary: "Request review",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/supervisor-reports",
    summary: "Submit supervisor report",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/msf/release",
    summary: "Release MSF report",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/patient-feedback/reports",
    summary: "List released patient feedback reports",
  },
  {
    method: "GET",
    path: "/api/v1/portfolios/:id/patient-feedback/invitations",
    summary: "List outstanding patient feedback invitations",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/patient-feedback/invitations",
    summary: "Add one invitation to an open patient feedback cycle",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/patient-feedback/invite",
    summary: "Create patient feedback token invitations for entered contacts",
  },
  {
    method: "POST",
    path: "/api/v1/patient-feedback/:token/submit",
    summary: "Submit patient feedback with external token",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/patient-feedback/cancel",
    summary: "Cancel open patient feedback invitations",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/patient-feedback/nominations/:nominationId/contact",
    summary: "Update one outstanding patient feedback invitation contact",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/patient-feedback/nominations/:nominationId/cancel",
    summary: "Cancel one outstanding patient feedback invitation",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/patient-feedback/nominations/:nominationId/resend",
    summary: "Resend patient feedback token invitation and create recipient-routed notifications",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/patient-feedback/release",
    summary: "Release patient feedback report",
  },
  {
    method: "POST",
    path: "/api/v1/portfolios/:id/arcp/acknowledge",
    summary: "Acknowledge ARCP",
  },
  { method: "GET", path: "/api/v1/arcp/events", summary: "List ARCP events" },
  {
    method: "POST",
    path: "/api/v1/arcp/events",
    summary: "Schedule ARCP event",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/reviewer-assignments",
    summary: "List ARCP reviewer assignments",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/reviewer-assignments",
    summary: "Assign ARCP reviewer",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/access-windows",
    summary: "List ARCP access windows",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/access-windows",
    summary: "Grant ARCP access window",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/access-windows/:windowId/revoke",
    summary: "Revoke ARCP access window",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/preparation-checks",
    summary: "List ARCP preparation checks",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/preparation-checks",
    summary: "Generate ARCP preparation checks",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/profile-prompts",
    summary: "List ARCP profile update prompts",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/profile-prompts",
    summary: "Create ARCP profile update prompts",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/profile-prompts/:promptId/complete",
    summary: "Complete ARCP profile update prompt",
  },
  {
    method: "GET",
    path: "/api/v1/notifications",
    summary: "List in-app notifications",
  },
  {
    method: "GET",
    path: "/api/v1/notification-preferences",
    summary: "List notification preferences",
  },
  {
    method: "GET",
    path: "/api/v1/notification-templates",
    summary: "List notification templates",
  },
  {
    method: "POST",
    path: "/api/v1/notification-preferences",
    summary: "Update notification preference",
  },
  {
    method: "POST",
    path: "/api/v1/notifications/arcp-prompts",
    summary: "Create ARCP prompt notifications",
  },
  {
    method: "POST",
    path: "/api/v1/notifications/reminders",
    summary: "Generate due reminder notifications",
  },
  {
    method: "POST",
    path: "/api/v1/notifications/deliver",
    summary: "Deliver due notifications",
  },
  {
    method: "POST",
    path: "/api/v1/notifications/:notificationId/fail",
    summary: "Mark notification delivery failed",
  },
  {
    method: "POST",
    path: "/api/v1/notifications/:notificationId/retry",
    summary: "Requeue failed notification delivery",
  },
  {
    method: "POST",
    path: "/api/v1/notifications/:notificationId/read",
    summary: "Mark notification read",
  },
  {
    method: "GET",
    path: "/api/v1/tasks",
    summary: "List workflow tasks",
  },
  {
    method: "POST",
    path: "/api/v1/tasks/reminders",
    summary: "Create tasks from reminders",
  },
  {
    method: "POST",
    path: "/api/v1/tasks/:taskId/complete",
    summary: "Complete workflow task",
  },
  {
    method: "GET",
    path: "/api/v1/workflow/events",
    summary: "List workflow events",
  },
  {
    method: "GET",
    path: "/api/v1/workflow/rules",
    summary: "List workflow rules",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/readiness",
    summary: "Read ARCP readiness dashboard",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/evidence-package",
    summary: "Read ARCP evidence package",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/outcome-form",
    summary: "Read ARCP outcome form",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/outcome-form/submit",
    summary: "Submit ARCP outcome form",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/outcome-form/sign",
    summary: "Sign ARCP outcome form",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/outcome-form/release",
    summary: "Release ARCP outcome form",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/reviewer-notes",
    summary: "List ARCP reviewer notes",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/reviewer-notes",
    summary: "Create ARCP reviewer note",
  },
  { method: "GET", path: "/api/v1/arcp/appeals", summary: "List ARCP appeals" },
  {
    method: "POST",
    path: "/api/v1/arcp/appeals",
    summary: "Create ARCP appeal",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/appeals/:appealId/resolve",
    summary: "Resolve ARCP appeal",
  },
  {
    method: "GET",
    path: "/api/v1/arcp/action-items",
    summary: "List ARCP action items",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/action-items",
    summary: "Create ARCP action item",
  },
  {
    method: "POST",
    path: "/api/v1/arcp/action-items/:actionItemId/complete",
    summary: "Complete ARCP action item",
  },
  {
    method: "POST",
    path: "/api/v1/ai/suggestions",
    summary: "Create AI suggestion",
  },
  {
    method: "PATCH",
    path: "/api/v1/ai/suggestions/:id",
    summary: "Review AI suggestion",
  },
  { method: "POST", path: "/api/v1/exports", summary: "Request export" },
  {
    method: "POST",
    path: "/api/v1/hospital/case-transfers/import",
    summary: "Import case transfer",
  },
  {
    method: "POST",
    path: "/api/v1/mcp/invocations",
    summary: "Invoke MCP tool",
  },
  {
    method: "GET",
    path: "/api/v1/runtime-state",
    summary: "Runtime smoke state",
  },
];
