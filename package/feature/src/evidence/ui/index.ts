import type {
  Activity,
  ActivityAttachment,
  ActivityComment,
  ActivityCurriculumMapping,
  ActivityFlag,
  ActivityLink,
  ActivityRevision,
  ActivityTag,
  CaseLogSafetyCheck,
  CoverageSnapshot,
  PdpCurriculumMapping,
  PdpItem,
  Portfolio
} from "../types/index.js";
import { getActivityAttachmentDownloadDecision } from "../service/index.js";

export type PortfolioTimelineView = {
  title: string;
  activityRows: ActivityTimelineRow[];
  pdpRows: {
    id: string;
    title: string;
    status: string;
    priority: string;
    learningNeed?: string;
    actionPlan?: string;
    successCriteria?: string;
    targetDate?: string;
    placementId?: string;
    reviewPeriodId?: string;
    achievedAt?: string;
    evidenceCount: number;
    curriculumMappingCount: number;
    latestCurriculumMapping?: string;
  }[];
  coverageLabel: string;
};

type ActivityTimelineRow = {
  id: string;
  title: string;
  activityType: string;
  visibility: string;
  status: string;
  redactionStatus: string;
  mappingCount: number;
  curriculumMappingCount: number;
  latestCurriculumMapping?: string;
  tagIds: string[];
  tagLabels: string[];
  curriculumNodeIds: string[];
  contextSummary?: string;
  contextDate?: string;
  commentCount: number;
  latestComment?: string;
  revisionCount: number;
  latestRevision?: string;
  activeFlagCount: number;
  latestFlag?: string;
  outboundLinkCount: number;
  inboundLinkCount: number;
  latestLink?: string;
  attachmentCount: number;
  latestAttachment?: string;
  latestAttachmentId?: string;
  latestAttachmentRedactionStatus?: string;
  latestAttachmentVirusScanStatus?: string;
  latestAttachmentStorageSummary?: string;
  latestAttachmentDownloadAllowed: boolean;
  latestAttachmentDownloadBlockReason?: string;
  safetyCheckCount: number;
  latestSafetyCheck?: string;
};

export function createPortfolioTimelineView(input: {
  portfolio: Portfolio;
  activities: readonly Activity[];
  comments?: readonly ActivityComment[];
  revisions?: readonly ActivityRevision[];
  curriculumMappings?: readonly ActivityCurriculumMapping[];
  flags?: readonly ActivityFlag[];
  links?: readonly ActivityLink[];
  attachments?: readonly ActivityAttachment[];
  tags?: readonly ActivityTag[];
  safetyChecks?: readonly CaseLogSafetyCheck[];
  pdpItems: readonly PdpItem[];
  pdpCurriculumMappings?: readonly PdpCurriculumMapping[];
  coverage: CoverageSnapshot;
}): PortfolioTimelineView {
  return {
    title: input.portfolio.title,
    activityRows: input.activities
      .map((activity) => {
        const comments = activityComments(input.comments ?? [], activity.id);
        const revisions = activityRevisions(input.revisions ?? [], activity.id);
        const curriculumMappings = activityCurriculumMappings(
          input.curriculumMappings ?? [],
          activity.id
        );
        const flags = activeActivityFlags(input.flags ?? [], activity.id);
        const links = activityLinks(input.links ?? [], activity.id);
        const attachments = activityAttachments(
          input.attachments ?? [],
          activity.id
        );
        const tagLabels = activityTagLabels(input.tags ?? [], activity.tagIds);
        const safetyChecks = caseLogSafetyChecks(
          input.safetyChecks ?? [],
          activity.id
        );
        const latestFlag = flags[0];
        const latestLink = links[0];
        const latestAttachment = attachments[0];
        const latestSafetyCheck = safetyChecks[0];
        const latestAttachmentDownloadDecision = latestAttachment
          ? getActivityAttachmentDownloadDecision(latestAttachment)
          : { allowed: false };

        return {
          id: activity.id,
          title: activity.title,
          activityType: activity.activityType,
          visibility: activity.visibility,
          status: activity.submissionStatus,
          redactionStatus: activity.redactionStatus,
          mappingCount: activity.curriculumNodeIds.length,
          curriculumMappingCount: curriculumMappings.length,
          latestCurriculumMapping: curriculumMappings[0]
            ? `${curriculumMappings[0].curriculumNodeId} ${curriculumMappings[0].status}`
            : undefined,
          tagIds: activity.tagIds,
          tagLabels,
          curriculumNodeIds: activity.curriculumNodeIds,
          contextSummary: activityContextSummary(activity),
          contextDate: activityContextDate(activity),
          commentCount: comments.length,
          latestComment: comments[0]?.commentText,
          revisionCount: revisions.length,
          latestRevision: revisions[0]
            ? `${revisions[0].changeType} #${revisions[0].revisionNumber}`
            : undefined,
          activeFlagCount: flags.length,
          latestFlag: latestFlag
            ? `${latestFlag.severity} ${latestFlag.flagType}`
            : undefined,
          outboundLinkCount: links.filter(
            (link) => link.sourceActivityId === activity.id
          ).length,
          inboundLinkCount: links.filter(
            (link) => link.targetActivityId === activity.id
          ).length,
          latestLink: latestLink
            ? `${latestLink.sourceActivityId === activity.id ? "out" : "in"} ${latestLink.linkType}`
            : undefined,
          attachmentCount: attachments.length,
          latestAttachment: latestAttachment
            ? `${latestAttachment.attachmentType} ${latestAttachment.file.originalFilename}`
            : undefined,
          latestAttachmentId: latestAttachment?.id,
          latestAttachmentRedactionStatus: latestAttachment?.redactionStatus,
          latestAttachmentVirusScanStatus: latestAttachment?.virusScanStatus,
          latestAttachmentStorageSummary: latestAttachment
            ? attachmentStorageSummary(latestAttachment)
            : undefined,
          latestAttachmentDownloadAllowed:
            latestAttachmentDownloadDecision.allowed,
          latestAttachmentDownloadBlockReason:
            latestAttachmentDownloadDecision.reason,
          safetyCheckCount: safetyChecks.length,
          latestSafetyCheck: latestSafetyCheck
            ? `${latestSafetyCheck.checkType} ${latestSafetyCheck.result}`
            : undefined
        };
      })
      .sort(compareTimelineRows),
    pdpRows: input.pdpItems.map((item) => {
      const mappings = pdpCurriculumMappings(
        input.pdpCurriculumMappings ?? [],
        item.id
      );
      return {
        id: item.id,
        title: item.title,
        status: item.status,
        priority: item.priority,
        learningNeed: item.learningNeed,
        actionPlan: item.actionPlan,
        successCriteria: item.successCriteria,
        targetDate: item.targetDate,
        placementId: item.placementId,
        reviewPeriodId: item.reviewPeriodId,
        achievedAt: item.achievedAt,
        evidenceCount: item.evidenceActivityIds.length,
        curriculumMappingCount: mappings.length,
        latestCurriculumMapping: mappings[0]
          ? `${mappings[0].curriculumNodeId} ${mappings[0].status}`
          : undefined,
      };
    }),
    coverageLabel: `Mapped submitted activities ${input.coverage.mappedSubmittedActivities}`
  };
}

function activityTagLabels(tags: readonly ActivityTag[], tagIds: readonly string[]) {
  return tagIds.map((tagId) => tags.find((tag) => tag.id === tagId)?.name ?? tagId);
}

function caseLogSafetyChecks(
  safetyChecks: readonly CaseLogSafetyCheck[],
  activityId: string
) {
  return safetyChecks
    .filter((check) => check.caseLogActivityId === activityId)
    .sort(compareSafetyChecks);
}

function compareSafetyChecks(left: CaseLogSafetyCheck, right: CaseLogSafetyCheck) {
  const byDate = right.checkedAt.localeCompare(left.checkedAt);
  if (byDate !== 0) return byDate;

  return safetyCheckPriority(right) - safetyCheckPriority(left);
}

function safetyCheckPriority(check: CaseLogSafetyCheck) {
  if (check.checkType === "human_review") return 3;
  if (check.checkType === "supervisor_attestation") return 2;
  return 1;
}

function attachmentStorageSummary(attachment: ActivityAttachment) {
  const provider = attachment.file.storageProvider ?? "runtime";
  return attachment.file.storageBucket
    ? `${provider} ${attachment.file.storageBucket}`
    : provider;
}

function activityLinks(links: readonly ActivityLink[], activityId: string) {
  return links
    .filter(
      (link) =>
        link.sourceActivityId === activityId || link.targetActivityId === activityId
    )
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

function activityAttachments(
  attachments: readonly ActivityAttachment[],
  activityId: string
) {
  return attachments
    .filter((attachment) => attachment.activityId === activityId)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

function activeActivityFlags(flags: readonly ActivityFlag[], activityId: string) {
  return flags
    .filter((flag) => flag.activityId === activityId && flag.status === "active")
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

function activityComments(
  comments: readonly ActivityComment[],
  activityId: string
) {
  return comments
    .filter((comment) => comment.activityId === activityId)
    .sort((left, right) => right.submittedAt.localeCompare(left.submittedAt));
}

function activityRevisions(
  revisions: readonly ActivityRevision[],
  activityId: string
) {
  return revisions
    .filter((revision) => revision.activityId === activityId)
    .sort((left, right) => right.revisionNumber - left.revisionNumber);
}

function activityCurriculumMappings(
  mappings: readonly ActivityCurriculumMapping[],
  activityId: string
) {
  return mappings
    .filter((mapping) => mapping.activityId === activityId)
    .filter((mapping) => mapping.status !== "rejected" && mapping.status !== "retired")
    .sort((left, right) =>
      left.curriculumNodeId.localeCompare(right.curriculumNodeId)
    );
}

function pdpCurriculumMappings(
  mappings: readonly PdpCurriculumMapping[],
  pdpItemId: string
) {
  return mappings
    .filter((mapping) => mapping.pdpItemId === pdpItemId)
    .filter((mapping) => mapping.status !== "rejected" && mapping.status !== "retired")
    .sort((left, right) =>
      left.curriculumNodeId.localeCompare(right.curriculumNodeId)
    );
}

function compareTimelineRows(left: ActivityTimelineRow, right: ActivityTimelineRow) {
  if (left.contextDate && right.contextDate && left.contextDate !== right.contextDate) {
    return right.contextDate.localeCompare(left.contextDate);
  }
  if (left.contextDate && !right.contextDate) return -1;
  if (!left.contextDate && right.contextDate) return 1;

  const titleOrder = left.title.localeCompare(right.title);
  return titleOrder === 0 ? left.id.localeCompare(right.id) : titleOrder;
}

function activityContextDate(activity: Activity) {
  if (activity.occurredOn) return activity.occurredOn;

  for (const key of [
    "activityDate",
    "caseDate",
    "encounterDate",
    "reflectionDate",
    "certificateDate",
    "sessionDate",
    "qipDate",
    "teachingDate",
    "importedAt",
    "occurredOn",
    "completedOn",
    "date"
  ]) {
    const value = activity.body[key];
    if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
      return value.slice(0, 10);
    }
  }

  return undefined;
}

function activityContextSummary(activity: Activity) {
  if (activity.activityType === "case_log") {
    const parts = [
      textBodyValue(activity, "setting") ?? textBodyValue(activity, "clinicalSetting"),
      textBodyValue(activity, "specialty"),
      textBodyValue(activity, "patientAgeBand"),
      textBodyValue(activity, "diagnosisCategory"),
      textBodyValue(activity, "procedureCategory"),
      textBodyValue(activity, "traineeRole")
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(" · ");
  }

  for (const key of [
    "reflectionFocus",
    "clinicalSetting",
    "certificateProvider",
    "supervisorName",
    "qipTopic",
    "teachingTopic",
    "sourceSystem"
  ]) {
    const value = activity.body[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }

  return undefined;
}

function textBodyValue(activity: Activity, key: string) {
  const value = activity.body[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
