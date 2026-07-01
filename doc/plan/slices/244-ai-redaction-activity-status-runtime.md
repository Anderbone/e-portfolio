# 244 AI Redaction Activity Status Runtime

Goal: Update activity redaction status from AI redaction scan and review outcomes.

Scope:
- Mark scanned activities with warning status when an open AI redaction finding is generated.
- Mark activities human-approved when the finding is human approved.
- Mark activities passed when a finding is false positive or accepted/remediated in the demo workflow.
- Expose redaction status in existing activity API/browser output.
- Add API/browser smoke coverage.

Out of scope:
- Automatically editing evidence text.
- Blocking submission before activity creation.
- Real PHI/NLP model integration.

Validation: pnpm validate
