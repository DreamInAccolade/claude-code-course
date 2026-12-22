# taskflow-team-pro plugin and marketplace

A bigger, production-style example. The plugin built in lecture 11.2 is the smaller `taskflow-team`, in `plugins/` and `.claude-plugin/` at the root of the repository.

This folder is a **plugin marketplace** (`.claude-plugin/marketplace.json`)
holding one **plugin**, `taskflow-team-pro`, that packages the team's Claude Code
setup so everyone installs it with one command instead of copying files.

```
plugin/                                   <- marketplace root (push this as its own repo)
├── .claude-plugin/marketplace.json       <- marketplace "taskflow-templates"
└── plugins/taskflow-team-pro/
    ├── .claude-plugin/plugin.json        <- manifest, version, userConfig (API URL, token)
    ├── skills/                           <- review-pr, new-endpoint, write-tests, fix-ci
    ├── agents/                           <- reviewer, test-writer
    ├── hooks/hooks.json                  <- guards + session context
    ├── scripts/                          <- the bash hook scripts hooks.json runs
    └── .mcp.json                         <- TaskFlow MCP server
```

| Component | Shows up as |
| --- | --- |
| Skills | `/taskflow-team-pro:review-pr`, `/taskflow-team-pro:new-endpoint`, `/taskflow-team-pro:write-tests`, `/taskflow-team-pro:fix-ci` |
| Agents | `taskflow-team-pro:reviewer`, `taskflow-team-pro:test-writer` |
| Hooks | `block-dangerous-commands`, `protect-env-files`, `protect-applied-migrations` (PreToolUse), `inject-context-on-session-start` (SessionStart) |
| MCP | `taskflow` server with `get_task` and `search_tasks` |

## Install

From a session:

```text
/plugin marketplace add your-org/claude-plugins
/plugin install taskflow-team-pro@taskflow-templates
```

Or from the shell (also works with a local path while you develop):

```bash
claude plugin marketplace add ./templates/plugin
claude plugin install taskflow-team-pro@taskflow-templates
claude plugin details taskflow-team-pro     # lists skills, agents, hooks, MCP servers
```

Run `/plugin configure taskflow-team-pro@taskflow-templates` in a session to set the
API URL and token (the token is stored in the system credential store).

Make it automatic for a repo: commit this to the project's `.claude/settings.json`,
and teammates are offered the marketplace and plugin when they trust the folder:

```json
{
  "extraKnownMarketplaces": {
    "taskflow-templates": { "source": { "source": "github", "repo": "your-org/claude-plugins" } }
  },
  "enabledPlugins": { "taskflow-team-pro@taskflow-templates": true }
}
```

## Validate before you push

```bash
claude plugin validate ./templates/plugin/plugins/taskflow-team-pro   # the plugin
claude plugin validate ./templates/plugin                         # the marketplace
```

Both pass as shipped. After editing a plugin installed from a local
marketplace, run `/reload-plugins` in a session.

## Requirements and design notes

- **Hooks run in bash** (`"shell": "bash"`): macOS/Linux, or Git for Windows
  on Windows. The scripts parse JSON with jq, node or python3, whichever exists.
  Guards set `"onFailure": "block"`, so a broken guard blocks instead of
  silently allowing.
- **The MCP server is not bundled.** `.mcp.json` runs
  `${CLAUDE_PROJECT_DIR}/tools/taskflow-mcp/dist/index.js`: copy
  `templates/mcp-server/` to `tools/taskflow-mcp/` in the project and run
  `npm install && npm run build` there once. The URL and token come from the
  plugin's `userConfig` via `${user_config.api_url}` / `${user_config.api_token}`.
- **Plugin agents ignore** `permissionMode`, `hooks` and `mcpServers`, so the
  agent files here omit them. Copy an agent into `.claude/agents/` if you need those.
- **Versioning**: `version` in `plugin.json` pins users to that version. Bump it
  on every release, or users keep the old copy.
- Keep the entry `name` in `marketplace.json` equal to the `name` in `plugin.json`.
