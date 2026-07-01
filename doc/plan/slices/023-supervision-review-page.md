# 023 Supervision Review Page

Source: product gap after `022-arcp-trainee-outcome-page` and pasted platform spec sections 12 and 22.6.

Scope:

- Add a trainee-facing supervision reviews page.
- List review requests and submitted supervisor reports through the API.
- Let the trainee request an ESR review and submit the existing supervisor report flow from the route.
- Keep route behavior in the app shell and supervision state in the feature repo/API path.

Validation:

```bash
pnpm validate
```

Done when:

- `/app/portfolios/demo/supervision` renders review/report actions and lists.
- The page can create a review request and submit an ESR through API routes.
- Browser smoke proves the sent request and submitted report render.
