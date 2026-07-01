status: ready-for-review
created_at: 2026-07-01T14:46:39+01:00
updated_at: 2026-07-01T14:52:25+01:00
done_at: none
independent: yes
dependencies: none

# Review Feedback Triage

## Open Questions

- Question: After reviewing the site and codebase, should the next slice prioritize product polish, missing runtime parity, or codebase hardening?
  Recommended answer: Prioritize product polish if the review blocks usability; otherwise prioritize the highest-value missing runtime parity item from `doc/plan/STATE.md`.
  Why it matters: The platform is broad enough for review, so the next slice should be driven by observed gaps rather than adding more speculative surface area.

## Review Target

- Website: `http://127.0.0.1:5174/app/demo-guide` for this running session.
- Normal dev URL: `http://127.0.0.1:5173/app/demo-guide` when port `5173` is free.
- Last validated slice: `423-review-feedback-triage`.
- Last validation: `pnpm validate` passed on 2026-07-01 14:52 BST.
- Handover: `doc/plan/HANDOVER.md`.
- State: `doc/plan/STATE.md`.

## Product Feedback

Record anything that makes the product feel incomplete, confusing, or not credible for the target e-portfolio platform.

| Priority | Area | Feedback | Evidence route/file | Proposed next slice |
| --- | --- | --- | --- | --- |
| P1 | Website structure | Main sidebar exposes too many routes and still feels like a toy route inventory instead of a product workflow. | `app/web/src/main.tsx`, `/app/demo-guide` | `doc/think/001-website-structure-plan.md` |
| P1 | Demo content | Visible features start too empty; reviewers need example workflow state before clicking buttons. | `package/db/src/seed-data.ts`, visible app pages | `doc/think/005-seed-data-plan.md` |

## UX Feedback

Record navigation, layout, copy, workflow, accessibility, mobile, and state-feedback issues.

| Priority | Area | Feedback | Evidence route/file | Proposed next slice |
| --- | --- | --- | --- | --- |
| P1 | Navigation | The left navigation is too long even after grouping; move most links into role/workflow hubs. | `app/web/src/main.tsx` | `doc/think/001-website-structure-plan.md` |

## Codebase Feedback

Record architecture, test, maintainability, dependency, data-model, and boundary issues.

| Priority | Area | Feedback | Evidence route/file | Proposed next slice |
| --- | --- | --- | --- | --- |
| P1 | Database | Schema has 173 Drizzle table declarations; audit for merge/delete/defer before adding more tables. | `package/db/src/schema.ts` | `doc/think/002-database-simplification-plan.md` |
| P1 | File structure | Feature modules are dominated by generic `index.ts` files, with several repo/service files over 1k lines. | `package/feature/src/**/index.ts` | `doc/think/003-codebase-file-structure-plan.md` |
| P2 | Knowledge | Knowledge exists but is too thin and lacks feature-level starting pages. | `knowledge/README.md`, `knowledge/e-portfolio/**` | `doc/think/004-knowledge-base-plan.md` |

## Bugs

Record reproducible failures with exact steps.

| Severity | Steps | Expected | Actual | Evidence route/file |
| --- | --- | --- | --- | --- |
| P0/P1/P2 |  |  |  |  |

## Next Slice Decision

Use this checklist when converting feedback into the next implementation slice.

- Prefer one slice that solves the highest-impact review blocker.
- Keep app shells thin: `app/api` owns HTTP adapters, `app/web` owns route registration, `app/worker` owns job adapters.
- Put feature behavior in `package/feature/src/*`.
- Put feature-specific DB access in each feature `repo` folder.
- Run `pnpm validate` before updating `doc/plan/STATE.md` as complete.

## Candidate Next Slices

- `424-demo-state-reset-control`: add a safe demo reset or reload guidance if review state gets polluted by repeated clicks.
- `424-action-status-polish`: standardize high-value action success/error/loading status across the demo guide path.
- `424-assessment-detail-browser-surface`: expose detailed assessment request metadata, events, reminders, case links, answers, revisions, and signatures in browser pages.
- `424-supervision-detail-browser-surface`: expose supervision meetings, attendees, actions, request events, and supervisor report detail fields.
- `424-msf-detail-browser-surface`: expose MSF cycle, rater nomination, response, report, and release event detail pages.
- `424-arcp-detail-browser-surface`: expose ARCP event, panel/member, access permission, evidence package, and outcome detail surfaces.
- `cleanup-website-structure`: execute `doc/think/001-website-structure-plan.md` before more runtime parity slices.
- `cleanup-database-simplification`: execute `doc/think/002-database-simplification-plan.md`.
- `cleanup-file-structure`: execute `doc/think/003-codebase-file-structure-plan.md`.
- `cleanup-knowledge-base`: execute `doc/think/004-knowledge-base-plan.md`.
- `cleanup-seed-data`: execute `doc/think/005-seed-data-plan.md`.

## Resume Prompt

```text
/goal Continue the e-portfolio platform build from the review stop. Read doc/plan/STATE.md, doc/plan/HANDOVER.md, doc/plan/REVIEW_FEEDBACK.md, and the original blueprint. Convert the highest-priority review feedback into one doc/plan slice, implement it, run pnpm validate, and update state/handover before handing back.
```
