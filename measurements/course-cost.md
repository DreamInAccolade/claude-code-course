# What Claude Code cost to make this course

Lecture 1.2. Measured on 21 December 2026.

## Method

- Claude Code writes a local log (a JSONL transcript) of every session. Every demo, test run, measurement and retake of this course ran in sessions on the course projects, so their logs hold every API call.
- A script added up the tokens of each call, per model: input, output, cache writes (5-minute and 1-hour) and cache reads. Each call is counted once.
- The total is priced at the official API list prices of December 2026 (platform.claude.com/docs/en/about-claude/pricing).
- The GitHub Actions demo of lecture 12.2 ran on the API in GitHub, not on this PC: about $0.26 more.

## Results

| Model | API calls | Output tokens | Cache reads | Cache writes | Cost at list price |
| - | -: | -: | -: | -: | -: |
| Opus 5.5 | 250 | 181,522 | 14,158,693 | 1,657,493 | $18.46 |
| Fable 5.2 | 167 | 92,570 | 7,935,569 | 879,290 | $18.45 |
| Sonnet 5.5 | 202 | 140,126 | 7,829,603 | 615,935 | $4.40 |
| Haiku 5.5 | 69 | 59,852 | 3,606,519 | 248,303 | $0.12 |
| **Total, 82 sessions** | **688** | | | | **$41.42** |

With the GitHub Actions runs: **about $42**.

## What it shows, and what it doesn't

- It's an estimate at API prices, for my own runs. On a plan you don't pay per token: you pay the plan and work inside its limits.
- I recorded on a Max plan, so this does not tell you which share of a Pro plan the course takes.
- Most of the tokens are cache reads, which cost a small fraction of normal input: a twentieth on Opus and Sonnet, a fortieth on Fable, a tenth on Haiku. That is why a few million tokens cost a few dollars.
- Fable costs twice as much as Opus for input, output and cache writes; cache reads cost the same. On Pro, Fable needs paid credits, and you don't need it for this course.
