# 009 AI Governance and Assist

Source: `doc/plan/full-platform-blueprint.md` Phase 9.

Scope:

- Add AI policy, model profile, prompt template, job, model run, suggestion, redaction finding, evidence summary, and usage ledger schema.
- Implement suggestion-first AI services for redaction, mapping, evidence quality, gap summaries, supervisor summaries, ARCP summaries, PDP suggestions, and certificate extraction.
- Require explicit user acceptance before AI output changes portfolio records.

Validation:

```bash
pnpm validate
```

Done when:

- AI output is labelled, audited, permission-scoped, and either accepted or discarded by a user.
