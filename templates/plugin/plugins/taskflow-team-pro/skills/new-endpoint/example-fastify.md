# Reference: one endpoint, TaskFlow style (Fastify 5 + Vitest)

Example: `POST /tasks/:id/complete` marks a task done. It is idempotent: completing
a done task returns it unchanged. This is written against TaskFlow's real code
(`src/routes/tasks/task.routes.ts`, `src/routes/tasks/task.schemas.ts`,
`TaskRepository`, `test/support/test-app.ts`). In another project, copy the shape
and use that project's helpers.

TaskFlow's layering: routes talk only to the `TaskRepository` interface
(`src/repositories/task-repository.ts`). There is no service layer and no
`http-errors`. Request schemas live in `task.schemas.ts`, not in the routes file,
and Fastify's validation against them produces the 400s. A 404 sends the
`notFound` body (`{ error: 'Task not found' }`) defined in the routes file.

## Schema: `src/routes/tasks/task.schemas.ts`

Nothing to add. The endpoint only takes an `:id`, and `idParams` already validates
it as a UUID and is already imported in `task.routes.ts`:

```ts
import { createBody, idParams, listQuery, updateBody } from './task.schemas.js';
```

An endpoint with a body or query string gets its own exported schema in
`task.schemas.ts` (next to `createBody` and `updateBody`), imported the same way.

## Route: add inside `taskRoutes` in `src/routes/tasks/task.routes.ts`

Put it after the `DELETE /tasks/:id` handler.

```ts
  app.post<{ Params: { id: string } }>(
    '/tasks/:id/complete',
    { schema: { params: idParams } },
    async (request, reply) => {
      const task = await repo.get(request.params.id);
      if (!task) return reply.code(404).send(notFound);
      if (task.status === 'done') return task; // idempotent
      return repo.update(task.id, { status: 'done' });
    },
  );
```

This needs no repository change, because `repo.update` already exists for both the
in-memory and the Postgres stores. A new field would be different. For example, a
`completedAt` timestamp would need a migration, a change to `Task` in
`src/domain/task.ts`, a column in `src/repositories/postgres/task-row.ts`, and
changes to both repositories (`memory/` and `postgres/`).

## Test: `test/routes/task-complete.test.ts`

```ts
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { testApp } from '../support/test-app.js';

let app: FastifyInstance;

beforeEach(() => {
  app = testApp();
});

afterEach(async () => {
  await app.close();
});

const createTask = async (payload: Record<string, unknown>) =>
  (await app.inject({ method: 'POST', url: '/tasks', payload })).json();

describe('POST /tasks/:id/complete', () => {
  it('marks the task done', async () => {
    const task = await createTask({ title: 'Write docs' });
    const res = await app.inject({ method: 'POST', url: `/tasks/${task.id}/complete` });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: task.id, status: 'done' });
  });

  it('is idempotent for a task that is already done', async () => {
    const task = await createTask({ title: 'Old news', status: 'done' });
    const res = await app.inject({ method: 'POST', url: `/tasks/${task.id}/complete` });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(task);
  });

  it('returns 404 for an unknown task', async () => {
    const res = await app.inject({ method: 'POST', url: '/tasks/0b9f3c1e-2a4d-4c8e-9f10-1a2b3c4d5e6f/complete' });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: 'Task not found' });
  });

  it('returns 400 for an id that is not a UUID', async () => {
    const res = await app.inject({ method: 'POST', url: '/tasks/not-a-uuid/complete' });
    expect(res.statusCode).toBe(400);
  });
});
```

## Docs

Add a row to the API table in `README.md`:

```
| POST   | `/tasks/:id/complete` | Mark a task done (idempotent) |
```

## Migration (only when the schema changes)

Add the next numbered file after `migrations/001_create_tasks.sql`, for example
`migrations/002_task_completed_at.sql`. Never edit a migration that has already run.
