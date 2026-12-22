# Single agent, subagents, parallel sessions, Agent Teams or a scripted workflow?

Sections 9 to 12 of the course. Based on the lectures, the measurement of lecture 10.3 ([measurements/agent-team-vs-one.md](../measurements/agent-team-vs-one.md)) and the Claude Code documentation (code.claude.com/docs), December 2026.

## The grid

| Your situation | Use | Why | Course |
| - | - | - | - |
| One task, with back and forth with you | **One session** | Cheapest, fastest, keeps the whole context | 2 to 8 |
| A quick, targeted change | **One session** | A subagent would have to rediscover the context | 9.1 |
| Noisy work: long searches, logs, test output | **A subagent** | It fills its own context and returns only a summary | 9.1, 9.2 |
| A job that needs limited tools (read-only review, tests only) | **A custom subagent** | Its tools and model are fixed in its file | 9.3 |
| Several independent jobs at the same time, in the same session | **Background subagents**, with `isolation: worktree` when they edit files | They run in parallel without mixing their edits | 9.4 |
| Research, then implementation, then review | **A chain of subagents** | Each step gets a clean context and the right tools | 9.5 |
| Two features at once, each followed by you | **Parallel sessions with `claude -w`** | One worktree and one branch per session | 10.1 |
| A review or a hard bug where several points of view really help | **An Agent Team** (experimental) | Teammates share findings and challenge each other | 10.2 |
| The same task on every pull request, ticket or release | **A scripted workflow**: `claude -p` in a script, or GitHub Actions | Runs without you, the same way every time | 12.1, 12.2 |

## The cost, measured

On the same review of TaskFlow (lecture 10.3): the team took about 4 min 30 s and about 3 million input tokens; one agent took 55 s and about 320,000. The team found two extra points, and missed one that the single agent found. One run each: an example, not a rule.

## Before you choose

- Subagents, teammates and parallel sessions all count toward the same usage limits as you.
- A subagent does not see your conversation: give it a brief that stands on its own.
- Agent Teams are experimental and off by default: turn them on with `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`.
- A new worktree has no dependencies installed: install them first.
- Start with one session. Delegate when your context fills with noise, and scale out only when you have measured that it helps.
