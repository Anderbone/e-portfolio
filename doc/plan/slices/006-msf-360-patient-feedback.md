# 006 MSF, 360, Patient Feedback

Source: `doc/plan/full-platform-blueprint.md` Phase 6.

Scope:

- Add MSF cycle, nomination, response, report, release event, task, notification, and linked activity schema.
- Implement rater invitation and anonymous response tracking.
- Enforce minimum response threshold before report generation unless authorised.

Validation:

```bash
pnpm validate
```

Done when:

- Raters cannot see each other.
- A released MSF report becomes portfolio evidence.
