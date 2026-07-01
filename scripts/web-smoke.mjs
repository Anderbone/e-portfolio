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
  for (const label of [
    "Review path",
    "Portfolio workflows",
    "Administration",
    "Governance",
  ]) {
    await page.locator(".sidebar").getByText(label, { exact: true }).waitFor();
  }
  for (const label of [
    "Open portfolio",
    "Open assessments",
    "Open patient feedback",
    "Open ARCP form",
    "Open imports",
    "Open form builder",
  ]) {
    await page
      .getByTestId("demo-guide-step-list")
      .getByRole("link", { name: label })
      .waitFor();
  }
  await page.goto(`${baseUrl}/app/portfolios/demo/evidence/new`);
  await page
    .getByTestId("evidence-api-status")
    .getByText("Evidence API ready")
    .waitFor();
  await page.getByRole("link", { name: "Activity templates" }).click();
  await page
    .getByTestId("activity-templates-dashboard")
    .getByRole("heading", { name: "Activity templates" })
    .waitFor();
  await page
    .getByTestId("activity-template-list")
    .locator("li", { hasText: "Case Log" })
    .first()
    .getByText("Case Log · case_log · active")
    .waitFor();
  await page
    .getByTestId("activity-template-version-list")
    .locator("li", { hasText: "2026 case log" })
    .first()
    .getByText("2026 case log · published")
    .waitFor();
  await page
    .getByTestId("activity-template-visibility-list")
    .locator("li", { hasText: "trainee" })
    .first()
    .getByText("trainee · create · active")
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
    .getByText("Structured Reflection · reflection · active")
    .waitFor();
  await page
    .getByTestId("activity-template-version-list")
    .locator("li", { hasText: "2027 structured reflection" })
    .first()
    .getByText("2027 structured reflection · published")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Publish structured reflection template" })
      .isDisabled())
  ) {
    throw new Error("Structured reflection template button should disable after publish.");
  }
  await page.getByRole("link", { name: "Portfolio types" }).click();
  await page
    .getByTestId("portfolio-types-dashboard")
    .getByRole("heading", { name: "Portfolio types" })
    .waitFor();
  await page
    .getByTestId("portfolio-type-list")
    .locator("li", { hasText: "Psychiatry Trainee" })
    .first()
    .getByText("Psychiatry Trainee · trainee · active")
    .waitFor();
  await page
    .getByTestId("portfolio-type-version-list")
    .locator("li", { hasText: "2026 default layout" })
    .first()
    .getByText("2026 default layout · published")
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
    .getByText("2027 review layout · published")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Publish review layout version" })
      .isDisabled())
  ) {
    throw new Error("Portfolio type review layout button should disable after publish.");
  }
  await page.getByRole("link", { name: "Portfolio settings" }).click();
  await page
    .getByTestId("portfolio-settings-dashboard")
    .getByText("Portfolio settings")
    .waitFor();
  await page
    .getByTestId("portfolio-settings-list")
    .locator("li", { hasText: "external_assessors" })
    .first()
    .getByText("external_assessors · enabled")
    .waitFor();
  await page
    .getByTestId("portfolio-settings-list")
    .locator("li", { hasText: "ai_redaction_before_submit" })
    .first()
    .getByText("ai_redaction_before_submit · optional")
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
    .locator("li", { hasText: "external_assessors" })
    .first()
    .getByText("external_assessors · disabled")
    .waitFor();
  await page
    .getByTestId("portfolio-settings-list")
    .locator("li", { hasText: "ai_redaction_before_submit" })
    .first()
    .getByText("ai_redaction_before_submit · required")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Enable strict submission settings" })
      .isDisabled())
  ) {
    throw new Error("Strict portfolio settings button should disable after update.");
  }
  await page.getByRole("link", { name: "Career history" }).click();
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
    .getByText("CT1 general adult psychiatry post · training_post · active")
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
    .getByText("CT1 liaison psychiatry training post · training_post · active")
    .waitFor();
  if (
    !(await page
      .getByRole("button", { name: "Create liaison training post" })
      .isDisabled())
  ) {
    throw new Error("Career training post button should disable after create.");
  }
  await page.getByRole("link", { name: "Folder review setup" }).click();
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
    .getByText("CT1 · Core Training Year 1 · active")
    .waitFor();
  await page
    .getByTestId("portfolio-folder-list")
    .locator("li", { hasText: "General adult psychiatry placement folder" })
    .first()
    .getByText("General adult psychiatry placement folder · placement · active")
    .waitFor();
  await page
    .getByTestId("review-period-list")
    .locator("li", { hasText: "General adult placement review" })
    .first()
    .getByText("General adult placement review · placement · open")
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
    .getByText("Liaison psychiatry placement folder · placement · active")
    .waitFor();
  await page
    .getByTestId("review-period-list")
    .locator("li", { hasText: "Liaison placement review" })
    .first()
    .getByText("Liaison placement review · placement · open")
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
    .getByText("1 mapped submitted activities")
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
    .getByText("curriculum hlo1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText(
      "context Outpatient clinic · General adult psychiatry · 18-25 · Mood disorder · Risk assessment · supervised_primary",
    )
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("date 2026-06-18")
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
    .getByText("safety supervisor_attestation approved")
    .waitFor();
  await page.getByLabel("Timeline tag or folder filter").fill("no_match_tag");
  await page.getByTestId("activity-empty-state").waitFor();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("tags case_log")
    .waitFor();
  await page.getByRole("link", { name: "Activity revisions" }).click();
  await page
    .getByTestId("activity-revision-subject")
    .getByText("Smoke test case log")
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
    .locator("li", { hasText: "admin_correction #1" })
    .first()
    .getByText("Runtime smoke admin correction")
    .waitFor();
  await page
    .getByTestId("activity-revision-list")
    .locator("li", { hasText: "admin_correction #1" })
    .first()
    .getByText("changed by admin_1")
    .waitFor();
  await page
    .getByTestId("activity-revision-list")
    .locator("li", { hasText: "admin_correction #1" })
    .first()
    .getByText("after Smoke test case log · Admin corrected de-identified case note.")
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
  await page.getByRole("link", { name: "Add evidence" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("revisions 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("latest revision admin_correction #1")
    .waitFor();
  await page.getByRole("link", { name: "Activity mappings" }).click();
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
    .locator("li", { hasText: "hlo2 · verified" })
    .first()
    .getByText("supervisor · confidence 95")
    .waitFor();
  await page
    .getByTestId("activity-mapping-row-list")
    .locator("li", { hasText: "hlo2 · verified" })
    .first()
    .getByText("mapped by trainee_1")
    .waitFor();
  await page
    .getByTestId("activity-mapping-row-list")
    .locator("li", { hasText: "hlo2 · verified" })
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
  await page.getByRole("link", { name: "Add evidence" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("curriculum hlo1, hlo2")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("mapping rows 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke test case log" })
    .first()
    .getByText("latest mapping hlo2 verified")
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
    .getByText("reflection · submitted")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("visibility reviewer_visible")
    .waitFor();
  await page.getByLabel("Timeline type filter").selectOption("reflection");
  await page
    .getByLabel("Timeline visibility filter")
    .selectOption("reviewer_visible");
  await page.getByLabel("Timeline tag or folder filter").fill("reflection");
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("context Clinic feedback reflection")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("date 2026-06-15")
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
    .getByText("comments 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("latest comment Supervisor noted follow-up learning.")
    .waitFor();
  await page.getByLabel("Activity flag").fill("needs_review");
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
    .getByText("flags 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("latest flag warning needs_review")
    .waitFor();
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
    .getByText("links out 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("latest link out follow_up")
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
    .getByText("links out 2")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("links in 1")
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
    .getByText("tags reflection, priority reflection")
    .waitFor();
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
    .getByText("attachments 1")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("latest attachment upload supervision-note.pdf")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("attachment redaction not_checked")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("attachment scan pending")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("attachment storage s3 portfolio-evidence")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Smoke reflective note" })
    .first()
    .getByText("attachment download blocked")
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
    .getByText("attachment scan clean")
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
    .getByText("attachment redaction human_approved")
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
    .getByText("latest attachment certificate bls-certificate.pdf")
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
    .getByText("context Clinic feedback reflection")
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
  await page.getByRole("link", { name: "PDP", exact: true }).click();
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
    .getByText("priority high")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("need Improve formulation and risk assessment structure")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("target 2027-03-31")
    .waitFor();
  await page.getByRole("link", { name: "PDP mappings" }).click();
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
    .locator("li", { hasText: "hlo2 · verified" })
    .first()
    .getByText("mapped by trainee_1")
    .waitFor();
  await page
    .getByTestId("pdp-mapping-list")
    .locator("li", { hasText: "hlo2 · verified" })
    .first()
    .getByText("source pdp_curriculum_mapping_admin")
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
  await page.getByRole("link", { name: "PDP", exact: true }).click();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("mappings 1")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "Follow-up reflection" })
    .first()
    .getByText("latest mapping hlo2 verified")
    .waitFor();
  await page.getByRole("button", { name: "Start PDP goal" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP goal started")
    .waitFor();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "in_progress" })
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
    .getByText("created")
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
    .getByText("open")
    .waitFor();
  await page
    .getByTestId("pdp-action-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("trainee_1")
    .waitFor();
  await page
    .getByTestId("pdp-action-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("due 2027-04-15")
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
    .getByText("done")
    .waitFor();
  await page.getByRole("button", { name: "Create PDP action" }).click();
  await page
    .getByTestId("pdp-api-status")
    .getByText("PDP action created")
    .waitFor();
  await page.getByRole("link", { name: "Tasks" }).click();
  await page
    .getByTestId("task-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("review_pdp")
    .waitFor();
  await page.getByRole("link", { name: "Notifications", exact: true }).click();
  await page
    .getByTestId("notification-list")
    .locator("li", { hasText: "Book supervision follow-up" })
    .first()
    .getByText("pdp.action")
    .waitFor();
  await page.getByRole("link", { name: "Supervision" }).click();
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervision API ready")
    .waitFor();
  await page
    .getByTestId("pdp-review-summary-list")
    .locator("li", { hasText: "Follow-up reflection · in_progress" })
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
  await page.getByRole("link", { name: "Supervisor", exact: true }).click();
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
  await expectQueue(page, "WPBAs", "1");
  await expectWorklist(page, "WPBA for Dr Assessor · submitted");
  await page.getByRole("button", { name: /WPBA for Dr Assessor/ }).click();
  await page
    .getByTestId("worklist-detail")
    .getByText("Review completed WPBA and curriculum mapping.")
    .waitFor();
  await page
    .getByTestId("worklist-detail")
    .getByText("assessment_request")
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
  await expectQueue(page, "Review requests", "1");
  await expectWorklist(page, "ESR review · sent");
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
  await expectQueue(page, "Submitted ESRs", "1");
  await expectWorklist(
    page,
    "educational_supervisor_report report · submitted",
  );
  await page.getByRole("link", { name: "ARCP reviewer" }).click();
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
  await expectQueue(page, "ARCP outcomes", "1");
  await expectWorklist(page, "ARCP 2026-08-01 · acknowledged");
  await page.getByRole("link", { name: "ARCP admin" }).click();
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
  await expectQueue(page, "MSF reports", "1");
  await expectWorklist(page, "MSF report · released_to_trainee");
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
  await expectQueue(page, "AI suggestions", "1");
  await expectWorklist(page, "mapping suggestion · accepted");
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
  await expectQueue(page, "Export jobs", "1");
  await expectWorklist(page, "portfolio_pdf export · queued");
  await page.getByRole("link", { name: "Hospital integration" }).click();
  await page
    .getByTestId("hospital-integration-dashboard")
    .getByText("Hospital integration")
    .waitFor();
  await page.getByRole("link", { name: "MCP management" }).click();
  await page
    .getByTestId("mcp-management-dashboard")
    .getByText("MCP management")
    .waitFor();
  await page.getByRole("button", { name: "Create MCP client" }).click();
  await page
    .getByTestId("mcp-management-api-status")
    .getByText("MCP client created")
    .waitFor();
  await page
    .getByTestId("mcp-client-list")
    .locator("li", { hasText: "Hospital case import agent" })
    .first()
    .getByText("portfolio.update")
    .waitFor();
  await page.getByRole("button", { name: "Create MCP tool" }).click();
  await page
    .getByTestId("mcp-management-api-status")
    .getByText("MCP tool created")
    .waitFor();
  await page
    .getByTestId("mcp-tool-list")
    .locator("li", { hasText: "import_deidentified_case · high · active" })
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
    .getByText("portfolio.update · portfolio · active")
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
    .getByText("disabled")
    .waitFor();
  await page.getByRole("button", { name: "Disable MCP tool" }).click();
  await page
    .getByTestId("mcp-management-api-status")
    .getByText("MCP tool disabled")
    .waitFor();
  await page
    .getByTestId("mcp-tool-list")
    .locator("li", { hasText: "import_deidentified_case" })
    .first()
    .getByText("disabled")
    .waitFor();
  await page.getByRole("link", { name: "Hospital integration" }).click();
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
    .locator("li", { hasText: "ehr_to_portfolio · active" })
    .first()
    .getByText("deidentified_case_summary")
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
  await page.getByRole("link", { name: "College governance" }).click();
  await page
    .getByTestId("college-governance-dashboard")
    .getByText("College governance")
    .waitFor();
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
  await page.getByRole("link", { name: "Organisation snapshots" }).click();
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
    .locator("li", { hasText: "activePortfolios:" })
    .first()
    .getByText("workflowTasks:")
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "traineesByArcpReadiness:" })
    .first()
    .getByText(/notStarted \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "missingEsrPsr:" })
    .first()
    .getByText(/totalMissing \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "missingMsf:" })
    .first()
    .getByText(/missingRequiredMsf \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "wpbaCounts:" })
    .first()
    .getByText(/totalRequests \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "wpbaCounts:" })
    .first()
    .getByText(/mini_cex unspecified \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "curriculumCoverageGaps:" })
    .first()
    .getByText(/gapCount \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "supervisorWorkload:" })
    .first()
    .getByText(/supervisorWorklistRows \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "assessorResponseTimes:" })
    .first()
    .getByText(/submittedAssessments \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "placementQualitySignals:" })
    .first()
    .getByText(/qualitySignalCount \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "certificateExpiry:" })
    .first()
    .getByText(/verifiedCertificates \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "ltftProgression:" })
    .first()
    .getByText(/ltftRecords \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "outcomeDistribution:" })
    .first()
    .getByText(/totalOutcomes \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "appealsFollowUp:" })
    .first()
    .getByText(/totalAppeals \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "dataAccessAudit:" })
    .first()
    .getByText(/workflowEvents \d+/)
    .waitFor();
  await page
    .getByTestId("organisation-snapshot-list")
    .locator("li", { hasText: "aiUsageAcceptance:" })
    .first()
    .getByText(/acceptedSuggestions \d+/)
    .waitFor();
  await page.getByRole("link", { name: "Hospital transfers" }).click();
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
    .locator("li", { hasText: "hospital_cases · completed" })
    .first()
    .getByText("Processed")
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
    .locator("li", { hasText: "Imported de-identified case · submitted" })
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
    .getByText("hospital_ehr")
    .first()
    .waitFor();
  await page.getByRole("link", { name: "Imported case review" }).click();
  await page
    .getByTestId("imported-case-review-status")
    .getByText("Imported cases API ready")
    .waitFor();
  await page
    .getByTestId("trainee-imported-case-review-list")
    .locator("li", { hasText: "Imported de-identified case · submitted" })
    .first()
    .getByText("Trainee review pending")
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
    .getByText("Trainee review reviewed")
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
  await page.getByRole("link", { name: "Add evidence" }).click();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Imported de-identified case" })
    .first()
    .getByText("provenance hospital_ehr imported")
    .waitFor();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "Imported de-identified case" })
    .first()
    .getByText("raw patient identifiers stored: no")
    .waitFor();
  await page
    .getByTestId("provenance-record-list")
    .locator("li", { hasText: "activity · imported · hospital_ehr" })
    .first()
    .getByText("Raw patient identifiers stored: no")
    .waitFor();
  await page.getByRole("link", { name: "Hospital transfers" }).click();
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
    .locator("li", { hasText: "import_deidentified_case · requested" })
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
  await page.getByRole("link", { name: "Assessments" }).click();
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
  await traineeAssessmentRow.getByText("Dr Assessor · submitted").waitFor();
  await page.getByRole("link", { name: "Form mappings" }).click();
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
    .locator("li", { hasText: "hlo2 · verified" })
    .first()
    .getByText("mapped by trainee_1")
    .waitFor();
  await page
    .getByTestId("form-mapping-list")
    .locator("li", { hasText: "hlo2 · verified" })
    .first()
    .getByText("source assessment_page")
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
  await page.getByRole("link", { name: "Assessments" }).click();
  await traineeAssessmentRow.getByText("form mappings 1").waitFor();
  await traineeAssessmentRow
    .getByText("latest form mapping hlo2 verified")
    .waitFor();
  await page.getByRole("link", { name: "MSF" }).click();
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
    .getByText("2 anonymous responses · released_to_trainee")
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
  await page.getByRole("link", { name: "Patient feedback" }).click();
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
    .getByText("2 anonymous patient responses · released_to_trainee")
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
      hasText: "entered-browser-patient@example.com · invited",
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
      hasText: "entered-browser-patient@example.com · invited",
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
      hasText: "replacement-browser-patient@example.com · invited",
    })
    .first()
    .getByText("+447700900204")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "replacement-browser-patient@example.com · invited",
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
      hasText: "replacement-browser-patient@example.com · invited",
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
      hasText: "updated-browser-patient@example.com · invited",
    })
    .first()
    .getByText("+447700900205")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · invited",
    })
    .first()
    .getByRole("link", {
      name: /One-time feedback link for/,
    })
    .waitFor({ state: "detached" });
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · invited",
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
      hasText: "updated-browser-patient@example.com · invited",
    })
    .first()
    .getByText("Resend delivery: in_app unread")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · invited",
    })
    .first()
    .getByText("Link refresh required: resend before sharing.")
    .waitFor({ state: "detached" });
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · invited",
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
      hasText: "updated-browser-patient@example.com · invited",
    })
    .first()
    .getByText("Resend delivery: in_app failed")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · invited",
    })
    .first()
    .getByText(
      /Resend history: notification\.delivery_failed · in_app · \d{4}-\d{2}-\d{2}T\d{2}:\d{2}/,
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
      hasText: "updated-browser-patient@example.com · invited",
    })
    .first()
    .getByText("Resend delivery: in_app pending")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "updated-browser-patient@example.com · invited",
    })
    .first()
    .getByText(
      /notification\.delivery_requeued · in_app · \d{4}-\d{2}-\d{2}T\d{2}:\d{2}/,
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
      hasText: "selected-row-browser-patient@example.com · invited",
    })
    .first()
    .getByText("Resend delivery: not resent")
    .waitFor();
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "selected-row-browser-patient@example.com · invited",
    })
    .first()
    .getByText(/Resend history:/)
    .waitFor({ state: "detached" });
  await page
    .getByTestId("patient-feedback-invitation-list")
    .locator("li", {
      hasText: "selected-row-browser-patient@example.com · invited",
    })
    .first()
    .getByText("Link refresh required: resend before sharing.")
    .waitFor();
  await page.getByRole("link", { name: "ARCP form" }).click();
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
    .getByText("yes")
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
    .getByText("yes")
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
  await page.getByRole("link", { name: "ARCP access" }).click();
  if (
    !(await page
      .getByRole("button", { name: "Grant reviewer access" })
      .isEnabled())
  ) {
    throw new Error(
      "ARCP access grant button should enable before outcome acknowledgement.",
    );
  }
  await page.getByRole("button", { name: "Grant reviewer access" }).click();
  await page
    .getByTestId("arcp-access-api-status")
    .getByText("ARCP access window granted")
    .waitFor();
  await page
    .getByTestId("arcp-access-list")
    .locator("li", {
      hasText: "reviewer_1 · active",
    })
    .first()
    .getByText("2026-09-24 to 2026-10-02")
    .waitFor();
  await page.getByRole("link", { name: "ARCP outcome" }).click();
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
    .getByText("2026-08-01 · acknowledged")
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
  await page.getByRole("link", { name: "ARCP access" }).click();
  await page
    .getByTestId("arcp-access-list")
    .locator("li", {
      hasText: "reviewer_1 · active",
    })
    .first()
    .waitFor({ state: "detached" });
  await page
    .getByTestId("arcp-access-list")
    .locator("li", {
      hasText: "reviewer_1 · revoked",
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
  await page.getByRole("link", { name: "PDP", exact: true }).click();
  await page
    .getByTestId("pdp-list")
    .locator("li", { hasText: "ARCP outcome follow-up" })
    .first()
    .getByText("in_progress")
    .waitFor();
  await page
    .getByTestId("pdp-action-list")
    .locator("li", { hasText: "Plan ARCP outcome follow-up" })
    .first()
    .getByText("open")
    .waitFor();
  await page.getByRole("link", { name: "ARCP package" }).click();
  await page
    .getByTestId("arcp-package-api-status")
    .getByText("ARCP evidence package API ready")
    .waitFor();
  await page.getByRole("button", { name: "Refresh package" }).click();
  await page
    .getByTestId("arcp-package-api-status")
    .getByText("ARCP evidence package refreshed")
    .waitFor();
  await page.getByTestId("arcp-package-summary").getByText("frozen").waitFor();
  await page
    .getByTestId("arcp-package-activity-list")
    .locator("li", { hasText: "Smoke test case log · case_log" })
    .first()
    .getByText("submitted")
    .waitFor();
  await page
    .getByTestId("arcp-package-pdp-summary-list")
    .locator("li", { hasText: "Follow-up reflection · in_progress" })
    .first()
    .getByText("Frozen in package")
    .waitFor();
  await page
    .getByTestId("pdp-review-summary-list")
    .locator("li", { hasText: "Follow-up reflection · in_progress" })
    .first()
    .getByText("Supervisor reviewed current PDP progress")
    .waitFor();
  await page.getByRole("link", { name: "ARCP notes" }).click();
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
    .locator("li", { hasText: "Panel discussion note captured. · panel" })
    .first()
    .getByText("reviewer_1")
    .waitFor();
  await page.getByRole("link", { name: "ARCP appeals", exact: true }).click();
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
  await page.getByRole("link", { name: "ARCP appeal", exact: true }).click();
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
      hasText: "I want this ARCP outcome reviewed. · submitted",
    })
    .first()
    .getByText("trainee_1")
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
  await page.getByRole("link", { name: "ARCP appeals", exact: true }).click();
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
      hasText: "I want this ARCP outcome reviewed. · upheld",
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
  await page.getByRole("link", { name: "ARCP actions" }).click();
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
      hasText: "Upload updated PDP evidence · open",
    })
    .first()
    .getByText("trainee_1 · 2026-09-01")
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
      hasText: "Upload updated PDP evidence · complete",
    })
    .first()
    .getByText("trainee_1 · 2026-09-01")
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
  await page.getByRole("link", { name: "ARCP schedule" }).click();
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
  await page.getByRole("link", { name: "ARCP assignments" }).click();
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
      hasText: "reviewer_1 · active",
    })
    .first()
    .getByText("admin_1")
    .waitFor();
  if (
    !(await page.getByRole("button", { name: "Assign reviewer" }).isDisabled())
  ) {
    throw new Error(
      "ARCP assignment button should disable after a reviewer assignment exists.",
    );
  }
  await page.getByText("An ARCP reviewer assignment already exists.").waitFor();
  await page.getByRole("link", { name: "ARCP access" }).click();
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
      hasText: "reviewer_1 · active",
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
      hasText: "reviewer_1 · revoked",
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
  await page.getByRole("link", { name: "ARCP checks" }).click();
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
      hasText: "required_forms_present · pass",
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
      hasText: "msf_complete · pass",
    })
    .first()
    .getByText("Released MSF evidence is available.")
    .waitFor();
  await page.getByRole("link", { name: "ARCP prompts" }).click();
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
      hasText: "Update profile before ARCP · open",
    })
    .first()
    .getByText("trainee_1 · 2026-09-24")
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
  await page
    .getByRole("link", { name: "Notification settings", exact: true })
    .click();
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
    .locator("li", { hasText: "arcp.profile_prompt · in-app off" })
    .first()
    .getByText("email on · sms off · instant digest · active")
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
    .locator("li", { hasText: "arcp.profile_prompt · in-app on" })
    .first()
    .getByText("email on · sms off · instant digest · active")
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
  await page.getByRole("link", { name: "Notification templates" }).click();
  await page
    .getByTestId("notification-templates-api-status")
    .getByText("Notification templates API ready")
    .waitFor();
  await page
    .getByRole("combobox", { name: "Template" })
    .selectOption({ label: "arcp.profile_prompt · in_app" });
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
      hasText: "arcp.profile_prompt · in_app",
    })
    .first()
    .getByText("Action needed: {{title}} · Admin template: {{body}} · active")
    .waitFor();
  await page.getByRole("link", { name: "Notifications", exact: true }).click();
  await page
    .getByTestId("notifications-api-status")
    .getByText("Notifications API ready")
    .waitFor();
  await page
    .getByTestId("notification-list")
    .locator("li", {
      hasText: "Patient feedback link resent · pending",
    })
    .first()
    .getByText(
      "in_app · patient_feedback.link_resent · Patient feedback link resent · updated-browser-patient@example.com · not sent",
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
      hasText: "Update profile before ARCP · unread",
    })
    .first()
    .getByText(
      "in_app · arcp.profile_prompt · Action needed: Update profile before ARCP",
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
      hasText: "arcp.profile_prompt · in_app",
    })
    .first()
    .getByText("Action needed: {{title}} · active")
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
      hasText: "Update profile before ARCP · sent",
    })
    .first()
    .getByText(
      "in_app · arcp.profile_prompt · Action needed: Update profile before ARCP · user · sent",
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
      hasText: "Update profile before ARCP · read",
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
  await page
    .getByRole("link", { name: "Notification settings", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Enable ARCP SMS daily digest" })
    .click();
  await page
    .getByTestId("notification-preference-list")
    .locator("li", { hasText: "arcp.profile_prompt · in-app on" })
    .first()
    .getByText("email on · sms on · daily digest · active")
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
  await page.getByRole("link", { name: "Admin notification settings" }).click();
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
      hasText: "arcp.blocker_escalation · in-app on",
    })
    .first()
    .getByText("email off · sms on · weekly digest · active")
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
  await page.getByRole("link", { name: "Reminders" }).click();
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
        hasText: "arcp.scheduled · unread",
      })
      .first()
      .getByText("ARCP review scheduled")
      .waitFor();
  }
  await page
    .getByTestId("reminder-list")
    .locator("li", {
      hasText: "patient_feedback.response_reminder",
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
    .getByText("pdp.action")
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
  await page.getByRole("link", { name: "Admin notifications" }).click();
  await page
    .getByTestId("admin-notification-list")
    .locator("li", {
      hasText: "ARCP blockers remain",
    })
    .first()
    .getByText("in_app · arcp.blocker_escalation")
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
    .getByText("in_app · arcp.blocker_escalation")
    .waitFor();
  await page
    .getByTestId("admin-notification-list")
    .locator("li", {
      hasText: "ARCP blockers remain · failed",
    })
    .first()
    .getByText("sms · arcp.blocker_escalation")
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
      hasText: "notification.delivery_failed · notification_delivery",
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
      hasText: "ARCP blockers remain · pending",
    })
    .first()
    .getByText("sms · arcp.blocker_escalation")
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
      hasText: "notification.delivery_requeued · notification_delivery",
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
      hasText: "ARCP blockers remain · read",
    })
    .first()
    .getByText("in_app · arcp.blocker_escalation")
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
  await page.getByRole("link", { name: "Tasks" }).click();
  await page
    .getByTestId("tasks-api-status")
    .getByText("Tasks API ready")
    .waitFor();
  if (
    await page.getByRole("button", { name: "Complete open task" }).isEnabled()
  ) {
    await page
      .getByTestId("task-list")
      .locator("li", { hasText: "Book supervision follow-up · open" })
      .first()
      .getByText("review_pdp")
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
        hasText: "ARCP review scheduled · open",
      })
      .first()
      .getByText("sign_arcp")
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
        hasText: "create_task_from_arcp.scheduled · active",
      })
      .first()
      .getByText("notification.arcp.scheduled")
      .waitFor();
    await page
      .getByTestId("workflow-event-list")
      .locator("li", {
        hasText: "notification.arcp.scheduled · notification_task",
      })
      .first()
      .getByText("arcp_event")
      .waitFor();
    await page.getByRole("button", { name: "Complete open task" }).click();
    await page
      .getByTestId("tasks-api-status")
      .getByText("Task completed")
      .waitFor();
    await page
      .getByTestId("task-list")
      .locator("li", {
        hasText: "ARCP review scheduled · done",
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
  await page.getByRole("link", { name: "Deanery training" }).click();
  await page
    .getByTestId("deanery-training-dashboard")
    .getByText("Deanery training")
    .waitFor();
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
  await page.getByRole("link", { name: "Auditor dashboard" }).click();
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
  await page.getByRole("link", { name: "ARCP prompts" }).click();
  if (
    !(await page
      .getByRole("button", { name: "Complete open prompt" })
      .isEnabled())
  ) {
    throw new Error(
      "ARCP profile prompt complete button should remain enabled while prompts are open.",
    );
  }
  await page.getByRole("button", { name: "Complete open prompt" }).click();
  await page
    .getByTestId("arcp-profile-prompts-api-status")
    .getByText("ARCP profile prompt completed")
    .waitFor();
  await page
    .getByTestId("arcp-profile-prompt-list")
    .locator("li", {
      hasText: "Update profile before ARCP · complete",
    })
    .first()
    .getByText("trainee_1 · 2026-09-24")
    .waitFor();
  await page.getByRole("button", { name: "Complete open prompt" }).click();
  await page
    .getByTestId("arcp-profile-prompt-list")
    .locator("li", {
      hasText: "Confirm review folders before ARCP · complete",
    })
    .first()
    .getByText("trainee_1 · 2026-09-24")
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
  await page.getByRole("link", { name: "Supervision" }).click();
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
      hasText: "supervisor_2 · clinical_supervisor · nominated",
    })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "nominated · trainee_1" })
    .first()
    .waitFor();
  await page.getByRole("link", { name: "Notifications", exact: true }).click();
  await page
    .getByTestId("notification-list")
    .locator("li", { hasText: "Supervisor nomination created · unread" })
    .first()
    .getByText("supervisor.nomination_created")
    .waitFor();
  await page.getByRole("link", { name: "Tasks", exact: true }).click();
  await page
    .getByTestId("task-list")
    .locator("li", { hasText: "Supervisor nomination pending · open" })
    .first()
    .getByText("review_pdp · normal · supervisor_2")
    .waitFor();
  await page.getByRole("link", { name: "Supervision" }).click();
  await page
    .getByRole("button", { name: "Accept supervisor nomination" })
    .click();
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervisor relationship accepted")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-list")
    .locator("li", { hasText: "supervisor_2 · clinical_supervisor · active" })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "accepted · supervisor_2" })
    .first()
    .waitFor();
  await page.getByRole("link", { name: "Tasks", exact: true }).click();
  await page
    .getByTestId("task-list")
    .locator("li", { hasText: "Supervisor nomination pending · done" })
    .first()
    .getByText("review_pdp · normal · supervisor_2")
    .waitFor();
  await page.getByRole("link", { name: "Supervision" }).click();
  await page
    .getByRole("button", { name: "Extend active supervisor relationship" })
    .click();
  await page
    .getByTestId("supervision-api-status")
    .getByText("Supervisor relationship extended")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-list")
    .locator("li", { hasText: "supervisor_2 · clinical_supervisor · active" })
    .first()
    .getByText("2026-07-01 to 2026-12-31")
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "extended · trainee_1" })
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
      hasText: "supervisor_2 · educational_supervisor · active",
    })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "role_changed · trainee_1" })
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
    .locator("li", { hasText: "supervisor_2 · educational_supervisor · ended" })
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-relationship-event-list")
    .locator("li", { hasText: "ended · trainee_1" })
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
    .locator("li", { hasText: "esr · sent" })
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
    .getByText("educational_supervisor_report · submitted")
    .first()
    .waitFor();
  await page
    .getByTestId("supervisor-report-pdp-summary-list")
    .locator("li", { hasText: "Follow-up reflection · in_progress" })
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
  await page.getByRole("link", { name: "Exports" }).click();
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
    .locator("li", { hasText: "portfolio_pdf · queued" })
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
      .getByText("portfolio_pdf export completed")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "portfolio_pdf · completed" })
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
    .locator("li", { hasText: "portfolio_zip · queued" })
    .first()
    .getByText("attachments included")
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
      .getByText("portfolio_zip export completed")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "portfolio_zip · completed" })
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
    .locator("li", { hasText: "csv_report · queued" })
    .first()
    .getByText("portfolio_activity_summary")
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
      .getByText("csv_report export completed")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "csv_report · completed" })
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
    .locator("li", { hasText: "audit_log · queued" })
    .first()
    .getByText("export, read")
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
    .locator("li", { hasText: "arcp_pack · queued" })
    .first()
    .getByText(/arcp_event · [1-9]\d* evidence · frozen/)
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
      .getByText("arcp_pack export completed")
      .waitFor();
  }
  await page
    .getByTestId("export-job-list")
    .locator("li", { hasText: "arcp_pack · completed" })
    .first()
    .getByText("application/json")
    .waitFor();
  await page
    .getByTestId("export-audit-list")
    .locator("li", { hasText: "export · portfolio" })
    .first()
    .waitFor();
  await page
    .getByTestId("export-audit-list")
    .locator("li", { hasText: "export · arcp_event" })
    .first()
    .waitFor();
  await page
    .getByTestId("export-audit-list")
    .locator("li", { hasText: "export · audit_log" })
    .first()
    .waitFor();
  await page.getByRole("link", { name: "Imports" }).click();
  await page
    .getByTestId("imports-api-status")
    .getByText("Imports API ready")
    .waitFor();
  await page
    .getByTestId("import-template-list")
    .locator("li", { hasText: "Legacy activities CSV · active" })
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
    .locator("li", { hasText: "Activities CSV v2 · active" })
    .first()
    .waitFor();
  await page
    .getByTestId("retention-policy-list")
    .locator("li", { hasText: "portfolio · active" })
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
    .locator("li", { hasText: "activity · active" })
    .first()
    .getByText(
      "retain 84 months · archive 72 · delete 96 · training_record_governance",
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
    .locator("li", { hasText: "activities · completed" })
    .first()
    .getByText("legacy_portfolio")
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
    .locator("li", { hasText: "legacy-001 · imported" })
    .first()
    .getByText("valid · activity")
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
    .locator("li", { hasText: "legacy-err-001 · failed" })
    .first()
    .getByText("invalid")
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
    .locator("li", { hasText: "activities · rolled_back" })
    .first()
    .getByText("legacy_portfolio")
    .waitFor();
  await page
    .getByTestId("import-row-list")
    .locator("li", { hasText: "legacy-001 · rolled_back" })
    .first()
    .getByText("valid · activity")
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
    .locator("li", { hasText: "activities · uploaded" })
    .first()
    .getByText("legacy_portfolio")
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
    .locator("li", { hasText: "activities · ready" })
    .first()
    .getByText("legacy_portfolio")
    .waitFor();
  await page
    .getByTestId("import-row-list")
    .locator("li", { hasText: "legacy-staged-001 · pending" })
    .first()
    .getByText("valid · none")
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
    .locator("li", { hasText: "activities · completed" })
    .first()
    .getByText("legacy_portfolio")
    .waitFor();
  await page
    .getByTestId("import-row-list")
    .locator("li", { hasText: "legacy-staged-001 · imported" })
    .first()
    .getByText("valid · activity")
    .waitFor();
  await page.getByText("A completed import can be rolled back.").waitFor();
  await page.getByRole("link", { name: "Migration" }).click();
  await page
    .getByTestId("migration-api-status")
    .getByText("Migration API ready")
    .waitFor();
  await page
    .getByTestId("dedicated-migration-state")
    .getByText("active")
    .waitFor();
  await page
    .getByTestId("migration-batch-list")
    .locator("li", { hasText: "activities · completed" })
    .first()
    .getByText("legacy_portfolio")
    .waitFor();
  await page
    .getByTestId("migration-row-list")
    .locator("li", { hasText: "legacy-staged-001 · imported" })
    .first()
    .getByText("valid · activity")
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
    .getByText("read_only")
    .waitFor();
  await page.getByText("Read-only migration mode is already active.").waitFor();
  await page.getByRole("link", { name: "Imports" }).click();
  await page.getByTestId("migration-state").getByText("read_only").waitFor();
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
  await page.getByRole("link", { name: "Retention" }).click();
  await page
    .getByTestId("retention-api-status")
    .getByText("Retention API ready")
    .waitFor();
  await page
    .getByTestId("retention-migration-state")
    .getByText("read_only")
    .waitFor();
  await page
    .getByTestId("dedicated-retention-policy-list")
    .locator("li", { hasText: "activity · active" })
    .first()
    .waitFor();
  await page.getByRole("button", { name: "Update retention policy" }).click();
  await page
    .getByTestId("retention-api-status")
    .getByText("Retention policy updated")
    .waitFor();
  await page
    .getByTestId("dedicated-retention-policy-list")
    .locator("li", { hasText: "activity · active" })
    .first()
    .getByText(
      "retain 84 months · archive 72 · delete 96 · training_record_governance",
    )
    .waitFor();
  await page.getByRole("link", { name: "Archive jobs" }).click();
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
    .locator("li", { hasText: "portfolio · queued" })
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
    .locator("li", { hasText: "portfolio · completed" })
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
    .locator("li", { hasText: "portfolio · failed" })
    .first()
    .waitFor();
  await page.getByRole("button", { name: "Retry failed archive job" }).click();
  await page
    .getByTestId("archive-jobs-api-status")
    .getByText("Archive job retried")
    .waitFor();
  await page
    .getByTestId("archive-job-list")
    .locator("li", { hasText: "portfolio · queued" })
    .first()
    .waitFor();
  await page.getByRole("link", { name: "Exam results" }).click();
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
    .locator("li", { hasText: "AKT · active" })
    .first()
    .getByText("Applied Knowledge Test")
    .waitFor();
  await page
    .getByTestId("exam-diet-list")
    .locator("li", { hasText: "Spring 2026 · active" })
    .first()
    .waitFor();
  await page
    .getByTestId("admin-exam-result-list")
    .locator("li", { hasText: "Applied Knowledge Test · pass" })
    .first()
    .getByText("82%")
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
  await page.getByRole("link", { name: "AI governance" }).click();
  await page
    .getByTestId("ai-api-status")
    .getByText("AI governance API ready")
    .waitFor();
  await page.getByRole("link", { name: "AI policy" }).click();
  await page
    .getByTestId("ai-policy-status")
    .getByText("AI policy API ready")
    .waitFor();
  await page
    .getByTestId("ai-policy-list")
    .locator("li", { hasText: "demo-ai-policy · active" })
    .first()
    .getByText("human review required")
    .waitFor();
  await page
    .getByTestId("ai-policy-purpose-list")
    .locator("li", { hasText: "case_log_deidentification" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-model-profile-list")
    .locator("li", { hasText: "demo · rules-engine" })
    .first()
    .getByText("local")
    .waitFor();
  await page
    .getByTestId("ai-prompt-template-list")
    .locator("li", { hasText: "evidence-mapping · 2026.1" })
    .first()
    .getByText("mapping · active")
    .waitFor();
  await page.getByRole("link", { name: "Activity AI check" }).click();
  await page.getByTestId("activity-ai-check-subject").waitFor();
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
    .locator("li", { hasText: "rare_identifier · low · open" })
    .first()
    .getByText("Generalise clinical setting before submission.")
    .waitFor();
  await page.getByRole("link", { name: "Compliance" }).click();
  await page
    .getByTestId("compliance-readiness")
    .getByText("Redaction blocked")
    .waitFor();
  await page
    .getByTestId("redaction-readiness-blockers")
    .getByText("warning redaction status")
    .waitFor();
  await page.getByRole("link", { name: "Add evidence" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "safety ai_phi_scan warning" })
    .first()
    .waitFor();
  await page.getByRole("link", { name: "Activity AI check" }).click();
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
    .locator("li", { hasText: "rare_identifier · low · accepted" })
    .first()
    .getByText("trainee_1")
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
  await page.getByRole("link", { name: "Add evidence" }).click();
  await page
    .getByTestId("activity-list")
    .locator("li", { hasText: "redaction passed" })
    .first()
    .getByText("safety human_review passed")
    .waitFor();
  await page.getByRole("link", { name: "AI governance" }).click();
  await page
    .getByTestId("ai-redaction-finding-list")
    .locator("li", { hasText: "rare_identifier · low · accepted" })
    .first()
    .getByText("trainee_1")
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
    .locator("li", { hasText: "evidence_quality · pending" })
    .first()
    .getByText("AI-generated evidence feedback")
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
    .locator("li", { hasText: "portfolio_gap_summary · pending" })
    .first()
    .getByText("AI-generated portfolio gap summary")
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
    .locator("li", { hasText: "pdp_suggestion · pending" })
    .first()
    .getByText("Strengthen ARCP evidence reflection")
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
    .locator("li", { hasText: "certificate_extraction · pending" })
    .first()
    .getByText("Basic Life Support")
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
    .locator("li", { hasText: "form_prefill · pending" })
    .first()
    .getByText("supervisor_review")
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
    .locator("li", { hasText: "curriculum_crosswalk · pending" })
    .first()
    .getByText("Demo 2026 curriculum migration crosswalk")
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
    .locator("li", { hasText: "admin_reporting · pending" })
    .first()
    .getByText("ARCP readiness blockers by portfolio")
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
    .locator("li", { hasText: "case_log_deidentification · pending" })
    .first()
    .getByText("demo_case_log_deidentification")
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
    .locator("li", { hasText: "supervisor_summary · pending" })
    .first()
    .getByText("Educational supervisor review draft")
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
  await page.getByRole("link", { name: "Suggested mappings" }).click();
  await page.getByTestId("activity-mapping-subject").waitFor();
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
      .locator("li", { hasText: "mapping · pending" })
      .first()
      .getByText("AI generated")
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
    .locator("li", { hasText: "mapping · accepted" })
    .first()
    .getByText("review trainee_1")
    .waitFor();
  await page.getByRole("link", { name: "AI governance" }).click();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "mapping · accepted" })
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
    .locator("li", { hasText: "arcp_summary · pending" })
    .first()
    .getByText("frozen_arcp_evidence_package")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "arcp_summary · pending" })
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
    .locator("li", { hasText: "arcp_summary · rejected" })
    .first()
    .getByText("needs panel discussion")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "arcp_summary · rejected" })
    .first()
    .getByText("review reviewer_1")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "arcp_panel · rejected" })
    .first()
    .getByText("review reviewer_1")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "arcp_panel · rejected" })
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
    .locator("li", { hasText: "arcp_summary · pending" })
    .first()
    .getByText("frozen_arcp_evidence_package")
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
    .locator("li", { hasText: "arcp_summary · pending" })
    .first()
    .getByText("Edited ARCP panel summary")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "arcp_summary · pending" })
    .first()
    .getByText("Reviewer edited the AI summary for panel wording.")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "arcp_summary · pending" })
    .first()
    .getByText("ARCP draft summary from frozen package")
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
    .locator("li", { hasText: "arcp_summary · accepted" })
    .first()
    .getByText("frozen_arcp_evidence_package")
    .waitFor();
  await page
    .getByTestId("ai-suggestion-list")
    .locator("li", { hasText: "arcp_summary · accepted" })
    .first()
    .getByText("review reviewer_1")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "arcp_panel · accepted" })
    .first()
    .getByText("review reviewer_1")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "arcp_panel · accepted" })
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
    .locator("li", { hasText: "demo · rules-engine" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "tokens 80/12" })
    .first()
    .getByText("0.0008 · latency 0ms")
    .waitFor();
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "tokens 0/0" })
    .first()
    .getByText("input")
    .waitFor();
  await page
    .getByTestId("ai-model-run-list")
    .locator("li", { hasText: "tokens 0/0" })
    .first()
    .getByText("output")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "mapping · 120 tokens" })
    .first()
    .getByText("0.0012 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "arcp_summary · 420 tokens" })
    .first()
    .getByText("0.0042 · billable · reviewer_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "redaction · 80 tokens" })
    .first()
    .getByText("0.0008 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-job-list")
    .locator("li", { hasText: "redaction · completed" })
    .first()
    .getByText("activity · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-job-list")
    .locator("li", { hasText: "supervisor_summary · completed" })
    .first()
    .getByText("portfolio · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "evidence_quality · 160 tokens" })
    .first()
    .getByText("0.0016 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "portfolio_gap_summary · 240 tokens" })
    .first()
    .getByText("0.0024 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "pdp_suggestion · 180 tokens" })
    .first()
    .getByText("0.0018 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "certificate_extraction · 140 tokens" })
    .first()
    .getByText("0.0014 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "form_prefill · 220 tokens" })
    .first()
    .getByText("0.0022 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "curriculum_crosswalk · 260 tokens" })
    .first()
    .getByText("0.0026 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "admin_reporting · 300 tokens" })
    .first()
    .getByText("0.0030 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "case_log_deidentification · 210 tokens" })
    .first()
    .getByText("0.0021 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("ai-usage-ledger-list")
    .locator("li", { hasText: "supervisor_summary · 320 tokens" })
    .first()
    .getByText("0.0032 · billable · trainee_1")
    .waitFor();
  await page.getByRole("link", { name: "AI usage" }).click();
  await page.getByTestId("ai-usage-page").waitFor();
  await page
    .getByTestId("ai-usage-summary")
    .getByText(/tokens/)
    .waitFor();
  await page
    .getByTestId("dedicated-ai-usage-ledger-list")
    .locator("li", { hasText: "supervisor_summary · 320 tokens" })
    .first()
    .getByText("0.0032 · billable · trainee_1")
    .waitFor();
  await page
    .getByTestId("dedicated-ai-model-run-list")
    .locator("li", { hasText: "tokens 80/12" })
    .first()
    .getByText("0.0008 · latency 0ms")
    .waitFor();
  await page
    .getByTestId("dedicated-ai-job-list")
    .locator("li", { hasText: "supervisor_summary · completed" })
    .first()
    .getByText("portfolio · trainee_1")
    .waitFor();
  await page.getByRole("link", { name: "Prompt versions" }).click();
  await page
    .getByTestId("prompt-versions-status")
    .getByText("AI policy API ready")
    .waitFor();
  await page
    .getByTestId("dedicated-prompt-template-list")
    .locator("li", { hasText: "evidence-mapping · 2026.1" })
    .first()
    .getByText("mapping · active")
    .waitFor();
  await page
    .getByTestId("dedicated-prompt-model-profile-list")
    .locator("li", { hasText: "demo · rules-engine" })
    .first()
    .getByText("local")
    .waitFor();
  await page
    .getByTestId("dedicated-prompt-purpose-list")
    .locator("li", { hasText: "curriculum_crosswalk" })
    .first()
    .waitFor();
  await page.getByRole("link", { name: "AI governance" }).click();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "arcp_panel · accepted" })
    .first()
    .getByText("citations")
    .waitFor();
  await page
    .getByTestId("ai-evidence-summary-list")
    .locator("li", { hasText: "arcp_panel · accepted" })
    .first()
    .getByText("Edited ARCP panel summary")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText("trainee_1 ·")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText("role trainee")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText(/resource [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText(/portfolio [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText(/organisation [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText(/request [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText("client 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText("agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .getByText("payload before yes · after yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · activity" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText("trainee_1 ·")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText("role trainee")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText(/resource [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText(/portfolio [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText(/organisation [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText(/request [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText("client 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText("agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .getByText("payload before none · after yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · activity" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText("reviewer_1 ·")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText("role arcp_reviewer")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText(/resource [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText(/portfolio [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText(/organisation [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText(/request [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText("client 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText("agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .getByText("payload before none · after yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_run · arcp_event" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText("reviewer_1 ·")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText("role arcp_reviewer")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText(/resource [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText(/portfolio [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText(/organisation [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText(/request [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText("client 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText("agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .getByText("payload before yes · after yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_accept · arcp_event" })
    .first()
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText("reviewer_1 ·")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText("role arcp_reviewer")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText(/resource [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText(/portfolio [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText(/organisation [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText(/request [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText("client 127.0.0.1")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText("agent e-portfolio-runtime")
    .waitFor();
  await page
    .getByTestId("ai-audit-list")
    .locator("li", { hasText: "ai_reject · arcp_event" })
    .first()
    .getByText("payload before yes · after yes")
    .waitFor();
  await page
    .getByTestId("ai-audit-read-list")
    .locator("li", { hasText: "ai_governance · ai_governance_view" })
    .first()
    .getByText("admin_1 ·")
    .waitFor();
  await page
    .getByTestId("ai-audit-read-list")
    .locator("li", { hasText: "ai_governance · ai_governance_view" })
    .first()
    .getByText(/resource [0-9a-f-]{36}/)
    .waitFor();
  await page
    .getByTestId("ai-audit-read-list")
    .locator("li", { hasText: "ai_governance · ai_governance_view" })
    .first()
    .getByText("client 127.0.0.1")
    .waitFor();
  await page.getByRole("link", { name: "ARCP notes" }).click();
  await page
    .getByTestId("arcp-reviewer-note-list")
    .locator("li", { hasText: "AI ARCP summary accepted" })
    .first()
    .getByText("frozen_arcp_evidence_package")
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
  await page.getByRole("link", { name: "Compliance" }).click();
  await page
    .getByTestId("compliance-api-status")
    .getByText("Compliance API ready")
    .waitFor();
  await page.getByRole("button", { name: "Refresh passport" }).click();
  await page
    .getByTestId("compliance-api-status")
    .getByText("Compliance passport refreshed")
    .waitFor();
  await page.getByTestId("compliance-readiness").getByText("ready").waitFor();
  for (const label of [
    "Case log evidence · complete",
    "WPBA evidence · complete",
    "MSF report · complete",
    "Supervisor report · complete",
    "ARCP outcome · complete",
  ]) {
    await page
      .getByTestId("mandatory-evidence-list")
      .locator("li", { hasText: label })
      .first()
      .waitFor();
  }
  await page
    .getByTestId("exam-result-list")
    .locator("li", { hasText: "Applied Knowledge Test · pass" })
    .first()
    .waitFor();
  await page.getByRole("link", { name: "Mandatory evidence" }).click();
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
    .locator("li", { hasText: "Basic Life Support · active" })
    .first()
    .waitFor();
  await page
    .getByTestId("admin-certificate-list")
    .locator("li", { hasText: "Basic Life Support · verified" })
    .first()
    .getByText("NHS Resuscitation Council")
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
  await page.getByRole("link", { name: "Compliance" }).click();
  await page.getByRole("button", { name: "Refresh passport" }).click();
  await page
    .getByTestId("mandatory-evidence-list")
    .locator("li", { hasText: "Basic Life Support · complete" })
    .first()
    .waitFor();
  await page
    .getByTestId("certificate-list")
    .locator("li", { hasText: "Basic Life Support · verified" })
    .first()
    .waitFor();
  await page.getByRole("link", { name: "Training time" }).click();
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
    .locator("li", { hasText: "ltft · active" })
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
  await page.getByRole("link", { name: "Compliance" }).click();
  await page.getByRole("button", { name: "Refresh passport" }).click();
  await page
    .getByTestId("training-time-list")
    .locator("li", { hasText: "ltft · active" })
    .first()
    .getByText("80%")
    .waitFor();
  await page.getByRole("link", { name: "ARCP readiness" }).click();
  await page
    .getByTestId("arcp-readiness-api-status")
    .getByText("ARCP readiness API ready")
    .waitFor();
  await page.getByRole("button", { name: "Refresh readiness" }).click();
  await page
    .getByTestId("arcp-readiness-api-status")
    .getByText("ARCP readiness refreshed")
    .waitFor();
  await page.getByTestId("arcp-readiness-summary").getByText("ready").waitFor();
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
  await page.getByRole("link", { name: "Revalidation dashboard" }).click();
  await page
    .getByTestId("revalidation-dashboard")
    .getByText("Revalidation dashboard")
    .waitFor();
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
  await page.getByRole("link", { name: "Programme director" }).click();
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
  await page.getByRole("link", { name: "Supervisor dashboard" }).click();
  await page
    .getByTestId("supervisor-dashboard")
    .getByText("Supervisor dashboard")
    .waitFor();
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
  await page.getByRole("link", { name: "Assessor dashboard" }).click();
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
  await page.getByRole("link", { name: "Trainee dashboard" }).click();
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
  await page.getByRole("link", { name: "Admin operations" }).click();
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
  await page.getByRole("link", { name: "Identity governance" }).click();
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
    .getByText("complete")
    .waitFor();
  await page
    .getByTestId("identity-permission-default-list")
    .locator("li", { hasText: "auditor · export.audit" })
    .first()
    .getByText("restricted")
    .waitFor();
  await page
    .getByTestId("identity-cohort-membership-list")
    .locator("li", { hasText: "Psychiatry Core Training" })
    .first()
    .getByText("active")
    .waitFor();
  await page
    .getByTestId("identity-cohort-membership-list")
    .locator("li", { hasText: "trainee_1 · CT1 2026 intake" })
    .first()
    .getByText("active")
    .waitFor();
  await page
    .getByTestId("identity-support-session-list")
    .locator("li", { hasText: "support_1 to trainee_1" })
    .first()
    .getByText("read only")
    .waitFor();
  await page.getByRole("button", { name: "Grant auditor role" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Auditor role granted")
    .waitFor();
  await page
    .getByTestId("identity-role-binding-list")
    .locator("li", { hasText: "auditor_1 · auditor" })
    .first()
    .getByText("tenant")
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
    .locator("li", { hasText: "Quinn Auditor · export.audit · allowed" })
    .first()
    .getByText("role_binding")
    .waitFor();
  await page
    .getByTestId("identity-permission-audit-list")
    .locator("li", { hasText: "programme.membership" })
    .first()
    .getByText("cohort_membership")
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
    .locator("li", { hasText: "trainee_1 · CT1 2026 intake" })
    .first()
    .getByText("inactive")
    .waitFor();
  await page.getByRole("button", { name: "Add trainee to cohort" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Cohort membership added")
    .waitFor();
  await page
    .getByTestId("identity-cohort-membership-list")
    .locator("li", { hasText: "trainee_1 · CT1 2026 intake" })
    .first()
    .getByText("active")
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
    .locator("li", { hasText: "admin_1 to reviewer_1" })
    .first()
    .getByText("revoked")
    .waitFor();
  await page.getByRole("button", { name: "Create delegation" }).click();
  await page
    .getByTestId("identity-governance-api-status")
    .getByText("Delegation created")
    .waitFor();
  await page
    .getByTestId("identity-access-grant-list")
    .locator("li", { hasText: "admin_1 to reviewer_1" })
    .first()
    .getByText("active")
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
    .getByText("revoked")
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
    .getByText("pending")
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
    .getByText("active")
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
    .getByText("revoked")
    .waitFor();
  await page.getByRole("link", { name: "Organisation governance" }).click();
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
    .getByText("Demo School · school · active")
    .waitFor();
  await page
    .getByTestId("organisation-edge-list")
    .locator("li", { hasText: "Demo School to Demo Training Hospital" })
    .first()
    .getByText("hosts_training")
    .waitFor();
  await page
    .getByTestId("organisation-membership-list")
    .locator("li", { hasText: "supervisor_1 · supervisor" })
    .first()
    .getByText("active")
    .waitFor();
  await page
    .getByTestId("organisation-training-site-list")
    .locator("li", { hasText: "Demo Training Hospital Main Site" })
    .first()
    .getByText("Demo Training Hospital Main Site · hospital · active")
    .waitFor();
  await page
    .getByTestId("organisation-department-list")
    .locator("li", { hasText: "General Adult Psychiatry" })
    .first()
    .getByText("General Adult Psychiatry · GAP · active")
    .waitFor();
  await page
    .getByTestId("organisation-placement-list")
    .locator("li", { hasText: "General adult psychiatry placement capacity" })
    .first()
    .getByText("General adult psychiatry placement capacity · hospital · active")
    .waitFor();
  await page
    .getByTestId("organisation-placement-opportunity-list")
    .locator("li", { hasText: "clinic · active" })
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
    .getByText("Demo Simulation Centre · simulation_centre · active")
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
    .getByText("Liaison Psychiatry · LIAISON · active")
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
    .getByText("Community liaison placement capacity · community · active")
    .waitFor();
  await page
    .getByTestId("organisation-placement-opportunity-list")
    .locator("li", { hasText: "teaching · active" })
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
    .locator("li", { hasText: "auditor_1 · auditor" })
    .first()
    .getByText("active")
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
    .locator("li", { hasText: "supervisor_1 · supervisor" })
    .first()
    .getByText("inactive")
    .waitFor();
  await page.getByRole("link", { name: "Hospital integration" }).click();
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
    .locator("li", { hasText: "ehr_to_portfolio · active" })
    .first()
    .getByText("deidentified_case_summary")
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
    .locator("li", { hasText: "Hospital FHIR service account · active" })
    .first()
    .getByText("patient/*.read")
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
    .locator("li", { hasText: "Hospital FHIR service account · active" })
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
    .locator("li", { hasText: "trainee_1 · pending" })
    .first()
    .getByText("hospital_patient_hash")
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
    .locator("li", { hasText: "trainee_1 · verified" })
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
      hasText: "Demo College OIDC · identity_provider · active",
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
    .locator("li", { hasText: "trainee_1 · verified" })
    .filter({ hasText: "oidc_sub" })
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
    .locator("li", { hasText: "Demo SMART EHR · ehr · active" })
    .first()
    .getByText("smart_on_fhir")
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
    .locator("li", { hasText: "Demo SMART EHR · launch_started" })
    .first()
    .getByText("launch-demo-case-1")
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
    .locator("li", { hasText: "Demo SMART EHR · authorized" })
    .first()
    .getByText("DocumentReference.read")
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
    .locator("li", { hasText: "FHIR_DocumentReference" })
    .first()
    .getByText("Provenance/prov-demo-1")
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
    .locator("li", { hasText: "lms_to_portfolio · active" })
    .first()
    .getByText("teaching_attendance")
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
    .locator("li", { hasText: "Balint group teaching · attended" })
    .first()
    .getByText("demo_lms")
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
    .locator("li", { hasText: "hr_to_portfolio · active" })
    .first()
    .getByText("placement_assignment")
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
      hasText: "General adult psychiatry placement · active",
    })
    .first()
    .getByText("demo_hr")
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
    .locator("li", { hasText: "ehr_to_portfolio · disabled" })
    .first()
    .getByText("deidentified_case_summary")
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
    .locator("li", { hasText: "ehr_to_portfolio · active" })
    .filter({ hasText: "Renewed from" })
    .first()
    .getByText("Reviewed by admin_1")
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
  await page.getByRole("link", { name: "Hospital transfers" }).click();
  await page
    .getByTestId("imported-case-list")
    .locator("li", { hasText: "Imported de-identified case" })
    .first()
    .getByText(/Revoked 20\d{2}-\d{2}-\d{2}/)
    .waitFor();
  await page.getByRole("link", { name: "ARCP overview" }).click();
  await page
    .getByTestId("arcp-reviewer-overview-dashboard")
    .getByText("ARCP overview")
    .waitFor();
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
  await page.getByRole("link", { name: "Data lineage" }).click();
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
  await page.getByRole("link", { name: "Integration audit" }).click();
  await page
    .getByTestId("integration-governance-audit-dashboard")
    .getByText("Integration governance audit")
    .waitFor();
  for (const label of [
    "Data sharing agreements",
    "Provenance records",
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
    .locator("li", { hasText: "raw_identifier_storage_clear" })
    .first()
    .getByText("No provenance record reports raw patient identifier storage.")
    .waitFor();
  await page
    .getByTestId("integration-governance-finding-list")
    .locator("li", { hasText: "mcp_high_risk_approval" })
    .first()
    .getByText("High risk MCP tools require human approval.")
    .waitFor();
  await page
    .getByTestId("integration-governance-mcp-list")
    .locator("li", { hasText: "import_deidentified_case" })
    .first()
    .getByText("Human approval required")
    .waitFor();
  await page
    .getByTestId("integration-governance-mcp-list")
    .locator("li", { hasText: "portfolio.update" })
    .first()
    .getByText("active")
    .waitFor();
  await page
    .getByTestId("integration-governance-sync-list")
    .locator("li", { hasText: "hospital_cases" })
    .first()
    .getByText("completed")
    .waitFor();
  await page
    .getByTestId("integration-governance-provenance-list")
    .locator("li", { hasText: "hospital_ehr" })
    .first()
    .getByText("imported")
    .waitFor();
  await page.getByRole("link", { name: "AI oversight" }).click();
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
  await page.getByRole("link", { name: "Notification operations" }).click();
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
  await page.getByRole("link", { name: "Workflow operations" }).click();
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
  await page.getByRole("link", { name: "Portfolio reporting" }).click();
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
  await page.getByRole("link", { name: "Snapshots", exact: true }).click();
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
    .locator("li", { hasText: "activities:" })
    .first()
    .getByText("workflowTasks:")
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "traineesByArcpReadiness:" })
    .first()
    .getByText(/notStarted \d+/)
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "outcomeDistribution:" })
    .first()
    .getByText(/totalOutcomes \d+/)
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "dataAccessAudit:" })
    .first()
    .getByText(/workflowEvents \d+/)
    .waitFor();
  await page
    .getByTestId("dashboard-snapshot-list")
    .locator("li", { hasText: "aiUsageAcceptance:" })
    .first()
    .getByText(/suggestions \d+/)
    .waitFor();
  await page.getByRole("link", { name: "Programme outcomes" }).click();
  await page
    .getByTestId("programme-outcomes-dashboard")
    .getByText("Programme outcomes")
    .waitFor();
  for (const label of [
    "ARCP events",
    "Outcomes",
    "Signed outcome forms",
    "Released outcome forms",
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
  for (const label of ["Readiness blockers", "Readiness warnings"]) {
    await page
      .getByTestId("programme-outcomes-dashboard")
      .locator("li", { hasText: label })
      .first()
      .getByText(/\d+/)
      .waitFor();
  }
  await page.getByRole("link", { name: "Programme snapshots" }).click();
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
    .locator("li", { hasText: "arcpEvents:" })
    .first()
    .getByText("workflowTasks:")
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "traineesByArcpReadiness:" })
    .first()
    .getByText(/notStarted \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "missingEsrPsr:" })
    .first()
    .getByText(/totalMissing \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "missingMsf:" })
    .first()
    .getByText(/missingRequiredMsf \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "wpbaCounts:" })
    .first()
    .getByText(/totalRequests \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "wpbaCounts:" })
    .first()
    .getByText(/mini_cex unspecified \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "curriculumCoverageGaps:" })
    .first()
    .getByText(/gapCount \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "supervisorWorkload:" })
    .first()
    .getByText(/supervisorWorklistRows \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "assessorResponseTimes:" })
    .first()
    .getByText(/submittedAssessments \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "placementQualitySignals:" })
    .first()
    .getByText(/qualitySignalCount \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "certificateExpiry:" })
    .first()
    .getByText(/verifiedCertificates \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "ltftProgression:" })
    .first()
    .getByText(/ltftRecords \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "outcomeDistribution:" })
    .first()
    .getByText(/totalOutcomes \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "appealsFollowUp:" })
    .first()
    .getByText(/totalAppeals \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "dataAccessAudit:" })
    .first()
    .getByText(/workflowEvents \d+/)
    .waitFor();
  await page
    .getByTestId("programme-snapshot-list")
    .locator("li", { hasText: "aiUsageAcceptance:" })
    .first()
    .getByText(/acceptedSuggestions \d+/)
    .waitFor();
  await page.getByRole("link", { name: "Placement quality" }).click();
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
  await page.getByRole("link", { name: "Feedback reporting" }).click();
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
  await page.getByRole("link", { name: "Assessment reporting" }).click();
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
  await page.getByRole("link", { name: "WPBA counts" }).click();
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
  await page.getByRole("link", { name: "Form builder" }).click();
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
    .getByText("version 2026.1")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "Assessment details" })
    .first()
    .getByText("section Assessment details")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "Global rating" })
    .first()
    .getByText("field Global rating")
    .waitFor();
  await page
    .getByTestId("form-template-list")
    .locator("li", { hasText: "global_rating_score" })
    .first()
    .getByText("rule global_rating_score")
    .waitFor();
  await page
    .getByTestId("assessment-catalogue-list")
    .locator("li", { hasText: "CBD" })
    .first()
    .getByText("CBD · Case Based Discussion · active")
    .waitFor();
  await page
    .getByTestId("assessment-catalogue-list")
    .locator("li", { hasText: "CBD" })
    .first()
    .getByText("case log true")
    .waitFor();
  await page
    .getByTestId("assessment-catalogue-list")
    .locator("li", { hasText: "CBD" })
    .first()
    .getByText("template version 2026.1")
    .waitFor();
  await page.getByRole("link", { name: "Coverage snapshots" }).click();
  await page
    .getByTestId("coverage-snapshots-page")
    .getByRole("heading", { name: "Coverage snapshots" })
    .waitFor();
  await page
    .getByTestId("coverage-current-summary")
    .getByText("mapped submitted activities")
    .waitFor();
  await page
    .getByRole("button", { name: "Generate coverage snapshot" })
    .click();
  await page
    .getByTestId("coverage-snapshot-page-status")
    .getByText("Coverage snapshot generated")
    .waitFor();
  await page
    .getByTestId("coverage-snapshot-page-list")
    .locator("li", { hasText: "rule_engine" })
    .first()
    .getByText(/mapped activities/)
    .waitFor();
  await page
    .getByTestId("coverage-snapshot-page-list")
    .locator("li", { hasText: "rule_engine" })
    .first()
    .getByText("source curriculum_coverage_page")
    .waitFor();
  await page.getByRole("link", { name: "Requirement progress" }).click();
  await page
    .getByTestId("requirement-progress-page")
    .getByRole("heading", { name: "Requirement progress" })
    .waitFor();
  await page
    .getByTestId("requirement-progress-subject")
    .getByText("snapshots")
    .waitFor();
  await page
    .getByRole("button", { name: "Generate requirement progress" })
    .click();
  await page
    .getByTestId("requirement-progress-page-status")
    .getByText("Requirement progress snapshot generated")
    .waitFor();
  await page
    .getByTestId("requirement-progress-page-list")
    .locator("li", { hasText: "requirements met" })
    .first()
    .getByText("source curriculum_coverage_page")
    .waitFor();
  await page
    .getByTestId("requirement-progress-page-list")
    .locator("li", { hasText: "requirements met" })
    .first()
    .getByText(/blocking items \d+/)
    .waitFor();
  await page.getByRole("link", { name: "Curriculum coverage" }).click();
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
  await page.getByRole("link", { name: "Readiness report" }).click();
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
  await page.getByRole("link", { name: "Certificate expiry" }).click();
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
  await page.getByRole("link", { name: "LTFT progression" }).click();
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
  await page.getByRole("link", { name: "Outcome distribution" }).click();
  await page
    .getByTestId("outcome-distribution-dashboard")
    .getByText("Outcome distribution")
    .waitFor();
  for (const label of [
    "ARCP events",
    "Outcomes",
    "Outcome 1 decisions",
    "Signed outcome forms",
    "Released outcome forms",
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
  await page.getByRole("link", { name: "Appeals follow-up" }).click();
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
  await page.getByRole("link", { name: "Supervisor workload" }).click();
  await page
    .getByTestId("supervisor-workload-dashboard")
    .getByText("Supervisor workload")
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
  await page.getByRole("link", { name: "Access audit" }).click();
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
    .locator("li", { hasText: "suspicious_access · medium" })
    .first()
    .getByText("admin_1")
    .waitFor();
  await page
    .getByTestId("security-event-list")
    .locator("li", { hasText: "data_access_audit_dashboard" })
    .first()
    .getByText("client 127.0.0.1")
    .waitFor();
  await page.getByRole("link", { name: "Missing requirements" }).click();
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
  await page
    .getByTestId(`queue-${label}`)
    .getByText(value, { exact: true })
    .waitFor();
}

async function expectWorklist(page, text) {
  await page.getByTestId("worklist-rows").getByText(text).waitFor();
}
