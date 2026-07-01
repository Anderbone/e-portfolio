# 305 Attachment Download Quarantine Policy

Goal: Enforce runtime download blocking for attachments that are not cleanly virus-scanned.

Scope:
- Add a feature-service download decision helper for attachment scan status.
- Block attachment downloads unless the latest persisted scan status is `clean`.
- Return clear API errors for pending, failed, and infected attachment downloads.
- Render timeline download availability and blocked state for the latest attachment.
- Extend service, API, and browser smoke coverage for clean downloads and infected quarantine.

Out of scope:
- External antivirus engines.
- Signed URLs.
- Object storage quarantine buckets.
- Attachment redaction review workflow.

Validation: pnpm validate
