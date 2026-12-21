# TaskFlow

A small task-management REST API in TypeScript (Fastify, Vitest, Postgres). You extend it throughout the course.

## Run it

```bash
npm install
npm test          # Vitest, no database needed
npm run dev       # http://localhost:3000, tasks kept in memory
```

With Postgres (Docker):

```bash
npm run db:up
cp .env.example .env
npm run db:migrate
DATABASE_URL=postgres://taskflow:taskflow@localhost:5432/taskflow npm run dev
```

## API

| Method | Path         | What it does                                                                                                                                                                                                                        |
| ------ | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/health`    | Health check                                                                                                                                                                                                                        |
| GET    | `/tasks`     | List tasks as `{ items, total, limit, offset }`. Filters: `status`, `priority`, `overdue=true\|false`, `q` (title search). Paging: `limit` (1-100, default 20), `offset` (default 0); `total` counts all tasks matching the filters |
| GET    | `/tasks/:id` | One task                                                                                                                                                                                                                            |
| POST   | `/tasks`     | Create: `title` (required), `description`, `status`, `priority`, `dueDate` (YYYY-MM-DD)                                                                                                                                             |
| PATCH  | `/tasks/:id` | Update any of those fields                                                                                                                                                                                                          |
| DELETE | `/tasks/:id` | Delete                                                                                                                                                                                                                              |

`status` is `todo`, `in_progress` or `done`. `priority` is `low`, `medium` or `high`.

## Webhooks

TaskFlow can tell other tools when a task is done. Set both variables in the environment of the server:

- `WEBHOOK_URLS`: the URLs to notify, comma-separated (`http` or `https`, without a username or password). Not set: no webhooks.
- `WEBHOOK_SECRET`: the secret that signs the requests. Required with `WEBHOOK_URLS`; the server does not start without it.

When a PATCH changes a task's status to `done`, each URL receives a `POST` with this JSON body:

```json
{
  "event": "task.completed",
  "task": { "id": "...", "title": "...", "status": "done" },
  "sentAt": "2027-03-15T09:00:00.000Z"
}
```

`task` has the same fields as in the API. Nothing is sent when a task is created as `done`, or when a `done` task is saved again as `done`.

The `X-TaskFlow-Signature` header is the HMAC-SHA256 of the body, in hex, with `WEBHOOK_SECRET` as the key. Compute it from the raw body, before parsing the JSON, and compare:

```js
import { createHmac, timingSafeEqual } from 'node:crypto';

const expected = createHmac('sha256', secret).update(rawBody).digest();
const received = Buffer.from(signatureHeader, 'hex');
const valid = received.length === expected.length && timingSafeEqual(received, expected);
```

Requests are sent in the background with a 5 second timeout. Each URL gets one attempt: a failure (including a redirect) is logged as a warning and not retried.

## Project structure

```
src/
  app.ts                      builds the Fastify app (storage, clock and notifier injected)
  server.ts                   entry point: config, storage, listen
  config/env.ts               reads PORT, DATABASE_URL and the WEBHOOK_ variables
  domain/task.ts              Task types, statuses and priorities
  domain/overdue.ts           business rule: when is a task overdue
  domain/completion.ts        business rule: when is a task newly done
  repositories/
    task-repository.ts        the storage interface the routes use
    memory/                   in-memory storage (tests, no database)
    postgres/                 Postgres storage, row type and mapping, pool
  routes/
    health.routes.ts          GET /health
    tasks/task.routes.ts      /tasks endpoints
    tasks/task.schemas.ts     JSON schemas that validate requests
  webhooks/
    webhook-notifier.ts       signs and sends the task.completed webhooks
test/
  support/test-app.ts         app on in-memory storage with a fixed clock
  config/                     tests of the environment variables
  domain/                     unit tests of business rules
  routes/                     HTTP tests with app.inject()
  webhooks/                   webhook tests with a fake fetch
migrations/                   numbered SQL files, applied by scripts/migrate.ts
```

## Scripts

`npm run lint`, `npm run format`, `npm run typecheck`, `npm run build`, `npm run db:migrate`.
