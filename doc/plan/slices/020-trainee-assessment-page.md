# 020 Trainee Assessment Page

Source: product gap after `019-worklist-detail-inspector`.

Scope:

- Add a trainee-facing assessments page.
- List assessment requests through the API.
- Let the trainee create a WPBA request and submit the external assessor form with the returned token.
- Keep route behavior in the app shell and assessment state in the feature repo/API path.

Validation:

```bash
pnpm validate
```

Done when:

- `/app/portfolios/demo/assessments` renders an assessment request form and request list.
- The page can create and submit a WPBA through API routes.
- Browser smoke proves the sent and submitted request statuses render.
