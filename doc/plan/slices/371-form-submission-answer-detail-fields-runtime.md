# 371 - Form Submission Answer Detail Fields Runtime

## Goal

Carry blueprint form submission and form answer detail fields through assessment submission types, service output, repository persistence, API responses, and smoke coverage.

## Scope

- Extend `FormSubmission` with activity linkage, lock owner, void metadata, and metadata fields.
- Extend `FormAnswer` with answer id, text-search value, answer attribution, answer timestamp, and metadata fields.
- Populate generated WPBA submissions with `activityId`, `lockedByUserId`, submission metadata, and attributed answer records.
- Persist `form_submissions.activity_id`, lock/void metadata, and submission metadata through the assessment repository.
- Persist `form_answers.id`, `value_text_search`, `answered_by_user_id`, `answered_at`, and metadata through the assessment repository.
- Extend service, repository, and API smoke coverage for form submission and answer detail fields.

## Validation

- `pnpm typecheck`
- `pnpm test`
- `pnpm validate`
