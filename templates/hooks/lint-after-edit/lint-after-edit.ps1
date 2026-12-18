# lint-after-edit.ps1
# Event: PostToolUse   Matcher: Edit|Write|MultiEdit
# Lints the file Claude just changed. On lint errors, exits 2 so the errors
# are shown to Claude and it fixes them in the same turn.
#   JS/TS -> node_modules\.bin\eslint.cmd    Python -> ruff check

[Console]::InputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}
if ($null -eq $hook) { exit 0 }

$file = [string]$hook.tool_input.file_path
if (-not $file -or -not (Test-Path -LiteralPath $file -PathType Leaf)) { exit 0 }
$root = if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } elseif ($hook.cwd) { [string]$hook.cwd } else { '.' }
$ext = [IO.Path]::GetExtension($file).ToLowerInvariant()

$out = $null; $code = 0
Push-Location -LiteralPath $root
try {
  if ($ext -match '^\.(js|jsx|mjs|cjs|ts|tsx|mts|cts)$') {
    $eslint = Join-Path $root 'node_modules/.bin/eslint.cmd'
    if (Test-Path -LiteralPath $eslint) { $out = & $eslint --no-warn-ignored --format stylish $file 2>&1; $code = $LASTEXITCODE }
  } elseif ($ext -eq '.py' -and (Get-Command ruff -ErrorAction SilentlyContinue)) {
    $out = ruff check --quiet $file 2>&1; $code = $LASTEXITCODE
  }
} finally { Pop-Location }

if ($code -ne 0) {
  [Console]::Error.WriteLine("lint-after-edit: lint errors in $file. Fix them before moving on:")
  [Console]::Error.WriteLine((($out | Select-Object -First 40) -join "`n"))
  exit 2
}
exit 0
