# 498 Curriculum Mapping Label Polish

## Goal

Make assessment, activity, PDP, and worklist curriculum mapping rows read like portfolio review UI instead of exposing internal curriculum/status/source keys.

## Changes

- Format HLO curriculum nodes, mapping statuses, mapping sources, mapped-by users, activity/PDP latest mapping summaries, and worklist resource/status fields with shared labels.
- Preserve exact resource IDs in the worklist detail inspector while labelling resource type, status, and context values.
- Keep browser smoke coverage on assessment requests, assessment form mappings, activity mappings, PDP mappings, PDP rows, and shared worklist detail labels.

## Validation

- `pnpm validate`
