# AGENTS.md

## Working Rules

- Read `doc/plan/STATE.md` before starting implementation work.
- Execute one slice at a time from `doc/plan/slices/`.
- Keep app shells thin: `app/api` owns HTTP adapters, `app/web` owns route registration, and `app/worker` owns job adapters.
- Put feature behavior in `package/feature/src/*`.
- Put feature-specific DB access in each feature's `repo` folder.
- Put feature logic in each feature's `service` folder.
- Put shared technical services in `package/feature/src/shared/*`.
- Put database schema, client, migrations, seed, and DB test helpers in `package/db`.
- Put reusable UI primitives only in `package/ui`.
- Run `pnpm validate` before handing work back.
- Before adding more feature slices, check active cleanup plans in `doc/think/`.

## Architecture Rules

- Feature flow is `types -> repo -> service -> app adapter`.
- Feature UI may import `types` and `service`, but not `repo`.
- App shells must not import `package/db` directly.
- Feature `repo` modules may import `package/db`.
- UI primitives must not import feature modules.
- Do not add new frameworks or services unless the active slice proves the gap.
- Do not expose every route in the main sidebar. Prefer role/workflow hubs, short primary navigation, and drilldown links inside pages.
- Do not add a database table when an existing table, event stream, metadata JSON, or consolidated child table fits the real query and retention boundary.
- Keep `index.ts` files as thin exports only. Put behavior in feature-named files such as `service.assessment-request.ts`, `repo.assessment-request.ts`, and `type.assessment.ts`.
- Split files before they become catch-all modules; large feature files should be separated by workflow or aggregate responsibility.
- New or changed features must update knowledge pages and seed data when they affect user-facing concepts, workflows, or demo review state.

## Knowledge

- Use `knowledge/e-portfolio/model/glossary.md` for domain names.
- Use `knowledge/README.md` as the knowledge map before changing user-facing workflows.
- Use `doc/architecture.md` for structural decisions.
- Use `doc/architecture/example-feature-slice.md` when adding a new feature module.
