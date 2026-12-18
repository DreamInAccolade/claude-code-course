# format-after-edit.ps1
# Event: PostToolUse   Matcher: Edit|Write|MultiEdit
# Formats the file Claude just changed with the project's own formatter.
#   JS/TS/JSON/CSS/MD/YAML/HTML -> node_modules\.bin\prettier.cmd
#   Python -> ruff format (or black)   Go -> gofmt   Rust -> rustfmt
# Never blocks: formatting problems are left for lint-after-edit and CI.

[Console]::InputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}
if ($null -eq $hook) { exit 0 }

$file = [string]$hook.tool_input.file_path
if (-not $file -or -not (Test-Path -LiteralPath $file -PathType Leaf)) { exit 0 }
$root = if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } elseif ($hook.cwd) { [string]$hook.cwd } else { '.' }
$ext = [IO.Path]::GetExtension($file).ToLowerInvariant()

function Test-Cmd([string]$name) { [bool](Get-Command $name -ErrorAction SilentlyContinue) }

try {
  switch -Regex ($ext) {
    '^\.(js|jsx|mjs|cjs|ts|tsx|mts|cts|json|css|scss|md|yml|yaml|html|vue|svelte)$' {
      $prettier = Join-Path $root 'node_modules/.bin/prettier.cmd'
      if (Test-Path -LiteralPath $prettier) { & $prettier --write --ignore-unknown --log-level warn $file *> $null }
    }
    '^\.py$' {
      if (Test-Cmd 'ruff') { ruff format --quiet $file *> $null }
      elseif (Test-Cmd 'black') { black --quiet $file *> $null }
    }
    '^\.go$' { if (Test-Cmd 'gofmt') { gofmt -w $file *> $null } }
    '^\.rs$' { if (Test-Cmd 'rustfmt') { rustfmt --edition 2021 $file *> $null } }
  }
} catch {}
exit 0
