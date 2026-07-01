# 015 API-Backed Learner Evidence

Source: runtime gap after `014-browser-role-workflows`.

Scope:

- Make the browser learner evidence page read portfolio and activity data through the evidence API.
- Make the learner evidence submit button create the activity through the evidence API.
- Keep the browser shell thin and keep evidence behavior in `package/feature`.
- Preserve the current no-extra-server Playwright smoke shape by routing API calls into the built Hono app.

Validation:

```bash
pnpm validate
```

Done when:

- The learner portfolio title and timeline can be populated from `/api/v1/portfolios/demo`.
- Submitting browser evidence calls `/api/v1/portfolios/demo/activities` and renders the API-created activity.
- Browser smoke fails if the evidence API route layer stops working.
