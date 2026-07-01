# 309 Attachment Multipart File Upload Runtime

Goal: Support real multipart file uploads for activity attachments while preserving the existing JSON/text runtime path.

Scope:
- Add byte-backed runtime file content creation so uploaded file bytes drive size, SHA-256 hash, and download content.
- Extend the attachment API to accept `multipart/form-data` with a file part plus attachment metadata fields.
- Keep the JSON `contentText` path for demos and smoke helpers.
- Add a browser file input to the trainee timeline upload controls.
- Extend API and browser smoke coverage to prove uploaded file bytes round-trip through scan, download, and timeline metadata.

Out of scope:
- Chunked/resumable uploads.
- Provider-native object storage transfer.
- Large-file streaming and antivirus worker queues.

Validation: pnpm validate
