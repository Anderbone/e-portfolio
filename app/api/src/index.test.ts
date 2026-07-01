import { describe, expect, it } from "vitest";
import { app } from "./index.js";

describe("api shell", () => {
  it("serves health", async () => {
    const response = await app.request("/api/v1/health");

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it("creates evidence through the HTTP adapter", async () => {
    const response = await app.request("/api/v1/portfolios/demo/activities", {
      method: "POST",
      body: JSON.stringify({
        title: "Observed case discussion",
        summary: "Structured case discussion with de-identified notes.",
        curriculumNodeId: "hlo1",
      }),
      headers: { "content-type": "application/json" },
    });

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      activity: {
        title: "Observed case discussion",
        submissionStatus: "submitted",
        curriculumNodeIds: ["hlo1"],
      },
    });
  });

  it("records integration webhook events and marks duplicate replays", async () => {
    const first = await app.request("/api/v1/webhooks/hospital", {
      method: "POST",
      body: JSON.stringify({
        eventType: "hospital.case.available",
        externalEventId: "hospital_event_1",
        caseReference: "case-123",
      }),
      headers: { "content-type": "application/json" },
    });
    const firstBody = (await first.json()) as {
      event: { processingStatus: string; payloadHash: string };
    };

    expect(first.status).toBe(201);
    expect(firstBody.event).toMatchObject({
      processingStatus: "received",
      payloadHash: expect.any(String),
    });

    const duplicate = await app.request("/api/v1/webhooks/hospital", {
      method: "POST",
      body: JSON.stringify({
        eventType: "hospital.case.available",
        externalEventId: "hospital_event_1",
        caseReference: "case-123",
      }),
      headers: { "content-type": "application/json" },
    });

    expect(duplicate.status).toBe(200);
    await expect(duplicate.json()).resolves.toMatchObject({
      event: { processingStatus: "duplicate" },
    });
    await expect(
      (await app.request("/api/v1/webhooks/events")).json(),
    ).resolves.toMatchObject({
      events: expect.arrayContaining([
        expect.objectContaining({
          eventType: "hospital.case.available",
          externalEventId: "hospital_event_1",
        }),
      ]),
    });
  });

  it("runs the cross-role API flow through feature services", async () => {
    const assessment = await app.request("/api/v1/assessment-requests", {
      method: "POST",
      body: JSON.stringify({ assessorEmail: "assessor@example.com" }),
      headers: { "content-type": "application/json" },
    });
    const assessmentBody = (await assessment.json()) as {
      request: { id: string };
      token: string;
    };

    expect(assessment.status).toBe(201);
    expect(
      await app.request(
        `/api/v1/assessment-requests/${assessmentBody.request.id}/submit`,
        {
          method: "POST",
          body: JSON.stringify({ token: assessmentBody.token }),
          headers: { "content-type": "application/json" },
        },
      ),
    ).toMatchObject({ status: 201 });

    for (const path of [
      "/api/v1/portfolios/demo/review-requests",
      "/api/v1/portfolios/demo/supervisor-reports",
      "/api/v1/portfolios/demo/msf/release",
      "/api/v1/portfolios/demo/arcp/acknowledge",
      "/api/v1/ai/suggestions",
      "/api/v1/exports",
      "/api/v1/hospital/sync-runs",
      "/api/v1/integrations/data-sharing-agreements",
      "/api/v1/integrations/data-sharing-agreements/lms",
      "/api/v1/integrations/data-sharing-agreements/hr",
      "/api/v1/integrations/identity-provider/connections",
      "/api/v1/integrations/service-accounts",
      "/api/v1/integrations/external-identity-links",
      "/api/v1/integrations/identity-provider/links",
      "/api/v1/integrations/identity-provider/sync",
      "/api/v1/integrations/smart/connections",
      "/api/v1/integrations/smart/launch",
      "/api/v1/integrations/smart/callback",
      "/api/v1/integrations/smart/source-resource-reference",
      "/api/v1/hospital/case-transfers/import",
      "/api/v1/integrations/lms/attendance/import",
      "/api/v1/integrations/hr/placements/import",
      "/api/v1/mcp/invocations",
    ]) {
      const response = await app.request(path, { method: "POST" });
      expect(response.status).toBe(201);
    }

    await expect(
      (await app.request("/api/v1/hospital/case-transfers")).json(),
    ).resolves.toMatchObject({
      integrationConnections: expect.arrayContaining([
        expect.objectContaining({
          connectionType: "identity_provider",
          vendorName: "Demo College OIDC",
          protocol: "oidc",
          status: "active",
        }),
        expect.objectContaining({
          connectionType: "ehr",
          vendorName: "Demo SMART EHR",
          protocol: "smart_on_fhir",
          status: "active",
        }),
      ]),
      smartLaunchSessions: expect.arrayContaining([
        expect.objectContaining({
          launchContext: "launch-demo-case-1",
          status: "authorized",
        }),
      ]),
      sourceResourceReferences: expect.arrayContaining([
        expect.objectContaining({
          resourceType: "FHIR_DocumentReference",
          resourceVersion: "v1",
        }),
      ]),
      dataSharingAgreements: expect.arrayContaining([
        expect.objectContaining({
          agreementType: "ehr_to_portfolio",
          allowedDataCategories: expect.arrayContaining([
            "deidentified_case_summary",
          ]),
          prohibitedDataCategories: expect.arrayContaining(["patient_name"]),
          status: "active",
        }),
        expect.objectContaining({
          agreementType: "lms_to_portfolio",
          allowedDataCategories: expect.arrayContaining([
            "teaching_attendance",
          ]),
          status: "active",
        }),
        expect.objectContaining({
          agreementType: "hr_to_portfolio",
          allowedDataCategories: expect.arrayContaining([
            "placement_assignment",
            "placement_dates",
            "supervisor_assignment",
          ]),
          prohibitedDataCategories: expect.arrayContaining(["payroll"]),
          status: "active",
        }),
      ]),
      lmsAttendanceImports: expect.arrayContaining([
        expect.objectContaining({
          session: expect.objectContaining({
            title: "Balint group teaching",
            sourceSystem: "demo_lms",
          }),
          attendance: expect.objectContaining({
            attendanceStatus: "attended",
          }),
        }),
      ]),
      hrPlacementImports: expect.arrayContaining([
        expect.objectContaining({
          placement: expect.objectContaining({
            placementTitle: "General adult psychiatry placement",
            placementType: "hospital",
            startsOn: "2026-08-05",
            status: "active",
          }),
          provenance: expect.objectContaining({
            sourceSystem: "demo_hr",
            sourceReferenceHash: expect.any(String),
          }),
        }),
      ]),
      externalIdentityLinks: expect.arrayContaining([
        expect.objectContaining({
          userId: "trainee_1",
          externalUserId: "hospital-patient-demo-001",
          status: "pending",
        }),
        expect.objectContaining({
          userId: "trainee_1",
          externalUserId: "oidc-sub-trainee-1",
          externalIdentifierType: "oidc_sub",
          status: "verified",
        }),
      ]),
      serviceAccounts: expect.arrayContaining([
        expect.objectContaining({
          name: "Hospital FHIR service account",
          tokenStatus: "active",
          status: "active",
        }),
      ]),
      syncRuns: expect.arrayContaining([
        expect.objectContaining({
          syncType: "hospital_cases",
          status: "completed",
          recordsProcessed: expect.any(Number),
        }),
        expect.objectContaining({
          syncType: "teaching_attendance",
          status: "completed",
          recordsProcessed: 1,
        }),
        expect.objectContaining({
          syncType: "placements",
          status: "completed",
          recordsProcessed: 1,
        }),
        expect.objectContaining({
          syncType: "users",
          status: "completed",
          recordsProcessed: 1,
        }),
      ]),
    });

    const linksBody = (await (
      await app.request("/api/v1/integrations/external-identity-links")
    ).json()) as {
      links: { id: string; status: string; verifiedAt?: string }[];
    };
    expect(linksBody.links[0]?.id).toEqual(expect.any(String));

    const verifyResponse = await app.request(
      `/api/v1/integrations/external-identity-links/${linksBody.links[0].id}/verify`,
      { method: "POST" },
    );

    expect(verifyResponse.status).toBe(201);
    await expect(verifyResponse.json()).resolves.toMatchObject({
      link: {
        id: linksBody.links[0].id,
        status: "verified",
        verifiedAt: expect.any(String),
      },
    });

    const accountsBody = (await (
      await app.request("/api/v1/integrations/service-accounts")
    ).json()) as { accounts: { id: string; lastRotatedAt?: string }[] };
    expect(accountsBody.accounts[0]?.id).toEqual(expect.any(String));

    const rotateResponse = await app.request(
      `/api/v1/integrations/service-accounts/${accountsBody.accounts[0].id}/rotate`,
      { method: "POST" },
    );

    expect(rotateResponse.status).toBe(201);
    await expect(rotateResponse.json()).resolves.toMatchObject({
      account: {
        id: accountsBody.accounts[0].id,
        tokenStatus: "active",
        lastRotatedAt: expect.any(String),
      },
    });

    await expect(
      (await app.request("/api/v1/runtime-state")).json(),
    ).resolves.toMatchObject({
      assessmentRequests: expect.any(Number),
      supervisorReports: expect.any(Number),
      msfReports: expect.any(Number),
      arcpEvents: expect.any(Number),
      aiSuggestions: expect.any(Number),
      exportJobs: expect.any(Number),
      importedCases: expect.any(Number),
      mcpInvocations: expect.any(Number),
    });
  });
});
