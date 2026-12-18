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

| Method | Path         | What it does                                                                            |
| ------ | ------------ | --------------------------------------------------------------------------------------- |
| GET    | `/health`    | Health check                                                                            |
| GET    | `/tasks`     | List tasks. Filters: `status`, `priority`, `overdue=true\|false`                        |
| GET    | `/tasks/:id` | One task                                                                                |
| POST   | `/tasks`     | Create: `title` (required), `description`, `status`, `priority`, `dueDate` (YYYY-MM-DD) |
| PATCH  | `/tasks/:id` | Update any of those fields                                                              |
| DELETE | `/tasks/:id` | Delete                                                                                  |

`status` is `todo`, `in_progress` or `done`. `priority` is `low`, `medium` or `high`.

## Scripts

`npm run lint`, `npm run format`, `npm run typecheck`, `npm run build`, `npm run db:migrate`.
