import { describe, expect, it } from "vitest";
import { createPortfolioFromProgramme } from "../../evidence/service/index.js";
import {
  createMsfReleaseEvent,
  createMsfCycle,
  generateMsfReport,
  inviteRater,
  listVisibleRaterNominations,
  releaseMsfReport,
  submitMsfResponse
} from "../service/index.js";

describe("MSF cycle", () => {
  it("hides other raters, enforces threshold, and releases report as evidence", () => {
    const { portfolio } = createPortfolioFromProgramme({
      tenantId: "tenant_1",
      ownerUserId: "trainee_1",
      programmeId: "programme_1"
    });
    const openedAt = new Date("2026-09-01T09:00:00.000Z");
    const cycle = createMsfCycle({
      portfolio,
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      msfType: "360_feedback",
      openedByUserId: "supervisor_1",
      openedAt,
      targetResponseCount: 4,
      minimumResponseCount: 2
    });
    const raterA = inviteRater({
      cycle,
      raterUserId: "rater_1",
      raterEmail: "a@example.com",
      raterName: "Dr A",
      raterRoleLabel: "Consultant",
      raterGroup: "peer",
      token: "a",
      invitedAt: openedAt
    });
    const raterB = inviteRater({
      cycle,
      raterEmail: "b@example.com",
      raterGroup: "peer",
      token: "b"
    });
    const responseA = submitMsfResponse({
      cycle,
      nomination: raterA,
      token: "a",
      formSubmissionId: "form_1",
      isSelfAssessment: true,
      submittedAt: openedAt
    });

    expect(listVisibleRaterNominations(raterA.id, [raterA, raterB])).toEqual([raterA]);
    expect(() => generateMsfReport({ cycle, responses: [responseA] })).toThrow(
      "Minimum MSF response count has not been met."
    );

    const responseB = submitMsfResponse({
      cycle,
      nomination: raterB,
      token: "b",
      formSubmissionId: "form_2"
    });
    const generatedAt = new Date("2026-09-03T09:00:00.000Z");
    const releasedAt = new Date("2026-09-04T09:00:00.000Z");
    const released = releaseMsfReport({
      portfolio,
      releasedByUserId: "supervisor_1",
      releasedAt,
      report: generateMsfReport({
        cycle,
        responses: [responseA, responseB],
        generatedAt
      })
    });

    expect(cycle).toMatchObject({
      portfolioId: portfolio.id,
      traineeUserId: "trainee_1",
      placementId: "placement_1",
      reviewPeriodId: "review_period_1",
      openedByUserId: "supervisor_1",
      openedAt,
      targetResponseCount: 4,
      minimumResponseCount: 2,
      status: "collecting"
    });
    expect(raterA).toMatchObject({
      msfCycleId: cycle.id,
      nominatedByUserId: "supervisor_1",
      raterUserId: "rater_1",
      raterEmail: "a@example.com",
      raterName: "Dr A",
      raterRoleLabel: "Consultant",
      raterGroup: "peer",
      invitedAt: openedAt,
      status: "invited"
    });
    expect(responseA).toMatchObject({
      msfCycleId: cycle.id,
      raterNominationId: raterA.id,
      formSubmissionId: "form_1",
      isSelfAssessment: true,
      anonymityGroupKey: "peer",
      submittedAt: openedAt,
      includedInReport: true
    });
    expect(released.releaseStatus).toBe("released_to_trainee");
    expect(released).toMatchObject({
      generatedAt,
      responseCount: 2,
      report: {
        msfType: "360_feedback",
        targetResponseCount: 4,
        minimumResponseCount: 2,
        responseCount: 2,
        anonymityGroups: ["peer"]
      },
      releasedByUserId: "supervisor_1",
      releasedAt
    });
    expect(released.activity).toMatchObject({
      activityType: "msf_report",
      submissionStatus: "locked",
      body: {
        generatedAt: generatedAt.toISOString(),
        releasedAt: releasedAt.toISOString(),
        releasedByUserId: "supervisor_1"
      }
    });

    expect(
      createMsfReleaseEvent({
        report: released,
        eventType: "released",
        actorUserId: "supervisor_1",
        eventAt: releasedAt,
        reason: " Programme policy threshold met ",
        metadata: { responseCount: released.responseCount },
      }),
    ).toMatchObject({
      msfReportId: released.id,
      eventType: "released",
      actorUserId: "supervisor_1",
      eventAt: releasedAt,
      reason: "Programme policy threshold met",
      metadata: { responseCount: 2 },
    });
  });
});
