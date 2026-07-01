# 250 AI Form Prefill Runtime

Goal: Add AI-generated form pre-fill suggestions from existing evidence.

Scope:
- Add a demo AI form pre-fill path for an assessment/review-style form.
- Use existing activity evidence as the source context.
- Persist suggested form fields as a governed AI suggestion with model run, usage ledger, and audit output.
- Expose pre-fill output through existing AI governance API/browser output.
- Keep pre-fill suggestion-first; do not mutate form submissions automatically.
- Add API/browser smoke coverage.

Out of scope:
- Automatically submitting or editing forms.
- Real NLP model integration.
- Full form builder UI changes.

Validation: pnpm validate
