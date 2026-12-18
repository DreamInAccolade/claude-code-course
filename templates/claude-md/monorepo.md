<!-- CLAUDE.md template: monorepo root (npm/pnpm workspaces + Turborepo).
     Copy to the repo root as CLAUDE.md. Put package-specific rules in each
     package's own CLAUDE.md (apps/api/CLAUDE.md, ...): Claude loads those only
     when it works in that folder, so the root file stays small.
     HTML comments are stripped before Claude reads the file. -->

# <product> monorepo

<!-- The map first: in a monorepo the biggest time sink is finding the right package. -->
| Path | What | Stack |
| --- | --- | --- |
| `apps/api` | REST API | Node.js, Fastify, Postgres |
| `apps/web` | Web frontend | React, Vite |
| `packages/shared` | Types and validation shared by api and web | TypeScript, Zod |
| `packages/config` | ESLint, TS and Prettier configs | - |

## Commands
<!-- Filtered commands, so Claude does not run the whole repo's tests for a one-file change. -->
- `pnpm install` - from the root only; never `npm install` inside a package
- `pnpm turbo run test --filter=api` - tests for one package (`web`, `shared`, ...)
- `pnpm turbo run lint typecheck test --filter=...[origin/main]` - everything affected by your branch
- `pnpm --filter api add <pkg>` - add a dependency to one package (ask first)

## Rules across packages
<!-- Boundaries are what Claude cannot infer from a single file. -->
- Apps may import from `packages/*`; packages never import from `apps/*`
- Import shared code by package name (`@acme/shared`), never by relative path across packages
- A change to `packages/shared` must keep api and web compiling: run the affected check above
- API contract changes: update the Zod schema in `packages/shared` first, then api, then web

## Package instructions
<!-- An at-sign path import loads the file into context at startup. Only import what every task needs;
     otherwise let the nested CLAUDE.md files load on demand. Remove the line if you have no ADRs. -->
- Architecture decisions: @docs/adr/README.md
- Each app and package has its own CLAUDE.md with its commands and conventions

## Workflow
- One branch per change, even if it touches several packages
- Before saying you are done: the affected command above must pass
- Do not read `.env*` files in any package; use the `.env.example` next to them
