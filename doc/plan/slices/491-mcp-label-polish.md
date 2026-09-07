# 491 MCP Label Polish

## Goal

Make MCP management, approval, and governance rows read like product UI instead of exposing lower-case, snake_case, or dotted internal keys.

## Changes

- Format MCP client type, scopes, tool names, risk levels, permission scopes, and statuses as human-readable labels.
- Keep the existing browser smoke coverage on MCP management, approval, and governance rows.

## Validation

- `pnpm validate`
