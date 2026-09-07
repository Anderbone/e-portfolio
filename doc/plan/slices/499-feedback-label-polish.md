# 499 Feedback Label Polish

## Goal

Make MSF and patient feedback rows read like feedback workflow UI instead of exposing release/status/anonymity keys.

## Changes

- Format 360 feedback cycle types, release statuses, nomination statuses, anonymity groups, included/excluded response state, release events, and release actors with shared labels.
- Apply the same release-status label to patient feedback report rows.
- Keep browser smoke coverage on released MSF summaries, MSF detail rows, release event rows, and released patient feedback rows.

## Validation

- `pnpm validate`
