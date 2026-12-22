# Install troubleshooting sheet

The 10 install errors you are most likely to meet, each with its fix. Find your error message in the left column.

| # | What you see | Where | Jump to |
| - | - | - | - |
| 1 | `'claude' is not recognized` / `claude: command not found` | all | [PATH](#1-claude-is-not-recognized--command-not-found) |
| 2 | `The token '&&' is not a valid statement separator` | Windows | [Wrong shell](#2-3-wrong-install-command-on-windows) |
| 3 | `'irm' is not recognized as an internal or external command` | Windows | [Wrong shell](#2-3-wrong-install-command-on-windows) |
| 4 | `syntax error near unexpected token '<'` or HTML in the output | all | [HTML instead of a script](#4-the-install-script-returns-html) |
| 5 | `running scripts is disabled on this system` | Windows, npm | [Execution policy](#5-running-scripts-is-disabled-on-this-system) |
| 6 | `The process cannot access the file` | Windows | [Locked download](#6-the-process-cannot-access-the-file) |
| 7 | Running `claude` opens the Desktop app | Windows | [Desktop override](#7-claude-opens-the-desktop-app) |
| 8 | `Killed` during install (exit code 137) | Linux | [Low memory](#8-killed-during-install-on-linux) |
| 9 | `cannot execute binary file: Exec format error` | WSL 1 | [WSL 1](#9-exec-format-error-on-wsl-1) |
| 10 | No browser opens at login, or a `localhost` error after sign-in | WSL 2, SSH | [Login](#10-login-does-not-open-a-browser) |

When in doubt, start with:

```bash
claude doctor
```

It checks your installation without starting a session and prints a fix next to each warning.

---

## 1. `claude` is not recognized / command not found

The install worked, but the folder that holds `claude` is not in your PATH. The installer tells you so under **Setup notes**; it does not change PATH for you.

**Windows PowerShell**

```powershell
# 1. Is the program there? Expect: True
Test-Path "$env:USERPROFILE\.local\bin\claude.exe"

# 2. Add its folder to your user PATH (permanent, do it once)
$currentPath = [Environment]::GetEnvironmentVariable('PATH', 'User')
[Environment]::SetEnvironmentVariable('PATH', ("$currentPath;$env:USERPROFILE\.local\bin" -replace ';+', ';').TrimStart(';'), 'User')
```

Then open a **new** terminal and run `claude --version`.

**Linux and WSL (Bash)**

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

**macOS (Zsh)**

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

Still not found?

- A terminal that was already open keeps its old PATH. Open a new one.
- A terminal inside an editor (VS Code, IntelliJ) takes its PATH from the editor. Quit and reopen the editor.

## 2-3. Wrong install command on Windows

Windows has two shells, and each has its own install command. Look at your prompt: `PS C:\>` is PowerShell, `C:\>` without `PS` is CMD.

| You see | You are in | Use |
| - | - | - |
| `The token '&&' is not a valid statement separator` | PowerShell | the PowerShell command |
| `'irm' is not recognized` | CMD | the CMD command |

**PowerShell**

```powershell
irm https://claude.ai/install.ps1 | iex
```

**CMD**

```batch
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```

## 4. The install script returns HTML

The command downloaded a web page or an error instead of the install script. A bare `curl: (22) ... 403` has the same cause.

- If the output says "App unavailable in region", Claude Code is not available in your country.
- Otherwise it is often temporary: wait a few minutes and run the same command again.
- On a company network, ask whether a proxy or firewall blocks `claude.ai` and `downloads.claude.ai`.
- Or use another install method (these do not update themselves by default): `winget install Anthropic.ClaudeCode` on Windows, `brew install --cask claude-code` on macOS.

## 5. `running scripts is disabled on this system`

This appears when you install or run Claude Code **through npm** on Windows. PowerShell's execution policy blocks the `.ps1` launchers that npm creates. Pick one:

- Use the native installer instead of npm (recommended): `irm https://claude.ai/install.ps1 | iex`
- Allow locally created scripts for your user:

  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```

- Call the `.cmd` launcher: `claude.cmd` instead of `claude`.

## 6. `The process cannot access the file`

A previous install attempt is still running, or antivirus is scanning the download. Close other PowerShell windows that run the installer, wait a moment, then:

```powershell
Remove-Item -Recurse -Force "$env:USERPROFILE\.claude\downloads"
irm https://claude.ai/install.ps1 | iex
```

## 7. `claude` opens the Desktop app

An old version of Claude Desktop registered its own `Claude.exe` ahead of the CLI in PATH. Update Claude Desktop to the latest version.

## 8. `Killed` during install on Linux

The system ran out of memory; this is common on small cloud servers. Installing needs roughly 512 MB of free memory. Free some memory or add swap space, then run the installer again.

## 9. `Exec format error` on WSL 1

You are on WSL 1. Convert the distribution to WSL 2 from PowerShell:

```powershell
wsl --set-version <DistroName> 2
```

Find the name with `wsl -l -v`.

## 10. Login does not open a browser

In WSL 2, over SSH or in a container, the browser may not open, or it may show a `localhost` connection error after you sign in.

1. At the login prompt, press `c` to copy the login URL.
2. Open that URL in a browser on your own machine and sign in. The page shows a code.
3. Paste the code into the terminal at `Paste code here`.

If pasting does nothing, run `claude auth login` and paste the code there.

---

Source: the official Claude Code documentation, "Troubleshoot installation and login".
