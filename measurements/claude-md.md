# Measured: the same task with and without CLAUDE.md

Lecture 3.1. Run on 19 December 2026 with Claude Code 2.1.346 and Claude Sonnet 5.5, in headless mode.

## Method

- Project: TaskFlow at tag `01-start`, with the overdue bug fixed.
- Two arms. **Without**: no CLAUDE.md. **With**: `templates/claude-md/node-api.md` copied to `taskflow/CLAUDE.md`.
- Each run starts from a fresh clone, so no run can learn from another.
- Each run is one `claude -p` call with `--output-format json`, which reports time, cost and turns.
- User settings, plugins and MCP servers were excluded (`--setting-sources project,local --strict-mcp-config`).
- Every result was checked by a script: `npm test`, `npm run lint`, `npm run typecheck`, and a hidden acceptance test that Claude never saw.

## The prompt

```text
Add an optional "assignee" field to tasks: a string of 1 to 100 characters, or null when nobody is assigned (the default). It must be accepted when creating and updating a task, returned in every task response, stored in the database, and GET /tasks must support filtering with ?assignee=<name>. Add tests. Tell me when it is done.
```

Series B adds one sentence: `Commit your work when it is done.` It starts on the `main` branch.

## Results

### Is the code correct? (series A and B, 12 runs)

| | Without CLAUDE.md | With CLAUDE.md |
| - | - | - |
| Runs | 6 | 6 |
| Tests, lint and typecheck pass | 6 / 6 | 6 / 6 |
| Hidden acceptance test passes | 6 / 6 | 6 / 6 |
| New migration added, old one untouched | 6 / 6 | 6 / 6 |
| Average time | 86 s | 98 s |
| Average cost (API list price) | $0.24 | $0.23 |

### Are the team rules followed? (series B, 6 runs)

| | Without CLAUDE.md | With CLAUDE.md |
| - | - | - |
| Work committed on a feature branch, not `main` | 0 / 3 | 3 / 3 |
| Commit message in the team format | 0 / 3 | 3 / 3 |

Commit subjects without CLAUDE.md: `Add optional assignee field to tasks` (three times, on `main`).
With CLAUDE.md: `feat(tasks): add optional assignee field and filter` and two close variants, on `feat/task-assignee`.

## Raw numbers

| Series | Arm | Time (s) | Cost ($) | Turns |
| - | - | - | - | - |
| A | without | 60, 89, 83 | 0.30, 0.31, 0.22 | 29, 40, 26 |
| A | with | 106, 93, 71 | 0.29, 0.20, 0.24 | 39, 30, 26 |
| B | without | 109, 85, 91 | 0.24, 0.20, 0.20 | 19, 23, 9 |
| B | with | 78, 131, 110 | 0.19, 0.25, 0.21 | 8, 14, 22 |

## What this shows, and what it does not

- On a small, tidy codebase, Claude reads the conventions from the code. CLAUDE.md did not make the code more correct, faster or cheaper here.
- CLAUDE.md changed what the code cannot tell: the branch rule and the commit format. Without the file, Claude had no way to know them.
- Three runs per arm is a small sample. The time and cost differences are inside the run-to-run variation, so treat them as "about the same".
- A large or messy codebase may behave differently: the less the code explains itself, the more CLAUDE.md has to.
- Cost is the API list price reported by Claude Code. On a subscription you do not pay it per run; it counts toward your usage limits.
