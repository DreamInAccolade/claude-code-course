# Hooks

Ten production hooks, each in two versions: `*.sh` for macOS/Linux (bash) and
`*.ps1` for Windows (PowerShell 5.1+). Every folder also has the settings
snippet that registers it: `settings.macos-linux.json` and `settings.windows.json`.

| Hook | Event (matcher) | What it does | Blocks? |
| --- | --- | --- | --- |
| `format-after-edit` | PostToolUse (`Edit\|Write\|MultiEdit`) | Runs the project's prettier / ruff / gofmt / rustfmt on the changed file | No |
| `lint-after-edit` | PostToolUse (`Edit\|Write\|MultiEdit`) | Runs eslint / ruff on the changed file; errors go back to Claude (exit 2) | Feedback |
| `block-dangerous-commands` | PreToolUse (`Bash`, + `PowerShell` on Windows) | Denies `rm -rf /`, force push, `reset --hard`, `DROP TABLE`, `curl \| sh`, `compose down -v`... | Yes |
| `protect-env-files` | PreToolUse (file tools + shell) | Blocks `.env*` (not `.env.example`), keys, `secrets/`, `.ssh/`, credentials | Yes |
| `protect-applied-migrations` | PreToolUse (`Edit\|Write\|MultiEdit\|Bash`) | Blocks edits to migrations already committed; new ones are fine | Yes |
| `stop-until-tests-pass` | Stop | Runs the tests when the turn changed files; blocks the stop if they fail. Checks `stop_hook_active` so it can never loop | Yes, once |
| `log-commands` | PreToolUse (`Bash`) | Appends every shell command to `~/.claude/audit/commands.jsonl` (async) | No |
| `notify-when-done` | Stop + Notification | Desktop notification when Claude finishes or needs you | No |
| `inject-context-on-session-start` | SessionStart | Adds branch, recent commits, uncommitted files and `.claude/session-context.md` to context | No |
| `guard-main-branch` | PreToolUse (file tools + `Bash`) | No edits/commits on `main`/`master`, no pushes to them | Yes |

## Install one hook

```bash
# macOS / Linux, from your project root
mkdir -p .claude/hooks
cp templates/hooks/guard-main-branch/guard-main-branch.sh .claude/hooks/
```

Then merge the `hooks` object from `settings.macos-linux.json` into
`.claude/settings.json` (shared with the team) or `.claude/settings.local.json`
(only you). On Windows copy the `.ps1` file and use `settings.windows.json`.

When you install several hooks, merge them by event: each event key
(`PreToolUse`, `Stop`, ...) holds an array, so add each new matcher group to
the existing array instead of adding a second `PreToolUse` key.

## Conventions used in every script

- **Input**: the hook JSON arrives on stdin. Bash scripts read it with `jq`,
  falling back to `node`, then `python3`, so they work on machines without jq.
- **Blocking**: `exit 2` + a reason on stderr, or JSON on stdout
  (`hookSpecificOutput.permissionDecision: "deny"` for PreToolUse,
  `decision: "block"` for Stop). Claude reads the reason and adapts.
- **Fail closed for guards**: security hooks block when they cannot read their
  input, and their snippets set `"onFailure": "block"` so a crash or timeout
  blocks too. Convenience hooks (format, notify, log) fail open.
- **Exec form**: snippets use `command` + `args`, as the hooks docs recommend
  for paths, so `${CLAUDE_PROJECT_DIR}` with spaces stays one argument and no
  `chmod +x` is needed.
- **Config via env vars**, settable in the `env` block of settings.json:
  `CLAUDE_STOP_TEST_CMD`, `CLAUDE_PROTECTED_BRANCHES`, `MIGRATIONS_DIR`,
  `MIGRATIONS_EXT`, `CLAUDE_AUDIT_LOG`, `CLAUDE_NOTIFY_DRY_RUN`.

Hooks see command text, not intent. `block-dangerous-commands` catches what
Claude normally writes, not every way to delete a file. Pair the guards with
permission `deny` rules and, for real isolation, the sandbox (see
`templates/security/`).

Testing: see [TESTING.md](TESTING.md).
