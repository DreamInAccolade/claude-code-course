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
npm run db:migrate
DATABASE_URL=postgres://taskflow:taskflow@localhost:5432/taskflow npm run dev
```

TaskFlow reads `DATABASE_URL` from the environment, not from a file. In PowerShell:

```powershell
$env:DATABASE_URL = 'postgres://taskflow:taskflow@localhost:5432/taskflow'
npm run dev
```

## API

| Method | Path         | What it does                                                                                                                                                                                                                        |
| ------ | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/`          | The TaskFlow board, a web page over the same API                                                                                                                                                                                    |
| GET    | `/health`    | Health check                                                                                                                                                                                                                        |
| GET    | `/tasks`     | List tasks as `{ items, total, limit, offset }`. Filters: `status`, `priority`, `overdue=true\|false`, `q` (title search). Paging: `limit` (1-100, default 20), `offset` (default 0); `total` counts all tasks matching the filters |
| GET    | `/tasks/:id` | One task                                                                                                                                                                                                                            |
| POST   | `/tasks`     | Create: `title` (required), `description`, `status`, `priority`, `dueDate` (YYYY-MM-DD)                                                                                                                                             |
| PATCH  | `/tasks/:id` | Update any of those fields                                                                                                                                                                                                          |
| DELETE | `/tasks/:id` | Delete                                                                                                                                                                                                                              |

`status` is `todo`, `in_progress` or `done`. `priority` is `low`, `medium` or `high`.

## Project structure

```
src/
  app.ts                      builds the Fastify app (storage and clock injected)
  server.ts                   entry point: config, storage, listen
  config/env.ts               reads PORT and DATABASE_URL
  domain/task.ts              Task types, statuses and priorities
  domain/overdue.ts           business rule: when is a task overdue
  web/page.ts                 the board's HTML page
  repositories/
    task-repository.ts        the storage interface the routes use
    memory/                   in-memory storage (tests, no database)
    postgres/                 Postgres storage, row type and mapping, pool
  routes/
    health.routes.ts          GET /health
    web.routes.ts             GET /, the board
    tasks/task.routes.ts      /tasks endpoints
    tasks/task.schemas.ts     JSON schemas that validate requests
test/
  support/test-app.ts         app on in-memory storage with a fixed clock
  domain/                     unit tests of business rules
  routes/                     HTTP tests with app.inject()
migrations/                   numbered SQL files, applied by scripts/migrate.ts
```

## Scripts

`npm run lint`, `npm run format`, `npm run typecheck`, `npm run build`, `npm run db:migrate`.
