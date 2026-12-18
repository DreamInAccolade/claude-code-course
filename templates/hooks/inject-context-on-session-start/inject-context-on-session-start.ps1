# inject-context-on-session-start.ps1
# Event: SessionStart   Matcher: startup|resume|clear|compact
# Plain stdout from a SessionStart hook is added to Claude's context: branch,
# uncommitted files, last commits, and .claude/session-context.md if present.
# Keep the output short: it is paid for in context on every session.

[Console]::InputEncoding = [Text.Encoding]::UTF8
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}

$root = if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } elseif ($hook -and $hook.cwd) { [string]$hook.cwd } else { '.' }
Set-Location -LiteralPath $root
$source = if ($hook -and $hook.source) { $hook.source } else { 'unknown' }

"## Session context (inject-context-on-session-start hook, source: $source)"
$inRepo = git rev-parse --is-inside-work-tree 2>$null
if ($LASTEXITCODE -eq 0 -and $inRepo -eq 'true') {
  $branch = git rev-parse --abbrev-ref HEAD 2>$null
  $changes = @(git status --porcelain 2>$null)
  "- Branch: $branch ($($changes.Count) uncommitted file(s))"
  '- Last commits:'
  git log -5 --pretty='  - %h %s (%cr)' 2>$null
  if ($changes.Count -gt 0) {
    '- Uncommitted:'
    $changes | Select-Object -First 15 | ForEach-Object { "  $_" }
  }
}
$notes = Join-Path $root '.claude/session-context.md'
if (Test-Path -LiteralPath $notes) {
  ''
  Get-Content -LiteralPath $notes -TotalCount 40 -Encoding UTF8
}
exit 0
