#!/usr/bin/env node

import { readFileSync } from "node:fs";

const registeredRouteFiles = [
  "app/web/src/route-registration.ts",
  "app/web/src/features/evidence/routes.ts",
];
const navigationFiles = ["app/web/src/navigation.ts"];

const intentionalAliases = new Set([
  "/app",
  "/app/portfolios",
  "/app/portfolios/demo/evidence",
  "/app/portfolios/demo/evidence/$activityId",
  "/app/portfolios/demo/timeline",
]);

function appRoutesFrom(files) {
  return new Set(
    files.flatMap((file) =>
      [
        ...readFileSync(file, "utf8").matchAll(
          /"((?:\/app|\/patient-feedback)[^"]*)"/g,
        ),
      ]
        .map((match) => normalize(match[1]))
        .filter((route) => route.startsWith("/app")),
    ),
  );
}

function normalize(route) {
  return route.replaceAll("$portfolioId", "demo");
}

const registeredRoutes = appRoutesFrom(registeredRouteFiles);
const navigationRoutes = appRoutesFrom(navigationFiles);
const undiscoverable = [...registeredRoutes].filter(
  (route) => !navigationRoutes.has(route) && !intentionalAliases.has(route),
);

if (undiscoverable.length) {
  throw new Error(
    `Registered app routes missing from navigation hubs: ${undiscoverable.join(
      ", ",
    )}`,
  );
}

console.log(
  `Web navigation smoke: ${registeredRoutes.size} registered app routes covered by hubs or aliases.`,
);
