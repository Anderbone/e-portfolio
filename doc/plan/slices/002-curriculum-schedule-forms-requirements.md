# 002 Curriculum, Schedule, Forms, Requirements

Source: `doc/plan/full-platform-blueprint.md` Phase 2.

Scope:

- Add curriculum framework/version/node schema and repos.
- Add rating scale, requirement rule, course schedule, portfolio type, activity template, and form template schema.
- Add draft/published immutability service checks.
- Add a minimal admin-facing service API for creating draft versions and publishing them.

Validation:

```bash
pnpm validate
```

Done when:

- Draft versions can be edited.
- Published versions reject mutation.
- A sample requirement rule can be evaluated against a small portfolio fixture.
