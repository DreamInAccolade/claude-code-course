# Measured: one agent vs an agent team, on the same review

Lecture 10.3. Run on 21 December 2026, on TaskFlow, with the same model for both.

## Method

- Same project, same model, same request: a review for security, performance and test coverage, review only, top 5 issues.
- The team: one lead and three teammates (security, performance, coverage), asked to share findings and challenge each other. The prompt is in [prompts/10-2-agent-teams.md](../prompts/10-2-agent-teams.md).
- One agent: a single session, no team. The prompt is in [prompts/10-3-one-agent-vs-team.md](../prompts/10-3-one-agent-vs-team.md).
- Time and tokens come from the session logs of every agent involved.

## Results

| | Team of 3 | One agent | Ratio |
| - | -: | -: | -: |
| Time | about 4 min 30 s | 55 s | about 5x |
| Tokens in (mostly cache reads) | about 3 million | about 320,000 | about 9x |
| Tokens out | about 39,000 | about 4,000 | about 10x |

## Findings

- Same in both top 5: the date bug, the full table load, the untested Postgres code, and the database crash.
- Only the team: an empty update is accepted; and, from one teammate's reply to another, the date bug gets worse each time a task is updated.
- Only the single agent: no login and no rate limit.

## What it shows, and what it doesn't

- On a small codebase, one agent found most of it for about a tenth of the tokens.
- A team pays off when debate finds more: a hard bug, competing hypotheses, or a large review where every angle counts.
- This is one run each. Treat it as an example, and measure on your own code.
