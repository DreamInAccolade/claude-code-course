# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

TaskFlow is a small task-management REST API: TypeScript (ESM) on Node.js 22+, Fastify 5, Vitest, Postgres 17. It is the sample project of a Claude Code course and lives in the `taskflow/` subfolder of the course repository, so the git root is one level up. Run every npm command from `taskflow/`.

## Commands

- `npm run dev` - API with reload on http://localhost:3000
- `npm test` - all tests, no database needed
- `npx vitest run test/routes/tasks.test.ts` - one file; add `-t "rejects an empty update"` for one test by name
- `npm run test:watch` - Vitest in watch mode
- `npm run typecheck`, `npm run lint`, `npm run format` (writes), `npm run format:check`
- `npm run build` - compiles `src/` only to `dist/` (`tsconfig.build.json`); `npm start` runs it
- `npm run db:up` / `npm run db:down` - Postgres in Docker; `npm run db:migrate` - apply pending migrations

There is no Vitest config file; Vitest runs on its defaults.

## Storage selection and environment

`src/server.ts` picks the storage at startup: `PostgresTaskRepository` when `DATABASE_URL` is set, otherwise `MemoryTaskRepository` (data lost on restart).

Nothing loads `.env`. `DATABASE_URL` must be in the process environment for `npm run dev`, e.g. `DATABASE_URL=postgres://taskflow:taskflow@localhost:5432/taskflow npm run dev` (PowerShell: `$env:DATABASE_URL = '...'; npm run dev`). `scripts/migrate.ts` is different: it falls back to the local Docker URL when the variable is missing.

## Architecture

Three layers, with dependencies pointing inward:

- `src/domain/` - types (`task.ts`) and pure business rules (`overdue.ts`). No Fastify, no `pg`.
- `src/repositories/` - the `TaskRepository` interface plus two implementations, `memory/` and `postgres/`.
- `src/routes/` - Fastify plugins. Handlers only talk to `TaskRepository`.

`buildApp({ repo, now })` in `src/app.ts` wires these together. Storage and clock are injected, which is what makes the tests possible: `testApp()` in `test/support/test-app.ts` builds the app on an empty in-memory store with the clock fixed at 2027-03-15T09:00Z, and tests call `app.inject()` instead of opening a port.

Points that take several files to see:

- **Only the in-memory repository is tested.** Nothing exercises `PostgresTaskRepository`, so its behaviour (defaults, ordering by creation time, filters) has to be kept in line with `MemoryTaskRepository` by hand. A new storage method goes in the interface and both implementations.
- **Validation is the JSON schemas** in `src/routes/tasks/task.schemas.ts`, passed to Fastify's `schema` option. They produce the 400s; handlers do not re-validate. Enums are built from `TASK_STATUSES` / `TASK_PRIORITIES` in `domain/task.ts`, but the same values and the title length are repeated as `CHECK` constraints in the migration.
- **Adding or changing a task field** touches: `domain/task.ts`, `taskProperties` in `task.schemas.ts`, `TaskRow` + `TASK_COLUMNS` + `toTask` in `repositories/postgres/task-row.ts`, the `INSERT` in `postgres-task-repository.ts`, `create` in the memory repository, and a new migration. `update` in the Postgres repository is driven by `TASK_COLUMNS`, so it follows automatically.
- **Naming boundary**: the API and domain use camelCase, the database uses snake_case, and the mapping lives only in `repositories/postgres/task-row.ts`.
- **Dates**: `dueDate` is a `YYYY-MM-DD` string (a Postgres `date`), "today" is computed in UTC, and the two are compared as strings. `createdAt` / `updatedAt` are ISO timestamps.
- **The `overdue` filter is applied in the route**, after `repo.list()`, using `isOverdue` and the injected clock. Repositories only filter on `status` and `priority`.
- **Not found** is `reply.code(404).send({ error: 'Task not found' })`, returned from the handler; repositories signal it with `undefined` (or `false` for `remove`).

## Migrations

`scripts/migrate.ts` applies `migrations/*.sql` in filename order, each in its own transaction, and records the filename in `schema_migrations`. A file that has already run is never run again, so changes go in a new file with the next number (`002_...sql`), not in an existing one.

## Code conventions enforced by the tooling

- ESM with `module: NodeNext`: relative imports need the `.js` extension, including in tests (`'../../src/app.js'`).
- `strict` plus `noUncheckedIndexedAccess`: an indexed access is `T | undefined` (see `rows[0]` in the Postgres repository).
- Prettier: single quotes, 120 columns, trailing commas. ESLint: `@eslint/js` and `typescript-eslint` recommended sets.
- SQL values are always bound parameters (`$1`, `$2`); only column names from `TASK_COLUMNS` are interpolated.

## Workflow

- Work on a feature branch. Never commit on main.
- Commit messages follow Conventional Commits: feat, fix, docs, test, chore.
- Before saying you are done, run: npm run format, lint, typecheck and test.
- Ask before adding a dependency.