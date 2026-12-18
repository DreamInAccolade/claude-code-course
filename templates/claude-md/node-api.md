<!-- CLAUDE.md template: Node.js / TypeScript REST API (example: TaskFlow, Fastify 5 + Postgres).
     Copy to the repo root as CLAUDE.md. HTML comments like this one are stripped
     before Claude reads the file, so they cost no context: keep the "why" here. -->

# TaskFlow API

<!-- One line of purpose stops Claude guessing what the product is. -->
REST API for team task management. TypeScript on Node.js 22+, Fastify 5, Vitest, Postgres 17 in Docker.

## Commands
<!-- Exact commands, so Claude runs these instead of inventing `npx jest` or `yarn test`. -->
- `npm run dev` - start the API with reload on http://localhost:3000 (in-memory store without `DATABASE_URL`)
- `npm test` - Vitest, all tests, no database needed. One file: `npx vitest run test/tasks.test.ts`
- `npm run lint` / `npm run format` / `npm run typecheck` - must all pass before a commit
- `npm run db:up` then `npm run db:migrate` - start Postgres and apply migrations
- `npm run build` - compile to `dist/`

## Layout
<!-- Where things live. Saves a round of Glob/Grep on every task. -->
- `src/app.ts` - `buildApp({ repo, now })`; registers the route plugins
- `src/routes/tasks.ts` - all `/tasks` routes with their JSON schemas
- `src/repositories/` - `TaskRepository` interface, plus memory and Postgres implementations
- `src/types.ts` - `Task`, `NewTask`, `TaskChanges` and the status/priority enums
- `migrations/` - numbered SQL files `NNN_description.sql`, applied by `scripts/migrate.ts`
- `test/` - Vitest tests, plus `test/helpers.ts` with `testApp()`

## Conventions
<!-- Only rules that differ from defaults or that Claude got wrong before. -->
- ESM only (`import`/`export`), `.js` extensions in relative imports
- Validate params, query and body with a JSON schema on the route (Fastify `schema`); that gives the 400s
- Routes talk only to `TaskRepository`, never to `pg` directly; a new storage method goes in both repositories
- Errors: `return reply.code(404).send({ error: 'Task not found' })`; no error libraries
- Responses use camelCase; DB columns use snake_case; map in the Postgres repository
- No `any`. Prefer `unknown` + narrowing
- Parameterized SQL only (`$1`, `$2`); never build SQL values with string templates

## Database and migrations
<!-- The most expensive mistake in this repo: editing a migration that already ran. -->
- Never edit a committed migration. Add a new file with the next number
- Every migration must be safe to run on a table with data (defaults for new NOT NULL columns)

## Testing
- Write or update a test for every behaviour change, in the matching `test/` file
- Use `testApp()` from `test/helpers.ts` (in-memory store, fixed clock) and `app.inject()`; no real HTTP ports
- Tests must not depend on order; each test creates its own data

## Workflow
<!-- Guard rails that also exist as hooks/permissions; stating them saves a blocked attempt. -->
- Work on a feature branch, never on `main`
- Before saying you are done: `npm run lint && npm run typecheck && npm test`
- Do not read `.env`; the variable names are in `.env.example`
- Ask before adding a dependency

<!-- Path-specific rules (e.g. only for src/routes/**) belong in .claude/rules/*.md
     with a `paths:` frontmatter, so they load only when Claude touches those files. -->
