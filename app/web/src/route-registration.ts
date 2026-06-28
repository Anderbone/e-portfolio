import { evidenceWebRoutes } from "./features/evidence/routes.js";

export const webRoutes = [
  "/login",
  "/register",
  "/app",
  "/app/portfolios",
  "/app/portfolios/$portfolioId",
  ...evidenceWebRoutes,
  "/app/portfolios/$portfolioId/curriculum",
  "/app/portfolios/$portfolioId/pdp",
  "/app/portfolios/$portfolioId/assessments",
  "/app/portfolios/$portfolioId/arcp",
  "/app/admin/programmes",
  "/app/admin/templates",
  "/app/admin/frameworks"
] as const;
