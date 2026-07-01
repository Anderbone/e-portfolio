# 306 Attachment Redaction Review Runtime

Goal: Add runtime redaction review actions for activity attachments.

Scope:
- Add a feature-service helper for attachment redaction review outcomes.
- Add an evidence API action to review an attachment redaction status.
- Persist attachment redaction status through runtime and DB-backed repository paths.
- Show latest attachment redaction status in the trainee timeline.
- Add a trainee timeline action to human-approve the latest attachment redaction review.
- Extend service, API, and browser smoke coverage for attachment redaction review.

Out of scope:
- AI-generated attachment redaction findings.
- Redacted file content generation.
- Role-specific reviewer permission checks.
- External object storage and signed URLs.

Validation: pnpm validate
