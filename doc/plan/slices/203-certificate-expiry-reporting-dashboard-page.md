# 203 Certificate Expiry Reporting Dashboard Page

Goal: Add a certificate expiry reporting dashboard page backed by existing compliance passport state.

Scope:
- Add a web route/link for a certificate expiry reporting dashboard.
- Show aggregate counts for certificate records, certificates with expiry dates, expired certificates, verified certificates, mandatory evidence items, incomplete mandatory evidence items, certificate expiry reminders, and ready passports from existing loaded state.
- Keep app shells thin and reuse existing state loading.
- Add browser smoke coverage for dashboard aggregates after the existing certificate and reminder workflows run.

Out of scope:
- New database tables.
- New API endpoints.
- Auth/role binding changes.

Validation: pnpm validate
