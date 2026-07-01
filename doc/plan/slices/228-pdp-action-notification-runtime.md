# 228 PDP Action Notification Runtime

Goal: Notify trainees about PDP action items.

Scope:
- Add an API action that creates an in-app notification for the latest open PDP action using existing platform notification storage.
- Add a web action from the PDP panel to create the notification.
- Add API/browser smoke coverage proving the notification appears in the trainee notification centre.

Out of scope:
- Scheduled notification generation.
- Email/SMS fanout.
- New database tables.

Validation: pnpm validate
