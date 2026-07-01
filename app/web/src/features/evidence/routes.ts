import { createPortfolioTimelineView } from "@eportfolio/feature/evidence/ui";

export const evidenceWebRoutes = [
  "/app/portfolios/$portfolioId/evidence",
  "/app/portfolios/$portfolioId/evidence/new",
  "/app/portfolios/$portfolioId/evidence/$activityId",
  "/app/portfolios/$portfolioId/timeline",
  "/app/portfolios/$portfolioId/career-history",
  "/app/portfolios/$portfolioId/folder-review-setup",
  "/app/portfolios/$portfolioId/settings",
  "/app/admin/portfolio-types",
  "/app/admin/activity-templates"
] as const;

export const portfolioTimelineRoute = {
  path: "/app/portfolios/$portfolioId/timeline",
  createView: createPortfolioTimelineView
} as const;
