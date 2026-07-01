# 310 Certificate Upload Compliance Linkage

Goal: Make trainee certificate upload a real evidence workflow that also feeds mandatory evidence and the compliance passport.

Scope:
- Add a compliance service helper for uploaded certificate certification records.
- Add an API route that creates a certificate activity, stores a certificate attachment, and records the certificate for mandatory evidence.
- Add a trainee timeline action for uploading a Basic Life Support certificate from file or runtime text fallback.
- Refresh certificate, compliance passport, and ARCP readiness state after upload.
- Extend API and browser smoke coverage for the certificate upload-to-passport flow.

Out of scope:
- Human verification queue for certificates.
- OCR/certificate metadata extraction from the uploaded PDF.
- Multiple mandatory evidence certificate types beyond the runtime BLS path.

Validation: pnpm validate
