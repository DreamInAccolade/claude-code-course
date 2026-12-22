# Lecture 12.1: Headless mode: Claude in your scripts

In a terminal at the root of the repository (PowerShell shown).

## One question, one answer

```powershell
claude -p 'How many test files does TaskFlow have? Answer in one line.'
```

## Pipe data in

```powershell
git log --oneline -5 | claude -p 'Write release notes from these commits: 3 short bullets.'
```

## JSON output

```powershell
$r = claude -p 'List the npm scripts of TaskFlow in one line.' --output-format json | ConvertFrom-Json
$r | Select-Object result, num_turns, duration_ms, total_cost_usd, session_id | Format-List
```

## A turn limit

```powershell
claude -p 'Add a priority field to tasks, with tests.' --max-turns 2 --output-format json | ConvertFrom-Json | Select-Object subtype, is_error, num_turns
```
