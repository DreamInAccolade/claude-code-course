---
name: team-notes
description: Notes
---

# Error format for new TaskFlow endpoints

- A missing resource answers 404 with a body like
  `{ "error": "Task not found", "code": "TASK_NOT_FOUND" }`.
- The `code` field is new. It is required in every new endpoint.
- Invalid input: let the route schema reject it. Fastify answers 400.
- Never answer 200 with an error inside the body.
