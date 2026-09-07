# 549 - Integration Scope Label Polish

## Goal

Make integration scope rows read like product UI instead of exposing raw OAuth scope strings.

## Changes

- Added readable labels for the SMART, FHIR, OIDC, and service-account scope strings already used by the demo.
- Reused the existing label helper for SMART launch and integration service-account scope summaries.
- Updated browser smoke coverage for readable scope labels.
- Updated integration knowledge and review feedback with the completed polish slice.

## Validation

- Run `pnpm validate`.
