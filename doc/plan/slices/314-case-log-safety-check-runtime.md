# 314 Case Log Safety Check Runtime

## Goal

Add runtime support for the blueprint `case_log_safety_checks` trail around case-log de-identification and review.

## Scope

- Add a typed `CaseLogSafetyCheck` evidence model.
- Add feature-service creation rules for safety checks.
- Add runtime and optional SQL-backed repository list/save methods.
- Create `ai_phi_scan` safety checks from AI redaction scans.
- Create `human_review` safety checks from redaction finding reviews.
- Expose portfolio safety checks through the evidence API.
- Render latest safety check status in trainee timeline rows.
- Cover the flow with service, API, and browser smoke validation.

## Non-goals

- Dedicated case-log table creation.
- Supervisor attestation workflow UI.
- Database migration for `case_log_safety_checks`.

## Validation

- `pnpm --filter @eportfolio/feature test -- evidence`
- `pnpm exec tsx scripts/api-smoke.ts`
- `pnpm build`
- `node scripts/web-smoke.mjs`
- `pnpm validate`
