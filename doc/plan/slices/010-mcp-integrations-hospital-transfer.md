# 010 MCP, Integrations, Hospital Transfer

Source: `doc/plan/full-platform-blueprint.md` Phase 10.

Scope:

- Add MCP client/server/tool/session/invocation/resource/approval schema.
- Add integration connection, service account, identity link, sync run, webhook event, hospital case transfer, source reference, deidentified summary, approval, provenance, and data-sharing agreement schema.
- Implement controlled MCP tools through the same permission engine.
- Implement de-identified hospital/EHR case transfer review and import.

Validation:

```bash
pnpm validate
```

Done when:

- High-risk MCP actions require human approval.
- Raw patient identifiers are not stored in trainee portfolio records.
- Authorised users can inspect provenance for imported evidence.
