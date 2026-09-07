#!/usr/bin/env node

import { readFileSync } from "node:fs";

const sourceFiles = ["app/web/src/main.tsx", "app/web/src/navigation.ts"];
const routeFiles = [
  "app/web/src/route-registration.ts",
  "app/web/src/features/evidence/routes.ts",
];

function appRoutesFrom(files) {
  return new Set(
    files.flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/"((?:\/app|\/patient-feedback)[^"]*)"/g)]
        .map((match) => normalize(match[1]))
        .filter((route) => route !== "/patient-feedback/"),
    ),
  );
}

function normalize(route) {
  return route.replace("/app/portfolios/demo", "/app/portfolios/$portfolioId");
}

const usedRoutes = appRoutesFrom(sourceFiles);
const registeredRoutes = appRoutesFrom(routeFiles);
const missing = [...usedRoutes].filter((route) => !registeredRoutes.has(route));

if (missing.length) {
  throw new Error(`Web route manifest is missing: ${missing.join(", ")}`);
}

console.log(`Web route smoke: ${usedRoutes.size} app routes registered.`);
