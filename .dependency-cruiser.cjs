module.exports = {
  forbidden: [
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true }
    },
    {
      name: "app-does-not-import-db-directly",
      severity: "error",
      from: { path: "^app/" },
      to: { path: "^package/db/" }
    },
    {
      name: "ui-does-not-import-feature",
      severity: "error",
      from: { path: "^package/ui/" },
      to: { path: "^package/feature/" }
    },
    {
      name: "feature-flow-types-to-repo-is-one-way",
      severity: "error",
      from: { path: "^package/feature/src/[^/]+/types/" },
      to: {
        path: "^package/feature/src/[^/]+/(repo|service|ui)/"
      }
    },
    {
      name: "feature-flow-repo-does-not-import-service-or-ui",
      severity: "error",
      from: { path: "^package/feature/src/[^/]+/repo/" },
      to: { path: "^package/feature/src/[^/]+/(service|ui)/" }
    },
    {
      name: "feature-flow-service-does-not-import-ui",
      severity: "error",
      from: { path: "^package/feature/src/[^/]+/service/" },
      to: { path: "^package/feature/src/[^/]+/ui/" }
    },
    {
      name: "feature-ui-does-not-import-repo",
      severity: "error",
      from: { path: "^package/feature/src/[^/]+/ui/" },
      to: { path: "^package/feature/src/[^/]+/repo/" }
    }
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsConfig: { fileName: "tsconfig.base.json" },
    tsPreCompilationDeps: true
  }
};
