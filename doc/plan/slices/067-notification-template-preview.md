# 067 Notification Template Preview

## Goal

Let admins preview rendered notification template output before templates are used.

## Scope

- Add a rendered subject/body preview to the admin template editor.
- Use the existing `{{title}}` and `{{body}}` placeholder shape.
- Cover preview output in browser smoke.

## Out of Scope

- Server-side preview endpoint.
- Custom preview data entry.
- Rich template validation.

## Validation

- `pnpm validate`
