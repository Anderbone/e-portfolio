# 007 ARCP, Panels, Outcomes

Source: `doc/plan/full-platform-blueprint.md` Phase 7.

Scope:

- Add ARCP event, panel, reviewer assignment, access window, preparation check, evidence package, note, outcome, signoff, release, acknowledgement, appeal, and action item schema.
- Implement review-period calculation, temporary reviewer access, frozen evidence packages, outcome sign-off, release, acknowledgement, and appeal.
- Add reviewer/admin/trainee ARCP pages.

Validation:

```bash
pnpm validate
```

Done when:

- Reviewer access opens and closes by window.
- Outcomes cannot be released before sign-off.
- Trainee acknowledgement creates an audited portfolio activity.
