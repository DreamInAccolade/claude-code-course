# protect-env-files.ps1
# Event: PreToolUse   Matcher: Read|Edit|Write|MultiEdit|NotebookEdit|Bash|PowerShell
# Blocks reading or changing secret files (.env, keys, credentials) through
# Claude's file tools and through shell commands that name them.
# Allowed on purpose: .env.example, .env.sample, .env.template, .env.dist

function Block([string]$what) {
  [Console]::Error.WriteLine("Blocked by protect-env-files hook: '$what' holds secrets. Use .env.example for structure, or ask the user for the specific non-secret value you need.")
  exit 2
}

function Test-Secret([string]$path) {
  if ([string]::IsNullOrWhiteSpace($path)) { return $false }
  $p = $path -replace '\\', '/'
  $base = ($p -split '/')[-1]
  if ($base -match '^\.env\.(example|sample|template|dist)$') { return $false }
  if ($base -match '^(\.env(\..+)?|.+\.(pem|key|p12|pfx|jks|keystore)|id_(rsa|ed25519|ecdsa)(\..+)?|credentials(\.json)?|\.npmrc|\.pypirc|\.netrc)$') { return $true }
  if ("/$p/" -match '/(secrets|\.ssh|\.aws|\.gnupg)/') { return $true }
  return $false
}

[Console]::InputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}
if ($null -eq $hook) { Block 'hook input (unreadable)' }

if ($hook.tool_name -eq 'Bash' -or $hook.tool_name -eq 'PowerShell') {
  $tokens = ([string]$hook.tool_input.command) -split '[\s"''<>|;&=()`,]+'
  foreach ($t in $tokens) { if (Test-Secret $t) { Block $t } }
  exit 0
}

$file = [string]$hook.tool_input.file_path
if (-not $file) { $file = [string]$hook.tool_input.notebook_path }
if (Test-Secret $file) { Block $file }
exit 0
