# 004 Assessments and WPBA

Source: `doc/plan/full-platform-blueprint.md` Phase 4.

Scope:

- Add assessment type/version, request, event, reminder, case-link, form submission, answer, revision, and signature schema.
- Implement trainee-requested and assessor-initiated assessment flows.
- Implement external assessor token submission.
- Convert submitted WPBA forms into portfolio activities.

Validation:

```bash
pnpm validate
```

Done when:

- An external assessor can submit exactly one requested form through a token.
- Submitted forms lock and create audited portfolio evidence.
