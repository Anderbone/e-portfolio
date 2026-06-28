# Decisions

## 0001 Single Organisation Deployment

Use one organisation per database. If another customer appears, provision a fresh database.

## 0002 Feature Ownership

App shells register route and job adapters. Feature code lives under `package/feature/src/*`.

## 0003 Slice Folder Names

Use `types`, `repo`, `service`, `ui`, and `tests` inside feature slices. Keep API routes in `app/api`, web routes in `app/web`, and worker adapters in `app/worker`.
