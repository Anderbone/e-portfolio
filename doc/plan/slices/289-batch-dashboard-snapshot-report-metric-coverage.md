# 289 Batch Dashboard Snapshot Report Metric Coverage

Goal: Prove generated batch dashboard snapshots include the report metric bundle across all snapshot scopes.

Scope:
- Extend the batch dashboard snapshot API smoke to assert representative nested report metrics on generated organisation, programme, and portfolio snapshots.
- Cover the scheduled dashboard snapshot worker adapter against metric-bearing generated snapshots where practical.
- Preserve the existing dashboard snapshot generation API shape.

Out of scope:
- New scheduler infrastructure.
- New reporting charts or pages.
- Changing snapshot persistence schemas.

Validation: pnpm validate
