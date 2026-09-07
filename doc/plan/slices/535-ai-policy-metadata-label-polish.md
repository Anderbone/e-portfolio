# 535 - AI Policy Metadata Label Polish

## Goal

Make AI policy governance metadata read like product UI instead of lower-case labels.

## Changes

- Title-case AI policy allowed-purpose, human-review, external-model, and retention prefixes.
- Render required/optional/allowed/blocked values through the existing label helper.
- Updated browser smoke expectations for the polished policy labels.
- Updated AI Assist knowledge and review feedback with the completed polish slice.

## Validation

- Run `pnpm validate`.
