# 235 ARCP Pack Export Runtime

Goal: Export the frozen ARCP evidence pack through the existing export runtime.

Scope:
- Add an API path that requests an ARCP pack export for the current portfolio using existing export job/audit infrastructure.
- Include the latest frozen ARCP package identifiers and evidence summary in the export job metadata/output.
- Expose the ARCP pack export state through existing browser output.
- Add API/browser smoke coverage.

Out of scope:
- Generating a real PDF binary.
- New database tables.
- New background export worker.

Validation: pnpm validate
