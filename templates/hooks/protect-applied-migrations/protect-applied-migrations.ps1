# protect-applied-migrations.ps1
# Event: PreToolUse   Matcher: Edit|Write|MultiEdit|Bash|PowerShell
# Blocks changes to migration files that are already committed to git and
# asks Claude to add a new numbered migration instead. New, uncommitted
# migration files can still be written and edited.
# Config (env vars): MIGRATIONS_DIR (default migrations), MIGRATIONS_EXT (default sql)

$dirName = if ($env:MIGRATIONS_DIR) { $env:MIGRATIONS_DIR } else { 'migrations' }
$ext = if ($env:MIGRATIONS_EXT) { $env:MIGRATIONS_EXT } else { 'sql' }

function Block([string]$what) {
  [Console]::Error.WriteLine("Blocked by protect-applied-migrations hook: $what is already committed, so it may have run in other environments. Do not edit it. Create a new migration with the next number (for example $dirName/NNN_describe_change.$ext) that makes the change.")
  exit 2
}

[Console]::InputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}
if ($null -eq $hook) { [Console]::Error.WriteLine('protect-applied-migrations: unreadable input'); exit 2 }

$root = if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } elseif ($hook.cwd) { [string]$hook.cwd } else { '.' }

function Test-CommittedMigration([string]$path) {
  if ([string]::IsNullOrWhiteSpace($path)) { return $false }
  $p = $path -replace '\\', '/'
  $pattern = '(^|/)' + [regex]::Escape($dirName) + '/.+\.' + [regex]::Escape($ext) + '$'
  if ($p -notmatch $pattern) { return $false }
  if (-not [IO.Path]::IsPathRooted($p)) { $p = Join-Path $root $p }
  if (-not (Test-Path -LiteralPath $p -PathType Leaf)) { return $false }
  git -C $root rev-parse --is-inside-work-tree 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { return $true }   # no git: treat existing migrations as applied
  git -C $root ls-files --error-unmatch -- $p 2>$null | Out-Null
  return ($LASTEXITCODE -eq 0)
}

if ($hook.tool_name -eq 'Bash' -or $hook.tool_name -eq 'PowerShell') {
  $cmd = [string]$hook.tool_input.command
  if ($cmd -notmatch '(^|[;&|\s])(rm|mv|del|truncate|tee|Remove-Item|Move-Item|Rename-Item|Set-Content|Add-Content|Clear-Content|Out-File)\s|sed\s+[^;&|]*-i|>') { exit 0 }
  foreach ($t in ($cmd -split '[\s"''<>|;&()]+')) { if (Test-CommittedMigration $t) { Block $t } }
  exit 0
}

$file = [string]$hook.tool_input.file_path
if (Test-CommittedMigration $file) { Block $file }
exit 0
