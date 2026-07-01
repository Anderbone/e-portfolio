# 249 AI Certificate Extraction Runtime

Goal: Add AI-generated certificate metadata extraction suggestions.

Scope:
- Add a demo AI certificate extraction path for certificate-style evidence.
- Persist extracted certificate metadata as a governed AI suggestion with model run, usage ledger, and audit output.
- Expose extraction output through existing AI governance API/browser output.
- Keep extraction suggestion-first; do not mutate certification records automatically.
- Add API/browser smoke coverage.

Out of scope:
- OCR or file parsing.
- Automatically verifying or creating certification records.
- Real NLP model integration.

Validation: pnpm validate
