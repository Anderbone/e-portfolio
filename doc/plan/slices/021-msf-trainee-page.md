# 021 MSF Trainee Page

Source: product gap after `020-trainee-assessment-page` and pasted platform spec sections 13 and 22.7.

Scope:

- Add a trainee-facing MSF page.
- List released MSF reports through the API without exposing rater identities.
- Let the page run the existing MSF collection/release flow and refresh report status.
- Keep route behavior in the app shell and MSF state in the feature repo/API path.

Validation:

```bash
pnpm validate
```

Done when:

- `/app/portfolios/demo/msf` renders an MSF action and released report list.
- The page can release an anonymised MSF report through API routes.
- Browser smoke proves the released report status and response count render.
