# 304 Attachment Virus Scan Runtime

Goal: Add runtime virus scan status transitions for activity attachments.

Scope:
- Add a feature-service helper that scans runtime attachment content deterministically.
- Add an evidence API action to scan an attachment and persist the resulting status.
- Keep file and attachment `virus_scan_status` aligned through the existing repository save path.
- Show latest attachment scan status in the trainee timeline.
- Add a trainee timeline action to scan the latest attachment.
- Extend API/browser smoke and service coverage for clean attachment scans.

Out of scope:
- External antivirus engines.
- Asynchronous worker scanning.
- Quarantine/download blocking policy.
- Attachment redaction review workflow.

Validation: pnpm validate
