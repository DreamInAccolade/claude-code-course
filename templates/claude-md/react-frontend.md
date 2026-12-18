<!-- CLAUDE.md template: React single-page frontend (Vite + TypeScript).
     Copy to the repo root as CLAUDE.md and replace the <placeholders>.
     HTML comments are stripped before Claude reads the file: keep the "why" here. -->

# <app-name> web

<!-- Purpose plus the backend it talks to, so Claude does not mock what already exists. -->
<What the app does>. React 19, TypeScript, Vite, TanStack Query, React Router. Talks to the
<api-name> REST API (types generated in `src/api/generated/`).

## Commands
- `npm run dev` - dev server on http://localhost:5173 (proxies `/api` to localhost:3000)
- `npm test` - Vitest + Testing Library. One file: `npx vitest run src/features/tasks`
- `npm run lint` / `npm run typecheck` / `npm run format`
- `npm run e2e` - Playwright (needs the dev server running)
- `npm run api:generate` - regenerate API types from the OpenAPI spec

## Layout
<!-- Feature folders: tells Claude where a new screen and its hooks/tests go. -->
- `src/features/<feature>/` - components, hooks and tests for one feature
- `src/components/ui/` - shared design-system components; reuse before creating new ones
- `src/api/` - fetch client and TanStack Query hooks; `generated/` is never edited by hand
- `src/routes.tsx` - all routes

## Conventions
<!-- Pin choices where React offers several options. -->
- Function components and hooks only; no class components
- Server state via TanStack Query hooks in `src/api/`; no `fetch` inside components
- Local state with `useState`/`useReducer`; no global store for server data
- Styling: Tailwind utility classes; no inline `style` except for dynamic values
- Accessible by default: semantic elements, labels on inputs, keyboard reachable
- Named exports only; one component per file

## Testing
<!-- Test behaviour the user sees, which keeps tests stable across refactors. -->
- Testing Library queries by role/label (`getByRole`), not by class or test id
- Mock the network with MSW handlers in `src/test/handlers.ts`, not by mocking hooks
- New component with logic = a test next to it (`Component.test.tsx`)

## Workflow
- Before saying you are done: `npm run lint && npm run typecheck && npm test`
- For visual changes, describe what changed on screen and which route to check
- Do not edit `src/api/generated/`; run `npm run api:generate` instead
- Ask before adding a dependency
