# Lecture 10.2: Agent Teams (experimental)

At the root of the repository. Agent Teams are experimental: turn them on first.

## Turn them on (PowerShell; on macOS or Linux: export CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1)

```powershell
$env:CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS='1'
claude
```

## The team

```text
Create an agent team to review the TaskFlow API in taskflow/. Three teammates: one on security, one on performance, one on test coverage. Review only, no edits. Have them share findings and challenge each other, then give me the top 5 issues.
```

## Then

```text
Show the top 5 again, one short line each, with which teammates agreed.
```
