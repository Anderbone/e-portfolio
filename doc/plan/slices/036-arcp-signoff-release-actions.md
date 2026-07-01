# 036 ARCP Signoff Release Actions

## Goal

Split the reviewer/admin ARCP outcome flow into visible submit, sign, and release actions before trainee acknowledgement.

## Scope

- Add separate ARCP outcome submit/sign/release API actions.
- Keep the existing one-call acknowledgement route as a compatibility shortcut.
- Wire the reviewer ARCP outcome form page to run the separate actions.
- Extend API and browser smoke coverage.

## Out of Scope

- Custom outcome editing.
- Multi-signer panel rules.
- Appeal workflow UI.

## Validation

- `pnpm validate`
