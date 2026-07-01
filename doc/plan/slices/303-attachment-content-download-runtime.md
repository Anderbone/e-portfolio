# 303 Attachment Content Download Runtime

Goal: Add runtime file content storage and download support for activity attachments.

Scope:
- Add a shared runtime storage helper for file content descriptors with byte size, storage key, base64 payload, and SHA-256 hash.
- Add evidence repository methods for saving and reading runtime file content.
- Extend attachment creation to optionally store content and derive file metadata from that content.
- Add a download API route for attachment content.
- Show a download link for the latest attachment on the trainee timeline.
- Extend API/browser smoke coverage for attachment content creation and download availability.

Out of scope:
- External object storage providers.
- Signed URLs.
- Virus scanning implementation.
- Attachment redaction review workflow.

Validation: pnpm validate
