# Claude Code setup and daily-use checklist

Work through it top to bottom for a new repository; use the last two sections every day.

## 1. Install and verify
- [ ] Claude Code installed and up to date (`claude --version`, `claude update`)
- [ ] Signed in with the right account (`/status`)
- [ ] `/doctor` shows no errors
- [ ] Windows: Git for Windows recommended, not required (without it, Claude Code uses PowerShell; the hooks of `templates/plugin/` and the `release-notes` skill need Git Bash)

## 2. Project memory
- [ ] `CLAUDE.md` at the repo root, under ~200 lines, starting from a template in `templates/claude-md/`
- [ ] It lists the exact build, test, lint and run commands
- [ ] It says where code lives and the 5-10 rules Claude would otherwise get wrong
- [ ] Rules for one area moved to `.claude/rules/*.md` with `paths:` frontmatter
- [ ] Personal notes in `CLAUDE.local.md` (git-ignored), not in `CLAUDE.md`
- [ ] `CLAUDE.md` reviewed whenever a convention changes

## 3. Permissions and safety
- [ ] A profile from `templates/security/` copied to the right settings file
- [ ] Secrets denied: `.env*` (except `.env.example`), keys, `secrets/`, `~/.ssh`, `~/.aws`
- [ ] Destructive commands denied: `rm -rf`, `sudo`, force push, push to `main`, `reset --hard`
- [ ] `git push`, dependency installs and migrations set to `ask`
- [ ] Sandbox enabled on macOS / Linux / WSL2 (`/sandbox`)
- [ ] Result checked with `/permissions`
- [ ] `.claude/settings.local.json` and `CLAUDE.local.md` in `.gitignore`

## 4. Hooks
- [ ] Guards installed: `block-dangerous-commands`, `protect-env-files`, `guard-main-branch`
- [ ] Quality hooks installed: `format-after-edit`, `lint-after-edit`, `stop-until-tests-pass`
- [ ] Every hook tested with sample JSON (`templates/hooks/TESTING.md`)
- [ ] Hooks listed in `/hooks`; a deliberate bad request is blocked

## 5. Skills, agents, MCP
- [ ] Repeated workflows turned into skills in `.claude/skills/` (review, endpoint, tests, CI)
- [ ] Each skill description says what it does and when to use it
- [ ] Side-effect skills (deploy, release) set `disable-model-invocation: true`
- [ ] Subagents in `.claude/agents/` with minimal `tools`; reviewers have no Edit/Write
- [ ] MCP servers added with the right scope; team ones in `.mcp.json`, secrets in env vars
- [ ] `/mcp` shows every server connected

## 6. Team rollout
- [ ] `.claude/settings.json`, `.claude/skills/`, `.claude/agents/`, `.mcp.json` committed
- [ ] Shared setup packaged as a plugin once two or more repos need it
- [ ] `claude plugin validate` passes in CI for the plugin repo
- [ ] Claude GitHub App installed; API key or OAuth token stored as a repo secret
- [ ] PR review workflow live; fix-CI workflow only in repos where all pushers are trusted

## 7. Every task
- [ ] Start on a feature branch, not `main`
- [ ] Plan first for anything over ~30 minutes (Plan mode, `Shift+Tab`)
- [ ] Give the goal, the constraints, and how to verify ("tests in test/routes/tasks.test.ts must pass")
- [ ] Point at files with `@path` instead of describing them
- [ ] One task per session; `/clear` between unrelated tasks
- [ ] Watch context with `/context`; compact or clear before it gets full

## 8. Before you merge
- [ ] Read the whole diff yourself (`git diff main...HEAD`)
- [ ] Lint, typecheck and tests pass locally and in CI
- [ ] New behaviour has tests; nothing skipped or loosened to go green
- [ ] No secrets, debug output or commented-out code
- [ ] Migrations are new files, safe on existing data
- [ ] Commit messages and PR description explain the why
