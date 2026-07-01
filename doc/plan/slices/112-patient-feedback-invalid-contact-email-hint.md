# 112 Patient Feedback Invalid Contact Email Hint

## Goal

Show a visible hint when patient feedback invite actions are blocked by invalid contact email inputs.

## Scope

- Render a short hint identifying invalid patient feedback contact rows.
- Keep invite button disablement and API validation unchanged.
- Add browser smoke coverage for the hint appearing and clearing.

## Out of Scope

- Full RFC email validation.
- Per-field validation styling.
- Changing API validation.

## Validation

- `pnpm validate`
