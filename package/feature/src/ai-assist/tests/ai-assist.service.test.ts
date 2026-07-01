import { describe, expect, it } from "vitest";
import {
  acceptAiSuggestion,
  createAiSuggestion,
  createArcpSummarySuggestion,
  rejectAiSuggestion,
} from "../service/index.js";

describe("AI suggestions", () => {
  it("is permission-scoped, labelled, audited, and explicitly accepted or rejected", () => {
    const base = {
      actorUserId: "trainee_1",
      portfolioId: "11111111-1111-1111-1111-111111111111",
      resourceType: "activity" as const,
      resourceId: "22222222-2222-2222-2222-222222222222",
      purpose: "mapping" as const,
      suggestion: { curriculumNodeId: "hlo1" },
      confidence: 83,
      bindings: [],
      rolePermissions: []
    };

    expect(() => createAiSuggestion({ ...base, grants: [] })).toThrow(
      "AI input requires portfolio read permission."
    );

    const created = createAiSuggestion({
      ...base,
      grants: [
        {
          granteeUserId: "trainee_1",
          resourceType: "portfolio",
          resourceId: base.portfolioId,
          permissionKey: "portfolio.read",
          status: "active"
        }
      ]
    });

    expect(created.suggestion).toMatchObject({
      label: "AI generated",
      status: "pending",
      suggestionType: "mapping"
    });
    expect(created.auditEvent.action).toBe("ai_run");
    expect(acceptAiSuggestion({ actorUserId: "trainee_1", suggestion: created.suggestion }))
      .toMatchObject({ suggestion: { status: "accepted" }, auditEvent: { action: "ai_accept" } });
    expect(rejectAiSuggestion({ actorUserId: "trainee_1", suggestion: created.suggestion }))
      .toMatchObject({ suggestion: { status: "rejected" }, auditEvent: { action: "ai_reject" } });
  });

  it("rejects AI purposes outside the configured policy allow-list", () => {
    expect(() =>
      createAiSuggestion({
        actorUserId: "trainee_1",
        portfolioId: "11111111-1111-1111-1111-111111111111",
        resourceType: "activity",
        resourceId: "22222222-2222-2222-2222-222222222222",
        purpose: "mapping",
        suggestion: { curriculumNodeId: "hlo1" },
        confidence: 83,
        bindings: [],
        rolePermissions: [],
        policy: {
          policyKey: "restricted-ai-policy",
          allowedPurposes: ["redaction"],
        },
        grants: [
          {
            granteeUserId: "trainee_1",
            resourceType: "portfolio",
            resourceId: "11111111-1111-1111-1111-111111111111",
            permissionKey: "portfolio.read",
            status: "active",
          },
        ],
      }),
    ).toThrow(
      'AI purpose "mapping" is not allowed by policy "restricted-ai-policy".',
    );
  });

  it("creates ARCP summary suggestions from frozen package evidence only", () => {
    const portfolioId = "11111111-1111-1111-1111-111111111111";
    const arcpEventId = "33333333-3333-3333-3333-333333333333";
    const created = createArcpSummarySuggestion({
      actorUserId: "reviewer_1",
      evidencePackage: {
        arcpEventId,
        portfolioId,
        generatedAt: "2026-08-01T09:00:00.000Z",
        packageStatus: "frozen",
        includedActivityIds: [
          "44444444-4444-4444-4444-444444444444",
          "55555555-5555-5555-5555-555555555555",
        ],
        includedActivities: [
          {
            id: "44444444-4444-4444-4444-444444444444",
            title: "Case log",
            activityType: "case_log",
            submissionStatus: "submitted",
          },
          {
            id: "55555555-5555-5555-5555-555555555555",
            title: "Supervisor report",
            activityType: "supervision",
            submissionStatus: "submitted",
          },
          {
            id: "66666666-6666-6666-6666-666666666666",
            title: "Not frozen",
            activityType: "reflection",
            submissionStatus: "submitted",
          },
        ],
        pdpSummary: {
          generatedAt: "2026-08-01T09:00:00.000Z",
          items: [
            {
              id: "77777777-7777-7777-7777-777777777777",
              title: "Follow-up reflection",
              status: "in_progress",
              evidenceCount: 1,
              openActionCount: 1,
              reviewCount: 1,
            },
          ],
        },
      },
      bindings: [],
      grants: [
        {
          granteeUserId: "reviewer_1",
          resourceType: "portfolio",
          resourceId: portfolioId,
          permissionKey: "portfolio.read",
          status: "active",
        },
      ],
    });

    expect(created.suggestion).toMatchObject({
      portfolioId,
      resourceType: "arcp_event",
      resourceId: arcpEventId,
      suggestionType: "arcp_summary",
      status: "pending",
    });
    expect(created.suggestion.suggestion.citedActivityIds).toEqual([
      "44444444-4444-4444-4444-444444444444",
      "55555555-5555-5555-5555-555555555555",
    ]);
    expect(created.suggestion.suggestion.sourceIncludedActivityIds).toEqual([
      "44444444-4444-4444-4444-444444444444",
      "55555555-5555-5555-5555-555555555555",
    ]);
    expect(JSON.stringify(created.suggestion.suggestion)).not.toContain(
      "66666666-6666-6666-6666-666666666666",
    );
    expect(created.auditEvent).toEqual({
      actorUserId: "reviewer_1",
      action: "ai_run",
      resourceType: "arcp_event",
      resourceId: arcpEventId,
      afterJsonb: {
        status: "pending",
        suggestionType: "arcp_summary",
        confidence: 88,
      },
    });
  });
});
