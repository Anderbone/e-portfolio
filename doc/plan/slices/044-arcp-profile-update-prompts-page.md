# 044 ARCP Profile Update Prompts Page

## Goal

Let trainees/admins turn ARCP preparation into actionable profile and folder update prompts before panel review.

## Scope

- Add ARCP profile/folder prompt creation using existing ARCP action item persistence.
- Add prompt-specific API routes for list, create, and complete.
- Add a web route at `/app/arcp/profile-prompts`.
- Extend API and browser smoke coverage.

## Out of Scope

- Scheduled notification delivery.
- New notification preferences or message-channel tables.
- Editable prompt templates.

## Validation

- `pnpm validate`
