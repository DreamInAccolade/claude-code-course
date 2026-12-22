# taskflow-mcp: a minimal MCP server for an internal API

A stdio MCP server in TypeScript that gives Claude Code two read-only tools
for the TaskFlow REST API:

| Tool | Calls | Use |
| --- | --- | --- |
| `get_task` | `GET /tasks/:id` | "What is the status of task 42?" |
| `search_tasks` | `GET /tasks?status=&q=&limit=` | "Which tasks about billing are still open?" |

To reuse it for your own API, change `BASE_URL`/env names and the two
`registerTool` calls in `src/index.ts` (about 40 lines of real logic).

Built on the official MCP TypeScript SDK v2 (`@modelcontextprotocol/server`,
the stable line that replaces the v1 `@modelcontextprotocol/sdk` package; TaskFlow's own 18-line server, `taskflow/mcp/server.ts` from lecture 6.5, still uses v1, which keeps working) and
Zod for input schemas. Node.js 20 or newer.

## Build

```bash
npm install
npm run build        # compiles src/ to dist/
```

## Add it to Claude Code

Run from your project root, with the absolute path to the built file:

```bash
# Only you, this project (local scope, the default)
claude mcp add --transport stdio --env TASKFLOW_API_URL=http://localhost:3000 \
  taskflow -- node /absolute/path/to/mcp-server/dist/index.js

# The whole team: writes .mcp.json in the project root (commit it)
claude mcp add --scope project --transport stdio --env TASKFLOW_API_URL=http://localhost:3000 \
  taskflow -- node /absolute/path/to/mcp-server/dist/index.js
```

Windows (PowerShell), same idea:

```powershell
claude mcp add --transport stdio --env TASKFLOW_API_URL=http://localhost:3000 `
  taskflow -- node C:/path/to/mcp-server/dist/index.js
```

Everything after `--` is the server command. Keep at least one option such as
`--transport stdio` between `--env` and the server name.

Or commit a `.mcp.json` like this, which keeps the path relative to the
project and reads the URL and token from each developer's environment:

```json
{
  "mcpServers": {
    "taskflow": {
      "command": "node",
      "args": ["${CLAUDE_PROJECT_DIR:-.}/tools/taskflow-mcp/dist/index.js"],
      "env": {
        "TASKFLOW_API_URL": "${TASKFLOW_API_URL:-http://localhost:3000}",
        "TASKFLOW_API_TOKEN": "${TASKFLOW_API_TOKEN:-}"
      }
    }
  }
}
```

Check it: `claude mcp list`, then `/mcp` inside a session. Project-scoped
servers from `.mcp.json` wait for approval the first time you run `claude`.

## Try it

```text
> Use the taskflow tools: which tasks are in progress, and what is task <id> about?
```

Allow the tools without prompts with a permission rule:
`"allow": ["mcp__taskflow__get_task", "mcp__taskflow__search_tasks"]`.

## Notes

- **stdout is the protocol.** Log with `console.error`, never `console.log`.
- **Errors are results.** API failures come back as `isError: true` with a
  readable message, so Claude can explain or retry instead of crashing.
- **Read-only on purpose.** Start with lookups; add write tools only with
  input validation, and keep them behind `ask` permission rules.
- **Secrets** go in env vars (`TASKFLOW_API_TOKEN`), never in `.mcp.json`.
- `node_modules/` and `dist/` are git-ignored; build after cloning.
