# 308 Attachment Storage Provider Metadata Runtime

Goal: Carry file storage provider metadata through runtime attachment upload, listing, and download flows.

Scope:
- Add provider, bucket, and key metadata to attachment file models.
- Generate deterministic storage keys for runtime and external-style providers.
- Validate attachment storage providers at the API boundary.
- Persist and read back `files.storage_provider`, `storage_bucket`, and `storage_key` in the evidence repository.
- Surface the latest attachment storage provider in the trainee timeline.
- Extend service, API, and browser smoke coverage for external provider metadata with runtime-held content.

Out of scope:
- Provider-native object storage clients.
- Provider-native pre-signed URLs.
- Secret management for cloud buckets.

Validation: pnpm validate
