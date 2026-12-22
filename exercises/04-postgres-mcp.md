# Exercise 4: give Claude a read-only view of Postgres

**After section 6. Time: about 45 minutes. You need Docker.**

## Goal

Write a small MCP server that lets Claude read the TaskFlow database. Then let Claude write a migration, and check the result through your server.

## Starting point

```bash
git switch -c my-exercise-4 04-start
cd taskflow
npm install
npm run db:up
npm run db:migrate
```

`mcp/server.ts` is the server from lecture 6.5. Use it as a model. The `pg` package is already installed, and `zod`, which describes the tool's input, comes with the MCP SDK.

## Your task

1. Create a read-only database user. The password is for this local database only:
   ```bash
   docker compose exec db psql -U taskflow -c "CREATE ROLE reader LOGIN PASSWORD 'reader'" -c "GRANT SELECT ON ALL TABLES IN SCHEMA public TO reader"
   ```
2. Write `mcp/db.ts`: a stdio server with one tool, `query_db`. It connects as `reader`, runs one SQL query, and returns the rows as text, 50 at most.
3. Add it at project scope, with the name `taskflow-db`, then approve it when Claude Code asks.
4. Ask Claude for a migration: add a `completed_at` column that may be empty, and fill it from `updated_at` for the tasks that are already done.
5. Apply it with `npm run db:migrate`.
6. Ask Claude to check the new column **through the MCP tool**.

## Check your work

- `/mcp` shows `taskflow-db` as connected, with one tool.
- The migration is a **new** file, `002_...sql`. `001_create_tasks.sql` did not change.
- A second `npm run db:migrate` says `migrations up to date` and applies nothing.
- Claude's answer about the column shows a call to `query_db`.
- Ask Claude to run `DELETE FROM tasks` with `query_db`: Postgres answers `permission denied`.

## If you get stuck

- The server does not connect: run its command yourself in a terminal and read the error.
- Claude Code doesn't see the new server: start a new session in `taskflow/`, then type `/mcp`.
- Port 5432 is already used: stop the other Postgres, or change the port in `docker-compose.yml` and in both connection URLs: `DATABASE_URL` (in your shell or `.env`), and the read-only URL your server uses.
