# 234 ARCP Reviewer Access Expiry Runtime

Goal: Expire ARCP reviewer access after outcome acknowledgement.

Scope:
- Revoke or expire active ARCP reviewer access windows when an ARCP outcome is acknowledged.
- Expose the updated access-window state through existing API/browser output.
- Add API/browser smoke coverage.

Out of scope:
- New database tables.
- Background scheduler for future expiry dates.
- Full permission-engine enforcement changes.

Validation: pnpm validate
