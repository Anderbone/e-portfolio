export type OpenApiRoute = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  summary: string;
};

export const openApiRoutes: OpenApiRoute[] = [
  { method: "GET", path: "/api/v1/health", summary: "API health check" }
];
