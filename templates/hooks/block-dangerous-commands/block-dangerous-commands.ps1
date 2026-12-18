# block-dangerous-commands.ps1
# Event: PreToolUse   Matcher: Bash|PowerShell
# Denies destructive shell commands before they run and tells Claude why.
# Defense in depth: keep matching "deny" rules in settings.json as well.

function Deny([string]$why) {
  @{ hookSpecificOutput = @{
      hookEventName = 'PreToolUse'
      permissionDecision = 'deny'
      permissionDecisionReason = "Blocked by block-dangerous-commands hook: $why"
  } } | ConvertTo-Json -Compress -Depth 5
  exit 0
}

[Console]::InputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}
if ($null -eq $hook) { Deny 'could not read hook input' }

$cmd = [string]$hook.tool_input.command
if ([string]::IsNullOrWhiteSpace($cmd)) { exit 0 }
$c = $cmd -replace '[\r\n]+', ' '

# -match is case-insensitive in PowerShell.
if ($c -match '(^|[;&|(\s])(sudo\s+)?rm\s+[^;&|]*(-[a-z]*r[a-z]*f|-[a-z]*f[a-z]*r|--recursive[^;&|]*--force|--force[^;&|]*--recursive)' -and
    $c -match 'rm\s[^;&|]*\s(/|/\*|~|~/|~/\*|\$HOME|\$HOME/|\$HOME/\*|\*|\.|\./|\./\*|\.\.|\.\./|/[^\s;&|]*)(\s|[;&|]|$)') {
  Deny 'recursive force delete of /, ~, ., .., * or an absolute path. Delete specific relative paths instead, or ask the user.'
}
# PowerShell equivalent: Remove-Item -Recurse -Force on a drive root, home, or wildcard.
if ($c -match '(Remove-Item|\brm\b|\bdel\b|\brd\b|\brmdir\b)[^;|]*-Recurse' -and $c -match '-Force' -and
    $c -match '(\s)([A-Za-z]:\\?\*?|\\|~|\$HOME|\$env:USERPROFILE|\*|\.|\.\.)(\s|;|$)') {
  Deny 'Remove-Item -Recurse -Force on a drive root, home, ., .. or *. Delete specific relative paths instead, or ask the user.'
}
if ($c -match 'git\s+push[^;&|]*(\s(-f|--force)(\s|$)|\s\+\S+)') { Deny 'force push rewrites shared history. Use --force-with-lease on your own branch only after asking the user.' }
if ($c -match 'git\s+reset\s+[^;&|]*--hard') { Deny 'git reset --hard discards uncommitted work. Use git stash or ask the user.' }
if ($c -match 'git\s+clean\s+[^;&|]*-[a-z]*f') { Deny 'git clean -f deletes untracked files permanently. List them with git clean -n and ask the user.' }
if ($c -match '(drop\s+(table|database|schema)|truncate\s+(table\s+)?[a-z_"]+)') { Deny 'destructive SQL (DROP/TRUNCATE). Write a migration instead and let a human run it.' }
if ($c -match 'chmod\s+(-R\s+)?0?777') { Deny 'chmod 777 makes files world-writable.' }
if ($c -match '(Format-Volume|Clear-Disk|Initialize-Disk|diskpart|mkfs)|dd\s+[^;&|]*of=/dev/') { Deny 'disk formatting or raw device writes.' }
if ($c -match '(curl|wget|iwr|Invoke-WebRequest|irm|Invoke-RestMethod)[^|;&]*\|\s*(sudo\s+)?((ba|z)?sh|iex|Invoke-Expression)') { Deny 'piping a download into a shell runs unreviewed code. Download, inspect, then run.' }
if ($c -match 'docker\s+(system|volume)\s+prune|docker\s+compose\s+down[^;&|]*(-v|--volumes)') { Deny 'this deletes Docker volumes (including local databases). Ask the user first.' }

exit 0
