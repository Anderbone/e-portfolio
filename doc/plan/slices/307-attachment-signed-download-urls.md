# 307 Attachment Signed Download URLs

Goal: Add runtime signed download URLs for clean activity attachments.

Scope:
- Add feature-service helpers to create and verify runtime download tokens.
- Add an API action that issues short-lived signed URLs only for clean, downloadable attachments.
- Add a signed download API route that validates token, expiry, portfolio, activity, and attachment before returning content.
- Add a trainee timeline action to issue a signed URL for the latest attachment.
- Extend service, API, and browser smoke coverage for signed URL issue and download.

Out of scope:
- External object storage providers.
- Provider-native pre-signed URLs.
- Key rotation and revocation lists.

Validation: pnpm validate
