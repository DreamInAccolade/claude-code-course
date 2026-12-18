# log-commands.ps1
# Event: PreToolUse   Matcher: Bash|PowerShell   (runs before the permission
# check, so commands that end up denied are logged too)
# Appends one JSON line per shell command to an audit log. Never blocks.
# Config (env var): CLAUDE_AUDIT_LOG (default: ~/.claude/audit/commands.jsonl)
# Read it with: Get-Content ~/.claude/audit/commands.jsonl -Wait -Tail 20

[Console]::InputEncoding = [Text.Encoding]::UTF8
$log = if ($env:CLAUDE_AUDIT_LOG) { $env:CLAUDE_AUDIT_LOG } else { Join-Path $HOME '.claude/audit/commands.jsonl' }
try {
  $raw = [Console]::In.ReadToEnd()
  $hook = $raw | ConvertFrom-Json -ErrorAction Stop
  $entry = [ordered]@{
    ts   = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
    user = $env:USERNAME
    hook = $hook
  }
  $line = $entry | ConvertTo-Json -Compress -Depth 10
  New-Item -ItemType Directory -Force -Path (Split-Path $log) | Out-Null
  # UTF-8 without BOM, one line per command.
  [IO.File]::AppendAllText($log, $line + "`n", (New-Object Text.UTF8Encoding($false)))
} catch {}
exit 0
