# stop-until-tests-pass.ps1
# Event: Stop
# When Claude tries to finish a turn that changed files, run the test suite.
# If it fails, block the stop and hand Claude the failing output.
# Loop safety: exits early when stop_hook_active is true, skips turns that
# changed nothing, and Claude Code caps consecutive Stop blocks (8 by default).
# Config (env var): CLAUDE_STOP_TEST_CMD (default: npm test --silent)

[Console]::InputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}
if ($null -eq $hook) { exit 0 }               # unreadable input: never trap Claude
if ($hook.stop_hook_active -eq $true) { exit 0 }

$root = if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } elseif ($hook.cwd) { [string]$hook.cwd } else { '.' }
Set-Location -LiteralPath $root

# Nothing changed in this repo: nothing to test.
$inRepo = git rev-parse --is-inside-work-tree 2>$null
if ($LASTEXITCODE -eq 0 -and $inRepo -eq 'true') {
  $changes = git status --porcelain 2>$null
  if (-not $changes) { exit 0 }
}

$testCmd = if ($env:CLAUDE_STOP_TEST_CMD) { $env:CLAUDE_STOP_TEST_CMD } else { 'npm test --silent' }
# cmd.exe runs npm.cmd and friends and gives a reliable exit code.
$out = cmd.exe /d /c "$testCmd 2>&1"
$code = $LASTEXITCODE
if ($code -eq 0) { exit 0 }

$tail = ($out | Select-Object -Last 40) -join "`n"
$reason = "Tests fail (``$testCmd`` exited $code). Fix the failures, or explain to the user why they cannot be fixed now, before finishing. Last output:`n$tail"
@{ decision = 'block'; reason = $reason } | ConvertTo-Json -Compress
exit 0
