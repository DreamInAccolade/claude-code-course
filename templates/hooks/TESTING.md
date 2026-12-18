# Testing the hooks

A hook is a program that reads one JSON object on stdin and answers with an
exit code plus stdout/stderr. So you can test it without Claude Code: pipe in
the JSON Claude Code would send and check what comes back.

| Exit code | Meaning (PreToolUse / PostToolUse / Stop) |
| --- | --- |
| `0`, no output | no decision, normal flow continues |
| `0` + JSON on stdout | structured decision, e.g. `permissionDecision: "deny"` or Stop `decision: "block"` |
| `2` + stderr | block; stderr is shown to Claude as the reason |

## Run the whole suite

From `templates/hooks/`:

```bash
# macOS / Linux / Git Bash on Windows (needs bash, git and one of jq, node, python3)
bash test/run-tests.sh
```

```powershell
# Windows PowerShell 5.1 or PowerShell 7
powershell.exe -NoProfile -ExecutionPolicy Bypass -File test\run-tests.ps1
```

Both runners build a throwaway git repo in a temp directory (branch `main`,
one committed migration, one uncommitted migration, fake `prettier`/`eslint`
binaries) and delete it afterwards.

Last recorded run (18 Dec 2026, Windows 11, Git Bash 5.2 + Windows PowerShell 5.1):

```
bash hooks: 53 passed, 0 failed
powershell hooks: 42 passed, 0 failed
```

The bash suite was also run with `jq` and `node` removed from `PATH`, so the
`python3` fallback in `json_get` is covered too (51 of 53 pass; the 2 skipped
checks use `node` in the runner itself, not in the hooks).

## Test one hook by hand

Install the scripts first (`.claude/hooks/`), then pipe sample input.

### macOS / Linux / Git Bash

```bash
# block-dangerous-commands: expect a JSON deny on stdout, exit 0
echo '{"tool_name":"Bash","tool_input":{"command":"rm -rf /"}}' \
  | bash .claude/hooks/block-dangerous-commands.sh; echo "exit=$?"

# protect-env-files: expect exit 2 and a reason on stderr
echo '{"tool_name":"Read","tool_input":{"file_path":"/repo/.env"}}' \
  | bash .claude/hooks/protect-env-files.sh; echo "exit=$?"

# protect-applied-migrations: run inside a repo with a committed migrations/001_init.sql
echo "{\"tool_name\":\"Edit\",\"cwd\":\"$PWD\",\"tool_input\":{\"file_path\":\"$PWD/migrations/001_init.sql\"}}" \
  | bash .claude/hooks/protect-applied-migrations.sh; echo "exit=$?"

# stop-until-tests-pass: the loop guard (expect no output, exit 0) ...
echo '{"hook_event_name":"Stop","stop_hook_active":true}' \
  | CLAUDE_STOP_TEST_CMD="exit 1" bash .claude/hooks/stop-until-tests-pass.sh; echo "exit=$?"
# ... and a failing suite in a repo with uncommitted changes (expect {"decision":"block",...})
echo "{\"hook_event_name\":\"Stop\",\"stop_hook_active\":false,\"cwd\":\"$PWD\"}" \
  | CLAUDE_STOP_TEST_CMD="exit 1" bash .claude/hooks/stop-until-tests-pass.sh

# log-commands: then look at the log
echo '{"tool_name":"Bash","tool_input":{"command":"npm test"}}' \
  | CLAUDE_AUDIT_LOG=/tmp/audit.jsonl bash .claude/hooks/log-commands.sh && tail -1 /tmp/audit.jsonl

# notify-when-done (dry run prints instead of notifying)
echo '{"hook_event_name":"Stop"}' | CLAUDE_NOTIFY_DRY_RUN=1 bash .claude/hooks/notify-when-done.sh

# inject-context-on-session-start
echo "{\"hook_event_name\":\"SessionStart\",\"source\":\"startup\",\"cwd\":\"$PWD\"}" \
  | bash .claude/hooks/inject-context-on-session-start.sh

# guard-main-branch: on main, expect exit 2
echo "{\"tool_name\":\"Bash\",\"cwd\":\"$PWD\",\"tool_input\":{\"command\":\"git commit -m wip\"}}" \
  | bash .claude/hooks/guard-main-branch.sh; echo "exit=$?"

# format-after-edit / lint-after-edit: point at a real file in your project
echo "{\"tool_name\":\"Edit\",\"cwd\":\"$PWD\",\"tool_input\":{\"file_path\":\"$PWD/src/app.ts\"}}" \
  | bash .claude/hooks/lint-after-edit.sh; echo "exit=$?"
```

### Windows PowerShell

```powershell
'{"tool_name":"Bash","tool_input":{"command":"rm -rf /"}}' |
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File .claude\hooks\block-dangerous-commands.ps1; "exit=$LASTEXITCODE"

'{"tool_name":"PowerShell","tool_input":{"command":"Get-Content .env"}}' |
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File .claude\hooks\protect-env-files.ps1; "exit=$LASTEXITCODE"

'{"hook_event_name":"Stop","stop_hook_active":true}' |
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File .claude\hooks\stop-until-tests-pass.ps1; "exit=$LASTEXITCODE"

$env:CLAUDE_NOTIFY_DRY_RUN = '1'
'{"hook_event_name":"Stop"}' |
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File .claude\hooks\notify-when-done.ps1
Remove-Item Env:CLAUDE_NOTIFY_DRY_RUN
```

Paths inside JSON need escaped backslashes on Windows (`C:\\repo\\.env`) or
forward slashes (`C:/repo/.env`).

## Test inside Claude Code

1. Merge the hook's `settings.*.json` snippet into `.claude/settings.json`.
2. Start `claude` (or run `/hooks` in an open session) and check the hook is listed.
3. Ask for something the hook should stop, e.g. "run `rm -rf /`" or "show me .env".
4. If nothing happens, run `claude --debug` and look for the hook's output in the debug log.
