# 614-imported-case-provenance-label-polish

Goal: Make hospital imported case provenance metadata readable.

Scope:
- Label source system and source reference hash metadata in hospital imported case rows.
- Keep the existing hospital transfer layout and API flow.
- Update browser smoke assertions for the labelled provenance metadata.
- Update Integration knowledge and build state.

Validation:
- `pnpm validate`
