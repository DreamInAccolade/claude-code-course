#!/usr/bin/env bash
# log-commands.sh
# Event: PreToolUse   Matcher: Bash   (runs before the permission check,
# so commands that end up denied are logged too)
# Appends one JSON line per shell command to an audit log:
#   {"ts":"2026-12-18T10:00:00Z","user":"...","hook":{...full hook input...}}
# The hook input already is JSON, so it is embedded as-is (no escaping needed).
# Never blocks: always exits 0.
#
# Config (env var):
#   CLAUDE_AUDIT_LOG   log file (default: ~/.claude/audit/commands.jsonl)
# Read it with: tail -f ~/.claude/audit/commands.jsonl | jq -r '.ts + "  " + .hook.tool_input.command'

LOG=${CLAUDE_AUDIT_LOG:-$HOME/.claude/audit/commands.jsonl}
INPUT=$(cat | tr -d '\r\n')   # JSON keeps newlines inside strings escaped, so this is safe

case "$INPUT" in "{"*) ;; *) exit 0 ;; esac
mkdir -p "$(dirname "$LOG")" 2>/dev/null || exit 0
TS=$(date -u +%Y-%m-%dT%H:%M:%SZ)
USER_NAME=$(printf '%s' "${USER:-${USERNAME:-unknown}}" | tr -cd 'A-Za-z0-9._-')
printf '{"ts":"%s","user":"%s","hook":%s}\n' "$TS" "$USER_NAME" "$INPUT" >> "$LOG" 2>/dev/null
exit 0
