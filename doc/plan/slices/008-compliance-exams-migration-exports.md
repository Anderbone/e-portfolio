# 008 Compliance, Exams, Migration, Exports

Source: `doc/plan/full-platform-blueprint.md` Phase 8.

Scope:

- Add exam, mandatory evidence, certificate, training time, compliance passport, import, export, retention, and archive schema.
- Implement CSV import with source references.
- Implement basic portfolio PDF/ZIP/export job records and audit export checks.

Validation:

```bash
pnpm validate
```

Done when:

- Imported records preserve provenance.
- Exports require explicit permission and write audit events.
