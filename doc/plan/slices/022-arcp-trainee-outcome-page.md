# 022 ARCP Trainee Outcome Page

Source: product gap after `021-msf-trainee-page` and pasted platform spec sections 14 and 22.8.

Scope:

- Add a trainee-facing ARCP outcome page.
- List released or acknowledged ARCP outcome summaries through the API.
- Let the trainee run the existing acknowledge flow from the route.
- Keep route behavior in the app shell and ARCP state in the feature repo/API path.

Validation:

```bash
pnpm validate
```

Done when:

- `/app/portfolios/demo/arcp/outcome` renders an ARCP outcome action and outcome list.
- The page can acknowledge an ARCP outcome through API routes.
- Browser smoke proves the outcome label, review date, and acknowledged status render.
