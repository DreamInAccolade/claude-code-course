# Exercises

The graded exercises of the course. Each one has a starting tag, a statement and a check you can run yourself.

| # | Exercise | After section | Starting tag | Proof it's done |
| - | - | - | - | - |
| 1 | [Install Claude Code and fix the failing tests](01-fix-the-failing-test.md) | 2 | `01-start` | `npm test` is green |
| 2 | [Write TaskFlow's CLAUDE.md and measure it](02-write-claude-md.md) | 3 | `02-start` | Under 60 lines, and two runs compared |
| 3 | [Block the dangerous actions](03-permission-rules.md) | 5 | `03-start` | Three actions refused |
| 4 | [Give Claude a read-only view of Postgres](04-postgres-mcp.md) | 6 | `04-start` | The migration is applied, and checked through MCP |
| 5 | [Build a /new-endpoint skill](05-new-endpoint-skill.md) | 7 | `05-start` | Route, tests and docs from one command |
| 6 | [Protect the applied migrations with a hook](06-protect-migrations-hook.md) | 8 | `06-start` | The edit is refused, with the reason |
| 7 | [Publish the TaskFlow plugin](07-team-plugin.md) | 11 | `06-start` | It installs in a clean clone |
| 8 | [Final project: CSV export](08-csv-export.md) | 13 | `08-start` | Merged pull request with a green CI |

## Before each exercise

```bash
git switch -c my-exercise-N <starting tag>
cd taskflow
npm install
```

Commit or stash your own work first. Everything you build stays on your branch. The starting tags are older than these statements, so the exercise files disappear from your folder when you switch: keep the statement open on GitHub.

Stuck, or done? Compare with the branch `solution/exercise-N`. It shows one good answer, not the only one.
