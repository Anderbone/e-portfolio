# 509 Organisation Integration Source Label Polish

## Goal

Remove raw user IDs, status keys, external identifier types, and source-system keys from organisation and integration admin rows.

## Changes

- Format organisation membership, hierarchy, site, department, placement, and opportunity rows with shared labels.
- Format external identity user/type rows and LMS/HR source systems with shared labels.
- Add seeded source labels for auditor, LMS, and HR values.
- Update browser smoke coverage for the affected organisation and integration rows.

## Validation

- `pnpm validate`
