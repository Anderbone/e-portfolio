# 227 PDP Action Reminder Runtime

Goal: Surface PDP action items as reminder/task work.

Scope:
- Add an API action that creates a trainee task from the latest open PDP action using existing platform task storage.
- Add a web action from the PDP panel to create the task/reminder surface.
- Add API/browser smoke coverage that proves an open PDP action appears in the task list.

Out of scope:
- Scheduled reminder generation.
- Notification channel fanout.
- New database tables.

Validation: pnpm validate
