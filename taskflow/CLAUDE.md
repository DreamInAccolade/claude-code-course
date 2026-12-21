# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

TaskFlow: a small task-management REST API (TypeScript, Fastify 5, Vitest, Postgres via `pg`), Node.js 22+. It is the sample project of a Claude Code course and lives in the `taskflow/` subfolder of the course repository; the git root is one level up. Run every npm command from `taskflow/`.

## Commands

- `npm run dev` - API with reload on http://localhost:3000. Tasks are kept in memory unless `DATABASE_URL` is set
- `npm test` - all tests (Vitest); no database needed
- One file: `npx vitest run test/routes/tasks.test.ts`. One test: `npx vitest run -t "rejects an empty update"`
- `npm run typecheck` - type-checks `src`, `test` and `scripts`
- `npm run lint`, `npm run format` (writes), `npm run format:check`
- `npm run build` - compiles `src` only to `dist/` (`tsconfig.build.json`); `npm start` runs it
- `npm run db:up`, then `npm run db:migrate` - start Postgres 17 in Docker and apply the migrations; `npm run db:down` stops it

Nothing loads `.env`: the server reads `DATABASE_URL`, `PORT`, `WEBHOOK_URLS` and `WEBHOOK_SECRET` from the process environment only, so set them in the shell (PowerShell: `$env:DATABASE_URL = '...'; npm run dev`). `scripts/migrate.ts` falls back to the docker-compose URL when `DATABASE_URL` is unset; the server falls back to in-memory storage.

## Architecture

Requests flow routes -> `TaskRepository` interface -> one of two storage implementations. The dependencies are injected:

- `src/app.ts` `buildApp({ repo, now, notifier, ...fastifyOptions })` builds the app from a repository, a clock and an optional notifier. `src/server.ts` is the only place that chooses the storage (Postgres if `DATABASE_URL` is set, memory otherwise) and listens.
- `src/domain/` holds the types (`task.ts`) and the business rules (`overdue.ts`) with no Fastify or `pg` imports. `TASK_STATUSES` and `TASK_PRIORITIES` there are the single source for the TypeScript types and the JSON schema enums; the SQL `CHECK` constraints in `migrations/` repeat them and must be changed with a new migration.
- `src/routes/tasks/` - handlers in `task.routes.ts`, request validation as Fastify JSON schemas in `task.schemas.ts`. The schemas produce the 400s (`additionalProperties: false`, `minProperties: 1` on PATCH, uuid `id`); handlers do not validate by hand. Not found is `reply.code(404).send({ error: 'Task not found' })`.
- `src/webhooks/webhook-notifier.ts` - `TaskNotifier` is the interface the PATCH route calls, without awaiting, when `isNewlyDone` is true; it must never reject. `WebhookNotifier` signs and sends to `WEBHOOK_URLS`. Log only a URL's origin: the path may hold a token.
- `src/repositories/` - `task-repository.ts` is the interface; `memory/` and `postgres/` both implement it, so a new storage method or filter goes in both. Only the memory one is exercised by the tests.
- Postgres mapping lives in `postgres/task-row.ts`: rows are snake_case with `Date` values, the API's `Task` is camelCase with strings (`dueDate` is `YYYY-MM-DD`, timestamps are ISO). `TASK_COLUMNS` maps each updatable field to its column and drives the dynamic `UPDATE`; add new fields there. SQL values are always parameters (`$1`, `$2`).
- The `overdue` query filter is not a storage concern: the route lists through the repository with `status`/`priority`, then filters with `isOverdue(task, today(now()))`. Dates are compared as UTC `YYYY-MM-DD` strings.
- Pagination of `GET /tasks` (`limit`, `offset`) also happens in the route, after the overdue filter, so `total` counts every matching task; the response is `{ items, total, limit, offset }`. The repositories return the full filtered list.

## Migrations

`migrations/NNN_description.sql`, applied in filename order by `scripts/migrate.ts`, each in its own transaction and recorded by filename in `schema_migrations`. A file that has already run is never run again, so change the schema with a new numbered file, not by editing an existing one.

## Tests

- `testApp()` from `test/support/test-app.ts` gives a fresh app on an empty in-memory repository with a fixed clock (2027-03-15T09:00:00Z); pass another `Date` to change it. Tests drive it with `app.inject()`, never a real port, and close it afterwards.
- `test/domain/` has the business-rule tests, `test/routes/` the HTTP tests.

## Conventions

- ESM with `NodeNext` resolution: relative imports carry the `.js` extension, also in tests (`'../../src/app.js'`).
- `strict` plus `noUncheckedIndexedAccess`: indexed access is `T | undefined`.
- Prettier: single quotes, 120 columns, trailing commas.

## Workflow

- Work on a feature branch. Never commit on main.
- Commit messages follow Conventional Commits: feat(tasks): ...
- Before saying it is done, run format, lint, typecheck and test.
- Ask before adding a dependency.
