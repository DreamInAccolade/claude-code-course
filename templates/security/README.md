# Security profiles

Three `settings.json` starting points. Pick one, copy it to the location in
the table, then adjust the `allow` list to your project's commands.

| Profile | Copy to | Who it is for |
| --- | --- | --- |
| `solo.json` | `~/.claude/settings.json` (you, every project) or `.claude/settings.local.json` (you, one project) | One developer on their own machine. Few prompts, hard stops on the irreversible stuff |
| `team.json` | `.claude/settings.json`, committed | A shared repo. Same guard rails for everyone, more things go through `ask` |
| `enterprise.json` | `managed-settings.json` in the system directory (below), or the claude.ai admin console | Organization policy that users and repos cannot override |

Managed settings file locations:

- macOS: `/Library/Application Support/ClaudeCode/managed-settings.json`
- Linux and WSL: `/etc/claude-code/managed-settings.json`
- Windows: `C:\Program Files\ClaudeCode\managed-settings.json`

Several teams can each own a part of the policy as `managed-settings.d/*.json`
next to that file; they merge in alphabetical order.

## How the rules work

- Order of evaluation is **deny, then ask, then allow**. First match wins, no
  matter how specific. A `deny` applies in every mode, even `bypassPermissions`.
- `Bash(npm run *)`: the `*` matches any text, and a trailing ` *` also matches
  the bare command. Put the `*` after the subcommand (`git log *`, not `git *`).
- Compound commands are split on `&&`, `||`, `;`, `|`: every part must be
  allowed, and a deny matches if any part matches.
- `Read(...)` deny rules also block `Edit`/`Write` on the same path and apply
  to `cat`, `head`, `sed` and similar commands. Bare names such as `.env`
  match at any depth. `Read(!.env.example)` carves the example file back out.
- Path anchors: `//abs/path` is absolute, `~/path` is your home, `/path` is
  relative to the settings file's project, `path` is relative to the cwd.

## What each profile decides

| Setting | solo | team | enterprise |
| --- | --- | --- | --- |
| `defaultMode` | `acceptEdits`: edits without prompts | `default`: prompt on first use | `default`, plus `disableBypassPermissionsMode` and `disableAutoMode` |
| Secrets (`.env*`, keys, `secrets/`, `~/.ssh`, `~/.aws`) | deny | deny | deny |
| `rm -rf`, `sudo`, force push, push to `main`, `reset --hard` | deny | deny | deny |
| `git push`, `npm install`, Docker | ask | ask | ask |
| Changes to CI workflows, `package.json`, Claude settings | - | ask | ask (workflows) |
| Sandbox | on, sandboxed commands run without prompts | on, normal prompts, no reads of credential dirs | on, no unsandboxed retries, domains locked to the managed list |
| Lock-downs | - | - | `allowManagedPermissionRulesOnly`, `allowManagedMcpServersOnly` + allowlist, `strictKnownMarketplaces`, `forceLoginMethod` |

## Limits you should know

- **Bash rules match text, not programs.** `Bash(rm -rf *)` stops `rm -rf x`
  but not `/bin/rm -rf x` or `bash -c "rm -rf x"`. Read deny rules do not stop
  a Node or Python script that opens `.env` itself. That is why the profiles
  turn on the **sandbox**: it enforces file and network limits at OS level for
  every subprocess. Use the hooks in `templates/hooks/` for extra checks.
- **The sandbox runs on macOS, Linux and WSL2.** On Linux/WSL2 install
  `bubblewrap` and `socat`. On native Windows it is not available: without
  `failIfUnavailable`, commands run unsandboxed, so Windows users rely on the
  permission rules and hooks. Enterprise: read the docs' Windows rollout
  options before deploying `allowUnsandboxedCommands: false` to Windows machines.
- **`allowManagedPermissionRulesOnly: true`** ignores every `allow`/`ask`/`deny`
  rule outside managed settings (and `allowed-tools` in repo skills). Put all
  rules your developers need into the managed file, or drop this key.
- **Project `allow` rules need workspace trust.** Claude Code applies a
  repo's `.claude/settings.json` allow rules only after you accept the trust
  dialog for that folder.
- `bypassPermissions` and `auto` as `defaultMode` are ignored in project and
  local settings; they only work from `~/.claude/settings.json`.

Check what is in effect: run `/permissions` and `/status` in a session.
