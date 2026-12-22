# Template pack

Copy-ready Claude Code configuration for real projects. Everything is generic;
TaskFlow (TypeScript, Fastify 5, Vitest, Postgres) is used only where a
concrete example helps. Checked against the Claude Code docs at
code.claude.com/docs (Claude Code 2.1, December 2026).

Paths in "Goes to" are relative to your project root unless they start with `~`.

| Template | What it is | Goes to |
| --- | --- | --- |
| **CLAUDE.md** | | |
| `claude-md/node-api.md` | Node.js / TypeScript REST API (TaskFlow example) | `CLAUDE.md` |
| `claude-md/java-spring.md` | Java 21 / Spring Boot / Maven / Flyway | `CLAUDE.md` |
| `claude-md/python.md` | Python / uv / ruff / pytest / Alembic | `CLAUDE.md` |
| `claude-md/react-frontend.md` | React / Vite / TanStack Query | `CLAUDE.md` |
| `claude-md/monorepo.md` | Workspaces + Turborepo root file | `CLAUDE.md` at the root, plus one per package |
| **Security** ([README](security/README.md)) | | |
| `security/solo.json` | One developer: few prompts, hard denies, sandbox on | `~/.claude/settings.json` or `.claude/settings.local.json` |
| `security/team.json` | Shared repo rules, more `ask`, sandbox on | `.claude/settings.json` (commit it) |
| `security/enterprise.json` | Organization policy, lock-down keys | `managed-settings.json` in the system dir (see README) |
| **Skills** | | |
| `skills/review-pr/` | Review a PR or branch by severity (+ `checklist.md`) | `.claude/skills/review-pr/` |
| `skills/new-endpoint/` | Add a REST endpoint end to end (+ Fastify example) | `.claude/skills/new-endpoint/` |
| `skills/release-notes/` | Release notes from git history (manual only, + script) | `.claude/skills/release-notes/` |
| `skills/fix-ci/` | Diagnose and fix a failing CI run | `.claude/skills/fix-ci/` |
| `skills/explain-legacy/` | Read-only map of unfamiliar code (runs in an Explore subagent) | `.claude/skills/explain-legacy/` |
| `skills/write-tests/` | Tests in the project's style, proven to fail first | `.claude/skills/write-tests/` |
| **Hooks** ([README](hooks/README.md), [TESTING](hooks/TESTING.md)) | | |
| `hooks/<name>/<name>.sh` | macOS / Linux version | `.claude/hooks/<name>.sh` |
| `hooks/<name>/<name>.ps1` | Windows PowerShell version | `.claude/hooks/<name>.ps1` |
| `hooks/<name>/settings.*.json` | Registration snippet per OS | merge into `.claude/settings.json` |
| `hooks/test/run-tests.*` | Test runners that pipe sample JSON into every hook | keep in the pack, run from `hooks/` |
| **Subagents** | | |
| `agents/test-writer.md` | Writes and runs tests, never touches production code | `.claude/agents/` or `~/.claude/agents/` |
| `agents/reviewer.md` | Read-only reviewer (no Edit/Write) | `.claude/agents/` or `~/.claude/agents/` |
| `agents/doc-writer.md` | Docs from the actual code, docs files only | `.claude/agents/` or `~/.claude/agents/` |
| **MCP server** ([README](mcp-server/README.md)) | | |
| `mcp-server/` | Minimal stdio MCP server (TypeScript, official SDK) for an internal API | e.g. `tools/taskflow-mcp/`, registered with `claude mcp add` or `.mcp.json` |
| **GitHub Actions** | | |
| `github-actions/claude-pr-review.yml` | Review on every PR with inline comments | `.github/workflows/` |
| `github-actions/claude-fix-ci.yml` | On failed CI, propose a fix PR | `.github/workflows/` |
| `github-actions/claude-release-notes.yml` | Notes for each `v*` tag into the GitHub release | `.github/workflows/` |
| `github-actions/taskflow-ci.yml` | TaskFlow's checks on every pull request: format, lint, types, tests, build (lecture 13.5) | `.github/workflows/` |
| `github-actions/taskflow-release.yml` | On merge to main: build the Docker image, check it answers, publish a release (lecture 13.5; uses `taskflow/Dockerfile`) | `.github/workflows/` |
| **Plugin** ([README](plugin/README.md)) | | |
| `plugin/` | Marketplace `taskflow-templates` with plugin `taskflow-team-pro` (skills, agents, hooks, MCP) | its own git repo; install with `/plugin marketplace add` + `/plugin install` |

## Suggested order for a new project

1. `CLAUDE.md` from the closest template, trimmed to what is true for your repo.
2. A security profile, then `/permissions` to check the result.
3. The guard hooks (`block-dangerous-commands`, `protect-env-files`,
   `guard-main-branch`), then the quality hooks (`format-after-edit`,
   `lint-after-edit`, `stop-until-tests-pass`).
4. Skills and agents for the work you repeat.
5. CI workflows, then a plugin once more than one repo needs the same setup.

## Notes

- Agent teams are experimental: enable them with
  `"env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" }` in settings.json.
- The GitHub workflows need the Claude GitHub App (`/install-github-app`) and
  an `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN` repository secret.
- `reviewer` and `test-writer` preload the `review-pr` / `write-tests` skills;
  install those skills too, or remove the `skills:` field.
