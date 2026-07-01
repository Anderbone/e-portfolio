# 302 Activity Attachment Metadata Runtime

Goal: Add runtime support for attachment metadata on portfolio evidence activities.

Scope:
- Add activity attachment types and service creation rules.
- Add runtime and DB-backed repository list/save paths for activity attachments and file metadata.
- Add evidence API routes to list and create attachments for an activity.
- Keep activity `fileIds` aligned when attachment metadata is created.
- Show attachment count plus latest attachment summary in trainee timeline rows.
- Extend API, service, and browser smoke coverage for creating and rendering attachment metadata.

Out of scope:
- Binary file upload and object storage.
- Download endpoints.
- Virus scanning implementation.
- Redaction review workflow for attachments.

Validation: pnpm validate
