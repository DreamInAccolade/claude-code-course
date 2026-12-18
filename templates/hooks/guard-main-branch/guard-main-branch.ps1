# guard-main-branch.ps1
# Event: PreToolUse   Matcher: Edit|Write|MultiEdit|NotebookEdit|Bash|PowerShell
# On a protected branch: blocks file edits, git commit and git merge.
# On any branch: blocks git push to a protected branch.
# Config (env var): CLAUDE_PROTECTED_BRANCHES (default: "main master")

function Block([string]$why) { [Console]::Error.WriteLine("Blocked by guard-main-branch hook: $why"); exit 2 }

[Console]::InputEncoding = [Text.Encoding]::UTF8
$hook = $null
try { $hook = [Console]::In.ReadToEnd() | ConvertFrom-Json -ErrorAction Stop } catch {}
if ($null -eq $hook) { Block 'unreadable hook input.' }

$protected = if ($env:CLAUDE_PROTECTED_BRANCHES) { $env:CLAUDE_PROTECTED_BRANCHES -split '\s+' } else { @('main', 'master') }
$alt = ($protected | ForEach-Object { [regex]::Escape($_) }) -join '|'
$dir = if ($hook.cwd) { [string]$hook.cwd } elseif ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } else { '.' }

$branch = git -C $dir rev-parse --abbrev-ref HEAD 2>$null
if ($LASTEXITCODE -ne 0 -or -not $branch) { exit 0 }   # not a git repo
$onProtected = $protected -contains $branch

if ($hook.tool_name -eq 'Bash' -or $hook.tool_name -eq 'PowerShell') {
  $c = ([string]$hook.tool_input.command) -replace '[\r\n]+', ' '
  if ($c -match "git\s+push[^;&|]*[\s:]($alt)(\s|$)") {
    Block "pushing to a protected branch ($alt). Push a feature branch and open a pull request."
  }
  if ($onProtected) {
    if ($c -match 'git\s+(commit|merge|cherry-pick|rebase|am)(\s|$)') {
      Block "you are on '$branch'. Create a feature branch first: git switch -c feat/<short-name>"
    }
    if ($c -match 'git\s+push(\s+[^-;&|]\S*)?\s*($|[;&|])') {
      Block "you are on '$branch' and a bare git push would update it. Create a feature branch first."
    }
  }
  exit 0
}

if ($onProtected) { Block "you are on '$branch'. Create a feature branch before editing files: git switch -c feat/<short-name>" }
exit 0
