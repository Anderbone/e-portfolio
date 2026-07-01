# 258 AI Model Run Detail Governance

Goal: Expose detailed AI model run governance metadata.

Scope:
- Extend AI model run governance rows with input hash, output hash, input/output token counts, estimated cost, latency, and created timestamp.
- Populate runtime and DB-backed model run views for governed AI suggestion and redaction runs.
- Render model run details on the existing AI governance page.
- Add API/browser smoke coverage.

Out of scope:
- External model trace replay.
- Prompt/body disclosure beyond hashes.
- Model run retry or cancellation.

Validation: pnpm validate
