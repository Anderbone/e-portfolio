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

## Architecture Rules

- Feature flow is `types -> repo -> service -> app adapter`.
- Feature UI may import `types` and `service`, but not `repo`.
- App shells must not import `package/db` directly.
- Feature `repo` modules may import `package/db`.
- UI primitives must not import feature modules.
- Do not add new frameworks or services unless the active slice proves the gap.

## Knowledge

- Use `knowledge/e-portfolio/model/glossary.md` for domain names.
- Use `doc/architecture.md` for structural decisions.
- Use `doc/architecture/example-feature-slice.md` when adding a new feature module.
