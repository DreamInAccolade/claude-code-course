# Lecture 2.1: Install Claude Code on Windows

Open PowerShell (the prompt starts with `PS`).

## Install (PowerShell)

```powershell
irm https://claude.ai/install.ps1 | iex
```

## Install (Command Prompt, not PowerShell)

```bat
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```

## If the installer says the folder is not in your PATH (the same three lines as in `checklists/install-troubleshooting.md`)

```powershell
Test-Path "$env:USERPROFILE\.local\bin\claude.exe"
$currentPath = [Environment]::GetEnvironmentVariable('PATH', 'User')
[Environment]::SetEnvironmentVariable('PATH', ("$currentPath;$env:USERPROFILE\.local\bin" -replace ';+', ';').TrimStart(';'), 'User')
```

## Then open a new terminal and check

```powershell
claude --version
```
