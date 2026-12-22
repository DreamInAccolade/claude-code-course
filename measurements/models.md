# Measured: Opus, Sonnet and Haiku on three real tasks

Lecture 4.4. Run on 19 December 2026 with Claude Code 2.1.346, in headless mode, at the default effort level.

## Method

- Project: TaskFlow at tag `01-start`. No CLAUDE.md.
- Three models: `opus` (Opus 5.5), `sonnet` (Sonnet 5.5), `haiku` (Haiku 5.5).
- Three tasks, two runs each: 18 runs. Each run starts from a fresh clone.
- Each run is one `claude -p --model <alias>` call with `--output-format json`, which reports time, cost and turns.
- User settings, plugins and MCP servers were excluded (`--setting-sources project,local --strict-mcp-config`).
- Every result was checked by a script: `npm test`, `npm run lint`, `npm run typecheck`, and for the two features a hidden acceptance test that Claude never saw.

## The tasks

| Task | Prompt (short) |
| - | - |
| Bug | Two tests fail. Find the cause and fix it in the code, not in the tests. |
| Assignee | Add an optional `assignee` field: create, update, store, filter, tests. |
| Pagination | Add `limit` and `offset` to `GET /tasks`, new response shape, update the tests. |

The full prompts are in [prompts/4-4-model-tasks.md](../prompts/4-4-model-tasks.md).

## Results

### Is the code correct? (18 runs)

| | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 |
| - | - | - | - |
| Tests, lint and typecheck pass | 6 / 6 | 6 / 6 | 6 / 6 |
| Hidden acceptance test passes (features) | 4 / 4 | 4 / 4 | 4 / 4 |

### Average time per run

| Task | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 |
| - | - | - | - |
| Bug | 68 s | 35 s | 59 s |
| Assignee | 170 s | 83 s | 115 s |
| Pagination | 191 s | 80 s | 138 s |
| All tasks | 143 s | 66 s | 104 s |

### Average cost per run (API list price, as reported by Claude Code)

| Task | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 |
| - | - | - | - |
| Bug | $0.01 | $0.07 | $0.19 |
| Assignee | $0.02 | $0.19 | $0.46 |
| Pagination | $0.02 | $0.13 | $0.58 |
| All tasks | $0.02 | $0.13 | $0.41 |

## What it shows, and what it does not

- On small, well-specified tasks in a tidy project, all three models produced correct code.
- Sonnet was the fastest. Haiku was the cheapest and the slowest. Opus cost about three times Sonnet.
- Two runs per cell is a small sample: read the order of magnitude, not the decimals.
- It says nothing about large codebases, vague requests or long sessions,
  where a stronger model is expected to matter more.
- On a subscription you do not pay per run, but a more expensive model uses your usage limit faster.
