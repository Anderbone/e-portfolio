#!/usr/bin/env node

import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const require = createRequire(import.meta.url);
const { chromium } = require("../app/web/node_modules/playwright");
delete process.env.DATABASE_URL;
const { app } = await import(
  new URL("../app/api/dist/app/api/src/index.js", import.meta.url)
);
const port = Number(
  process.env.WEB_SMOKE_PORT ?? 4300 + Math.floor(Math.random() * 500),
);
const baseUrl = `http://127.0.0.1:${port}`;
let evidenceCreateRequests = 0;
let evidenceCreateSummary = "";
let evidenceCreateOccurredOn = "";
let evidenceCreateSourceType = "";
let patientFeedbackInviteEmail = "";
let patientFeedbackInvitePhone = "";
let patientFeedbackSubmitComment = "";
const server = spawn(
  "pnpm",
  [
    "exec",
    "vite",
    "--host",
    "127.0.0.1",
    "--port",
    String(port),
    "--strictPort",
  ],
  { cwd: "app/web", stdio: ["ignore", "pipe", "pipe"] },
);

try {
  await waitForServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  await page.route("**/api/v1/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (
      request.method() === "POST" &&
      url.pathname === "/api/v1/portfolios/demo/activities"
    ) {
      evidenceCreateRequests += 1;
      const body = JSON.parse(request.postData() ?? "{}");
      evidenceCreateSummary = body.summary ?? "";
      evidenceCreateOccurredOn = body.occurredOn ?? "";
      evidenceCreateSourceType = body.sourceType ?? "";
    }
    if (
      request.method() === "POST" &&
      url.pathname === "/api/v1/portfolios/demo/patient-feedback/invite"
    ) {
      const body = JSON.parse(request.postData() ?? "{}");
      patientFeedbackInviteEmail = body.contacts?.[0]?.email ?? "";
      patientFeedbackInvitePhone = body.contacts?.[0]?.phone ?? "";
    }
    if (
      request.method() === "POST" &&
      url.pathname.startsWith("/api/v1/patient-feedback/")
    ) {
      patientFeedbackSubmitComment =
        JSON.parse(request.postData() ?? "{}").comment ?? "";
    }
    const response = await app.request(`${url.pathname}${url.search}`, {
      method: request.method(),
      headers: request.headers(),
      body: request.postData() ?? undefined,
    });

    await route.fulfill({
      status: response.status,
      headers: Object.fromEntries(response.headers),
      body: await response.text(),
    });
  });

  await page.goto(`${baseUrl}/app/demo-guide`);
  await page
    .getByTestId("demo-guide-page")
    .getByRole("heading", { name: "Demo guide" })
    .waitFor();
  await page.locator(".topline").getByText("Demo guide").first().waitFor();
  await page.getByTestId("coverage-status").getByText("Review start").waitFor();
  const skipLink = page.getByRole("link", { name: "Skip to workspace" });
  if ((await skipLink.getAttribute("href")) !== "#workspace") {
    throw new Error("App shell skip link should point to #workspace.");
  }
  if ((await page.locator("#workspace").getAttribute("tabindex")) !== "-1") {
    throw new Error("Workspace skip target should be programmatically focusable.");
  }
  await page.locator(".sidebar a.nav-primary").getByText("Demo guide").waitFor();
  await page.getByRole("button", { name: "Reset demo state" }).click();
  await page
    .getByTestId("demo-reset-status")
    .getByText("Demo state reset. Open a page to reload fresh data.")
    .waitFor();
  await page.getByRole("button", { name: "Populate review state" }).waitFor();
  await page
    .getByTestId("demo-populate-status")
    .getByText("Demo review state ready")
    .waitFor();
  const primaryNavLinks = page.locator(".sidebar nav a");
  if ((await primaryNavLinks.count()) !== 7) {
    throw new Error("Primary navigation should expose seven hub links.");
  }
  for (const label of [
    "Demo guide",
    "Trainee portfolio",
    "Supervisor workspace",
    "ARCP workspace",
    "Admin workspace",
    "Reporting",
    "Integrations",
  ]) {
    await page.locator(".sidebar").getByText(label, { exact: true }).waitFor();
  }
  for (const label of [
    "Open trainee portfolio",
    "Open supervisor workspace",
    "Open arcp workspace",
    "Open admin workspace",
    "Open reporting",
    "Open integrations",
  ]) {
    await page
      .getByTestId("demo-guide-step-list")
      .getByRole("link", { name: label })
      .waitFor();
  }
  await page.getByText("doc/plan/STATE.md").waitFor();
  await page.getByText("doc/plan/REVIEW_FEEDBACK.md").waitFor();
  if (await page.getByText("421-demo-review-guide-page").count()) {
    throw new Error("Demo Guide build status should not show a stale slice id.");
  }
  await page.goto(`${baseUrl}/app/reporting`);
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Reporting")
    .waitFor();
  for (const label of [
    "Assessor dashboard",
    "Programme director",
    "College governance",
    "WPBA counts",
    "Coverage snapshots",
    "Certificate expiry",
    "Missing supervision feedback",
    "Dashboard snapshots",
    "Notification operations",
    "Workflow operations",
    "AI oversight",
    "Auditor dashboard",
    "Revalidation dashboard",
    "Data access audit",
  ]) {
    await page
      .getByTestId("reporting-hub-page")
      .getByRole("link", { name: label })
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/evidence/new`);
  await page
    .getByTestId("evidence-api-status")
    .getByText("Evidence API ready")
    .waitFor();
  await page
    .locator(".topline")
    .getByText("Trainee portfolio")
    .first()
    .waitFor();
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Trainee portfolio")
    .waitFor();
  for (const label of [
    "Curriculum",
    "Portfolio coverage",
    "Review periods",
    "Career history",
    "Folder review setup",
    "Portfolio settings",
    "PDP mappings",
    "Form mappings",
    "MSF detail",
    "ARCP outcome",
    "Training time",
    "Activity revisions",
    "Activity AI check",
    "Suggested mappings",
  ]) {
    await page
      .getByTestId("trainee-portfolio-setup-links")
      .getByRole("link", { name: label })
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/curriculum`);
  await page
    .getByTestId("portfolio-curriculum-dashboard")
    .getByText("Portfolio curriculum")
    .waitFor();
  await page
    .getByTestId("portfolio-curriculum-dashboard")
    .locator("li", { hasText: "Mapped curriculum nodes" })
    .first()
    .getByText(/\d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/curriculum-coverage`);
  await page
    .getByTestId("curriculum-coverage-dashboard")
    .getByText("Curriculum coverage")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/reviews`);
  await page
    .getByTestId("portfolio-reviews-dashboard")
    .getByText("Portfolio reviews")
    .waitFor();
  await page
    .getByTestId("portfolio-reviews-dashboard")
    .locator("li", { hasText: "Review periods" })
    .first()
    .getByText(/[1-9]\d*/)
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/operations`);
  await page
    .getByTestId("admin-operations-dashboard")
    .getByText("Admin operations")
    .waitFor();
  for (const label of [
    "Portfolio types",
    "Activity templates",
    "Migration",
    "Retention",
    "Archive jobs",
    "Exam results",
    "Mandatory evidence",
    "AI policy",
    "AI usage",
    "Prompt versions",
    "Admin notifications",
    "Notification templates",
    "Form templates",
    "Frameworks",
  ]) {
    await page
      .getByTestId("admin-operations-dashboard")
      .getByRole("link", { name: label })
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/admin/templates`);
  await page
    .getByTestId("admin-form-templates-dashboard")
    .getByText("Form templates")
    .waitFor();
  await page
    .getByTestId("admin-form-templates-dashboard")
    .locator("li", { hasText: "Templates" })
    .first()
    .getByText(/[1-9]\d*/)
    .waitFor();
  await page
    .getByTestId("admin-form-template-list")
    .locator("li", { hasText: "Case Based Discussion" })
    .first()
    .getByText("Case Based Discussion · WPBA · Active")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/frameworks`);
  await page
    .getByTestId("admin-frameworks-dashboard")
    .getByText("Frameworks")
    .waitFor();
  await page
    .getByTestId("admin-frameworks-dashboard")
    .locator("li", { hasText: "Requirement sets" })
    .first()
    .getByText(/[1-9]\d*/)
    .waitFor();
  await page
    .getByTestId("admin-framework-list")
    .locator("li", { hasText: "CT1 annual review requirements" })
    .first()
    .getByText("CT1 annual review requirements · Active")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/activity-templates`);
  await page
    .getByTestId("activity-templates-dashboard")
    .getByRole("heading", { name: "Activity templates" })
    .waitFor();
  await page
    .locator(".topline")
    .getByText("Admin workspace")
    .first()
    .waitFor();
  await page.getByTestId("coverage-status").getByText("Operations").waitFor();
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Admin workspace")
    .waitFor();
  await page
    .getByTestId("activity-template-list")
    .locator("li", { hasText: "Case Log" })
    .first()
    .getByText("Case Log · Case log · Active")
    .waitFor();
  await page
    .getByTestId("activity-template-version-list")
    .locator("li", { hasText: "2026 case log" })
    .first()
    .getByText("2026 case log · Published")
    .waitFor();
  await page
    .getByTestId("activity-template-visibility-list")
    .locator("li", { hasText: "Trainee" })
    .first()
    .getByText("Trainee · Create · Active")
    .waitFor();
  await page
    .getByRole("button", { name: "Publish structured reflection template" })
    .click();
  await page
    .getByTestId("activity-templates-api-status")
    .getByText("Structured reflection template published")
    .waitFor();
  await page
    .getByTestId("activity-template-list")
    .locator("li", { hasText: "Structured Reflection" })
    .first()
    .getByText("Structured Reflection · Reflection · Active")
    .waitFor();
  await page
    .getByTestId("activity-template-version-list")
    .locator("li", { hasText: "2027 structured reflection" })
    .first()
    .getByText("2027 structured reflection · Published")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Publish structured reflection template" })
      .isDisabled())
  ) {
    throw new Error("Structured reflection template button should disable after publish.");
  }
  await page.goto(`${baseUrl}/app/admin/portfolio-types`);
  await page
    .getByTestId("portfolio-types-dashboard")
    .getByRole("heading", { name: "Portfolio types" })
    .waitFor();
  await page
    .getByTestId("portfolio-type-list")
    .locator("li", { hasText: "Psychiatry Trainee" })
    .first()
    .getByText("Psychiatry Trainee · Trainee · Active")
    .waitFor();
  await page
    .getByTestId("portfolio-type-version-list")
    .locator("li", { hasText: "2026 default layout" })
    .first()
    .getByText("2026 default layout · Published")
    .waitFor();
  await page
    .getByRole("button", { name: "Publish review layout version" })
    .click();
  await page
    .getByTestId("portfolio-types-api-status")
    .getByText("Portfolio type review layout published")
    .waitFor();
  await page
    .getByTestId("portfolio-type-version-list")
    .locator("li", { hasText: "2027 review layout" })
    .first()
    .getByText("2027 review layout · Published")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Publish review layout version" })
      .isDisabled())
  ) {
    throw new Error("Portfolio type review layout button should disable after publish.");
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/settings`);
  await page
    .getByTestId("portfolio-settings-dashboard")
    .getByText("Portfolio settings")
    .waitFor();
  await page
    .getByTestId("portfolio-settings-list")
    .locator("li", { hasText: "External assessors" })
    .first()
    .getByText("External assessors · Enabled")
    .waitFor();
  await page
    .getByTestId("portfolio-settings-list")
    .locator("li", { hasText: "AI redaction before submit" })
    .first()
    .getByText("AI redaction before submit · Optional")
    .waitFor();
  await page
    .getByRole("button", { name: "Enable strict submission settings" })
    .click();
  await page
    .getByTestId("portfolio-settings-api-status")
    .getByText("Strict portfolio settings enabled")
    .waitFor();
  await page
    .getByTestId("portfolio-settings-list")
    .locator("li", { hasText: "External assessors" })
    .first()
    .getByText("External assessors · Disabled")
    .waitFor();
  await page
    .getByTestId("portfolio-settings-list")
    .locator("li", { hasText: "AI redaction before submit" })
    .first()
    .getByText("AI redaction before submit · Required")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Enable strict submission settings" })
      .isDisabled())
  ) {
    throw new Error("Strict portfolio settings button should disable after update.");
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/career-history`);
  await page
    .getByTestId("career-history-dashboard")
    .getByText("Career history")
    .waitFor();
  for (const label of [
    "Career entries",
    "Active entries",
    "Training posts",
    "Verified entries",
  ]) {
    await page
      .getByTestId("career-history-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("career-history-list")
    .locator("li", { hasText: "CT1 general adult psychiatry post" })
    .first()
    .getByText("CT1 general adult psychiatry post · Training post · Active")
    .waitFor();
  await page.getByRole("button", { name: "Create liaison training post" }).click();
  await page
    .getByTestId("career-history-api-status")
    .getByText("Career training post created")
    .waitFor();
  await page
    .getByTestId("career-history-list")
    .locator("li", { hasText: "CT1 liaison psychiatry training post" })
    .first()
    .getByText("CT1 liaison psychiatry training post · Training post · Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create liaison training post" })
      .isDisabled())
  ) {
    throw new Error("Career training post button should disable after create.");
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/folder-review-setup`);
  await page
    .getByTestId("folder-review-setup-dashboard")
    .getByText("Folder review setup")
    .waitFor();
  for (const label of [
    "Training stages",
    "Active stages",
    "Portfolio folders",
    "Placement folders",
    "Review periods",
    "Open review periods",
  ]) {
    await page
      .getByTestId("folder-review-setup-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("training-stage-list")
    .locator("li", { hasText: "CT1" })
    .first()
    .getByText("CT1 · Core Training Year 1 · Active")
    .waitFor();
  await page
    .getByTestId("portfolio-folder-list")
    .locator("li", { hasText: "General adult psychiatry placement folder" })
    .first()
    .getByText("General adult psychiatry placement folder · Placement · Active")
    .waitFor();
  await page
    .getByTestId("review-period-list")
    .locator("li", { hasText: "General adult placement review" })
    .first()
    .getByText("General adult placement review · Placement · Open")
    .waitFor();
  await page
    .getByRole("button", { name: "Create liaison placement review setup" })
    .click();
  await page
    .getByTestId("folder-review-setup-api-status")
    .getByText("Liaison folder review setup created")
    .waitFor();
  await page
    .getByTestId("portfolio-folder-list")
    .locator("li", { hasText: "Liaison psychiatry placement folder" })
    .first()
    .getByText("Liaison psychiatry placement folder · Placement · Active")
    .waitFor();
  await page
    .getByTestId("review-period-list")
    .locator("li", { hasText: "Liaison placement review" })
    .first()
    .getByText("Liaison placement review · Placement · Open")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create liaison placement review setup" })
      .isDisabled())
  ) {
    throw new Error(
      "Liaison placement review setup button should disable after create.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/evidence/new`);
  await page
    .getByTestId("evidence-api-status")
    .getByText("Evidence API ready")
    .waitFor();
  await page.getByLabel("Title").fill("");
  if (
    !(await page.getByRole("button", { name: "Submit activity" }).isDisabled())
  ) {
    throw new Error(
      "Evidence submit button should disable with a blank title.",
    );
  }
  await page.getByText("Evidence title is required.").waitFor();
  await page.getByLabel("Title").fill("  Smoke test case log  ");
  await page
    .getByLabel("Summary")
    .fill("  De-identified smoke test evidence.  ");
  await page.getByLabel("Encounter date").fill("2026-06-18");
  await page.getByLabel("Clinical setting").fill("Outpatient clinic");
  await page.getByLabel("Case date precision").selectOption("day");
  await page.getByLabel("Specialty").fill("General adult psychiatry");
  await page.getByLabel("Patient age band").fill("18-25");
  await page.getByLabel("Diagnosis category").fill("Mood disorder");
  await page.getByLabel("Procedure category").fill("Risk assessment");
  await page.getByLabel("Trainee role").selectOption("supervised_primary");
  await page.getByRole("button", { name: "Submit activity" }).click();
  await page
    .getByTestId("evidence-api-status")
    .getByText("Evidence saved through API")
    .waitFor();
  await page.getByText("Smoke test case log").waitFor();
  await page
    .getByTestId("coverage-status")
    .getByText("Mapped submitted activities 1")
    .waitFor();
  await page.getByLabel("Timeline type filter").selectOption("case_log");
  await page
    .getByLabel("Timeline visibility filter")
    .selectOption("supervisor_visible");
  await page.getByLabel("Timeline status filter").selectOption("submitted");
  await page.getByLabel("Timeline curriculum filter").selectOption("hlo1");
  await page.getByLabel("Timeline tag or folder filter").fill("case_log");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Curriculum HLO 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText(
      "Context Outpatient Clinic · General Adult Psychiatry · 18-25 · Mood Disorder · Risk Assessment · Supervised Primary",
    )
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Date 2026-06-18")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByRole("button", { name: "Attest case log" })
    .click();
  await page
    .getByTestId("evidence-api-status")
    .getByText("Case log attested")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Safety Supervisor attestation Approved")
    .waitFor();
  await page.getByLabel("Timeline tag or folder filter").fill("no_match_tag");
  await page.getByTestId("activity-empty-state").waitFor();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Tags Case log")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/activities/revisions`);
  await page
    .getByTestId("activity-revision-subject")
    .getByText("Smoke test case log")
    .waitFor();
  await page
    .getByTestId("activity-revision-subject")
    .getByText(/Case log · Submitted · Redaction [A-Za-z ]+ · Revisions 0/)
    .waitFor();
  await page
    .getByRole("button", { name: "Record activity correction" })
    .click();
  await page
    .getByTestId("activity-revision-status")
    .getByText("Activity correction recorded")
    .waitFor();
  await page
    .getByTestId("activity-revision-list")
    .locator("li", { hasText: "Admin Correction #1" })
    .first()
    .getByText("Runtime smoke admin correction")
    .waitFor();
  await page
    .getByTestId("activity-revision-list")
    .locator("li", { hasText: "Admin Correction #1" })
    .first()
    .getByText("Changed by Admin 1")
    .waitFor();
  await page
    .getByTestId("activity-revision-list")
    .locator("li", { hasText: "Admin Correction #1" })
    .first()
    .getByText("After Smoke test case log · Admin corrected de-identified case note.")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Record activity correction" })
      .isDisabled())
  ) {
    throw new Error(
      "Activity revision correction button should disable after a revision exists.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/evidence/new`);
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Revisions 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Latest revision Admin Correction #1")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/activities/mappings`);
  await page
    .getByTestId("activity-mapping-row-subject")
    .getByText("Smoke test case log")
    .waitFor();
  await page
    .getByRole("button", { name: "Add activity curriculum mapping" })
    .click();
  await page
    .getByTestId("activity-mapping-row-status")
    .getByText("Curriculum mapping saved")
    .waitFor();
  await page
    .getByTestId("activity-mapping-row-list")
    .locator("li", { hasText: "HLO 2 · Verified" })
    .first()
    .getByText("Source Supervisor · Confidence 95")
    .waitFor();
  await page
    .getByTestId("activity-mapping-row-list")
    .locator("li", { hasText: "HLO 2 · Verified" })
    .first()
    .getByText("Curriculum version")
    .waitFor();
  await page
    .getByTestId("activity-mapping-row-list")
    .locator("li", { hasText: "HLO 2 · Verified" })
    .first()
    .getByText("Mapped by Trainee 1")
    .waitFor();
  await page
    .getByTestId("activity-mapping-row-list")
    .locator("li", { hasText: "HLO 2 · Verified" })
    .first()
    .getByText("Runtime verified mapping.")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Add activity curriculum mapping" })
      .isDisabled())
  ) {
    throw new Error(
      "Activity curriculum mapping button should disable after a mapping exists.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/evidence/new`);
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Curriculum HLO 1, HLO 2")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Mapping rows 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("Latest mapping HLO 2 Verified")
    .waitFor();
  if (evidenceCreateRequests !== 1) {
    throw new Error(
      `Expected one evidence API create request, got ${evidenceCreateRequests}.`,
    );
  }
  if (evidenceCreateSummary !== "De-identified smoke test evidence.") {
    throw new Error("Evidence summary should be trimmed before submission.");
  }
  if (evidenceCreateOccurredOn !== "2026-06-18") {
    throw new Error("Evidence occurredOn should be submitted from the form date.");
  }
  if (evidenceCreateSourceType !== "manual") {
    throw new Error("Evidence sourceType should default to manual in the web form.");
  }
  await page.getByLabel("Activity type").selectOption("reflection");
  await page.getByLabel("Activity visibility").selectOption("reviewer_visible");
  await page.getByLabel("Reflection date").fill("2026-06-15");
  await page.getByLabel("Reflection focus").fill("Clinic feedback reflection");
  await page.getByLabel("Title").fill("  Smoke reflective note  ");
  await page
    .getByLabel("Summary")
    .fill("  Reflection on supervision feedback.  ");
  await page.getByRole("button", { name: "Submit activity" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Reflection · Submitted")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Visibility Reviewer Visible")
    .waitFor();
  await page.getByLabel("Timeline type filter").evaluate((select) => {
    if (!select.textContent?.includes("Case log")) {
      throw new Error("Timeline type filter should use readable labels.");
    }
  });
  await page.getByLabel("Timeline visibility filter").evaluate((select) => {
    if (!select.textContent?.includes("Reviewer Visible")) {
      throw new Error("Timeline visibility filter should use readable labels.");
    }
  });
  await page.getByLabel("Timeline status filter").evaluate((select) => {
    if (!select.textContent?.includes("Submitted")) {
      throw new Error("Timeline status filter should use readable labels.");
    }
  });
  await page.getByLabel("Timeline curriculum filter").evaluate((select) => {
    if (!select.textContent?.includes("HLO 1")) {
      throw new Error("Timeline curriculum filter should use readable labels.");
    }
  });
  await page.getByLabel("Timeline type filter").selectOption("reflection");
  await page
    .getByLabel("Timeline visibility filter")
    .selectOption("reviewer_visible");
  await page.getByLabel("Timeline tag or folder filter").fill("reflection");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Context Clinic feedback reflection")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Date 2026-06-15")
    .waitFor();
  await page
    .getByLabel("Activity comment")
    .fill("  Supervisor noted follow-up learning.  ");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Add comment" })
    .click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Comments 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Latest comment Supervisor noted follow-up learning.")
    .waitFor();
  await page.getByLabel("Activity flag").evaluate((select) => {
    if (!select.textContent?.includes("Needs review")) {
      throw new Error("Activity flag options should use readable labels.");
    }
  });
  await page.getByLabel("Activity flag").selectOption("needs_review");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Add flag" })
    .click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Flags 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Latest flag Warning Needs review")
    .waitFor();
  await page
    .getByLabel("Activity link type")
    .evaluate((select) => {
      if (!select.textContent?.includes("Follow up")) {
        throw new Error("Activity link type options should use readable labels.");
      }
    });
  await page.getByLabel("Activity link type").selectOption("follow_up");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Add link" })
    .click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Links out 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Latest link Out Follow up")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Create follow-up" })
    .click();
  await page.getByText("Follow-up activity created").waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Links out 2")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("Links in 1")
    .waitFor();
  await page.getByLabel("Activity tag").fill("priority reflection");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Add tag" })
    .click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Tags Reflection, Priority Reflection")
    .waitFor();
  await page
    .getByLabel("Attachment storage provider")
    .evaluate((select) => {
      if (!select.textContent?.includes("Azure Blob")) {
        throw new Error(
          "Attachment storage provider options should use readable labels.",
        );
      }
    });
  await page.getByLabel("Attachment filename").fill("supervision-note.pdf");
  await page.getByLabel("Attachment file", { exact: true }).setInputFiles({
    name: "supervision-note.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("Runtime browser file attachment content."),
  });
  await page
    .getByLabel("Attachment content")
    .fill("Runtime supervision note attachment content.");
  await page.getByLabel("Attachment storage provider").selectOption("s3");
  await page.getByLabel("Attachment storage bucket").fill("portfolio-evidence");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Add attachment" })
    .click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Attachments 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Latest attachment Upload supervision-note.pdf")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Attachment redaction Not Checked")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Attachment scan Pending")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Attachment storage S3 Portfolio evidence")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Attachment download blocked")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Scan attachment" })
    .click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Attachment scan Clean")
    .waitFor();
  const attachmentLink = page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("link", { name: "Download attachment" });
  await attachmentLink.waitFor();
  if (!(await attachmentLink.getAttribute("href"))?.includes("/download")) {
    throw new Error("Attachment download link should target the download API.");
  }
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Issue signed attachment URL" })
    .click();
  const signedAttachmentLink = page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("link", { name: "Signed attachment download" });
  await signedAttachmentLink.waitFor();
  const signedAttachmentHref = await signedAttachmentLink.getAttribute("href");
  if (
    !signedAttachmentHref?.includes("/signed-download") ||
    !signedAttachmentHref.includes("token=")
  ) {
    throw new Error(
      "Signed attachment link should include signed-download token.",
    );
  }
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Approve attachment redaction" })
    .click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Attachment redaction Human Approved")
    .waitFor();
  await page.getByLabel("Attachment filename").fill("bls-certificate.pdf");
  await page.getByLabel("Attachment file", { exact: true }).setInputFiles({
    name: "bls-certificate.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("Runtime BLS certificate upload content."),
  });
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByRole("button", { name: "Upload BLS certificate" })
    .click();
  await page.getByText("BLS certificate uploaded").waitFor();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Basic Life Support certificate" })
    .first()
    .getByText("Latest attachment Certificate bls-certificate.pdf")
    .waitFor();
  await page
    .getByLabel("Timeline visibility filter")
    .selectOption("supervisor_visible");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Basic Life Support certificate" })
    .first()
    .waitFor();
  await page
    .getByLabel("Timeline visibility filter")
    .selectOption("reviewer_visible");
  await page.getByLabel("Timeline from date filter").fill("2026-06-15");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .waitFor();
  await page.getByLabel("Timeline from date filter").fill("2026-06-16");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .waitFor();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("Context Clinic feedback reflection")
    .waitFor();
  const timelineRows = await page
    .getByTestId("activity-list")
    .locator("li")
    .allTextContents();
  const reflectionIndex = timelineRows.findIndex((row) =>
    row.includes("Smoke reflective note"),
  );
  const caseLogIndex = timelineRows.findIndex((row) =>
    row.includes("Smoke test case log"),
  );
  if (
    reflectionIndex === -1 ||
    caseLogIndex === -1 ||
    caseLogIndex >= reflectionIndex
  ) {
    throw new Error(
      "Newer structured case log should appear before the older reflection.",
    );
  }
  if (evidenceCreateRequests !== 2) {
    throw new Error(
      `Expected two evidence API create requests, got ${evidenceCreateRequests}.`,
    );
  }
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.goto(`${baseUrl}/app/portfolios/demo/pdp`);
  await page.getByTestId("pdp-api-status").getByText("PDP API ready").waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Assessment structure" })
    .first()
    .getByText("2 evidence links")
    .waitFor();
  await page.getByRole("button", { name: "Create PDP goal" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP goal created")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("Priority High")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("Need Improve formulation and risk assessment structure")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("Target 2027-03-31")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/pdp/mappings`);
  await page
    .getByTestId("pdp-mapping-subject")
    .getByText("Follow-up reflection")
    .waitFor();
  await page.getByRole("button", { name: "Add PDP curriculum mapping" }).click();
  await page
    .getByTestId("pdp-mapping-status")
    .getByText("PDP curriculum mapping saved")
    .waitFor();
  await page
    .getByTestId("pdp-mapping-list")
    .locator("li", { hasText: "HLO 2 · Verified" })
    .first()
    .getByText("Mapped by Trainee 1")
    .waitFor();
  await page
    .getByTestId("pdp-mapping-list")
    .locator("li", { hasText: "HLO 2 · Verified" })
    .first()
    .getByText("Mapping source PDP curriculum mapping admin")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Add PDP curriculum mapping" })
      .isDisabled())
  ) {
    throw new Error(
      "PDP curriculum mapping button should disable after a mapping exists.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/pdp`);
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("Mappings 1")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("Latest mapping HLO 2 Verified")
    .waitFor();
  await page.getByRole("button", { name: "Start PDP goal" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP goal started")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "In Progress" })
    .first()
    .waitFor();
  await page.getByRole("button", { name: "Review PDP goal" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP review saved")
    .waitFor();
  await page
    .getByTestId("pdp-review-list")
    .getByText("Supervisor reviewed current PDP progress")
    .waitFor();
  await page
    .getByTestId("pdp-review-list")
    .getByText("Created")
    .waitFor();
  await page.getByRole("button", { name: "Create PDP action" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP action created")
    .waitFor();
  await page
    .getByTestId("pdp-action-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("Open")
    .waitFor();
  await page
    .getByTestId("pdp-action-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("Trainee 1")
    .waitFor();
  await page
    .getByTestId("pdp-action-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("Due 2027-04-15")
    .waitFor();
  await page.getByRole("button", { name: "Create PDP task" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP task created")
    .waitFor();
  await page.getByRole("button", { name: "Notify PDP action" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP notification created")
    .waitFor();
  await page.getByRole("button", { name: "Complete PDP action" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP action completed")
    .waitFor();
  await page
    .getByTestId("pdp-action-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("Done")
    .waitFor();
  await page.getByRole("button", { name: "Create PDP action" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP action created")
    .waitFor();
  await page.goto(`${baseUrl}/app/tasks`);
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Trainee portfolio")
    .waitFor();
  await page
    .getByTestId("task-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("Review PDP")
    .waitFor();
  await page.goto(`${baseUrl}/app/notifications`);
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Trainee portfolio")
    .waitFor();
  await page
    .getByTestId("notification-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("PDP action")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/supervision`);
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervision API ready")
    .waitFor();
  await page
    .getByTestId("pdp-review-summary-list")
    .locator("li", { hasText: "Follow-up reflection · In Progress" })
    .first()
    .getByText("Supervisor reviewed current PDP progress")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Submit educational supervisor report" })
      .isDisabled())
  ) {
    throw new Error(
      "Supervisor report button should disable without a review request.",
    );
  }
  await page
    .getByText("Create an ESR review request before submitting the report.")
    .waitFor();
  await page.goto(`${baseUrl}/app/supervisor`);
  await page
    .getByTestId("role-page")
    .getByText("Supervisor workspace")
    .waitFor();
  await expectQueue(page, "WPBAs", "0");
  await page.getByRole("button", { name: "Run WPBA" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("WPBA · Submitted")
    .waitFor();
  if (!(await page.getByRole("button", { name: "Run WPBA" }).isDisabled())) {
    throw new Error(
      "Workflow hub WPBA button should disable after submission completes.",
    );
  }
  await page.getByText("WPBA workflow has already been submitted.").waitFor();
  await expectQueueAtLeast(page, "WPBAs", 1);
  await expectWorklist(page, "WPBA for Dr Assessor · Submitted");
  await page.getByRole("button", { name: /WPBA for Dr Assessor/ }).click();
  await page
    .getByTestId("worklist-detail")
    .getByText("Review completed WPBA and curriculum mapping.")
    .waitFor();
  await page
    .getByTestId("worklist-detail")
    .getByText("Assessment request")
    .waitFor();
  await page.getByRole("button", { name: "Request review" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("Review request · Created")
    .waitFor();
  if (
    !(await page.getByRole("button", { name: "Request review" }).isDisabled())
  ) {
    throw new Error(
      "Workflow hub review request button should disable after creation completes.",
    );
  }
  await page.getByText("Review request has already been created.").waitFor();
  await expectQueueAtLeast(page, "Review requests", 1);
  await expectWorklist(page, "ESR review · Sent");
  await page.getByRole("button", { name: "Submit ESR" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("Supervisor report · Submitted")
    .waitFor();
  if (!(await page.getByRole("button", { name: "Submit ESR" }).isDisabled())) {
    throw new Error(
      "Workflow hub ESR button should disable after submission completes.",
    );
  }
  await page.getByText("ESR has already been submitted.").waitFor();
  await expectQueueAtLeast(page, "Submitted ESRs", 1);
  await expectWorklist(
    page,
    "Educational supervisor report report · Submitted",
  );
  await page.goto(`${baseUrl}/app/arcp/reviewer`);
  await page.getByTestId("role-page").getByText("Reviewer workspace").waitFor();
  await page.getByRole("button", { name: "Acknowledge outcome" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("ARCP outcome · Acknowledged")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Acknowledge outcome" })
      .isDisabled())
  ) {
    throw new Error(
      "Workflow hub ARCP acknowledgement button should disable after acknowledgement completes.",
    );
  }
  await page.getByText("ARCP outcome has already been acknowledged.").waitFor();
  await expectQueueAtLeast(page, "ARCP outcomes", 1);
  await expectWorklist(page, "ARCP 2026-08-01 · Acknowledged");
  await page.goto(`${baseUrl}/app/admin/arcp`);
  await page.getByTestId("role-page").getByText("Admin workspace").waitFor();
  await page.getByRole("button", { name: "Release MSF" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("MSF report · Released")
    .waitFor();
  if (!(await page.getByRole("button", { name: "Release MSF" }).isDisabled())) {
    throw new Error(
      "Workflow hub MSF release button should disable after release completes.",
    );
  }
  await page.getByText("MSF release has already completed.").waitFor();
  await expectQueueAtLeast(page, "MSF reports", 1);
  await expectWorklist(page, "MSF report · Released To Trainee");
  await page.getByRole("button", { name: "Accept AI mapping" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("AI suggestion · Accepted")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Accept AI mapping" })
      .isDisabled())
  ) {
    throw new Error(
      "Workflow hub AI mapping button should disable after acceptance completes.",
    );
  }
  await page.getByText("AI mapping has already been accepted.").waitFor();
  await expectQueueAtLeast(page, "AI suggestions", 1);
  await expectWorklist(page, "mapping suggestion · Accepted");
  await page.getByRole("button", { name: "Request export" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("Export · Requested")
    .waitFor();
  if (
    !(await page.getByRole("button", { name: "Request export" }).isDisabled())
  ) {
    throw new Error(
      "Workflow hub export button should disable after request completes.",
    );
  }
  await page
    .getByText("Portfolio export has already been requested.")
    .waitFor();
  await expectQueueAtLeast(page, "Export jobs", 1);
  await expectWorklist(page, "Portfolio PDF export · Queued");
  await page.goto(`${baseUrl}/app/hospital/integration`);
  await page
    .getByTestId("hospital-integration-dashboard")
    .getByText("Hospital integration")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/integrations`);
  await page
    .getByTestId("integrations-hub-page")
    .getByRole("link", { name: "MCP management" })
    .waitFor();
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Integrations")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/mcp`);
  await page
    .getByTestId("mcp-management-dashboard")
    .getByText("MCP management")
    .waitFor();
  await page
    .getByTestId("mcp-management-api-status")
    .getByText("MCP management API ready")
    .waitFor();
  if (await page.getByRole("button", { name: "Create MCP client" }).isEnabled()) {
    await page.getByRole("button", { name: "Create MCP client" }).click();
    await page
      .getByTestId("mcp-management-api-status")
      .getByText("MCP client created")
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/admin/mcp`);
  await page
    .getByTestId("mcp-management-dashboard")
    .getByText("MCP management")
    .waitFor();
  await page
    .getByTestId("mcp-client-list")
    .locator("li", { hasText: "Hospital case import agent" })
    .first()
    .getByText("Portfolio update")
    .waitFor();
  await page
    .getByTestId("mcp-client-list")
    .locator("li", { hasText: "Hospital case import agent" })
    .first()
    .evaluate((row) => {
      if (row.textContent?.includes("· scopes ")) {
        throw new Error("MCP client row should not use lower-case scope label text.");
      }
    });
  await page.getByRole("button", { name: "Create MCP tool" }).click();
  await page
    .getByTestId("mcp-management-api-status")
    .getByText("MCP tool created")
    .waitFor();
  await page
    .getByTestId("mcp-tool-list")
    .locator("li", { hasText: "Import de-identified case · High · Active" })
    .first()
    .getByText("Human approval required")
    .waitFor();
  await page.getByRole("button", { name: "Grant MCP tool permission" }).click();
  await page
    .getByTestId("mcp-management-api-status")
    .getByText("MCP tool permission granted")
    .waitFor();
  await page
    .getByTestId("mcp-tool-permission-list")
    .locator("li", { hasText: "Hospital case import agent" })
    .first()
    .getByText("Portfolio update · Portfolio · Active")
    .waitFor();
  await page.getByRole("button", { name: "Disable MCP client" }).click();
  await page
    .getByTestId("mcp-management-api-status")
    .getByText("MCP client disabled")
    .waitFor();
  await page
    .getByTestId("mcp-client-list")
    .locator("li", { hasText: "Hospital case import agent" })
    .first()
    .getByText("Disabled")
    .waitFor();
  await page.getByRole("button", { name: "Disable MCP tool" }).click();
  await page
    .getByTestId("mcp-management-api-status")
    .getByText("MCP tool disabled")
    .waitFor();
  await page
    .getByTestId("mcp-tool-list")
    .locator("li", { hasText: "Import de-identified case" })
    .first()
    .getByText("Disabled")
    .waitFor();
  await page.goto(`${baseUrl}/app/hospital/integration`);
  if (
    await page
      .getByRole("button", { name: "Create data sharing agreement" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Create data sharing agreement" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Data sharing agreement created")
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/hospital/integration`);
  await page
    .getByTestId("hospital-integration-dashboard")
    .getByText("Hospital integration")
    .waitFor();
  await page
    .getByTestId("data-sharing-agreement-list")
    .locator("li", { hasText: "EHR to portfolio · Active" })
    .first()
    .getByText("De-identified case summary")
    .waitFor();
  await page
    .getByTestId("data-sharing-agreement-list")
    .locator("li", { hasText: "EHR to portfolio · Active" })
    .first()
    .getByText("Effective from")
    .waitFor();
  await page.goto(`${baseUrl}/app/hospital`);
  await page
    .getByTestId("role-page")
    .getByText("Hospital transfer review")
    .waitFor();
  await page.getByRole("button", { name: "Import case" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("Hospital import · Imported")
    .waitFor();
  if (!(await page.getByRole("button", { name: "Import case" }).isDisabled())) {
    throw new Error(
      "Workflow hub hospital import button should disable after import completes.",
    );
  }
  await page.getByText("Hospital case import has already completed.").waitFor();
  await page.getByRole("button", { name: "Request MCP approval" }).click();
  await page
    .getByTestId("workflow-results")
    .getByText("MCP invocation · Approval requested")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Request MCP approval" })
      .isDisabled())
  ) {
    throw new Error(
      "Workflow hub MCP approval button should disable after request completes.",
    );
  }
  await page.getByText("MCP approval has already been requested.").waitFor();
  await page.goto(`${baseUrl}/app/college/governance`);
  await page
    .getByTestId("college-governance-dashboard")
    .getByText("College governance")
    .waitFor();
  await page.locator(".sidebar a.nav-primary").getByText("Reporting").waitFor();
  for (const label of [
    "Portfolio evidence",
    "WPBA requests",
    "ESR reports",
    "MSF reports",
    "ARCP outcomes",
    "Export jobs",
    "AI suggestions",
    "Imported cases",
    "MCP approvals",
  ]) {
    await page
      .getByTestId("college-governance-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/organisation/snapshots`);
  await page.locator(".sidebar a.nav-primary").getByText("Reporting").waitFor();
  await page
    .getByTestId("organisation-snapshot-status")
    .getByText("Organisation snapshots API ready")
    .waitFor();
  await page
    .getByRole("button", { name: "Create organisation snapshot" })
    .click();
  await page
    .getByTestId("organisation-snapshot-status")
    .getByText("Organisation snapshot created")
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Active portfolios:" })
    .first()
    .getByText("Workflow tasks:")
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Trainees by ARCP readiness:" })
    .first()
    .getByText(/Not started \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Missing ESR/PSR:" })
    .first()
    .getByText(/Total missing \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Missing MSF:" })
    .first()
    .getByText(/Missing required MSF \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "WPBA counts:" })
    .first()
    .getByText(/Total requests \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "WPBA counts:" })
    .first()
    .getByText(/Mini-CEX Unspecified \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Curriculum coverage gaps:" })
    .first()
    .getByText(/Gap count \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Supervisor workload:" })
    .first()
    .getByText(/Supervisor worklist rows \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Assessor response times:" })
    .first()
    .getByText(/Submitted assessments \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Placement quality signals:" })
    .first()
    .getByText(/Quality signal count \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Certificate expiry:" })
    .first()
    .getByText(/Verified certificates \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "LTFT progression:" })
    .first()
    .getByText(/LTFT records \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Outcome distribution:" })
    .first()
    .getByText(/Total outcomes \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Appeals follow-up:" })
    .first()
    .getByText(/Total appeals \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "Data access audit:" })
    .first()
    .getByText(/Workflow events \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "AI usage acceptance:" })
    .first()
    .getByText(/Accepted suggestions \d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/hospital/case-transfers`);
  await page
    .getByTestId("hospital-api-status")
    .getByText("Hospital API ready")
    .waitFor();
  if (
    await page.getByRole("button", { name: "Run hospital sync" }).isEnabled()
  ) {
    await page.getByRole("button", { name: "Run hospital sync" }).click();
    await page
      .getByTestId("hospital-api-status")
      .getByText("Hospital sync completed")
      .waitFor();
  }
  await page
    .getByTestId("integration-sync-run-list")
    .locator("li", { hasText: "Hospital cases · Completed" })
    .first()
    .getByText("Processed records")
    .waitFor();
  await page
    .getByTestId("integration-sync-run-list")
    .locator("li", { hasText: "Hospital cases · Completed" })
    .first()
    .getByText("Failed records")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Run hospital sync" })
      .isDisabled())
  ) {
    throw new Error(
      "Hospital sync button should disable after a sync run exists.",
    );
  }
  await page
    .getByText("A hospital integration sync has already run.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Import de-identified case" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Import de-identified case" })
      .click();
    await page
      .getByTestId("hospital-api-status")
      .getByText("Hospital case imported")
      .waitFor();
  }
  await page
    .getByTestId("imported-case-list")
    .locator("li", { hasText: "Imported de-identified case · Submitted" })
    .first()
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Import de-identified case" })
      .isDisabled())
  ) {
    throw new Error(
      "Hospital case import button should disable after a case exists.",
    );
  }
  await page
    .getByText("A de-identified hospital case has already been imported.")
    .waitFor();
  await page
    .getByTestId("imported-case-list")
    .getByText("Source system Hospital EHR")
    .first()
    .waitFor();
  await page
    .getByTestId("imported-case-list")
    .getByText("Source reference hash")
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/imported-cases`);
  await page
    .getByTestId("imported-case-review-status")
    .getByText("Imported cases API ready")
    .waitFor();
  await page
    .getByTestId("trainee-imported-case-review-list")
    .locator("li", { hasText: "Imported de-identified case · Submitted" })
    .first()
    .getByText("Trainee review Pending")
    .waitFor();
  await page
    .getByTestId("trainee-imported-case-review-list")
    .locator("li", { hasText: "Imported de-identified case · Submitted" })
    .first()
    .getByText("Source system Hospital EHR")
    .waitFor();
  await page
    .getByTestId("trainee-imported-case-review-list")
    .locator("li", { hasText: "Imported de-identified case · Submitted" })
    .first()
    .getByText("Source reference hash")
    .waitFor();
  await page.getByRole("button", { name: "Review imported case" }).click();
  await page
    .getByTestId("imported-case-review-status")
    .getByText("Imported case reviewed")
    .waitFor();
  await page
    .getByTestId("trainee-imported-case-review-list")
    .locator("li", { hasText: "Imported de-identified case" })
    .first()
    .getByText("Trainee review Reviewed")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Review imported case" })
      .isDisabled())
  ) {
    throw new Error(
      "Imported case review button should disable after trainee review.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/evidence/new`);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Imported de-identified case" })
    .first()
    .getByText("Provenance source system Hospital EHR")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Imported de-identified case" })
    .first()
    .getByText("Source reference hash")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Imported de-identified case" })
    .first()
    .getByText("Raw patient identifiers stored: no")
    .waitFor();
  await page
    .getByTestId("provenance-record-list")
    .locator("li", { hasText: "Activity · Imported · Hospital EHR" })
    .first()
    .getByText("Source reference hash")
    .waitFor();
  await page
    .getByTestId("provenance-record-list")
    .locator("li", { hasText: "Activity · Imported · Hospital EHR" })
    .first()
    .getByText("Recorded")
    .waitFor();
  await page
    .getByTestId("provenance-record-list")
    .locator("li", { hasText: "Activity · Imported · Hospital EHR" })
    .first()
    .getByText("Raw patient identifiers stored: no")
    .waitFor();
  await page.goto(`${baseUrl}/app/hospital/case-transfers`);
  await page
    .getByTestId("hospital-api-status")
    .getByText("Hospital API ready")
    .waitFor();
  if (
    await page.getByRole("button", { name: "Request MCP approval" }).isEnabled()
  ) {
    await page.getByRole("button", { name: "Request MCP approval" }).click();
    await page
      .getByTestId("hospital-api-status")
      .getByText("MCP approval requested")
      .waitFor();
  }
  await page
    .getByTestId("mcp-approval-list")
    .locator("li", { hasText: "Import de-identified case · Requested" })
    .first()
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Request MCP approval" })
      .isDisabled())
  ) {
    throw new Error(
      "MCP approval request button should disable after an approval exists.",
    );
  }
  await page.getByText("An MCP approval request already exists.").waitFor();
  await page
    .getByTestId("mcp-approval-list")
    .getByText("Human approval required")
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/assessments`);
  await page
    .getByTestId("assessment-api-status")
    .getByText("Assessments API ready")
    .waitFor();
  await page
    .getByTestId("assessment-request-list")
    .getByText("assessor@example.com")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Send WPBA request" })
      .isDisabled())
  ) {
    throw new Error(
      "WPBA request button should disable after a request exists.",
    );
  }
  await page.getByText("A WPBA request has already been sent.").waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Submit external assessor form" })
      .isDisabled())
  ) {
    throw new Error(
      "External assessor submit button should disable without an active token.",
    );
  }
  await page
    .getByText("No active external assessor token is available.")
    .waitFor();
  const traineeAssessmentRow = page
    .getByTestId("assessment-request-list")
    .locator("li", { hasText: "assessor@example.com" });
  await traineeAssessmentRow.getByText("Dr Assessor · Submitted").waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/assessments/form-mappings`);
  await page
    .getByTestId("form-mapping-subject")
    .getByText("Dr Assessor")
    .waitFor();
  await page.getByRole("button", { name: "Add form curriculum mapping" }).click();
  await page
    .getByTestId("form-mapping-status")
    .getByText("Form curriculum mapping saved")
    .waitFor();
  await page
    .getByTestId("form-mapping-list")
    .locator("li", { hasText: "HLO 2 · Verified" })
    .first()
    .getByText("Mapped by Trainee 1")
    .waitFor();
  await page
    .getByTestId("form-mapping-list")
    .locator("li", { hasText: "HLO 2 · Verified" })
    .first()
    .getByText("Mapping source Assessment page")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Add form curriculum mapping" })
      .isDisabled())
  ) {
    throw new Error(
      "Form curriculum mapping button should disable after a mapping exists.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/assessments`);
  await traineeAssessmentRow.getByText("Form mappings 1").waitFor();
  await traineeAssessmentRow
    .getByText("Latest form mapping HLO 2 Verified")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/msf`);
  await page.getByTestId("msf-api-status").getByText("MSF API ready").waitFor();
  if (
    await page
      .getByRole("button", { name: "Release anonymised MSF report" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Release anonymised MSF report" })
      .click();
    await page
      .getByTestId("msf-api-status")
      .getByText("MSF report released")
      .waitFor();
  }
  const releasedMsfRows = page
    .getByTestId("msf-report-list")
    .locator("li", { hasText: "2 anonymous responses included." });
  await releasedMsfRows
    .first()
    .getByText("2 anonymous responses · Released to trainee")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Release anonymised MSF report" })
      .isDisabled())
  ) {
    throw new Error(
      "MSF report release button should disable after a report has been released.",
    );
  }
  await page
    .getByText("An anonymised MSF report has already been released.")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/msf/details`);
  await page
    .getByTestId("msf-detail-status")
    .getByText("MSF detail API ready")
    .waitFor();
  await page
    .getByTestId("msf-cycle-detail-list")
    .locator("li", { hasText: "360 feedback · Released" })
    .first()
    .getByText("Target 4 · Minimum 2")
    .waitFor();
  await page
    .getByTestId("msf-nomination-detail-list")
    .locator("li", { hasText: "Peer reviewer · Responded" })
    .first()
    .getByText("Group Peer")
    .waitFor();
  await page
    .getByTestId("msf-response-detail-list")
    .locator("li", { hasText: "Peer · Included" })
    .first()
    .getByText("Submitted")
    .waitFor();
  await page
    .getByTestId("msf-report-detail-list")
    .locator("li", { hasText: "2 responses · Released to trainee" })
    .first()
    .getByTestId("msf-release-event-detail-list")
    .locator("li", { hasText: "Released · Supervisor 1" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/patient-feedback`);
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback API ready")
    .waitFor();
  await page.getByRole("button", { name: "Invite patient feedback" }).click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback invitations created")
    .waitFor();
  const patientFeedbackLinks = page
    .getByTestId("patient-feedback-invitation-list")
    .getByRole("link", { name: /One-time feedback link for/ });
  const patientFeedbackHrefs = [
    await patientFeedbackLinks.nth(0).getAttribute("href"),
    await patientFeedbackLinks.nth(1).getAttribute("href"),
  ];
  for (const href of patientFeedbackHrefs) {
    if (!href) throw new Error("Patient feedback token link missing href.");
    await page.goto(`${baseUrl}${href}`);
    await page.getByLabel("Communication rating").selectOption("4");
    await page
      .getByLabel("Comment")
      .fill("  The trainee explained the plan clearly.  ");
    await page.getByRole("button", { name: "Submit feedback" }).click();
    await page
      .getByTestId("public-patient-feedback-status")
      .getByText("Patient feedback submitted")
      .waitFor();
    if (
      !(await page
        .getByRole("button", { name: "Submit feedback" })
        .isDisabled())
    ) {
      throw new Error(
        "Public patient feedback submit button should disable after submission.",
      );
    }
    if (
      patientFeedbackSubmitComment !== "The trainee explained the plan clearly."
    ) {
      throw new Error(
        "Public patient feedback comment should be trimmed before submission.",
      );
    }
    await page
      .getByText("This patient feedback response has already been submitted.")
      .waitFor();
    if (!(await page.getByLabel("Communication rating").isDisabled())) {
      throw new Error(
        "Public patient feedback rating should disable after submission.",
      );
    }
    if (!(await page.getByLabel("Comment").isDisabled())) {
      throw new Error(
        "Public patient feedback comment should disable after submission.",
      );
    }
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/patient-feedback`);
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback API ready")
    .waitFor();
  await page
    .getByTestId("patient-feedback-report-list")
    .locator("li", { hasText: "Average communication rating: 4.0/5" })
    .first()
    .getByText("2 anonymous patient responses · Released to trainee")
    .waitFor();
  await page.getByLabel("Patient 1 email").fill("not-an-email");
  await page
    .getByText("Fix patient feedback contact email for patient 1.")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Invite patient feedback" })
      .isDisabled())
  ) {
    throw new Error(
      "Patient feedback invite button should disable for invalid contacts.",
    );
  }
  await page.getByLabel("Patient 1 email").fill("  patient-1@example.com  ");
  await page.getByLabel("Patient 1 phone").fill("  +447700900001  ");
  await page
    .getByText("Fix patient feedback contact email for patient 1.")
    .waitFor({ state: "detached" });
  if (
    !(await page
      .getByRole("button", { name: "Invite patient feedback" })
      .isEnabled())
  ) {
    throw new Error(
      "Patient feedback invite button should enable for valid contacts.",
    );
  }
  if (
    !(await page
      .getByRole("button", { name: "Add contact to open cycle" })
      .isDisabled())
  ) {
    throw new Error(
      "Patient feedback add-invite button should disable without open cycle.",
    );
  }
  for (const buttonName of [
    "Submit patient feedback responses",
    "Cancel patient feedback invitations",
    "Resend patient feedback link",
  ]) {
    if (!(await page.getByRole("button", { name: buttonName }).isDisabled())) {
      throw new Error(
        `Patient feedback ${buttonName} button should disable without invitations.`,
      );
    }
  }
  await page.getByRole("button", { name: "Invite patient feedback" }).click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback invitations created")
    .waitFor();
  if (patientFeedbackInviteEmail !== "patient-1@example.com") {
    throw new Error(
      "Patient feedback invite email should be trimmed before submission.",
    );
  }
  if (patientFeedbackInvitePhone !== "+447700900001") {
    throw new Error(
      "Patient feedback invite phone should be trimmed before submission.",
    );
  }
  for (const buttonName of [
    "Submit patient feedback responses",
    "Cancel patient feedback invitations",
    "Resend patient feedback link",
  ]) {
    if (!(await page.getByRole("button", { name: buttonName }).isEnabled())) {
      throw new Error(
        `Patient feedback ${buttonName} button should enable with invitations.`,
      );
    }
  }
  await page
    .getByRole("button", { name: "Cancel patient feedback invitations" })
    .click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback invitations cancelled")
    .waitFor();
  await page
    .getByRole("button", { name: "Add patient feedback contact" })
    .click();
  await page.getByLabel("Patient 3 email").fill("remove-me@example.com");
  await page.getByRole("button", { name: "Remove patient 3 contact" }).click();
  await page
    .getByRole("button", { name: "Add patient feedback contact" })
    .click();
  await page
    .getByLabel("Patient 1 email")
    .fill("entered-browser-patient@example.com");
  await page.getByLabel("Patient 1 phone").fill("+447700900201");
  await page
    .getByLabel("Patient 2 email")
    .fill("entered-browser-patient-2@example.com");
  await page.getByLabel("Patient 2 phone").fill("+447700900202");
  await page
    .getByLabel("Patient 3 email")
    .fill("entered-browser-patient-3@example.com");
  await page.getByLabel("Patient 3 phone").fill("+447700900203");
  await page.getByRole("button", { name: "Invite patient feedback" }).click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback invitations created")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Add contact to open cycle" })
      .isEnabled())
  ) {
    throw new Error(
      "Patient feedback add-invite button should enable after open cycle exists.",
    );
  }
  await page.getByText("3 patient invitation(s) open.").waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "entered-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("+447700900201")
    .waitFor();
  await page.reload();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback API ready")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "entered-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("+447700900201")
    .waitFor();
  await page
    .getByRole("button", {
      name: "Cancel entered-browser-patient-3@example.com invitation",
    })
    .click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback invitation cancelled")
    .waitFor();
  await page.getByText("2 patient invitation(s) open.").waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .getByText("entered-browser-patient-3@example.com")
    .waitFor({ state: "detached" });
  await page
    .getByRole("button", { name: "Add patient feedback contact" })
    .click();
  await page.getByLabel("Patient 3 phone").fill("+447700900204");
  await page.getByLabel("Patient 3 email").fill("not-an-email");
  if (
    !(await page
      .getByRole("button", { name: "Add contact to open cycle" })
      .isDisabled())
  ) {
    throw new Error(
      "Patient feedback add-invite button should disable for invalid contact.",
    );
  }
  await page
    .getByLabel("Patient 3 email")
    .fill("replacement-browser-patient@example.com");
  if (
    !(await page
      .getByRole("button", { name: "Add contact to open cycle" })
      .isEnabled())
  ) {
    throw new Error(
      "Patient feedback add-invite button should enable for valid contact.",
    );
  }
  await page.getByRole("button", { name: "Add contact to open cycle" }).click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback invitation added")
    .waitFor();
  await page.getByText("3 patient invitation(s) open.").waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "replacement-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("+447700900204")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "replacement-browser-patient@example.com · Invited",
    })
    .first()
    .getByRole("link", {
      name: "One-time feedback link for replacement-browser-patient@example.com",
    })
    .waitFor();
  await page
    .getByLabel("Patient 3 email")
    .fill("updated-browser-patient@example.com");
  await page.getByLabel("Patient 3 phone").fill("+447700900205");
  await page
    .getByRole("button", {
      name: "Update replacement-browser-patient@example.com from contact form",
    })
    .waitFor();
  await page
    .getByText(
      "Select a patient feedback contact before updating invitation rows.",
    )
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "replacement-browser-patient@example.com · Invited",
    })
    .first()
    .waitFor();
  await page
    .getByRole("button", {
      name: "Update replacement-browser-patient@example.com from contact form",
    })
    .waitFor({ state: "visible" });
  if (
    !(await page
      .getByRole("button", {
        name: "Update replacement-browser-patient@example.com from contact form",
      })
      .isDisabled())
  ) {
    throw new Error(
      "Patient feedback row update button should be disabled without selection.",
    );
  }
  await page
    .getByRole("button", { name: "Use patient 3 for row updates" })
    .click();
  await page.getByText("Patient 3 selected for row updates").waitFor();
  await page.getByLabel("Patient 3 email").fill("");
  await page
    .getByText("Row updates will use patient 3: No email · +447700900205")
    .waitFor();
  if (
    !(await page
      .getByRole("button", {
        name: "Update replacement-browser-patient@example.com from contact form",
      })
      .isDisabled())
  ) {
    throw new Error(
      "Patient feedback row update button should disable for blank selected email.",
    );
  }
  await page.getByLabel("Patient 3 email").fill("not-an-email");
  await page
    .getByText("Row updates will use patient 3: Invalid email · +447700900205")
    .waitFor();
  if (
    !(await page
      .getByRole("button", {
        name: "Update replacement-browser-patient@example.com from contact form",
      })
      .isDisabled())
  ) {
    throw new Error(
      "Patient feedback row update button should disable for invalid selected email.",
    );
  }
  await page
    .getByLabel("Patient 3 email")
    .fill("updated-browser-patient@example.com");
  if (
    !(await page
      .getByRole("button", {
        name: "Update replacement-browser-patient@example.com from contact form",
      })
      .isEnabled())
  ) {
    throw new Error(
      "Patient feedback row update button should enable after selection.",
    );
  }
  await page.getByLabel("Patient 3 phone").fill("");
  await page
    .getByText(
      "Row updates will use patient 3: updated-browser-patient@example.com · No phone",
    )
    .waitFor();
  await page.getByLabel("Patient 3 phone").fill("+447700900205");
  await page
    .getByText(
      "Row updates will use patient 3: updated-browser-patient@example.com · +447700900205",
    )
    .waitFor();
  await page
    .getByText(
      "Select a patient feedback contact before updating invitation rows.",
    )
    .waitFor({ state: "detached" });
  await page
    .getByRole("button", {
      name: "Update replacement-browser-patient@example.com from contact form",
    })
    .click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback invitation updated")
    .waitFor();
  await page
    .getByText("Patient 3 selected for row updates")
    .waitFor({ state: "detached" });
  await page
    .getByText(
      "Row updates will use patient 3: updated-browser-patient@example.com · +447700900205",
    )
    .waitFor({ state: "detached" });
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("+447700900205")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByRole("link", {
      name: /One-time feedback link for/,
    })
    .waitFor({ state: "detached" });
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("Link refresh required: resend before sharing.")
    .waitFor();
  await page
    .getByRole("button", {
      name: "Resend updated-browser-patient@example.com link",
    })
    .click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback link resent")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("Resend delivery: In-app Unread")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("Link refresh required: resend before sharing.")
    .waitFor({ state: "detached" });
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByRole("link", {
      name: "One-time feedback link for updated-browser-patient@example.com",
    })
    .waitFor();
  await page.evaluate(async () => {
    const response = await fetch("/api/v1/notifications");
    const body = await response.json();
    const notification = body.notifications.find(
      (item) =>
        item.notificationType === "patient_feedback.link_resent" &&
        item.recipientEmail === "updated-browser-patient@example.com" &&
        item.status === "unread",
    );
    if (!notification) {
      throw new Error("No patient feedback resend notification to fail.");
    }
    const failResponse = await fetch(
      `/api/v1/notifications/${notification.id}/fail`,
      {
        method: "POST",
        body: JSON.stringify({ reason: "browser smoke provider rejected" }),
        headers: { "content-type": "application/json" },
      },
    );
    if (!failResponse.ok) {
      throw new Error("Patient feedback resend failure setup failed.");
    }
  });
  await page.reload();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback API ready")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("Resend delivery: In-app Failed")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByText(
      /Resend history: Notification delivery failed · In-app · \d{4}-\d{2}-\d{2}T\d{2}:\d{2}/,
    )
    .waitFor();
  await page
    .getByRole("button", {
      name: "Retry updated-browser-patient@example.com resend delivery",
    })
    .click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback resend delivery retried")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("Resend delivery: In-app Pending")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · Invited",
    })
    .first()
    .getByText(
      /Notification delivery requeued · In-app · \d{4}-\d{2}-\d{2}T\d{2}:\d{2}/,
    )
    .waitFor();
  await page
    .getByLabel("Patient 1 email")
    .fill("selected-row-browser-patient@example.com");
  await page.getByLabel("Patient 1 phone").fill("+447700900207");
  await page
    .getByRole("button", { name: "Use patient 1 for row updates" })
    .click();
  await page.getByText("Patient 1 selected for row updates").waitFor();
  await page
    .getByRole("button", { name: "Add patient feedback contact" })
    .click();
  await page
    .getByLabel("Patient 3 email")
    .fill("edited-after-resend-browser-patient@example.com");
  await page.getByLabel("Patient 3 phone").fill("+447700900206");
  await page
    .getByRole("button", {
      name: "Update updated-browser-patient@example.com from contact form",
    })
    .click();
  await page
    .getByTestId("patient-feedback-api-status")
    .getByText("Patient feedback invitation updated")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "selected-row-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("Resend delivery: Not resent")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "selected-row-browser-patient@example.com · Invited",
    })
    .first()
    .getByText(/Resend history:/)
    .waitFor({ state: "detached" });
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "selected-row-browser-patient@example.com · Invited",
    })
    .first()
    .getByText("Link refresh required: resend before sharing.")
    .waitFor();
  await page.goto(`${baseUrl}/app/arcp/outcome-form`);
  await page
    .getByTestId("arcp-form-api-status")
    .getByText("ARCP outcome form API ready")
    .waitFor();
  if (
    await page.getByRole("button", { name: "Submit outcome form" }).isEnabled()
  ) {
    await page
      .getByTestId("arcp-form-stage-hint")
      .getByText("Submit the outcome form before signing.")
      .waitFor();
    if (
      !(await page
        .getByRole("button", { name: "Sign outcome form" })
        .isDisabled())
    ) {
      throw new Error("ARCP outcome sign button should disable before submit.");
    }
    if (
      !(await page
        .getByRole("button", { name: "Release outcome form" })
        .isDisabled())
    ) {
      throw new Error(
        "ARCP outcome release button should disable before sign.",
      );
    }
    await page.getByRole("button", { name: "Submit outcome form" }).click();
    await page
      .getByTestId("arcp-form-api-status")
      .getByText("ARCP outcome form submitted")
      .waitFor();
  }
  await page
    .getByTestId("arcp-form-outcome")
    .getByText("1 · Satisfactory progress")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Submit outcome form" })
      .isDisabled())
  ) {
    throw new Error("ARCP outcome submit button should disable after submit.");
  }
  if (
    await page.getByRole("button", { name: "Sign outcome form" }).isEnabled()
  ) {
    await page
      .getByTestId("arcp-form-stage-hint")
      .getByText("Sign the outcome form before release.")
      .waitFor();
    if (
      !(await page
        .getByRole("button", { name: "Release outcome form" })
        .isDisabled())
    ) {
      throw new Error(
        "ARCP outcome release button should stay disabled before sign.",
      );
    }
    await page.getByRole("button", { name: "Sign outcome form" }).click();
    await page
      .getByTestId("arcp-form-api-status")
      .getByText("ARCP outcome form signed")
      .waitFor();
  }
  await page
    .getByTestId("arcp-form-signoff")
    .locator("li", { hasText: "Signed" })
    .first()
    .locator("small")
    .getByText("Signed")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Sign outcome form" })
      .isDisabled())
  ) {
    throw new Error("ARCP outcome sign button should disable after sign.");
  }
  if (
    await page.getByRole("button", { name: "Release outcome form" }).isEnabled()
  ) {
    await page
      .getByTestId("arcp-form-stage-hint")
      .getByText("Release the outcome form before trainee acknowledgement.")
      .waitFor();
    await page.getByRole("button", { name: "Release outcome form" }).click();
    await page
      .getByTestId("arcp-form-api-status")
      .getByText("ARCP outcome form released")
      .waitFor();
  }
  await page
    .getByTestId("arcp-form-signoff")
    .locator("li", { hasText: "Released" })
    .first()
    .locator("small")
    .getByText("Released")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Release outcome form" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP outcome release button should disable after release.",
    );
  }
  await page
    .getByTestId("arcp-form-stage-hint")
    .getByText("Outcome form has been released.")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/arcp/access-windows`);
  await page
    .getByTestId("arcp-access-api-status")
    .getByText("ARCP access windows API ready")
    .waitFor();
  const seededAccessWindow = page
    .getByTestId("arcp-access-list")
    .locator("li", { hasText: "Reviewer 1 · Active" })
    .first();
  if ((await seededAccessWindow.count()) === 0) {
    await page.getByRole("button", { name: "Grant reviewer access" }).click();
    await page
      .getByTestId("arcp-access-api-status")
      .getByText("ARCP access window granted")
      .waitFor();
  } else {
    await page
      .getByText("An active ARCP access window already exists.")
      .waitFor();
  }
  await page
    .getByTestId("arcp-access-list")
    .locator("li", {
      hasText: "Reviewer 1 · Active",
    })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/arcp/outcome`);
  await page
    .getByTestId("arcp-api-status")
    .getByText("ARCP API ready")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Acknowledge ARCP outcome" })
      .isEnabled()
  ) {
    await page
      .getByTestId("arcp-acknowledge-target")
      .getByText("Will acknowledge 1 · Satisfactory progress from 2026-08-01.")
      .waitFor();
    await page
      .getByRole("button", { name: "Acknowledge ARCP outcome" })
      .click();
    await page
      .getByTestId("arcp-api-status")
      .getByText("ARCP outcome acknowledged")
      .waitFor();
  } else {
    const response = await app.request(
      "/api/v1/portfolios/demo/arcp/acknowledge",
      {
        method: "POST",
      },
    );
    if (response.status !== 201) {
      throw new Error(
        `ARCP acknowledgement fallback failed: ${response.status} ${await response.text()}`,
      );
    }
    await page.reload();
    await page
      .getByTestId("arcp-api-status")
      .getByText("ARCP API ready")
      .waitFor();
  }
  const arcpOutcomeRows = page
    .getByTestId("arcp-outcome-list")
    .locator("li", { hasText: "Satisfactory progress" });
  await arcpOutcomeRows
    .first()
    .getByText("1 · Satisfactory progress")
    .waitFor();
  await arcpOutcomeRows
    .first()
    .getByText("2026-08-01 · Acknowledged")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Acknowledge ARCP outcome" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP outcome acknowledge button should disable after acknowledgement.",
    );
  }
  await page
    .getByText("No released ARCP outcome is waiting for acknowledgement.")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/arcp/access-windows`);
  await page
    .getByTestId("arcp-access-api-status")
    .getByText("ARCP access windows API ready")
    .waitFor();
  await page
    .getByTestId("arcp-access-list")
    .locator("li", {
      hasText: "Reviewer 1 · Active",
    })
    .first()
    .waitFor({ state: "detached" });
  await page
    .getByTestId("arcp-access-list")
    .locator("li", {
      hasText: "Reviewer 1 · Revoked",
    })
    .first()
    .getByText("2026-09-24 to 2026-10-02")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Revoke active access" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP access revoke button should disable after outcome acknowledgement.",
    );
  }
  if (
    !(await page
      .getByRole("button", { name: "Grant reviewer access" })
      .isEnabled())
  ) {
    throw new Error(
      "ARCP access grant button should enable after outcome acknowledgement.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/pdp`);
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "ARCP outcome follow-up" })
    .first()
    .getByText("In Progress")
    .waitFor();
  await page
    .getByTestId("pdp-action-list")
    .locator("li", { hasText: "Plan ARCP outcome follow-up" })
    .first()
    .getByText("Open")
    .waitFor();
  await page.goto(`${baseUrl}/app/arcp/evidence-package`);
  await page
    .getByTestId("arcp-package-api-status")
    .getByText("ARCP evidence package API ready")
    .waitFor();
  await page.getByRole("button", { name: "Refresh package" }).click();
  await page
    .getByTestId("arcp-package-api-status")
    .getByText("ARCP evidence package refreshed")
    .waitFor();
  await page.getByTestId("arcp-package-summary").getByText("Frozen").waitFor();
  await page
    .getByTestId("arcp-package-activity-list")
    .locator("li", { hasText: "Smoke test case log · Case log" })
    .first()
    .getByText("Submitted")
    .waitFor();
  await page
    .getByTestId("arcp-package-pdp-summary-list")
    .locator("li", { hasText: "Follow-up reflection · In Progress" })
    .first()
    .getByText("Frozen in package")
    .waitFor();
  await page
    .getByTestId("pdp-review-summary-list")
    .locator("li", { hasText: "Follow-up reflection · In Progress" })
    .first()
    .getByText("Supervisor reviewed current PDP progress")
    .waitFor();
  await page.goto(`${baseUrl}/app/arcp/reviewer-notes`);
  await page
    .getByTestId("arcp-notes-api-status")
    .getByText("ARCP reviewer notes API ready")
    .waitFor();
  await page.getByRole("button", { name: "Add panel note" }).click();
  await page
    .getByTestId("arcp-notes-api-status")
    .getByText("ARCP reviewer note saved")
    .waitFor();
  await page
    .getByTestId("arcp-reviewer-note-list")
    .locator("li", { hasText: "Panel discussion note captured. · Panel" })
    .first()
    .getByText("Reviewer 1")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/arcp/appeals`);
  await page
    .getByTestId("arcp-appeal-review-api-status")
    .getByText("ARCP appeals API ready")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Resolve submitted appeal" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP appeal resolve button should disable without a submitted appeal.",
    );
  }
  await page
    .getByText("No submitted ARCP appeal is waiting for resolution.")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/arcp/appeal`);
  await page
    .getByTestId("arcp-appeal-api-status")
    .getByText("ARCP appeals API ready")
    .waitFor();
  await page.getByRole("button", { name: "Submit appeal intent" }).click();
  await page
    .getByTestId("arcp-appeal-api-status")
    .getByText("ARCP appeal submitted")
    .waitFor();
  await page
    .getByTestId("arcp-appeal-list")
    .locator("li", {
      hasText: "I want this ARCP outcome reviewed. · Submitted",
    })
    .first()
    .getByText("Trainee 1")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Submit appeal intent" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP appeal submit button should disable after appeal creation.",
    );
  }
  await page
    .getByText("An ARCP appeal intent has already been recorded.")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/arcp/appeals`);
  await page
    .getByTestId("arcp-appeal-review-api-status")
    .getByText("ARCP appeals API ready")
    .waitFor();
  await page.reload();
  await page
    .getByTestId("arcp-appeal-review-api-status")
    .getByText("ARCP appeals API ready")
    .waitFor();
  await page
    .getByTestId("arcp-appeal-review-list")
    .locator("li", {
      hasText: "I want this ARCP outcome reviewed. · Submitted",
    })
    .first()
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Resolve submitted appeal" })
      .isEnabled())
  ) {
    throw new Error(
      "ARCP appeal resolve button should enable with a submitted appeal.",
    );
  }
  await page.getByRole("button", { name: "Resolve submitted appeal" }).click();
  await page
    .getByTestId("arcp-appeal-review-api-status")
    .getByText("ARCP appeal resolved")
    .waitFor();
  await page
    .getByTestId("arcp-appeal-review-list")
    .locator("li", {
      hasText: "I want this ARCP outcome reviewed. · Upheld",
    })
    .first()
    .getByText("Appeal reviewed and upheld.")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Resolve submitted appeal" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP appeal resolve button should disable after resolution.",
    );
  }
  await page
    .getByText("No submitted ARCP appeal is waiting for resolution.")
    .waitFor();
  await page.goto(`${baseUrl}/app/arcp/action-items`);
  await page
    .getByTestId("arcp-action-items-api-status")
    .getByText("ARCP action items API ready")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Complete open action item" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP action item complete button should disable without an open item.",
    );
  }
  await page
    .getByText("No open ARCP action item is waiting for completion.")
    .waitFor();
  if (await page.getByRole("button", { name: "Add action item" }).isEnabled()) {
    await page.getByRole("button", { name: "Add action item" }).click();
    await page
      .getByTestId("arcp-action-items-api-status")
      .getByText("ARCP action item created")
      .waitFor();
  }
  await page
    .getByTestId("arcp-action-item-list")
    .locator("li", {
      hasText: "Upload updated PDP evidence · Open",
    })
    .first()
    .getByText("Trainee 1 · 2026-09-01")
    .waitFor();
  if (
    !(await page.getByRole("button", { name: "Add action item" }).isDisabled())
  ) {
    throw new Error(
      "ARCP action item create button should disable after an item exists.",
    );
  }
  await page.getByText("An ARCP action item already exists.").waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Complete open action item" })
      .isEnabled())
  ) {
    throw new Error(
      "ARCP action item complete button should enable with an open item.",
    );
  }
  await page.getByRole("button", { name: "Complete open action item" }).click();
  await page
    .getByTestId("arcp-action-items-api-status")
    .getByText("ARCP action item completed")
    .waitFor();
  await page
    .getByTestId("arcp-action-item-list")
    .locator("li", {
      hasText: "Upload updated PDP evidence · Complete",
    })
    .first()
    .getByText("Trainee 1 · 2026-09-01")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Complete open action item" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP action item complete button should disable after completion.",
    );
  }
  await page
    .getByText("No open ARCP action item is waiting for completion.")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/arcp/schedule`);
  await page
    .getByTestId("arcp-schedule-api-status")
    .getByText("ARCP events API ready")
    .waitFor();
  let scheduledArcpInSmoke = false;
  if (await page.getByRole("button", { name: "Schedule ARCP" }).isEnabled()) {
    await page.getByRole("button", { name: "Schedule ARCP" }).click();
    await page
      .getByTestId("arcp-schedule-api-status")
      .getByText("ARCP event scheduled")
      .waitFor();
    scheduledArcpInSmoke = true;
  }
  await page.getByTestId("arcp-event-list").locator("li").first().waitFor();
  if (
    !(await page.getByRole("button", { name: "Schedule ARCP" }).isDisabled())
  ) {
    throw new Error(
      "ARCP schedule button should disable after scheduling an event.",
    );
  }
  await page.getByText("An ARCP event has already been scheduled.").waitFor();
  await page.goto(`${baseUrl}/app/admin/arcp/assignments`);
  await page
    .getByTestId("arcp-assignments-api-status")
    .getByText("ARCP reviewer assignments API ready")
    .waitFor();
  if (await page.getByRole("button", { name: "Assign reviewer" }).isEnabled()) {
    await page.getByRole("button", { name: "Assign reviewer" }).click();
    await page
      .getByTestId("arcp-assignments-api-status")
      .getByText("ARCP reviewer assigned")
      .waitFor();
  }
  await page
    .getByTestId("arcp-assignment-list")
    .locator("li", {
      hasText: "Reviewer 1 · Active",
    })
    .first()
    .getByText("Admin 1")
    .waitFor();
  if (
    !(await page.getByRole("button", { name: "Assign reviewer" }).isDisabled())
  ) {
    throw new Error(
      "ARCP assignment button should disable after a reviewer assignment exists.",
    );
  }
  await page.getByText("An ARCP reviewer assignment already exists.").waitFor();
  await page.goto(`${baseUrl}/app/admin/arcp/access-windows`);
  await page
    .getByTestId("arcp-access-api-status")
    .getByText("ARCP access windows API ready")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Revoke active access" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP access revoke button should disable without an active window.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Grant reviewer access" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Grant reviewer access" }).click();
    await page
      .getByTestId("arcp-access-api-status")
      .getByText("ARCP access window granted")
      .waitFor();
  }
  await page
    .getByTestId("arcp-access-list")
    .locator("li", {
      hasText: "Reviewer 1 · Active",
    })
    .first()
    .getByText("2026-09-24 to 2026-10-02")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Revoke active access" })
      .isEnabled())
  ) {
    throw new Error(
      "ARCP access revoke button should enable with an active window.",
    );
  }
  if (
    !(await page
      .getByRole("button", { name: "Grant reviewer access" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP access grant button should disable with an active window.",
    );
  }
  await page
    .getByText("An active ARCP access window already exists.")
    .waitFor();
  await page.getByRole("button", { name: "Revoke active access" }).click();
  await page
    .getByTestId("arcp-access-api-status")
    .getByText("ARCP access window revoked")
    .waitFor();
  await page
    .getByTestId("arcp-access-list")
    .locator("li", {
      hasText: "Reviewer 1 · Revoked",
    })
    .first()
    .getByText("2026-09-24 to 2026-10-02")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Revoke active access" })
      .isDisabled())
  ) {
    throw new Error("ARCP access revoke button should disable after revoke.");
  }
  if (
    !(await page
      .getByRole("button", { name: "Grant reviewer access" })
      .isEnabled())
  ) {
    throw new Error("ARCP access grant button should enable after revoke.");
  }
  await page.goto(`${baseUrl}/app/arcp/preparation-checks`);
  await page
    .getByTestId("arcp-preparation-api-status")
    .getByText("ARCP preparation checks API ready")
    .waitFor();
  if (await page.getByRole("button", { name: "Generate checks" }).isEnabled()) {
    await page.getByRole("button", { name: "Generate checks" }).click();
    await page
      .getByTestId("arcp-preparation-api-status")
      .getByText("ARCP preparation checks generated")
      .waitFor();
  }
  await page
    .getByTestId("arcp-preparation-list")
    .locator("li", {
      hasText: "Required forms present · Pass",
    })
    .first()
    .getByText("Submitted evidence is present.")
    .waitFor();
  if (
    !(await page.getByRole("button", { name: "Generate checks" }).isDisabled())
  ) {
    throw new Error(
      "ARCP preparation checks button should disable after checks exist.",
    );
  }
  await page
    .getByText("ARCP preparation checks have already been generated.")
    .waitFor();
  await page
    .getByTestId("arcp-preparation-list")
    .locator("li", {
      hasText: "MSF complete · Pass",
    })
    .first()
    .getByText("Released MSF evidence is available.")
    .waitFor();
  await page.goto(`${baseUrl}/app/arcp/details`);
  await page.getByTestId("arcp-detail-page").waitFor();
  await page
    .getByTestId("arcp-event-detail-list")
    .locator("li", { hasText: "2026-08-01 · Acknowledged" })
    .first()
    .getByText("Period 2025-08-01 to 2026-07-31")
    .waitFor();
  await page
    .getByTestId("arcp-assignment-detail-list")
    .locator("li", { hasText: "Reviewer 1 · Active" })
    .first()
    .getByText("Assigned by Admin 1")
    .waitFor();
  await page
    .getByTestId("arcp-access-detail-list")
    .locator("li", { hasText: "Reviewer 1 · Revoked" })
    .first()
    .getByText("2026-09-24 to 2026-10-02")
    .waitFor();
  await page
    .getByTestId("arcp-preparation-detail-list")
    .locator("li", { hasText: "MSF complete · Pass" })
    .first()
    .getByText("Released MSF evidence is available.")
    .waitFor();
  await page.getByTestId("arcp-package-detail").getByText("Frozen").waitFor();
  await page
    .getByTestId("arcp-outcome-form-detail")
    .getByText("1 · Satisfactory progress")
    .waitFor();
  await page
    .getByTestId("arcp-outcome-form-detail")
    .getByText("Form Submitted · Validation Valid · Outcome Released")
    .waitFor();
  await page
    .getByTestId("arcp-outcome-detail-list")
    .locator("li", { hasText: "2026-08-01 · Acknowledged" })
    .first()
    .waitFor();
  await page
    .getByTestId("arcp-note-detail-list")
    .locator("li", { hasText: "Panel discussion note captured. · Panel" })
    .first()
    .getByText("Reviewer 1")
    .waitFor();
  await page
    .getByTestId("arcp-appeal-detail-list")
    .locator("li", {
      hasText: "I want this ARCP outcome reviewed. · Upheld",
    })
    .first()
    .getByText("Appeal reviewed and upheld.")
    .waitFor();
  await page
    .getByTestId("arcp-action-detail-list")
    .locator("li", { hasText: "Upload updated PDP evidence · Complete" })
    .first()
    .getByText("Trainee 1")
    .waitFor();
  await page
    .getByTestId("arcp-action-detail-list")
    .locator("li", { hasText: "Upload updated PDP evidence · Complete" })
    .first()
    .getByText("Due 2026-09-01")
    .waitFor();
  await page.goto(`${baseUrl}/app/arcp/profile-prompts`);
  await page
    .getByTestId("arcp-profile-prompts-api-status")
    .getByText("ARCP profile prompts API ready")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Complete open prompt" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP profile prompt complete button should disable without an open prompt.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Create profile prompts" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Create profile prompts" }).click();
    await page
      .getByTestId("arcp-profile-prompts-api-status")
      .getByText("ARCP profile prompts created")
      .waitFor();
  }
  await page
    .getByTestId("arcp-profile-prompt-list")
    .locator("li", {
      hasText: "Update profile before ARCP · Open",
    })
    .first()
    .getByText("Trainee 1 · 2026-09-24")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create profile prompts" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP profile prompt create button should disable after prompts exist.",
    );
  }
  await page
    .getByText("ARCP profile prompts have already been created.")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Complete open prompt" })
      .isEnabled())
  ) {
    throw new Error(
      "ARCP profile prompt complete button should enable with an open prompt.",
    );
  }
  await page.goto(`${baseUrl}/app/notification-preferences`);
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Trainee portfolio")
    .waitFor();
  await page
    .getByTestId("notification-preferences-api-status")
    .getByText("Notification preferences API ready")
    .waitFor();
  await page.getByRole("button", { name: "Disable ARCP in-app" }).click();
  await page
    .getByTestId("notification-preferences-api-status")
    .getByText("Notification preference saved")
    .waitFor();
  await page
    .getByTestId("notification-preference-list")
    .locator("li", { hasText: "ARCP profile prompt · in-app off" })
    .first()
    .getByText("Email on · SMS off · Instant digest · Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Disable ARCP in-app" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP in-app disable button should disable when in-app notifications are already off.",
    );
  }
  await page
    .getByText("ARCP in-app notifications are already disabled.")
    .waitFor();
  await page.getByRole("button", { name: "Enable ARCP in-app" }).click();
  await page
    .getByTestId("notification-preference-list")
    .locator("li", { hasText: "ARCP profile prompt · in-app on" })
    .first()
    .getByText("Email on · SMS off · Instant digest · Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Enable ARCP in-app" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP in-app enable button should disable when in-app notifications are already on.",
    );
  }
  await page
    .getByText("ARCP in-app notifications are already enabled.")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/notification-templates`);
  await page
    .getByTestId("notification-templates-api-status")
    .getByText("Notification templates API ready")
    .waitFor();
  await page
    .getByRole("combobox", { name: "Template" })
    .selectOption({ label: "ARCP profile prompt · In-app" });
  await page.getByRole("combobox", { name: "Status" }).evaluate((select) => {
    if (!select.textContent?.includes("Active")) {
      throw new Error("Notification template status options should use readable labels.");
    }
  });
  await page.getByRole("textbox", { name: "Subject template" }).fill("");
  if (
    !(await page
      .getByRole("button", { name: "Save notification template" })
      .isDisabled())
  ) {
    throw new Error(
      "Notification template save should disable with a blank subject.",
    );
  }
  await page.getByText("Subject and body templates are required.").waitFor();
  await page
    .getByRole("textbox", { name: "Subject template" })
    .fill("  Action needed: {{title}}  ");
  await page
    .getByRole("textbox", { name: "Body template" })
    .fill("  Admin template: {{body}}  ");
  await page.getByRole("combobox", { name: "Status" }).selectOption("active");
  await page
    .getByTestId("notification-template-preview")
    .getByText("Action needed: Update profile before ARCP")
    .waitFor();
  await page
    .getByTestId("notification-template-preview")
    .getByText("Admin template: Complete before 2026-09-24.")
    .waitFor();
  await page
    .getByRole("button", { name: "Save notification template" })
    .click();
  await page
    .getByTestId("notification-templates-api-status")
    .getByText("Notification template saved")
    .waitFor();
  await page
    .getByTestId("admin-notification-template-list")
    .locator("li", {
      hasText: "ARCP profile prompt · In-app",
    })
    .first()
    .getByText("Action needed: {{title}} · Admin template: {{body}} · Active")
    .waitFor();
  await page.goto(`${baseUrl}/app/notifications`);
  await page
    .getByTestId("notifications-api-status")
    .getByText("Notifications API ready")
    .waitFor();
  await page
    .getByTestId("notification-list")
    .locator("li", {
      hasText: "Patient feedback link resent · Pending",
    })
    .first()
    .getByText(
      "In-app · Patient feedback link resent · Patient feedback link resent · updated-browser-patient@example.com · Not sent",
    )
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Create ARCP prompt notifications" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Create ARCP prompt notifications" })
      .click();
    await page
      .getByTestId("notifications-api-status")
      .getByText("Notifications created")
      .waitFor();
  }
  await page
    .getByTestId("notification-list")
    .locator("li", {
      hasText: "Update profile before ARCP · Unread",
    })
    .first()
    .getByText(
      "In-app · ARCP profile prompt · Action needed: Update profile before ARCP",
    )
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create ARCP prompt notifications" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP prompt notification create button should disable after a prompt notification exists.",
    );
  }
  await page
    .getByText("ARCP prompt notifications have already been created.")
    .waitFor();
  await page
    .getByTestId("notification-template-list")
    .locator("li", {
      hasText: "ARCP profile prompt · In-app",
    })
    .first()
    .getByText("Action needed: {{title}} · Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Deliver due notifications" })
      .isEnabled())
  ) {
    throw new Error(
      "Notification delivery button should enable with pending notifications.",
    );
  }
  await page.getByRole("button", { name: "Deliver due notifications" }).click();
  await page
    .getByTestId("notifications-api-status")
    .getByText("Notifications delivered")
    .waitFor();
  await page
    .getByTestId("notification-list")
    .locator("li", {
      hasText: "Update profile before ARCP · Sent",
    })
    .first()
    .getByText(
      "In-app · ARCP profile prompt · Action needed: Update profile before ARCP · user · Sent",
    )
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Deliver due notifications" })
      .isDisabled())
  ) {
    throw new Error(
      "Notification delivery button should disable after pending notifications are delivered.",
    );
  }
  await page
    .getByText("No pending notifications are waiting for delivery.")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Mark delivered notification read" })
      .isEnabled())
  ) {
    throw new Error(
      "Notification read button should enable with unread or sent notifications.",
    );
  }
  await page
    .getByRole("button", { name: "Mark delivered notification read" })
    .click();
  await page
    .getByTestId("notifications-api-status")
    .getByText("Notification marked read")
    .waitFor();
  await page
    .getByTestId("notification-list")
    .locator("li", {
      hasText: "Update profile before ARCP · Read",
    })
    .first()
    .waitFor();
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const readButton = page.getByRole("button", {
      name: "Mark delivered notification read",
    });
    if (await readButton.isDisabled()) break;
    await readButton.click();
    await page
      .getByTestId("notifications-api-status")
      .getByText("Notification marked read")
      .waitFor();
  }
  if (
    !(await page
      .getByRole("button", { name: "Mark delivered notification read" })
      .isDisabled())
  ) {
    throw new Error(
      "Notification read button should disable after readable notifications are read.",
    );
  }
  await page.goto(`${baseUrl}/app/notification-preferences`);
  await page
    .getByTestId("notification-preferences-api-status")
    .getByText("Notification preferences API ready")
    .waitFor();
  await page
    .getByRole("button", { name: "Enable ARCP SMS daily digest" })
    .click();
  await page
    .getByTestId("notification-preference-list")
    .locator("li", { hasText: "ARCP profile prompt · in-app on" })
    .first()
    .getByText("Email on · SMS on · Daily digest · Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Enable ARCP SMS daily digest" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP SMS daily digest button should disable when SMS daily digest is already active.",
    );
  }
  await page.getByText("ARCP SMS daily digest is already enabled.").waitFor();
  await page.goto(`${baseUrl}/app/admin/notification-preferences`);
  await page
    .getByTestId("admin-notification-preferences-api-status")
    .getByText("Notification preferences API ready")
    .waitFor();
  await page
    .getByRole("button", { name: "Enable admin SMS weekly digest" })
    .click();
  await page
    .getByTestId("admin-notification-preferences-api-status")
    .getByText("Admin notification preference saved")
    .waitFor();
  await page
    .getByTestId("admin-notification-preference-list")
    .locator("li", {
      hasText: "ARCP blocker escalation · in-app on",
    })
    .first()
    .getByText("Email off · SMS on · Weekly digest · Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Enable admin SMS weekly digest" })
      .isDisabled())
  ) {
    throw new Error(
      "Admin SMS weekly digest button should disable when SMS weekly digest is already active.",
    );
  }
  await page.getByText("Admin SMS weekly digest is already enabled.").waitFor();
  await page.goto(`${baseUrl}/app/reminders`);
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Trainee portfolio")
    .waitFor();
  await page
    .getByTestId("reminders-api-status")
    .getByText("Reminders API ready")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Generate due reminders" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Generate due reminders" }).click();
    await page
      .getByTestId("reminders-api-status")
      .getByText("Reminders generated")
      .waitFor();
  }
  if (scheduledArcpInSmoke) {
    await page
      .getByTestId("reminder-list")
      .locator("li", {
        hasText: "ARCP scheduled · Unread",
      })
      .first()
      .getByText("ARCP review scheduled")
      .waitFor();
  }
  await page
    .getByTestId("reminder-list")
    .locator("li", {
      hasText: "Patient feedback response reminder",
    })
    .first()
    .getByText("Patient feedback response still outstanding")
    .waitFor();
  await page
    .getByTestId("reminder-list")
    .locator("li", {
      hasText: "Book supervision follow-up",
    })
    .first()
    .getByText("PDP action")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate due reminders" })
      .isDisabled())
  ) {
    throw new Error(
      "Reminder generation button should disable after reminders exist.",
    );
  }
  await page
    .getByText("Patient feedback reminders have already been generated.")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/notifications`);
  await page
    .getByTestId("admin-notification-list")
    .locator("li", {
      hasText: "ARCP blockers remain",
    })
    .first()
    .getByText("In-app · ARCP blocker escalation")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Retry failed admin notification" })
      .isDisabled())
  ) {
    throw new Error(
      "Admin notification retry button should disable without a failed notification.",
    );
  }
  await page.evaluate(async () => {
    const response = await fetch("/api/v1/admin/notifications");
    const body = await response.json();
    const notification = body.notifications.find(
      (item) =>
        item.notificationType === "arcp.blocker_escalation" &&
        item.channel === "sms" &&
        item.status === "pending",
    );
    if (!notification) {
      throw new Error("No pending admin SMS notification to fail.");
    }
    const failResponse = await fetch(
      `/api/v1/notifications/${notification.id}/fail`,
      {
        method: "POST",
        body: JSON.stringify({ reason: "browser smoke provider rejected" }),
        headers: { "content-type": "application/json" },
      },
    );
    if (!failResponse.ok) {
      throw new Error("Admin notification failure setup failed.");
    }
  });
  if (
    !(await page
      .getByRole("button", { name: "Deliver admin notifications" })
      .isEnabled())
  ) {
    throw new Error(
      "Admin notification delivery button should enable with pending notifications.",
    );
  }
  await page
    .getByRole("button", { name: "Deliver admin notifications" })
    .click();
  await page
    .getByTestId("admin-notifications-api-status")
    .getByText("Admin notifications delivered")
    .waitFor();
  await page
    .getByTestId("admin-notification-list")
    .locator("li", {
      hasText: "ARCP blockers remain",
    })
    .first()
    .getByText("In-app · ARCP blocker escalation")
    .waitFor();
  await page
    .getByTestId("admin-notification-list")
    .locator("li", {
      hasText: "ARCP blockers remain · Failed",
    })
    .first()
    .getByText("SMS · ARCP blocker escalation")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Deliver admin notifications" })
      .isDisabled())
  ) {
    throw new Error(
      "Admin notification delivery button should disable after pending notifications are delivered.",
    );
  }
  await page
    .getByText("No pending admin notifications are waiting for delivery.")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Retry failed admin notification" })
      .isEnabled())
  ) {
    throw new Error(
      "Admin notification retry button should enable with a failed notification.",
    );
  }
  await page
    .getByTestId("admin-notification-delivery-history")
    .locator("li", {
      hasText: "Notification delivery failed · Notification delivery",
    })
    .first()
    .waitFor();
  await page
    .getByRole("button", { name: "Retry failed admin notification" })
    .click();
  await page
    .getByTestId("admin-notifications-api-status")
    .getByText("Admin notification retried")
    .waitFor();
  await page
    .getByTestId("admin-notification-list")
    .locator("li", {
      hasText: "ARCP blockers remain · Pending",
    })
    .first()
    .getByText("SMS · ARCP blocker escalation")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Retry failed admin notification" })
      .isDisabled())
  ) {
    throw new Error(
      "Admin notification retry button should disable after retry.",
    );
  }
  await page
    .getByTestId("admin-notification-delivery-history")
    .locator("li", {
      hasText: "Notification delivery requeued · Notification delivery",
    })
    .first()
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Mark admin notification read" })
      .isEnabled())
  ) {
    throw new Error(
      "Admin notification read button should enable with non-read notifications.",
    );
  }
  await page
    .getByRole("button", { name: "Mark admin notification read" })
    .click();
  await page
    .getByTestId("admin-notifications-api-status")
    .getByText("Admin notification marked read")
    .waitFor();
  await page
    .getByTestId("admin-notification-list")
    .locator("li", {
      hasText: "ARCP blockers remain · Read",
    })
    .first()
    .getByText("In-app · ARCP blocker escalation")
    .waitFor();
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const readButton = page.getByRole("button", {
      name: "Mark admin notification read",
    });
    if (await readButton.isDisabled()) break;
    await readButton.click();
    await page
      .getByTestId("admin-notifications-api-status")
      .getByText("Admin notification marked read")
      .waitFor();
  }
  if (
    !(await page
      .getByRole("button", { name: "Mark admin notification read" })
      .isDisabled())
  ) {
    throw new Error(
      "Admin notification read button should disable after all admin notifications are read.",
    );
  }
  await page.goto(`${baseUrl}/app/tasks`);
  await page
    .getByTestId("tasks-api-status")
    .getByText("Tasks API ready")
    .waitFor();
  if (
    await page.getByRole("button", { name: "Complete open task" }).isEnabled()
  ) {
    await page
      .getByTestId("task-list")
      .locator("li", { hasText: "Book supervision follow-up · Open" })
      .first()
      .getByText("Review PDP")
      .waitFor();
  }
  if (
    await page
      .getByRole("button", { name: "Create tasks from reminders" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Create tasks from reminders" })
      .click();
    await page
      .getByTestId("tasks-api-status")
      .getByText("Tasks created")
      .waitFor();
  }
  if (
    !(await page
      .getByRole("button", { name: "Create tasks from reminders" })
      .isDisabled())
  ) {
    throw new Error(
      "Task create button should disable after workflow tasks exist.",
    );
  }
  await page.getByText("Workflow tasks have already been created.").waitFor();
  if (scheduledArcpInSmoke) {
    await page
      .getByTestId("task-list")
      .locator("li", {
        hasText: "ARCP review scheduled · Open",
      })
      .first()
      .getByText("Sign ARCP")
      .waitFor();
    if (
      !(await page
        .getByRole("button", { name: "Complete open task" })
        .isEnabled())
    ) {
      throw new Error("Task complete button should enable with an open task.");
    }
    await page
      .getByTestId("workflow-rule-list")
      .locator("li", {
        hasText: "Create task from ARCP scheduled · Active",
      })
      .first()
      .getByText("Notification ARCP scheduled")
      .waitFor();
    await page
      .getByTestId("workflow-event-list")
      .locator("li", {
        hasText: "Notification ARCP scheduled · Notification task",
      })
      .first()
      .getByText("ARCP event")
      .waitFor();
    await page.getByRole("button", { name: "Complete open task" }).click();
    await page
      .getByTestId("tasks-api-status")
      .getByText("Task completed")
      .waitFor();
    await page
      .getByTestId("task-list")
      .locator("li", {
        hasText: "ARCP review scheduled · Done",
      })
      .first()
      .waitFor();
  }
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const completeTaskButton = page.getByRole("button", {
      name: "Complete open task",
    });
    if (await completeTaskButton.isDisabled()) break;
    await completeTaskButton.click();
    await page
      .getByTestId("tasks-api-status")
      .getByText("Task completed")
      .waitFor();
  }
  if (
    !(await page
      .getByRole("button", { name: "Complete open task" })
      .isDisabled())
  ) {
    throw new Error(
      "Task complete button should disable after completing open tasks.",
    );
  }
  await page.goto(`${baseUrl}/app/deanery/training`);
  await page
    .getByTestId("deanery-training-dashboard")
    .getByText("Deanery training")
    .waitFor();
  await page.locator(".sidebar a.nav-primary").getByText("Reporting").waitFor();
  for (const label of [
    "Review requests",
    "ESR reports",
    "ARCP events",
    "ARCP checks",
    "Appeals",
    "Action items",
    "Profile prompts",
    "Reminder notifications",
    "Tasks",
  ]) {
    await page
      .getByTestId("deanery-training-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/auditor/dashboard`);
  await page
    .getByTestId("auditor-dashboard")
    .getByText("Auditor dashboard")
    .waitFor();
  for (const label of [
    "Workflow events",
    "Export audit events",
    "AI audit events",
    "Notification delivery events",
    "Workflow rules",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("auditor-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/arcp/profile-prompts`);
  await page
    .getByTestId("arcp-profile-prompts-api-status")
    .getByText("ARCP profile prompts API ready")
    .waitFor();
  for (let index = 0; index < 2; index += 1) {
    if (
      !(await page
        .getByRole("button", { name: "Complete open prompt" })
        .isEnabled())
    ) {
      break;
    }
    await page.getByRole("button", { name: "Complete open prompt" }).click();
    await page
      .getByTestId("arcp-profile-prompts-api-status")
      .getByText("ARCP profile prompt completed")
      .waitFor();
  }
  await page
    .getByTestId("arcp-profile-prompt-list")
    .locator("li", {
      hasText: "Confirm review folders before ARCP · Complete",
    })
    .first()
    .getByText("Trainee 1 · 2026-09-24")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Complete open prompt" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP profile prompt complete button should disable after all prompts are complete.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/supervision`);
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervision API ready")
    .waitFor();
  await page.getByRole("button", { name: "Nominate supervisor" }).click();
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervisor nominated")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-list")
    .locator("li", {
      hasText: "Supervisor 2 · Clinical supervisor · Nominated",
    })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "Nominated · Trainee 1" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/notifications`);
  await page
    .getByTestId("notification-list")
    .locator("li", { hasText: "Supervisor nomination created · Unread" })
    .first()
    .locator("small")
    .getByText("In-app · Supervisor nomination created")
    .waitFor();
  await page.goto(`${baseUrl}/app/tasks`);
  await page
    .getByTestId("task-list")
    .locator("li", { hasText: "Supervisor nomination pending · Open" })
    .first()
    .getByText("Review PDP · Normal · Supervisor 2")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/supervision`);
  await page
    .getByRole("button", { name: "Accept supervisor nomination" })
    .click();
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervisor relationship accepted")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-list")
    .locator("li", { hasText: "Supervisor 2 · Clinical supervisor · Active" })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "Accepted · Supervisor 2" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/tasks`);
  await page
    .getByTestId("task-list")
    .locator("li", { hasText: "Supervisor nomination pending · Done" })
    .first()
    .getByText("Review PDP · Normal · Supervisor 2")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/supervision`);
  await page
    .getByRole("button", { name: "Extend active supervisor relationship" })
    .click();
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervisor relationship extended")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-list")
    .locator("li", { hasText: "Supervisor 2 · Clinical supervisor · Active" })
    .first()
    .getByText("2026-07-01 to 2026-12-31")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "Extended · Trainee 1" })
    .first()
    .waitFor();
  await page.getByRole("button", { name: "Change supervisor role" }).click();
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervisor role changed")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-list")
    .locator("li", {
      hasText: "Supervisor 2 · Educational supervisor · Active",
    })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "Role changed · Trainee 1" })
    .first()
    .waitFor();
  await page
    .getByRole("button", {
      name: "End active supervisor relationship",
      exact: true,
    })
    .click();
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervisor relationship ended")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-list")
    .locator("li", { hasText: "Supervisor 2 · Educational supervisor · Ended" })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "Ended · Trainee 1" })
    .first()
    .waitFor();
  if (
    await page.getByRole("button", { name: "Request ESR review" }).isEnabled()
  ) {
    await page.getByRole("button", { name: "Request ESR review" }).click();
    await page
      .getByTestId("supervision-api-status")
      .getByText("Review request sent")
      .waitFor();
  }
  await page
    .getByTestId("review-request-list")
    .locator("li", { hasText: "ESR · Sent" })
    .first()
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Request ESR review" })
      .isDisabled())
  ) {
    throw new Error(
      "ESR review request button should disable after a request exists.",
    );
  }
  await page.getByText("An ESR review request already exists.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Submit educational supervisor report" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Submit educational supervisor report" })
      .click();
    await page
      .getByTestId("supervision-api-status")
      .getByText("Supervisor report submitted")
      .waitFor();
  }
  await page
    .getByTestId("supervisor-report-list")
    .getByText("Educational supervisor report · Submitted")
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-report-pdp-summary-list")
    .locator("li", { hasText: "Follow-up reflection · In Progress" })
    .first()
    .getByText("Frozen PDP summary")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Submit educational supervisor report" })
      .isDisabled())
  ) {
    throw new Error(
      "Supervisor report button should disable after a report exists.",
    );
  }
  await page
    .getByText("An educational supervisor report has already been submitted.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Record supervision meeting" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Record supervision meeting" })
      .click();
    await page
      .getByTestId("supervision-api-status")
      .getByText("Supervision meeting recorded")
      .waitFor();
  }
  await page
    .getByTestId("supervision-meeting-list")
    .locator("li", { hasText: "Regular · Completed" })
    .first()
    .getByText("Reviewed case-log evidence and assessment progress.")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/supervision/details`);
  await page
    .getByTestId("supervision-detail-status")
    .getByText("Supervision detail API ready")
    .waitFor();
  await page
    .getByTestId("review-request-detail-list")
    .locator("li", { hasText: "ESR · Sent" })
    .first()
    .getByTestId("review-request-event-detail-list")
    .locator("li", { hasText: "Sent · Trainee 1" })
    .first()
    .waitFor();
  await page
    .getByTestId("supervision-meeting-detail-list")
    .locator("li", { hasText: "Regular · Completed" })
    .first()
    .getByTestId("supervision-attendee-detail-list")
    .locator("li", { hasText: "Trainee 1 · Trainee" })
    .first()
    .waitFor();
  await page
    .getByTestId("supervision-meeting-detail-list")
    .locator("li", { hasText: "Regular · Completed" })
    .first()
    .getByTestId("supervision-action-detail-list")
    .locator("li", { hasText: "Add reflective PDP action · Open" })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-report-detail-list")
    .locator("li", { hasText: "Educational supervisor report · Submitted" })
    .first()
    .getByText("Form submission")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/exports`);
  await page
    .getByTestId("export-api-status")
    .getByText("Exports API ready")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Request portfolio PDF export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Request portfolio PDF export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("Export requested")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "Portfolio PDF · Queued" })
    .first()
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Complete portfolio PDF export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Complete portfolio PDF export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("Portfolio PDF export completed")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "Portfolio PDF · Completed" })
    .first()
    .getByText("application/pdf")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Request portfolio PDF export" })
      .isDisabled())
  ) {
    throw new Error(
      "Export request button should disable after an export job exists.",
    );
  }
  await page.getByText("A portfolio export job already exists.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Request portfolio ZIP export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Request portfolio ZIP export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("Portfolio ZIP export requested")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "Portfolio ZIP · Queued" })
    .first()
    .getByText("Attachments included")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Complete portfolio ZIP export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Complete portfolio ZIP export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("Portfolio ZIP export completed")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "Portfolio ZIP · Completed" })
    .first()
    .getByText("application/zip")
    .waitFor();
  await page
    .getByText("A portfolio ZIP export job already exists.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Request CSV report export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Request CSV report export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("CSV report export requested")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "CSV report · Queued" })
    .first()
    .getByText("Portfolio activity summary")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Complete CSV report export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Complete CSV report export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("CSV report export completed")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "CSV report · Completed" })
    .first()
    .getByText("text/csv")
    .waitFor();
  await page.getByText("A CSV report export job already exists.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Request audit-log export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Request audit-log export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("Audit-log export requested")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "Audit log · Queued" })
    .first()
    .getByText("Export, Read")
    .waitFor();
  await page.getByText("An audit-log export job already exists.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Request ARCP pack export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Request ARCP pack export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("ARCP pack export requested")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "ARCP pack · Queued" })
    .first()
    .getByText("ARCP event")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Request ARCP pack export" })
      .isDisabled())
  ) {
    throw new Error(
      "ARCP pack export button should disable after an ARCP pack job exists.",
    );
  }
  await page.getByText("An ARCP pack export job already exists.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Complete ARCP pack export" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Complete ARCP pack export" })
      .click();
    await page
      .getByTestId("export-api-status")
      .getByText("ARCP pack export completed")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "ARCP pack · Completed" })
    .first()
    .getByText("application/json")
    .waitFor();
  await page
    .getByTestId("export-audit-list")
    .locator("li", { hasText: "Export · Portfolio" })
    .first()
    .waitFor();
  await page
    .getByTestId("export-audit-list")
    .locator("li", { hasText: "Export · ARCP event" })
    .first()
    .waitFor();
  await page
    .getByTestId("export-audit-list")
    .locator("li", { hasText: "Export · Audit log" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/imports`);
  await page
    .getByTestId("imports-api-status")
    .getByText("Imports API ready")
    .waitFor();
  await page
    .getByTestId("import-template-list")
    .locator("li", { hasText: "Legacy activities CSV · Active" })
    .first()
    .waitFor();
  await page
    .getByRole("button", { name: "Update import mapping template" })
    .click();
  await page
    .getByTestId("imports-api-status")
    .getByText("Import mapping template updated")
    .waitFor();
  await page
    .getByTestId("import-template-list")
    .locator("li", { hasText: "Activities CSV v2 · Active" })
    .first()
    .waitFor();
  await page
    .getByTestId("retention-policy-list")
    .locator("li", { hasText: "Portfolio · Active" })
    .first()
    .waitFor();
  await page
    .getByRole("button", { name: "Update activity retention policy" })
    .click();
  await page
    .getByTestId("imports-api-status")
    .getByText("Retention policy updated")
    .waitFor();
  await page
    .getByTestId("retention-policy-list")
    .locator("li", { hasText: "Activity · Active" })
    .first()
    .getByText(
      "Retain for 84 months · Archive after 72 months · Delete after 96 months · Training record governance",
    )
    .waitFor();
  if (
    await page.getByRole("button", { name: "Run legacy import" }).isEnabled()
  ) {
    await page.getByRole("button", { name: "Run legacy import" }).click();
    await page
      .getByTestId("imports-api-status")
      .getByText("Legacy import completed")
      .waitFor();
  }
  await page
    .getByTestId("import-batch-list")
    .locator("li", { hasText: "Activities · Completed" })
    .first()
    .getByText("Legacy portfolio")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Run legacy import" })
      .isDisabled())
  ) {
    throw new Error(
      "Legacy import button should disable after an import batch exists.",
    );
  }
  await page.getByText("A legacy import batch already exists.").waitFor();
  await page
    .getByTestId("import-row-list")
    .locator("li", { hasText: "legacy-001 · Imported" })
    .first()
    .getByText("Valid · Activity")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Run failed import check" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Run failed import check" }).click();
    await page
      .getByTestId("imports-api-status")
      .getByText("Failed import row recorded")
      .waitFor();
  }
  await page
    .getByTestId("import-row-error-list")
    .locator("li", { hasText: "legacy-err-001 · Failed" })
    .first()
    .getByText("Invalid")
    .waitFor();
  await page
    .getByTestId("import-row-error-list")
    .locator("li", { hasText: "legacy-err-001 · Failed" })
    .first()
    .getByText("Row number")
    .waitFor();
  await page
    .getByTestId("import-row-error-list")
    .locator("li", { hasText: "Missing required title for imported activity." })
    .first()
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Run failed import check" })
      .isDisabled())
  ) {
    throw new Error(
      "Failed import check button should disable after an error row exists.",
    );
  }
  await page.getByText("A failed import row already exists.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Roll back completed legacy import" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Roll back completed legacy import" })
      .click();
    await page
      .getByTestId("imports-api-status")
      .getByText("Legacy import rolled back")
      .waitFor();
  }
  await page
    .getByTestId("import-batch-list")
    .locator("li", { hasText: "Activities · Rolled back" })
    .first()
    .getByText("Legacy portfolio")
    .waitFor();
  await page
    .getByTestId("import-row-list")
    .locator("li", { hasText: "legacy-001 · Rolled back" })
    .first()
    .getByText("Valid · Activity")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Upload staged legacy import" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Upload staged legacy import" })
      .click();
    await page
      .getByTestId("imports-api-status")
      .getByText("Staged legacy import uploaded")
      .waitFor();
  }
  await page
    .getByTestId("import-batch-list")
    .locator("li", { hasText: "Activities · Uploaded" })
    .first()
    .getByText("Legacy portfolio")
    .waitFor();
  await page.getByText("A staged legacy import already exists.").waitFor();
  await page.getByText("A staged import is ready for validation.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Validate staged legacy import" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Validate staged legacy import" })
      .click();
    await page
      .getByTestId("imports-api-status")
      .getByText("Staged legacy import validated")
      .waitFor();
  }
  await page
    .getByTestId("import-batch-list")
    .locator("li", { hasText: "Activities · Ready" })
    .first()
    .getByText("Legacy portfolio")
    .waitFor();
  await page
    .getByTestId("import-row-list")
    .locator("li", { hasText: "legacy-staged-001 · Pending" })
    .first()
    .getByText("Valid · None")
    .waitFor();
  await page.getByText("A staged import is ready to complete.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Complete staged legacy import" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Complete staged legacy import" })
      .click();
    await page
      .getByTestId("imports-api-status")
      .getByText("Staged legacy import completed")
      .waitFor();
  }
  await page
    .getByTestId("import-batch-list")
    .locator("li", { hasText: "Activities · Completed" })
    .first()
    .getByText("Legacy portfolio")
    .waitFor();
  await page
    .getByTestId("import-row-list")
    .locator("li", { hasText: "legacy-staged-001 · Imported" })
    .first()
    .getByText("Valid · Activity")
    .waitFor();
  await page.getByText("A completed import can be rolled back.").waitFor();
  await page.goto(`${baseUrl}/app/admin/migration`);
  await page
    .getByTestId("migration-api-status")
    .getByText("Migration API ready")
    .waitFor();
  await page
    .getByTestId("dedicated-migration-state")
    .getByText("Active")
    .waitFor();
  await page
    .getByTestId("migration-batch-list")
    .locator("li", { hasText: "Activities · Completed" })
    .first()
    .getByText("Legacy portfolio")
    .waitFor();
  await page
    .getByTestId("migration-row-list")
    .locator("li", { hasText: "legacy-staged-001 · Imported" })
    .first()
    .getByText("Valid · Activity")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Enable read-only migration mode" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Enable read-only migration mode" })
      .click();
    await page
      .getByTestId("migration-api-status")
      .getByText("Read-only migration mode enabled")
      .waitFor();
  }
  await page
    .getByTestId("dedicated-migration-state")
    .getByText("Read only")
    .waitFor();
  await page.getByText("Read-only migration mode is already active.").waitFor();
  await page.goto(`${baseUrl}/app/admin/imports`);
  await page.getByTestId("migration-state").getByText("Read only").waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Enable read-only migration mode" })
      .isDisabled())
  ) {
    throw new Error(
      "Read-only migration button should disable when read-only mode is active.",
    );
  }
  await page.getByText("Read-only migration mode is already active.").waitFor();
  await page.goto(`${baseUrl}/app/admin/retention`);
  await page
    .getByTestId("retention-api-status")
    .getByText("Retention API ready")
    .waitFor();
  await page
    .getByTestId("retention-migration-state")
    .getByText("Read only")
    .waitFor();
  await page
    .getByTestId("dedicated-retention-policy-list")
    .locator("li", { hasText: "Activity · Active" })
    .first()
    .waitFor();
  await page.getByRole("button", { name: "Update retention policy" }).click();
  await page
    .getByTestId("retention-api-status")
    .getByText("Retention policy updated")
    .waitFor();
  await page
    .getByTestId("dedicated-retention-policy-list")
    .locator("li", { hasText: "Activity · Active" })
    .first()
    .getByText(
      "Retain for 84 months · Archive after 72 months · Delete after 96 months · Training record governance",
    )
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/archive-jobs`);
  await page
    .getByTestId("archive-jobs-api-status")
    .getByText("Archive jobs API ready")
    .waitFor();
  await page
    .getByRole("button", { name: "Queue portfolio archive job" })
    .click();
  await page
    .getByTestId("archive-jobs-api-status")
    .getByText("Archive job queued")
    .waitFor();
  await page
    .getByTestId("archive-job-list")
    .locator("li", { hasText: "Portfolio · Queued" })
    .first()
    .getByText(/policy .+/)
    .waitFor();
  await page.getByRole("button", { name: "Complete archive job" }).click();
  await page
    .getByTestId("archive-jobs-api-status")
    .getByText("Archive job completed")
    .waitFor();
  await page
    .getByTestId("archive-job-list")
    .locator("li", { hasText: "Portfolio · Completed" })
    .first()
    .waitFor();
  await page
    .getByRole("button", { name: "Queue portfolio archive job" })
    .click();
  await page
    .getByTestId("archive-jobs-api-status")
    .getByText("Archive job queued")
    .waitFor();
  await page.getByRole("button", { name: "Fail archive job" }).click();
  await page
    .getByTestId("archive-jobs-api-status")
    .getByText("Archive job failed")
    .waitFor();
  await page
    .getByTestId("archive-job-list")
    .locator("li", { hasText: "Portfolio · Failed" })
    .first()
    .waitFor();
  await page.getByRole("button", { name: "Retry failed archive job" }).click();
  await page
    .getByTestId("archive-jobs-api-status")
    .getByText("Archive job retried")
    .waitFor();
  await page
    .getByTestId("archive-job-list")
    .locator("li", { hasText: "Portfolio · Queued" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/exams`);
  await page
    .getByTestId("exams-api-status")
    .getByText("Exam results API ready")
    .waitFor();
  if (
    await page.getByRole("button", { name: "Import AKT result" }).isEnabled()
  ) {
    await page.getByRole("button", { name: "Import AKT result" }).click();
    await page
      .getByTestId("exams-api-status")
      .getByText("Exam result imported")
      .waitFor();
  }
  await page
    .getByTestId("exam-type-list")
    .locator("li", { hasText: "AKT · Active" })
    .first()
    .getByText("Applied Knowledge Test")
    .waitFor();
  await page
    .getByTestId("exam-diet-list")
    .locator("li", { hasText: "Spring 2026 · Active" })
    .first()
    .waitFor();
  await page
    .getByTestId("admin-exam-result-list")
    .locator("li", { hasText: "Applied Knowledge Test · Pass" })
    .first()
    .getByText("Score 82%")
    .waitFor();
  await page
    .getByTestId("admin-exam-result-list")
    .locator("li", { hasText: "Applied Knowledge Test · Pass" })
    .first()
    .getByText("Source reference")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Import AKT result" })
      .isDisabled())
  ) {
    throw new Error(
      "Exam result import button should disable after a result exists.",
    );
  }
  await page.getByText("An exam result has already been imported.").waitFor();
  await page.goto(`${baseUrl}/app/admin/ai`);
  await page
    .getByTestId("ai-api-status")
    .getByText("AI governance API ready")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/ai-policy`);
  await page
    .getByTestId("ai-policy-status")
    .getByText("AI policy API ready")
    .waitFor();
  await page
    .getByTestId("ai-policy-list")
    .locator("li", { hasText: "demo-ai-policy · Active" })
    .first()
    .getByText("Human review Required")
    .waitFor();
  await page
    .getByTestId("ai-policy-purpose-list")
    .locator("li", { hasText: "Case log de-identification" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-model-profile-list")
    .locator("li", { hasText: "Demo AI provider · Rules engine" })
    .first()
    .getByText("Local data region")
    .waitFor();
  await page
    .getByTestId("ai-prompt-template-list")
    .locator("li", { hasText: "Evidence mapping prompt · 2026.1" })
    .first()
    .getByText("Mapping · Active")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/activities/ai-check`);
  await page
    .getByTestId("activity-ai-check-subject")
    .getByText(/[A-Za-z -]+ · Redaction [A-Za-z ]+ · Curriculum mappings \d+/)
    .waitFor();
  await page.getByTestId("activity-ai-check-subject").evaluate((subject) => {
    if (subject.textContent?.includes("hlo1")) {
      throw new Error("Activity AI-check subject should not expose raw curriculum node IDs.");
    }
  });
  if (
    await page
      .getByRole("button", { name: "Run activity AI check" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Run activity AI check" }).click();
    await page
      .getByTestId("activity-ai-check-status")
      .getByText("AI redaction finding generated")
      .waitFor();
  }
  await page
    .getByTestId("activity-ai-finding-list")
    .locator("li", {
      hasText: "Finding type Rare identifier · Severity Low · Status Open",
    })
    .first()
    .getByText("Generalise clinical setting before submission.")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/compliance`);
  await page
    .getByTestId("compliance-readiness")
    .getByText("Redaction blocked")
    .waitFor();
  await page
    .getByTestId("redaction-readiness-blockers")
    .getByText("Warning Redaction Status")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/evidence/new`);
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "safety AI PHI scan Warning" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/activities/ai-check`);
  await page
    .getByTestId("activity-ai-finding-list")
    .locator("li", {
      hasText: "Finding type Rare identifier · Severity Low · Status Open",
    })
    .first()
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Run activity AI check" })
      .isDisabled())
  ) {
    throw new Error(
      "Activity AI check button should disable after a finding exists.",
    );
  }
  if (
    !(await page
      .getByRole("button", { name: "Accept activity redaction finding" })
      .isEnabled())
  ) {
    throw new Error(
      "Activity AI finding review button should enable for an open finding.",
    );
  }
  await page
    .getByRole("button", { name: "Accept activity redaction finding" })
    .click();
  await page
    .getByTestId("activity-ai-check-status")
    .getByText("AI redaction finding reviewed")
    .waitFor();
  await page
    .getByTestId("activity-ai-finding-list")
    .locator("li", {
      hasText: "Finding type Rare identifier · Severity Low · Status Accepted",
    })
    .first()
    .getByText("Trainee 1")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Accept activity redaction finding" })
      .isDisabled())
  ) {
    throw new Error(
      "Activity AI finding review button should disable after review.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/evidence/new`);
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "safety Human review Passed" })
    .first()
    .getByText("Redaction Passed")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/ai`);
  await page
    .getByTestId("ai-redaction-finding-list")
    .locator("li", {
      hasText: "Finding type Rare identifier · Severity Low · Status Accepted",
    })
    .first()
    .getByText("Suggested replacement Generalise clinical setting before submission.")
    .waitFor();
  await page
    .getByTestId("ai-redaction-finding-list")
    .locator("li", {
      hasText: "Finding type Rare identifier · Severity Low · Status Accepted",
    })
    .first()
    .getByText("Activity ID")
    .waitFor();
  await page
    .getByTestId("ai-redaction-finding-list")
    .locator("li", {
      hasText: "Finding type Rare identifier · Severity Low · Status Accepted",
    })
    .first()
    .getByText("Reviewer Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-redaction-finding-list")
    .locator("li", {
      hasText: "Finding type Rare identifier · Severity Low · Status Accepted",
    })
    .first()
    .getByText("Reviewed at")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Accept pending suggestion" })
      .isDisabled())
  ) {
    throw new Error(
      "AI accept button should disable without a pending suggestion.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate evidence feedback" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Generate evidence feedback" })
      .click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI evidence feedback generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Evidence quality · Status Pending" })
    .first()
    .getByText("AI-generated evidence feedback")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Evidence quality · Status Pending" })
    .first()
    .getByText("Confidence")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Evidence quality · Status Pending" })
    .first()
    .getByText("Source")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate evidence feedback" })
      .isDisabled())
  ) {
    throw new Error(
      "AI evidence feedback button should disable after feedback exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate portfolio gap summary" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Generate portfolio gap summary" })
      .click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI portfolio gap summary generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Portfolio gap summary · Status Pending" })
    .first()
    .getByText("AI-generated portfolio gap summary")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Portfolio gap summary · Status Pending" })
    .first()
    .getByText("Readiness blockers")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate portfolio gap summary" })
      .isDisabled())
  ) {
    throw new Error(
      "AI portfolio gap summary button should disable after summary exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate PDP suggestion" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Generate PDP suggestion" }).click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI PDP suggestion generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type PDP suggestion · Status Pending" })
    .first()
    .getByText("Strengthen ARCP evidence reflection")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type PDP suggestion · Status Pending" })
    .first()
    .getByText("Objective")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate PDP suggestion" })
      .isDisabled())
  ) {
    throw new Error(
      "AI PDP suggestion button should disable after suggestion exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Extract certificate metadata" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Extract certificate metadata" })
      .click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI certificate metadata extracted")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Certificate extraction · Status Pending" })
    .first()
    .getByText("Basic Life Support")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Certificate extraction · Status Pending" })
    .first()
    .getByText("Provider")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Extract certificate metadata" })
      .isDisabled())
  ) {
    throw new Error(
      "AI certificate extraction button should disable after extraction exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate form pre-fill" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Generate form pre-fill" }).click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI form pre-fill generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Form pre-fill · Status Pending" })
    .first()
    .getByText("Supervisor review")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Form pre-fill · Status Pending" })
    .first()
    .getByText("Suggested fields")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate form pre-fill" })
      .isDisabled())
  ) {
    throw new Error(
      "AI form pre-fill button should disable after suggestion exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate curriculum crosswalk" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Generate curriculum crosswalk" })
      .click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI curriculum crosswalk generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Curriculum crosswalk · Status Pending" })
    .first()
    .getByText("Demo 2026 curriculum migration crosswalk")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Curriculum crosswalk · Status Pending" })
    .first()
    .getByText("Mapping count")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate curriculum crosswalk" })
      .isDisabled())
  ) {
    throw new Error(
      "AI curriculum crosswalk button should disable after suggestion exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate admin report query" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Generate admin report query" })
      .click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI admin report query generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Admin reporting · Status Pending" })
    .first()
    .getByText("ARCP readiness blockers by portfolio")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Admin reporting · Status Pending" })
    .first()
    .getByText("Query plan steps")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate admin report query" })
      .isDisabled())
  ) {
    throw new Error(
      "AI admin report query button should disable after suggestion exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate case log de-identification" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Generate case log de-identification" })
      .click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI case log de-identification generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Case log de-identification · Status Pending" })
    .first()
    .getByText("Demo case log de-identification")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Case log de-identification · Status Pending" })
    .first()
    .getByText("Redaction actions")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate case log de-identification" })
      .isDisabled())
  ) {
    throw new Error(
      "AI case log de-identification button should disable after suggestion exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate supervisor summary" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Generate supervisor summary" })
      .click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI supervisor summary generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Supervisor summary · Status Pending" })
    .first()
    .getByText("Educational supervisor review draft")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Supervisor summary · Status Pending" })
    .first()
    .getByText("PDP items")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Generate supervisor summary" })
      .isDisabled())
  ) {
    throw new Error(
      "AI supervisor summary button should disable after suggestion exists.",
    );
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/activities/suggested-mappings`);
  await page
    .getByTestId("activity-mapping-subject")
    .getByText(/[A-Za-z -]+ · Curriculum mappings \d+/)
    .waitFor();
  await page.getByTestId("activity-mapping-subject").evaluate((subject) => {
    if (
      subject.textContent?.includes("hlo1") ||
      subject.textContent?.includes("hlo2")
    ) {
      throw new Error("Activity mapping subject should not expose raw curriculum node IDs.");
    }
  });
  let createdAiSuggestionInSmoke = false;
  if (
    await page
      .getByRole("button", { name: "Create activity mapping suggestion" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Create activity mapping suggestion" })
      .click();
    await page
      .getByTestId("activity-mapping-status")
      .getByText("AI suggestion created")
      .waitFor();
    createdAiSuggestionInSmoke = true;
  }
  if (createdAiSuggestionInSmoke) {
    await page
      .getByTestId("activity-mapping-suggestion-list")
      .locator("li", { hasText: "Suggestion type Mapping · Status Pending" })
      .first()
      .getByText("AI generated")
      .waitFor();
    await page
      .getByTestId("activity-mapping-suggestion-list")
      .locator("li", { hasText: "Suggestion type Mapping · Status Pending" })
      .first()
      .getByText("Confidence")
      .waitFor();
  } else {
    await page
      .getByTestId("activity-mapping-suggestion-list")
      .locator("li")
      .first()
      .waitFor();
  }
  if (
    !(await page
      .getByRole("button", { name: "Create activity mapping suggestion" })
      .isDisabled())
  ) {
    throw new Error(
      "Activity mapping suggestion create button should disable after a suggestion exists.",
    );
  }
  await page
    .getByText("An activity mapping suggestion already exists.")
    .waitFor();
  if (createdAiSuggestionInSmoke) {
    if (
      !(await page
        .getByRole("button", { name: "Accept activity mapping suggestion" })
        .isEnabled())
    ) {
      throw new Error(
        "Activity mapping accept button should enable with a pending suggestion.",
      );
    }
    await page
      .getByRole("button", { name: "Accept activity mapping suggestion" })
      .click();
    await page
      .getByTestId("activity-mapping-status")
      .getByText("AI suggestion accepted")
      .waitFor();
  }
  await page
    .getByTestId("activity-mapping-suggestion-list")
    .locator("li", { hasText: "Suggestion type Mapping · Status Accepted" })
    .first()
    .getByText("Reviewer Trainee 1")
    .waitFor();
  await page
    .getByTestId("activity-mapping-suggestion-list")
    .locator("li", { hasText: "Suggestion type Mapping · Status Accepted" })
    .first()
    .getByText("Reviewed at")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/ai`);
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type Mapping · Status Accepted" })
    .first()
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Accept pending suggestion" })
      .isDisabled())
  ) {
    throw new Error(
      "AI accept button should disable after accepting the pending suggestion.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Generate ARCP summary" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Generate ARCP summary" }).click();
    await page
      .getByTestId("ai-api-status")
      .getByText("AI ARCP summary generated")
      .waitFor();
  }
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Pending" })
    .first()
    .getByText("Frozen ARCP evidence package")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Pending" })
    .first()
    .getByText("Smoke test case log")
    .waitFor();
  await page.getByText("An AI ARCP summary already exists.").waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Accept pending suggestion" })
      .isDisabled())
  ) {
    throw new Error(
      "Generic AI accept button should not accept ARCP summaries.",
    );
  }
  if (
    !(await page
      .getByRole("button", { name: "Reject ARCP summary" })
      .isEnabled())
  ) {
    throw new Error(
      "AI ARCP summary reject button should enable for a pending summary.",
    );
  }
  await page.getByRole("button", { name: "Reject ARCP summary" }).click();
  await page
    .getByTestId("ai-api-status")
    .getByText("AI ARCP summary rejected")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Rejected" })
    .first()
    .getByText("needs panel discussion")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Rejected" })
    .first()
    .getByText("Review rationale")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Rejected" })
    .first()
    .getByText("Reviewer Reviewer 1")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Rejected" })
    .first()
    .getByText("Reviewed at")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "Summary type ARCP panel · Status Rejected" })
    .first()
    .getByText("Reviewer Reviewer 1")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "Summary type ARCP panel · Status Rejected" })
    .first()
    .getByText("Review rationale")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "Summary type ARCP panel · Status Rejected" })
    .first()
    .getByText("needs panel discussion")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Accept ARCP summary as note" })
      .isDisabled())
  ) {
    throw new Error(
      "Rejected AI ARCP summary should not be accepted into notes.",
    );
  }
  if (
    !(await page
      .getByRole("button", { name: "Reject ARCP summary" })
      .isDisabled())
  ) {
    throw new Error("Rejected AI ARCP summary should not remain rejectable.");
  }
  if (
    !(await page
      .getByRole("button", { name: "Generate ARCP summary" })
      .isEnabled())
  ) {
    throw new Error(
      "AI ARCP summary generation should re-enable after rejection.",
    );
  }
  await page.getByRole("button", { name: "Generate ARCP summary" }).click();
  await page
    .getByTestId("ai-api-status")
    .getByText("AI ARCP summary generated")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Pending" })
    .first()
    .getByText("Frozen ARCP evidence package")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Edit ARCP summary draft" })
      .isEnabled())
  ) {
    throw new Error(
      "AI ARCP summary edit button should enable for a pending summary.",
    );
  }
  await page.getByRole("button", { name: "Edit ARCP summary draft" }).click();
  await page
    .getByTestId("ai-api-status")
    .getByText("AI ARCP summary edited")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Pending" })
    .first()
    .getByText("Edited ARCP panel summary")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Pending" })
    .first()
    .getByText("Reviewer edited the AI summary for panel wording.")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Pending" })
    .first()
    .getByText("Edit rationale")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Pending" })
    .first()
    .getByText("ARCP draft summary from frozen package")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Pending" })
    .first()
    .getByText("Citation count")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Accept ARCP summary as note" })
      .isEnabled())
  ) {
    throw new Error(
      "AI ARCP summary note accept button should enable for a pending summary.",
    );
  }
  await page
    .getByRole("button", { name: "Accept ARCP summary as note" })
    .click();
  await page
    .getByTestId("ai-api-status")
    .getByText("AI ARCP summary accepted into notes")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Accepted" })
    .first()
    .getByText("Frozen ARCP evidence package")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Accepted" })
    .first()
    .getByText("Reviewer Reviewer 1")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "Suggestion type ARCP summary · Status Accepted" })
    .first()
    .getByText("Reviewed at")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "Summary type ARCP panel · Status Accepted" })
    .first()
    .getByText("Reviewer Reviewer 1")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "Summary type ARCP panel · Status Accepted" })
    .first()
    .getByText("Review rationale")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "Summary type ARCP panel · Status Accepted" })
    .first()
    .getByText("Reviewer edited the AI summary for panel wording.")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Accept ARCP summary as note" })
      .isDisabled())
  ) {
    throw new Error(
      "AI ARCP summary note accept button should disable after acceptance.",
    );
  }
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "Model provider Demo AI provider · Model Rules engine" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "Model provider Demo AI provider · Model Rules engine" })
    .first()
    .getByText("Prompt version")
    .waitFor();
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "Input tokens 80" })
    .first()
    .getByText("Output tokens 12 · Estimated cost 0.0008 · Latency 0ms")
    .waitFor();
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "Input tokens 0" })
    .first()
    .getByText("Input hash")
    .waitFor();
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "Input tokens 0" })
    .first()
    .getByText("Output hash")
    .waitFor();
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "Input tokens 0" })
    .first()
    .getByText("Created at")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Mapping · Tokens 120" })
    .first()
    .getByText("Estimated cost 0.0012 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose ARCP summary · Tokens 420" })
    .first()
    .getByText("Estimated cost 0.0042 · Billing Billable · User Reviewer 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Redaction · Tokens 80" })
    .first()
    .getByText("Estimated cost 0.0008 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-job-list")
    .locator("li", { hasText: "Purpose Redaction · Status Completed" })
    .first()
    .getByText("Purpose Redaction · Status Completed")
    .waitFor();
  await page
    .getByTestId("ai-job-list")
    .locator("li", { hasText: "Purpose Redaction · Status Completed" })
    .first()
    .getByText("Resource Activity · Requested by Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-job-list")
    .locator("li", { hasText: "Purpose Supervisor summary · Status Completed" })
    .first()
    .getByText("Resource Portfolio · Requested by Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Evidence quality · Tokens 160" })
    .first()
    .getByText("Estimated cost 0.0016 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Portfolio gap summary · Tokens 240" })
    .first()
    .getByText("Estimated cost 0.0024 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose PDP suggestion · Tokens 180" })
    .first()
    .getByText("Estimated cost 0.0018 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Certificate extraction · Tokens 140" })
    .first()
    .getByText("Estimated cost 0.0014 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Form pre-fill · Tokens 220" })
    .first()
    .getByText("Estimated cost 0.0022 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Curriculum crosswalk · Tokens 260" })
    .first()
    .getByText("Estimated cost 0.0026 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Admin reporting · Tokens 300" })
    .first()
    .getByText("Estimated cost 0.0030 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Case log de-identification · Tokens 210" })
    .first()
    .getByText("Estimated cost 0.0021 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Supervisor summary · Tokens 320" })
    .first()
    .getByText("Estimated cost 0.0032 · Billing Billable · User Trainee 1")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/ai-usage`);
  await page.getByTestId("ai-usage-page").waitFor();
  await page
    .getByTestId("ai-usage-summary")
    .getByText(/tokens/)
    .waitFor();
  await page
    .getByTestId("dedicated-ai-usage-ledger-list")
    .locator("li", { hasText: "Purpose Supervisor summary · Tokens 320" })
    .first()
    .getByText("Estimated cost 0.0032 · Billing Billable · User Trainee 1")
    .waitFor();
  await page
    .getByTestId("dedicated-ai-model-run-list")
    .locator("li", { hasText: "Input tokens 80" })
    .first()
    .getByText("Output tokens 12 · Estimated cost 0.0008 · Latency 0ms")
    .waitFor();
  await page
    .getByTestId("dedicated-ai-job-list")
    .locator("li", { hasText: "Purpose Supervisor summary · Status Completed" })
    .first()
    .getByText("Resource Portfolio · Requested by Trainee 1")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/prompt-versions`);
  await page
    .getByTestId("prompt-versions-status")
    .getByText("AI policy API ready")
    .waitFor();
  await page
    .getByTestId("dedicated-prompt-template-list")
    .locator("li", { hasText: "Evidence mapping prompt · 2026.1" })
    .first()
    .getByText("Mapping · Active")
    .waitFor();
  await page
    .getByTestId("dedicated-prompt-model-profile-list")
    .locator("li", { hasText: "Demo AI provider · Rules engine" })
    .first()
    .getByText("Local data region")
    .waitFor();
  await page
    .getByTestId("dedicated-prompt-purpose-list")
    .locator("li", { hasText: "Curriculum crosswalk" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/ai`);
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "Summary type ARCP panel · Status Accepted" })
    .first()
    .getByText("Citation count")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "Summary type ARCP panel · Status Accepted" })
    .first()
    .getByText("Edited ARCP panel summary")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText("Actor Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText("Occurred at")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText("Role Trainee")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText(/Resource ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText(/Portfolio ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText(/Organisation ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText(/Request ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText("Client IP 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText("User agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .getByText("Before payload Yes · After payload Yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type Activity" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText("Actor Trainee 1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText("Role Trainee")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText(/Resource ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText(/Portfolio ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText(/Organisation ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText(/Request ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText("Client IP 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText("User agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .getByText("Before payload None · After payload Yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type Activity" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText("Actor Reviewer 1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText("Role ARCP reviewer")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText(/Resource ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText(/Portfolio ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText(/Organisation ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText(/Request ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText("Client IP 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText("User agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .getByText("Before payload None · After payload Yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI run · Resource type ARCP event" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText("Actor Reviewer 1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText("Role ARCP reviewer")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText(/Resource ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText(/Portfolio ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText(/Organisation ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText(/Request ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText("Client IP 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText("User agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .getByText("Before payload Yes · After payload Yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI accept · Resource type ARCP event" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText("Actor Reviewer 1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText("Role ARCP reviewer")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText(/Resource ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText(/Portfolio ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText(/Organisation ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText(/Request ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText("Client IP 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText("User agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "Action AI reject · Resource type ARCP event" })
    .first()
    .getByText("Before payload Yes · After payload Yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-read-list")
    .locator("li", {
      hasText: "Resource type AI governance · Reason AI governance view",
    })
    .first()
    .getByText("Actor Admin 1")
    .waitFor();
  await page
    .getByTestId("ai-audit-read-list")
    .locator("li", {
      hasText: "Resource type AI governance · Reason AI governance view",
    })
    .first()
    .getByText("Occurred at")
    .waitFor();
  await page
    .getByTestId("ai-audit-read-list")
    .locator("li", {
      hasText: "Resource type AI governance · Reason AI governance view",
    })
    .first()
    .getByText(/Resource ID [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-read-list")
    .locator("li", {
      hasText: "Resource type AI governance · Reason AI governance view",
    })
    .first()
    .getByText("Client IP 127.0.0.1")
    .waitFor();
  for (const testId of ["ai-audit-list", "ai-audit-read-list"]) {
    await page.getByTestId(testId).evaluate((list, id) => {
      if (list.textContent?.includes("no timestamp")) {
        throw new Error(`${id} should use polished timestamp fallback copy.`);
      }
      if (list.textContent?.includes("no reason")) {
        throw new Error(`${id} should use polished reason fallback copy.`);
      }
    }, testId);
  }
  await page.goto(`${baseUrl}/app/arcp/reviewer-notes`);
  await page
    .getByTestId("arcp-reviewer-note-list")
    .locator("li", { hasText: "AI ARCP summary accepted" })
    .first()
    .getByText("Frozen ARCP evidence package")
    .waitFor();
  await page
    .getByTestId("arcp-reviewer-note-list")
    .locator("li", { hasText: "AI ARCP summary accepted" })
    .first()
    .getByText("Edited ARCP panel summary")
    .waitFor();
  await page
    .getByTestId("arcp-reviewer-note-list")
    .locator("li", { hasText: "AI ARCP summary accepted" })
    .first()
    .getByText("Reviewer edit rationale")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/compliance`);
  await page
    .getByTestId("compliance-api-status")
    .getByText("Compliance API ready")
    .waitFor();
  await page.getByRole("button", { name: "Refresh passport" }).click();
  await page
    .getByTestId("compliance-api-status")
    .getByText("Compliance passport refreshed")
    .waitFor();
  await page.getByTestId("compliance-readiness").getByText("Ready").waitFor();
  for (const label of [
    "Case log evidence · Complete",
    "WPBA evidence · Complete",
    "MSF report · Complete",
    "Supervisor report · Complete",
    "ARCP outcome · Complete",
  ]) {
    await page
      .getByTestId("mandatory-evidence-list")
      .locator("li", { hasText: label })
      .first()
      .waitFor();
  }
  await page
    .getByTestId("exam-result-list")
    .locator("li", { hasText: "Applied Knowledge Test · Pass" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/mandatory-evidence`);
  await page
    .getByTestId("mandatory-evidence-api-status")
    .getByText("Mandatory evidence API ready")
    .waitFor();
  if (
    await page.getByRole("button", { name: "Add BLS certificate" }).isEnabled()
  ) {
    await page.getByRole("button", { name: "Add BLS certificate" }).click();
    await page
      .getByTestId("mandatory-evidence-api-status")
      .getByText("Mandatory evidence certificate verified")
      .waitFor();
  }
  await page
    .getByTestId("mandatory-definition-list")
    .locator("li", { hasText: "Basic Life Support · Active" })
    .first()
    .waitFor();
  await page
    .getByTestId("admin-certificate-list")
    .locator("li", { hasText: "Basic Life Support · Verified" })
    .first()
    .getByText("Provider NHS Resuscitation Council")
    .waitFor();
  await page
    .getByTestId("admin-certificate-list")
    .locator("li", { hasText: "Basic Life Support · Verified" })
    .first()
    .getByText("Expires on")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Add BLS certificate" })
      .isDisabled())
  ) {
    throw new Error(
      "Mandatory evidence certificate button should disable after a certificate exists.",
    );
  }
  await page
    .getByText("A mandatory evidence certificate already exists.")
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/compliance`);
  await page.getByRole("button", { name: "Refresh passport" }).click();
  await page
    .getByTestId("mandatory-evidence-list")
    .locator("li", { hasText: "Basic Life Support · Complete" })
    .first()
    .waitFor();
  await page
    .getByTestId("certificate-list")
    .locator("li", { hasText: "Basic Life Support · Verified" })
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/training-time`);
  await page
    .getByTestId("training-time-api-status")
    .getByText("Training time API ready")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Record LTFT adjustment" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Record LTFT adjustment" }).click();
    await page
      .getByTestId("training-time-api-status")
      .getByText("Training time recorded")
      .waitFor();
  }
  await page
    .getByTestId("training-time-record-list")
    .locator("li", { hasText: "LTFT · Active" })
    .first()
    .getByText("80%")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Record LTFT adjustment" })
      .isDisabled())
  ) {
    throw new Error(
      "Training-time create button should disable after a record exists.",
    );
  }
  await page.getByText("A training-time record already exists.").waitFor();
  await page.goto(`${baseUrl}/app/portfolios/demo/compliance`);
  await page.getByRole("button", { name: "Refresh passport" }).click();
  await page
    .getByTestId("training-time-list")
    .locator("li", { hasText: "LTFT · Active" })
    .first()
    .getByText("80%")
    .waitFor();
  await page.goto(`${baseUrl}/app/arcp/readiness`);
  await page
    .getByTestId("arcp-readiness-api-status")
    .getByText("ARCP readiness API ready")
    .waitFor();
  await page.getByRole("button", { name: "Refresh readiness" }).click();
  await page
    .getByTestId("arcp-readiness-api-status")
    .getByText("ARCP readiness refreshed")
    .waitFor();
  await page.getByTestId("arcp-readiness-summary").getByText("Ready").waitFor();
  await page
    .getByTestId("arcp-readiness-counts")
    .locator("li", { hasText: "Training time" })
    .first()
    .getByText("1")
    .waitFor();
  await page
    .getByTestId("arcp-readiness-blockers")
    .getByText("No blockers.")
    .waitFor();
  await page
    .getByTestId("arcp-readiness-warnings")
    .getByText("No warnings.")
    .waitFor();
  await page.goto(`${baseUrl}/app/revalidation/dashboard`);
  await page
    .getByTestId("revalidation-dashboard")
    .getByText("Revalidation dashboard")
    .waitFor();
  await page.locator(".sidebar a.nav-primary").getByText("Reporting").waitFor();
  for (const label of [
    "Ready passports",
    "Mandatory evidence items",
    "Exam results",
    "Training time records",
    "MSF reports",
    "Patient feedback reports",
  ]) {
    await page
      .getByTestId("revalidation-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of ["ARCP blockers", "ARCP warnings"]) {
    await page
      .getByTestId("revalidation-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText("0")
      .waitFor();
  }
  await page
    .getByTestId("revalidation-dashboard")
    .locator("li", { hasText: "Outstanding feedback invites" })
    .first()
    .getByText(/\d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/programme/director`);
  await page
    .getByTestId("programme-director-dashboard")
    .getByText("Programme director")
    .waitFor();
  for (const label of [
    "Portfolio evidence",
    "WPBA requests",
    "Supervision reviews",
    "ESR reports",
    "MSF reports",
    "ARCP events",
    "ARCP readiness checks",
    "Action items",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("programme-director-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/supervisor/dashboard`);
  await page
    .getByTestId("supervisor-dashboard")
    .getByText("Supervisor dashboard")
    .waitFor();
  for (const label of [
    "Supervisor queue",
    "Supervision detail",
    "Supervisor MSF",
    "Supervisor reports",
    "Supervisor workload",
  ]) {
    await page
      .getByTestId("supervisor-dashboard")
      .getByRole("link", { name: label })
      .waitFor();
  }
  for (const label of [
    "WPBA requests",
    "Review requests",
    "ESR reports",
    "MSF reports",
    "Portfolio evidence",
    "Supervisor worklist rows",
    "Workflow tasks",
    "Notifications",
  ]) {
    await page
      .getByTestId("supervisor-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/assessor/dashboard`);
  await page
    .getByTestId("assessor-dashboard")
    .getByText("Assessor dashboard")
    .waitFor();
  for (const label of [
    "WPBA requests",
    "Submitted requests",
    "Supervisor reports",
    "Portfolio evidence",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("assessor-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("assessor-dashboard")
    .locator("li", { hasText: "Pending requests" })
    .first()
    .getByText(/\d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/trainee/dashboard`);
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Trainee portfolio")
    .waitFor();
  await page
    .getByTestId("trainee-dashboard")
    .getByText("Trainee dashboard")
    .waitFor();
  for (const label of [
    "Portfolio evidence",
    "PDP items",
    "WPBA requests",
    "MSF reports",
    "ARCP outcomes",
    "Ready passports",
    "Notifications",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("trainee-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/admin/operations`);
  await page
    .getByTestId("admin-operations-dashboard")
    .getByText("Admin operations")
    .waitFor();
  for (const label of [
    "Export jobs",
    "Export audit events",
    "Import batches",
    "Import rows",
    "Exam results",
    "Mandatory evidence items",
    "Certificate records",
    "AI suggestions",
    "Imported cases",
    "MCP invocations",
  ]) {
    await page
      .getByTestId("admin-operations-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/admin/identity`);
  await page
    .getByTestId("identity-governance-dashboard")
    .getByText("Identity governance")
    .waitFor();
  for (const label of [
    "User profiles",
    "Active users",
    "Completed profiles",
    "Verified identifiers",
    "Professional registrations",
    "Role definitions",
    "Permission definitions",
    "High risk permissions",
    "Role permission defaults",
    "Active role bindings",
    "Active access grants",
    "Active delegations",
    "Active support sessions",
    "Programmes",
    "Cohorts",
    "Active cohort memberships",
  ]) {
    await page
      .getByTestId("identity-governance-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("identity-user-profile-list")
    .locator("li", { hasText: "Quinn Auditor" })
    .first()
    .getByText("Complete")
    .waitFor();
  await page
    .getByTestId("identity-permission-default-list")
    .locator("li", { hasText: "Auditor · Export audit" })
    .first()
    .getByText("Restricted")
    .waitFor();
  await page
    .getByTestId("identity-cohort-membership-list")
    .locator("li", { hasText: "Psychiatry Core Training" })
    .first()
    .getByText("Active")
    .waitFor();
  await page
    .getByTestId("identity-cohort-membership-list")
    .locator("li", { hasText: "Trainee 1 · CT1 2026 intake" })
    .first()
    .getByText("Active")
    .waitFor();
  await page
    .getByTestId("identity-support-session-list")
    .locator("li", { hasText: "Support 1 to Trainee 1" })
    .first()
    .getByText("Read only")
    .waitFor();
  await page.getByRole("button", { name: "Grant auditor role" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Auditor role granted")
    .waitFor();
  await page
    .getByTestId("identity-role-binding-list")
    .locator("li", { hasText: "Auditor 1 · Auditor" })
    .first()
    .getByText("Tenant")
    .waitFor();
  for (const label of [
    "Audit entries",
    "Allowed decisions",
    "Restricted decisions",
    "Users covered",
  ]) {
    await page
      .getByTestId("identity-permission-audit-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("identity-permission-audit-list")
    .locator("li", { hasText: "Quinn Auditor · Export audit · Allowed" })
    .first()
    .getByText(/^Role Binding · Active · Tenant · Restricted/)
    .waitFor();
  await page
    .getByTestId("identity-permission-audit-list")
    .locator("li", { hasText: "Quinn Auditor · Export audit · Allowed" })
    .first()
    .getByText("Role Binding:")
    .waitFor();
  await page
    .getByTestId("identity-permission-audit-list")
    .locator("li", { hasText: "Programme membership" })
    .first()
    .getByText("Cohort Membership")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Grant auditor role" })
      .isDisabled())
  ) {
    throw new Error("Identity auditor grant button should disable after grant.");
  }
  if (
    !(await page
      .getByRole("button", { name: "Add trainee to cohort" })
      .isDisabled())
  ) {
    throw new Error("Identity cohort add button should disable while active.");
  }
  await page.getByRole("button", { name: "End cohort membership" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Cohort membership ended")
    .waitFor();
  await page
    .getByTestId("identity-cohort-membership-list")
    .locator("li", { hasText: "Trainee 1 · CT1 2026 intake" })
    .first()
    .getByText("Inactive")
    .waitFor();
  await page.getByRole("button", { name: "Add trainee to cohort" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Cohort membership added")
    .waitFor();
  await page
    .getByTestId("identity-cohort-membership-list")
    .locator("li", { hasText: "Trainee 1 · CT1 2026 intake" })
    .first()
    .getByText("Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create delegation" })
      .isDisabled())
  ) {
    throw new Error("Identity create delegation button should disable while active.");
  }
  await page.getByRole("button", { name: "Revoke delegation" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Delegation revoked")
    .waitFor();
  await page
    .getByTestId("identity-access-grant-list")
    .locator("li", { hasText: "Admin 1 to Reviewer 1" })
    .first()
    .getByText("Revoked")
    .waitFor();
  await page.getByRole("button", { name: "Create delegation" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Delegation created")
    .waitFor();
  await page
    .getByTestId("identity-access-grant-list")
    .locator("li", { hasText: "Admin 1 to Reviewer 1" })
    .first()
    .getByText("Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Request support access" })
      .isDisabled())
  ) {
    throw new Error("Identity support request should disable while active.");
  }
  await page.getByRole("button", { name: "Revoke support access" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Support access revoked")
    .waitFor();
  await page
    .getByTestId("identity-support-session-list")
    .locator("li", { hasText: "SUP-1001" })
    .first()
    .getByText("Revoked")
    .waitFor();
  await page.getByRole("button", { name: "Request support access" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Support access requested")
    .waitFor();
  await page
    .getByTestId("identity-support-session-list")
    .locator("li", { hasText: "SUP-1002" })
    .first()
    .getByText("Pending")
    .waitFor();
  await page.getByRole("button", { name: "Approve support access" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Support access approved")
    .waitFor();
  await page
    .getByTestId("identity-support-session-list")
    .locator("li", { hasText: "SUP-1002" })
    .first()
    .getByText("Active")
    .waitFor();
  await page.getByRole("button", { name: "Revoke support access" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Support access revoked")
    .waitFor();
  await page
    .getByTestId("identity-support-session-list")
    .locator("li", { hasText: "SUP-1002" })
    .first()
    .getByText("Revoked")
    .waitFor();
  await page.goto(`${baseUrl}/app/admin/organisations`);
  await page
    .getByTestId("organisation-governance-dashboard")
    .getByText("Organisation governance")
    .waitFor();
  for (const label of [
    "Organisations",
    "Active organisations",
    "Organisation edges",
    "Active organisation edges",
    "Organisation memberships",
    "Active memberships",
    "Training sites",
    "Active training sites",
    "Departments",
    "Active departments",
    "Placements",
    "Active placements",
    "Placement opportunities",
    "Active opportunities",
    "Placement capacity LTFT",
    "Organisation types",
    "Membership types",
  ]) {
    await page
      .getByTestId("organisation-governance-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("organisation-governance-list")
    .locator("li", { hasText: "Demo School" })
    .first()
    .getByText("Demo School · School · Active")
    .waitFor();
  await page
    .getByTestId("organisation-edge-list")
    .locator("li", { hasText: "Demo School to Demo Training Hospital" })
    .first()
    .getByText("Hosts training")
    .waitFor();
  await page
    .getByTestId("organisation-membership-list")
    .locator("li", { hasText: "Supervisor 1 · Supervisor" })
    .first()
    .getByText("Active")
    .waitFor();
  await page
    .getByTestId("organisation-training-site-list")
    .locator("li", { hasText: "Demo Training Hospital Main Site" })
    .first()
    .getByText("Demo Training Hospital Main Site · Hospital · Active")
    .waitFor();
  await page
    .getByTestId("organisation-department-list")
    .locator("li", { hasText: "General Adult Psychiatry" })
    .first()
    .getByText("General Adult Psychiatry · GAP · Active")
    .waitFor();
  await page
    .getByTestId("organisation-placement-list")
    .locator("li", { hasText: "General adult psychiatry placement capacity" })
    .first()
    .getByText("General adult psychiatry placement capacity · Hospital · Active")
    .waitFor();
  await page
    .getByTestId("organisation-placement-opportunity-list")
    .locator("li", { hasText: "Clinic · Active" })
    .first()
    .getByText("General adult psychiatry placement capacity")
    .waitFor();
  await page.getByRole("button", { name: "Create simulation site" }).click();
  await page
    .getByTestId("organisation-governance-api-status")
    .getByText("Simulation training site created")
    .waitFor();
  await page
    .getByTestId("organisation-training-site-list")
    .locator("li", { hasText: "Demo Simulation Centre" })
    .first()
    .getByText("Demo Simulation Centre · Simulation centre · Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create simulation site" })
      .isDisabled())
  ) {
    throw new Error("Simulation training site button should disable after create.");
  }
  await page.getByRole("button", { name: "Create liaison department" }).click();
  await page
    .getByTestId("organisation-governance-api-status")
    .getByText("Liaison department created")
    .waitFor();
  await page
    .getByTestId("organisation-department-list")
    .locator("li", { hasText: "Liaison Psychiatry" })
    .first()
    .getByText("Liaison Psychiatry · LIAISON · Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create liaison department" })
      .isDisabled())
  ) {
    throw new Error("Liaison department button should disable after create.");
  }
  await page
    .getByRole("button", { name: "Create community placement capacity" })
    .click();
  await page
    .getByTestId("organisation-governance-api-status")
    .getByText("Community placement capacity created")
    .waitFor();
  await page
    .getByTestId("organisation-placement-list")
    .locator("li", { hasText: "Community liaison placement capacity" })
    .first()
    .getByText("Community liaison placement capacity · Community · Active")
    .waitFor();
  await page
    .getByTestId("organisation-placement-opportunity-list")
    .locator("li", { hasText: "Teaching · Active" })
    .first()
    .getByText("Community liaison placement capacity")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create community placement capacity" })
      .isDisabled())
  ) {
    throw new Error(
      "Community placement capacity button should disable after create.",
    );
  }
  await page.getByRole("button", { name: "Add auditor membership" }).click();
  await page
    .getByTestId("organisation-governance-api-status")
    .getByText("Auditor organisation membership added")
    .waitFor();
  await page
    .getByTestId("organisation-membership-list")
    .locator("li", { hasText: "Auditor 1 · Auditor" })
    .first()
    .getByText("Active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Add auditor membership" })
      .isDisabled())
  ) {
    throw new Error("Organisation auditor membership button should disable after add.");
  }
  await page.getByRole("button", { name: "End supervisor membership" }).click();
  await page
    .getByTestId("organisation-governance-api-status")
    .getByText("Organisation membership ended")
    .waitFor();
  await page
    .getByTestId("organisation-membership-list")
    .locator("li", { hasText: "Supervisor 1 · Supervisor" })
    .first()
    .getByText("Inactive")
    .waitFor();
  await page.goto(`${baseUrl}/app/hospital/integration`);
  await page
    .getByTestId("hospital-integration-dashboard")
    .getByText("Hospital integration")
    .waitFor();
  for (const label of [
    "Imported cases",
    "MCP invocations",
    "MCP approvals",
    "Hospital worklist rows",
    "Imported evidence",
    "Provenance-backed imports",
    "Provenance-backed rows",
  ]) {
    await page
      .getByTestId("hospital-integration-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  if (
    await page
      .getByRole("button", { name: "Create data sharing agreement" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Create data sharing agreement" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Data sharing agreement created")
      .waitFor();
  }
  await page
    .getByTestId("data-sharing-agreement-list")
    .locator("li", { hasText: "EHR to portfolio · Active" })
    .first()
    .getByText("De-identified case summary")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create data sharing agreement" })
      .isDisabled())
  ) {
    throw new Error(
      "Data sharing agreement button should disable after an agreement exists.",
    );
  }
  await page
    .getByText("A hospital data sharing agreement is active.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Create service account" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Create service account" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Integration service account created")
      .waitFor();
  }
  await page
    .getByTestId("integration-service-account-list")
    .locator("li", { hasText: "Hospital FHIR service account · Active" })
    .first()
    .getByText("Patient read")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create service account" })
      .isDisabled())
  ) {
    throw new Error(
      "Integration service account create button should disable after an account exists.",
    );
  }
  await page.getByText("A hospital service account already exists.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Rotate service account" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Rotate service account" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Integration service account rotated")
      .waitFor();
  }
  await page
    .getByTestId("integration-service-account-list")
    .locator("li", { hasText: "Hospital FHIR service account · Active" })
    .first()
    .getByText("Last rotated")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Rotate service account" })
      .isDisabled())
  ) {
    throw new Error(
      "Integration service account rotate button should disable after rotation.",
    );
  }
  await page
    .getByText("The hospital service account has been rotated.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Link external identity" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Link external identity" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("External identity link created")
      .waitFor();
  }
  await page
    .getByTestId("external-identity-link-list")
    .locator("li", { hasText: "Trainee 1 · Pending" })
    .first()
    .getByText("Hospital Patient Hash")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Link external identity" })
      .isDisabled())
  ) {
    throw new Error(
      "External identity link button should disable after a link exists.",
    );
  }
  await page
    .getByText("An external hospital identity is already linked.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Verify external identity" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Verify external identity" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("External identity link verified")
      .waitFor();
  }
  await page
    .getByTestId("external-identity-link-list")
    .locator("li", { hasText: "Trainee 1 · Verified" })
    .first()
    .getByText(/Verified 20\d{2}-\d{2}-\d{2}/)
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Verify external identity" })
      .isDisabled())
  ) {
    throw new Error(
      "External identity verify button should disable after verification.",
    );
  }
  await page.getByText("The external hospital identity is verified.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Create identity provider connection" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Create identity provider connection" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Identity provider connection created")
      .waitFor();
  }
  await page
    .getByTestId("integration-connection-list")
    .locator("li", {
      hasText: "Demo College OIDC · Identity provider · Active",
    })
    .first()
    .getByText("https://idp.example.invalid")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create identity provider connection" })
      .isDisabled())
  ) {
    throw new Error(
      "Identity provider connection button should disable after a connection exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Link identity provider account" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Link identity provider account" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Identity provider account linked")
      .waitFor();
  }
  await page
    .getByTestId("external-identity-link-list")
    .locator("li", { hasText: "Trainee 1 · Verified" })
    .filter({ hasText: "Oidc Sub" })
    .first()
    .getByText("oidc-sub-trainee-1")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Link identity provider account" })
      .isDisabled())
  ) {
    throw new Error(
      "Identity provider link button should disable after account linking.",
    );
  }
  await page
    .getByText("The trainee identity provider account is linked.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Sync identity provider users" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Sync identity provider users" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Identity provider sync completed")
      .waitFor();
  }
  await page
    .getByTestId("hospital-integration-dashboard")
    .locator("li", { hasText: "Identity provider syncs" })
    .first()
    .getByText(/[1-9]\d*/)
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Sync identity provider users" })
      .isDisabled())
  ) {
    throw new Error(
      "Identity provider sync button should disable after users sync.",
    );
  }
  await page
    .getByText("Identity provider users have already synced.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Create SMART connection" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Create SMART connection" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("SMART-on-FHIR connection created")
      .waitFor();
  }
  await page
    .getByTestId("integration-connection-list")
    .locator("li", { hasText: "Demo SMART EHR · EHR · Active" })
    .first()
    .getByText("Protocol SMART on FHIR")
    .waitFor();
  await page
    .getByTestId("integration-connection-list")
    .locator("li", { hasText: "Demo SMART EHR · EHR · Active" })
    .first()
    .getByText("Base URL")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create SMART connection" })
      .isDisabled())
  ) {
    throw new Error(
      "SMART connection button should disable after a connection exists.",
    );
  }
  if (
    await page.getByRole("button", { name: "Start SMART launch" }).isEnabled()
  ) {
    await page.getByRole("button", { name: "Start SMART launch" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("SMART launch started")
      .waitFor();
  }
  await page
    .getByTestId("smart-launch-session-list")
    .locator("li", { hasText: "Demo SMART EHR · Launch started" })
    .first()
    .getByText("Launch context launch-demo-case-1")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Complete SMART callback" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Complete SMART callback" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("SMART launch authorized")
      .waitFor();
  }
  await page
    .getByTestId("smart-launch-session-list")
    .locator("li", { hasText: "Demo SMART EHR · Authorized" })
    .first()
    .getByText("Document reference read")
    .waitFor();
  await page
    .getByTestId("smart-launch-session-list")
    .locator("li", { hasText: "Demo SMART EHR · Authorized" })
    .first()
    .getByText("Scope")
    .waitFor();
  await page
    .getByText("SMART launch is authorized for FHIR DocumentReference review.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Capture FHIR reference" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Capture FHIR reference" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("FHIR source resource captured")
      .waitFor();
  }
  await page
    .getByTestId("source-resource-reference-list")
    .locator("li", { hasText: "Resource type FHIR DocumentReference" })
    .first()
    .getByText("Provenance/prov-demo-1")
    .waitFor();
  await page
    .getByTestId("source-resource-reference-list")
    .locator("li", { hasText: "Resource type FHIR DocumentReference" })
    .first()
    .getByText("External resource hash")
    .waitFor();
  await page
    .getByTestId("source-resource-reference-list")
    .locator("li", { hasText: "Resource type FHIR DocumentReference" })
    .first()
    .getByText("Resource version")
    .waitFor();
  await page
    .getByTestId("source-resource-reference-list")
    .locator("li", { hasText: "Resource type FHIR DocumentReference" })
    .first()
    .getByText("Provenance resource")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Capture FHIR reference" })
      .isDisabled())
  ) {
    throw new Error(
      "FHIR reference capture button should disable after a reference exists.",
    );
  }
  await page
    .getByText("A hashed FHIR source reference has been captured.")
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Create LMS sharing agreement" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Create LMS sharing agreement" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("LMS data sharing agreement created")
      .waitFor();
  }
  await page
    .getByTestId("data-sharing-agreement-list")
    .locator("li", { hasText: "LMS to portfolio · Active" })
    .first()
    .getByText("Teaching attendance")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create LMS sharing agreement" })
      .isDisabled())
  ) {
    throw new Error(
      "LMS data sharing agreement button should disable after an agreement exists.",
    );
  }
  if (
    await page
      .getByRole("button", { name: "Import LMS attendance" })
      .isEnabled()
  ) {
    await page.getByRole("button", { name: "Import LMS attendance" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("LMS attendance imported")
      .waitFor();
  }
  await page
    .getByTestId("lms-attendance-import-list")
    .locator("li", { hasText: "Balint group teaching · Attended" })
    .first()
    .getByText("Source system Demo LMS")
    .waitFor();
  await page
    .getByTestId("lms-attendance-import-list")
    .locator("li", { hasText: "Balint group teaching · Attended" })
    .first()
    .getByText("Session date")
    .waitFor();
  await page
    .getByTestId("lms-attendance-import-list")
    .locator("li", { hasText: "Balint group teaching · Attended" })
    .first()
    .getByText("Source reference hash")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Import LMS attendance" })
      .isDisabled())
  ) {
    throw new Error(
      "LMS attendance import button should disable after an import exists.",
    );
  }
  await page.getByText("LMS attendance has already been imported.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Create HR sharing agreement" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Create HR sharing agreement" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("HR data sharing agreement created")
      .waitFor();
  }
  await page
    .getByTestId("data-sharing-agreement-list")
    .locator("li", { hasText: "HR to portfolio · Active" })
    .first()
    .getByText("Placement assignment")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create HR sharing agreement" })
      .isDisabled())
  ) {
    throw new Error(
      "HR data sharing agreement button should disable after an agreement exists.",
    );
  }
  if (
    await page.getByRole("button", { name: "Import HR placement" }).isEnabled()
  ) {
    await page.getByRole("button", { name: "Import HR placement" }).click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("HR placement imported")
      .waitFor();
  }
  await page
    .getByTestId("hr-placement-import-list")
    .locator("li", {
      hasText: "General adult psychiatry placement · Active",
    })
    .first()
    .getByText("Source system Demo HR")
    .waitFor();
  await page
    .getByTestId("hr-placement-import-list")
    .locator("li", {
      hasText: "General adult psychiatry placement · Active",
    })
    .first()
    .getByText("Placement dates")
    .waitFor();
  await page
    .getByTestId("hr-placement-import-list")
    .locator("li", {
      hasText: "General adult psychiatry placement · Active",
    })
    .first()
    .getByText(/LTFT \d+%/)
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Import HR placement" })
      .isDisabled())
  ) {
    throw new Error(
      "HR placement import button should disable after an import exists.",
    );
  }
  await page.getByText("HR placement has already been imported.").waitFor();
  if (
    await page
      .getByRole("button", { name: "Disable data sharing agreement" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Disable data sharing agreement" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Data sharing agreement disabled")
      .waitFor();
  }
  await page
    .getByTestId("data-sharing-agreement-list")
    .locator("li", { hasText: "EHR to portfolio · Disabled" })
    .first()
    .getByText("De-identified case summary")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Disable data sharing agreement" })
      .isDisabled())
  ) {
    throw new Error(
      "Data sharing agreement disable button should disable after the agreement is disabled.",
    );
  }
  await page
    .getByText("The hospital data sharing agreement is not active.")
    .waitFor();
  await page
    .getByText(
      "A hospital data sharing agreement is ready for lifecycle renewal.",
    )
    .waitFor();
  if (
    await page
      .getByRole("button", { name: "Renew data sharing agreement" })
      .isEnabled()
  ) {
    await page
      .getByRole("button", { name: "Renew data sharing agreement" })
      .click();
    await page
      .getByTestId("hospital-integration-api-status")
      .getByText("Data sharing agreement renewed")
      .waitFor();
  }
  await page
    .getByTestId("data-sharing-agreement-list")
    .locator("li", { hasText: "EHR to portfolio · Active" })
    .filter({ hasText: "Renewed from" })
    .first()
    .getByText("Reviewed by Admin 1")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Renew data sharing agreement" })
      .isDisabled())
  ) {
    throw new Error(
      "Data sharing renewal button should disable once a renewed agreement is active.",
    );
  }
  await page.goto(`${baseUrl}/app/hospital/case-transfers`);
  await page
    .getByTestId("imported-case-list")
    .locator("li", { hasText: "Imported de-identified case" })
    .first()
    .getByText(/Revoked 20\d{2}-\d{2}-\d{2}/)
    .waitFor();
  await page.goto(`${baseUrl}/app/arcp/reviewer-overview`);
  await page
    .getByTestId("arcp-reviewer-overview-dashboard")
    .getByText("ARCP overview")
    .waitFor();
  for (const label of [
    "ARCP detail",
    "Readiness",
    "Evidence package",
    "Reviewer notes",
    "Preparation checks",
    "Profile prompts",
    "Outcome form",
    "Action items",
    "Schedule",
    "Assignments",
    "Access windows",
    "Appeals",
  ]) {
    await page
      .getByTestId("arcp-reviewer-overview-dashboard")
      .getByRole("link", { name: label })
      .waitFor();
  }
  for (const label of [
    "ARCP events",
    "Reviewer assignments",
    "Access windows",
    "Preparation checks",
    "Evidence packages",
    "Reviewer notes",
    "Outcome forms",
    "Outcomes",
    "Action items",
    "Appeals",
  ]) {
    await page
      .getByTestId("arcp-reviewer-overview-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/auditor/lineage`);
  await page
    .getByTestId("data-lineage-dashboard")
    .getByText("Data lineage")
    .waitFor();
  for (const label of [
    "Imported case provenance",
    "Export audit events",
    "Import batches",
    "Import rows",
    "AI audit events",
    "Accepted AI suggestions",
    "MCP invocations",
    "Workflow events",
  ]) {
    await page
      .getByTestId("data-lineage-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  const governanceWebhookResponse = await app.request("/api/v1/webhooks/hospital", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-event-id": "web_smoke_hospital_event_1",
    },
    body: JSON.stringify({
      eventType: "hospital.case.available",
      externalEventId: "web_smoke_hospital_event_1",
      caseId: "case_web_smoke_1",
    }),
  });
  if (governanceWebhookResponse.status !== 201) {
    throw new Error("Web smoke could not create governance webhook event.");
  }
  await page.goto(`${baseUrl}/app/integrations/governance-audit`);
  await page
    .getByTestId("integration-governance-audit-dashboard")
    .getByText("Integration governance audit")
    .waitFor();
  for (const label of [
    "Data sharing agreements",
    "Provenance records",
    "Webhook events",
    "Integration sync runs",
    "MCP clients",
    "MCP tools",
    "MCP tool permissions",
    "MCP approval requests",
    "Security events",
  ]) {
    await page
      .getByTestId("integration-governance-audit-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("integration-governance-finding-list")
    .locator("li", { hasText: "Raw identifier storage clear" })
    .first()
    .getByText("No provenance record reports raw patient identifier storage.")
    .waitFor();
  await page
    .getByTestId("integration-governance-finding-list")
    .locator("li", { hasText: "MCP high-risk approval" })
    .first()
    .getByText("High risk MCP tools require human approval.")
    .waitFor();
  await page
    .getByTestId("integration-governance-mcp-list")
    .locator("li", { hasText: "Import de-identified case" })
    .first()
    .getByText("Human approval required")
    .waitFor();
  await page
    .getByTestId("integration-governance-mcp-list")
    .locator("li", { hasText: "Portfolio update" })
    .first()
    .getByText("Active")
    .waitFor();
  await page
    .getByTestId("integration-governance-mcp-list")
    .locator("li", { hasText: "Portfolio update" })
    .first()
    .getByText("Scope ID")
    .waitFor();
  await page
    .getByTestId("integration-governance-sync-list")
    .locator("li", { hasText: "Hospital cases" })
    .first()
    .getByText("Completed")
    .waitFor();
  await page
    .getByTestId("integration-governance-sync-list")
    .locator("li", { hasText: "Hospital cases" })
    .first()
    .getByText("Processed records")
    .waitFor();
  await page
    .getByTestId("integration-governance-sync-list")
    .getByText("External event ID")
    .first()
    .waitFor();
  await page
    .getByTestId("integration-governance-provenance-list")
    .locator("li", { hasText: "Hospital EHR" })
    .first()
    .getByText("Imported")
    .waitFor();
  await page
    .getByTestId("integration-governance-provenance-list")
    .locator("li", { hasText: "Hospital EHR" })
    .first()
    .getByText("Target resource ID")
    .waitFor();
  await page
    .getByTestId("integration-governance-security-list")
    .getByText("Actor")
    .first()
    .waitFor();
  await page
    .getByTestId("integration-governance-security-list")
    .getByText("Source")
    .first()
    .waitFor();
  await page.goto(`${baseUrl}/app/ai/oversight`);
  await page.locator(".sidebar a.nav-primary").getByText("Reporting").waitFor();
  await page
    .getByTestId("ai-oversight-dashboard")
    .getByText("AI oversight")
    .waitFor();
  for (const label of [
    "AI suggestions",
    "Accepted suggestions",
    "Model runs",
    "AI audit events",
    "AI workflow events",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("ai-oversight-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("ai-oversight-dashboard")
    .locator("li", { hasText: "Pending suggestions" })
    .first()
    .getByText(/\d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/notification-operations`);
  await page.locator(".sidebar a.nav-primary").getByText("Reporting").waitFor();
  await page
    .getByTestId("notification-operations-dashboard")
    .getByText("Notification operations")
    .waitFor();
  for (const label of [
    "Trainee notifications",
    "Admin notifications",
    "Templates",
    "Trainee preferences",
    "Admin preferences",
    "Delivery workflow events",
    "Workflow rules",
  ]) {
    await page
      .getByTestId("notification-operations-dashboard")
      .locator("li", { hasText: label })
      .first()
    .getByText(/[1-9]\d*/)
    .waitFor();
  }
  await page.goto(`${baseUrl}/app/workflow-operations`);
  await page.locator(".sidebar a.nav-primary").getByText("Reporting").waitFor();
  await page
    .getByTestId("workflow-operations-dashboard")
    .getByText("Workflow operations")
    .waitFor();
  for (const label of [
    "Tasks",
    "Done tasks",
    "Workflow events",
    "Workflow rules",
    "Notification delivery events",
    "Trainee notifications",
    "Admin notifications",
  ]) {
    await page
      .getByTestId("workflow-operations-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("workflow-operations-dashboard")
    .locator("li", { hasText: "Open tasks" })
    .first()
    .getByText(/\d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/portfolio-reporting`);
  await page
    .getByTestId("portfolio-reporting-dashboard")
    .getByText("Portfolio reporting")
    .waitFor();
  for (const label of [
    "Portfolio evidence",
    "PDP items",
    "WPBA requests",
    "ESR reports",
    "MSF reports",
    "ARCP outcomes",
    "Ready passports",
    "Mandatory evidence items",
    "Training time records",
  ]) {
    await page
      .getByTestId("portfolio-reporting-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/dashboard-snapshots`);
  await page.locator(".sidebar a.nav-primary").getByText("Reporting").waitFor();
  await page
    .getByTestId("dashboard-snapshot-status")
    .getByText("Dashboard snapshots API ready")
    .waitFor();
  await page.getByRole("button", { name: "Create dashboard snapshot" }).click();
  await page
    .getByTestId("dashboard-snapshot-status")
    .getByText("Dashboard snapshot created")
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "Activities:" })
    .first()
    .getByText("Workflow tasks:")
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "Trainees by ARCP readiness:" })
    .first()
    .getByText(/Not started \d+/)
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "Outcome distribution:" })
    .first()
    .getByText(/Total outcomes \d+/)
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "Data access audit:" })
    .first()
    .getByText(/Workflow events \d+/)
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "AI usage acceptance:" })
    .first()
    .getByText(/Suggestions \d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/programme/outcomes`);
  await page
    .getByTestId("programme-outcomes-dashboard")
    .getByText("Programme outcomes")
    .waitFor();
  await page.reload();
  await page
    .getByTestId("programme-outcomes-dashboard")
    .getByText("Programme outcomes")
    .waitFor();
  for (const label of [
    "ARCP events",
    "Outcomes",
    "Appeals",
    "Action items",
    "Preparation checks",
    "Follow-up tasks",
  ]) {
    await page
      .getByTestId("programme-outcomes-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of [
    "Signed outcome forms",
    "Released outcome forms",
    "Readiness blockers",
    "Readiness warnings",
  ]) {
    await page
      .getByTestId("programme-outcomes-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/\d+/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/programme/snapshots`);
  await page
    .getByTestId("programme-snapshot-status")
    .getByText("Programme snapshots API ready")
    .waitFor();
  await page.getByRole("button", { name: "Create programme snapshot" }).click();
  await page
    .getByTestId("programme-snapshot-status")
    .getByText("Programme snapshot created")
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "ARCP events:" })
    .first()
    .getByText("Workflow tasks:")
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Trainees by ARCP readiness:" })
    .first()
    .getByText(/Not started \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Missing ESR/PSR:" })
    .first()
    .getByText(/Total missing \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Missing MSF:" })
    .first()
    .getByText(/Missing required MSF \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "WPBA counts:" })
    .first()
    .getByText(/Total requests \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "WPBA counts:" })
    .first()
    .getByText(/Mini-CEX Unspecified \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Curriculum coverage gaps:" })
    .first()
    .getByText(/Gap count \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Supervisor workload:" })
    .first()
    .getByText(/Supervisor worklist rows \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Assessor response times:" })
    .first()
    .getByText(/Submitted assessments \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Placement quality signals:" })
    .first()
    .getByText(/Quality signal count \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Certificate expiry:" })
    .first()
    .getByText(/Verified certificates \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "LTFT progression:" })
    .first()
    .getByText(/LTFT records \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Outcome distribution:" })
    .first()
    .getByText(/Total outcomes \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Appeals follow-up:" })
    .first()
    .getByText(/Total appeals \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "Data access audit:" })
    .first()
    .getByText(/Workflow events \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "AI usage acceptance:" })
    .first()
    .getByText(/Accepted suggestions \d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/placement/quality`);
  await page
    .getByTestId("placement-quality-dashboard")
    .getByText("Placement quality")
    .waitFor();
  for (const label of [
    "Portfolio evidence",
    "Review requests",
    "ESR reports",
    "MSF reports",
    "Patient feedback reports",
    "Action items",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("placement-quality-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("placement-quality-dashboard")
    .locator("li", { hasText: "Open action items" })
    .first()
    .getByText(/\d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/feedback-reporting`);
  await page
    .getByTestId("feedback-reporting-dashboard")
    .getByText("Feedback reporting")
    .waitFor();
  for (const label of [
    "MSF reports",
    "Released MSF reports",
    "Patient feedback reports",
    "Patient feedback invitations",
    "Pending patient feedback invitations",
    "Feedback reminder notifications",
    "Delivery workflow events",
  ]) {
    await page
      .getByTestId("feedback-reporting-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/assessment-reporting`);
  await page
    .getByTestId("assessment-reporting-dashboard")
    .getByText("Assessment reporting")
    .waitFor();
  for (const label of [
    "WPBA requests",
    "Submitted requests",
    "Assessment evidence",
    "Assessor-facing worklist rows",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("assessment-reporting-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of [
    "Pending requests",
    "Assessment reminder notifications",
  ]) {
    await page
      .getByTestId("assessment-reporting-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/\d+/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/wpba-counts`);
  await page
    .getByTestId("wpba-counts-dashboard")
    .getByText("WPBA counts")
    .waitFor();
  for (const label of [
    "WPBA requests",
    "Submitted requests",
    "Assessment evidence",
    "Assessor-facing rows",
    "Supervisor worklist rows",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("wpba-counts-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of [
    "Pending requests",
    "Assessment reminder notifications",
  ]) {
    await page
      .getByTestId("wpba-counts-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/\d+/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/admin/form-builder`);
  await page
    .getByTestId("form-builder-catalogue-page")
    .getByRole("heading", { name: "Form builder" })
    .waitFor();
  await page
    .getByTestId("form-builder-status")
    .getByText("Form builder API ready")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "Case Based Discussion" })
    .first()
    .getByText("Case Based Discussion · WPBA · Active")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "Case Based Discussion" })
    .first()
    .getByText("Version 2026.1")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "Assessment details" })
    .first()
    .getByText("Section Assessment details")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "Global rating" })
    .first()
    .getByText("Field Global rating")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "Global rating" })
    .first()
    .getByText("Editable Assessor")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "Global rating score" })
    .first()
    .getByText("Rule Global rating score · Score · Active")
    .waitFor();
  await page
    .getByTestId("assessment-catalogue-list")
    .locator("li", { hasText: "CBD" })
    .first()
    .getByText("CBD · Case Based Discussion · Active")
    .waitFor();
  await page
    .getByTestId("assessment-catalogue-list")
    .locator("li", { hasText: "CBD" })
    .first()
    .getByText("Case log Required")
    .waitFor();
  await page
    .getByTestId("assessment-catalogue-list")
    .locator("li", { hasText: "CBD" })
    .first()
    .getByText("Template version 2026.1")
    .waitFor();
  await page.goto(`${baseUrl}/app/coverage-snapshots`);
  await page
    .getByTestId("coverage-snapshots-page")
    .getByRole("heading", { name: "Coverage snapshots" })
    .waitFor();
  await page
    .getByTestId("coverage-current-summary")
    .getByText("Mapped submitted activities")
    .waitFor();
  await page
    .getByTestId("coverage-snapshot-page-status")
    .getByText("Coverage snapshots loaded")
    .waitFor();
  await page
    .getByRole("button", { name: "Generate coverage snapshot" })
    .click();
  await page
    .getByTestId("coverage-snapshot-page-list")
    .locator("li", { hasText: "Rule engine" })
    .first()
    .getByText(/mapped activities/)
    .waitFor();
  await page
    .getByTestId("coverage-snapshot-page-list")
    .locator("li", { hasText: "Rule engine" })
    .first()
    .getByText("Source Curriculum Coverage Page")
    .waitFor();
  await page.goto(`${baseUrl}/app/requirement-progress`);
  await page
    .getByTestId("requirement-progress-page")
    .getByRole("heading", { name: "Requirement progress" })
    .waitFor();
  await page
    .getByTestId("requirement-progress-subject")
    .getByText("Snapshots")
    .waitFor();
  await page
    .getByTestId("requirement-progress-page-status")
    .getByText("Requirement progress loaded")
    .waitFor();
  await page
    .getByRole("button", { name: "Generate requirement progress" })
    .click();
  await page
    .getByTestId("requirement-progress-page-status")
    .getByText("Requirement progress snapshot generated")
    .waitFor();
  await page
    .getByTestId("requirement-progress-subject")
    .getByText("Latest")
    .waitFor();
  await page
    .getByTestId("requirement-progress-page-list")
    .locator("li", { hasText: "requirements met" })
    .first()
    .getByText(/Source /)
    .waitFor();
  await page
    .getByTestId("requirement-progress-page-list")
    .locator("li", { hasText: "requirements met" })
    .first()
    .getByText(/Blocking items \d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/curriculum-coverage`);
  await page
    .getByTestId("curriculum-coverage-dashboard")
    .getByText("Curriculum coverage")
    .waitFor();
  for (const label of [
    "Portfolio evidence",
    "Mapped submitted activities",
    "Mapped curriculum nodes",
    "PDP items",
    "Coverage snapshots",
    "Requirement progress snapshots",
    "Mandatory evidence items",
    "Ready passports",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("curriculum-coverage-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("curriculum-coverage-dashboard")
    .locator("li", { hasText: "Incomplete mandatory evidence items" })
    .first()
    .locator("strong")
    .getByText(/\d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/readiness-reporting`);
  await page
    .getByTestId("readiness-report-dashboard")
    .getByText("Readiness report")
    .waitFor();
  for (const label of [
    "Ready passports",
    "Mandatory complete items",
    "Mandatory total items",
    "Certificate records",
    "Exam results",
    "Training-time records",
  ]) {
    await page
      .getByTestId("readiness-report-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of ["Readiness blockers", "Readiness warnings"]) {
    await page
      .getByTestId("readiness-report-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/\d+/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/certificate-expiry`);
  await page
    .getByTestId("certificate-expiry-dashboard")
    .getByRole("heading", { name: "Certificate expiry" })
    .waitFor();
  for (const label of [
    "Certificate records",
    "Certificates with expiry dates",
    "Verified certificates",
    "Mandatory evidence items",
    "Ready passports",
  ]) {
    await page
      .getByTestId("certificate-expiry-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of [
    "Expired certificates",
    "Incomplete mandatory evidence items",
    "Certificate expiry reminders",
  ]) {
    await page
      .getByTestId("certificate-expiry-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/\d+/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/ltft-progression`);
  await page
    .getByTestId("ltft-progression-dashboard")
    .getByText("LTFT progression")
    .waitFor();
  for (const label of [
    "Training-time records",
    "LTFT records",
    "Active records",
    "Ready passports",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("ltft-progression-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of [
    "Approved records",
    "Readiness blockers",
    "Readiness warnings",
  ]) {
    await page
      .getByTestId("ltft-progression-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/\d+/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/outcome-distribution`);
  await page
    .getByTestId("outcome-distribution-dashboard")
    .getByText("Outcome distribution")
    .waitFor();
  for (const label of [
    "ARCP events",
    "Outcomes",
    "Outcome 1 decisions",
    "Acknowledged outcomes",
    "Appeals",
    "Follow-up action items",
  ]) {
    await page
      .getByTestId("outcome-distribution-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of ["Signed outcome forms", "Released outcome forms"]) {
    await page
      .getByTestId("outcome-distribution-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/\d+/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/appeals-follow-up`);
  await page
    .getByTestId("appeals-follow-up-dashboard")
    .getByText("Appeals follow-up")
    .waitFor();
  for (const label of [
    "Appeals",
    "Resolved appeals",
    "Action items",
    "Completed action items",
    "ARCP outcomes",
    "Workflow tasks",
  ]) {
    await page
      .getByTestId("appeals-follow-up-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of ["Submitted appeals", "Open action items"]) {
    await page
      .getByTestId("appeals-follow-up-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/\d+/)
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/supervisor-workload`);
  await page
    .getByTestId("supervisor-workload-dashboard")
    .getByText("Supervisor workload")
    .waitFor();
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Supervisor workspace")
    .waitFor();
  for (const label of [
    "Review requests",
    "ESR reports",
    "Supervisor worklist rows",
    "WPBA requests",
    "MSF reports",
    "Completed workflow tasks",
    "Supervisor notifications",
  ]) {
    await page
      .getByTestId("supervisor-workload-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("supervisor-workload-dashboard")
    .locator("li", { hasText: "Open workflow tasks" })
    .first()
    .locator("strong")
    .getByText(/\d+/)
    .waitFor();
  await page.goto(`${baseUrl}/app/supervisor/reports`);
  await page
    .locator(".sidebar a.nav-primary")
    .getByText("Supervisor workspace")
    .waitFor();
  await page.goto(`${baseUrl}/app/data-access-audit`);
  await page
    .getByTestId("data-access-audit-dashboard")
    .getByText("Access audit")
    .waitFor();
  for (const label of [
    "Export audit events",
    "AI audit events",
    "Security events",
    "Workflow events",
    "Notification delivery events",
    "Imported case provenance",
    "MCP invocations",
    "Import batches",
    "Import rows",
  ]) {
    await page
      .getByTestId("data-access-audit-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  await page
    .getByTestId("security-event-list")
    .locator("li", { hasText: "Suspicious access · Medium" })
    .first()
    .getByText("Admin 1")
    .waitFor();
  await page
    .getByTestId("security-event-list")
    .locator("li", { hasText: "Data Access Audit Dashboard" })
    .first()
    .getByText("Client IP 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("security-event-list")
    .locator("li", { hasText: "Data Access Audit Dashboard" })
    .first()
    .getByText("Occurred at")
    .waitFor();
  await page
    .getByTestId("security-event-list")
    .locator("li", { hasText: "Data Access Audit Dashboard" })
    .first()
    .getByText("Source")
    .waitFor();
  await page.goto(`${baseUrl}/app/missing-supervision-feedback`);
  await page
    .getByTestId("missing-supervision-feedback-dashboard")
    .getByText("Missing requirements")
    .waitFor();
  for (const label of [
    "Review requests",
    "ESR reports",
    "MSF reports",
    "Patient feedback reports",
  ]) {
    await page
      .getByTestId("missing-supervision-feedback-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/[1-9]\d*/)
      .waitFor();
  }
  for (const label of [
    "Missing ESR reports",
    "Missing MSF reports",
    "Missing patient feedback reports",
    "Readiness warnings",
  ]) {
    await page
      .getByTestId("missing-supervision-feedback-dashboard")
      .locator("li", { hasText: label })
      .first()
      .locator("strong")
      .getByText(/\d+/)
      .waitFor();
  }

  await browser.close();
  console.log("Web smoke: learner and role workflow flow passed.");
} finally {
  server.kill("SIGTERM");
}

async function waitForServer() {
  const deadline = Date.now() + 20_000;
  let lastError;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(baseUrl);
      if (response.ok) {
        return;
      }
    } catch (error) {
      lastError = error;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw lastError ?? new Error("Vite server did not start.");
}

async function expectQueue(page, label, value) {
  await page.reload();
  await page.getByTestId("role-page").waitFor();
  await page
    .getByTestId(`queue-${label}`)
    .getByText(value, { exact: true })
    .waitFor();
}

async function expectQueueAtLeast(page, label, minimum) {
  await page.reload();
  await page.getByTestId("role-page").waitFor();
  const queue = page.getByTestId(`queue-${label}`);
  await queue.waitFor();
  const deadline = Date.now() + 30_000;

  while (Date.now() < deadline) {
    const text = await queue.textContent();
    const count = Number(text?.match(/\d+/)?.[0] ?? Number.NaN);
    if (count >= minimum) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`Expected ${label} queue to be at least ${minimum}.`);
}

async function expectWorklist(page, text) {
  await page.getByTestId("worklist-rows").getByText(text).waitFor();
}
