# Which model and which effort, per task

Section 4 of the course. Based on the measurements of lecture 4.4 ([measurements/models.md](../measurements/models.md)) and on the Claude Code documentation (code.claude.com/docs, model configuration), December 2026.

## What the measurements showed

On three small, well-specified TaskFlow tasks (a bug, a new field, pagination), 18 runs:

| | Haiku 5.5 | Sonnet 5.5 | Opus 5.5 |
| - | - | - | - |
| Correct code (tests, lint, typecheck, hidden test) | 6 / 6 | 6 / 6 | 6 / 6 |
| Average time per run | 143 s | 66 s | 104 s |
| Average cost per run (API list price) | $0.02 | $0.13 | $0.41 |

Measured on Opus 5.5 and Sonnet 5.5. Today the `opus` and `sonnet` aliases point to Opus 5.6 and Sonnet 5.6, at the same list prices.

Small sample, tidy project. On a large codebase or a vague request, a stronger model is expected to matter more.

## Pick a model per task

| Task | Start with | Why |
| - | - | - |
| Design, architecture, a plan for a large change | Opus | Complex, multi-step reasoning is where it pays off |
| A hard or unclear bug, competing hypotheses | Opus | Fewer wrong turns on vague problems |
| Reviewing a large diff or an unknown codebase | Opus | It has to keep many files and rules in mind |
| A well-scoped feature with clear tests | Sonnet | Same result as Opus in the measurements, about a third of the cost, and faster |
| A small, clear bug fix | Sonnet | Fastest in the measurements |
| Writing tests, docs or release notes from clear input | Sonnet | Routine work, well specified |
| Simple searches, summaries, formatting, a subagent's narrow job | Haiku | Cheapest; good enough when the task is simple and checked |
| Scripts and CI jobs that run often (`claude -p`) | Sonnet or Haiku, set with `--model` | The cost repeats on every run |

## Effort

The effort level sets how much the model thinks before it answers. More effort is slower and uses more tokens.

| Effort | Use it for |
| - | - |
| low | Quick questions, small edits, simple subagent tasks |
| medium (the default) | Most everyday work |
| high | Hard bugs, design decisions, large reviews |
| xhigh, max | The hardest problems, when high is not enough: slowest and most expensive |

## How to switch

- In a session: `/model` to change the model, `/effort` (or `/effort high`) to change the effort level.
- At start: `claude --model sonnet` (or `opus`, `haiku`).
- In a script: `claude -p --model haiku "..."`.
- For a subagent: the `model` field in its file, for example `model: haiku`.

## Three rules

1. Start with the default. Switch down when the task is clear and checked by tests.
2. Switch up when Claude goes in circles, not after the first try.
3. On a subscription you don't pay per run, but an expensive model uses your usage limit faster. Check `/usage`.
