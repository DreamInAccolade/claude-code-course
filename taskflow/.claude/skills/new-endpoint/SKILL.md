---
name: new-endpoint
description: Add a new REST endpoint end to end - route with request/response schema, service logic, database access, a migration if the schema changes, and tests - following the project's existing patterns. Use when the user asks to add, create or expose an endpoint, route or API operation for a resource.
argument-hint: '<METHOD> <path> [what it does]'
arguments: [method, path]
allowed-tools: Read Grep Glob Bash(npm test *) Bash(npx vitest *) Bash(npm run *) PowerShell(npm test *) PowerShell(npx vitest *) PowerShell(npm run *)
---

# Add endpoint: $method $path

Request: $ARGUMENTS

## 1. Learn the local pattern first

Find the closest existing endpoint (same resource, or same HTTP method) and
copy its structure. Read, in this order:

1. The route file, its request schemas and how it is registered (e.g. `src/routes/**` and `src/app.ts`)
2. The service, repository or DB layer it calls (whatever the project has)
3. Its tests and test helpers
4. The latest file in `migrations/` if the change needs schema changes

If the request is ambiguous (fields, auth rules, pagination, error cases),
ask before writing code. List your assumptions in one short message.

## 2. Build it in this order

1. **Test first**: add failing tests for the happy path, validation error (400),
   not found (404) and unauthorized (401/403) where relevant.
2. **Migration** (only if needed): a new numbered file; never edit an existing one.
3. **Storage layer** (repository or DB helpers): parameterized queries only; map snake_case columns to camelCase.
4. **Service** (only if the project has a service layer): business rules; no HTTP objects in here.
5. **Route**: schema for params, query, body and response; thin handler that
   calls the service; register it next to the related routes.
6. **Docs**: add the endpoint to the API table in `README.md`.

See [example-fastify.md](example-fastify.md) for a compact reference
implementation in the TaskFlow style (Fastify 5 + Vitest).

## 3. Verify

Run the focused tests, then the full gate:

```
npx vitest run <the test file>
npm run format
npm run format:check
npm run lint
npm run typecheck
npm test
```

## 4. Report

- Files created and changed
- The request/response contract (method, path, status codes, body shape)
- Any assumption you made, and anything left for a follow-up
