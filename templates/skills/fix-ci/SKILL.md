---
name: fix-ci
description: Diagnose and fix a failing CI run - read the failing job's logs, reproduce the failure locally, fix the root cause and verify with the same commands CI runs. Use when GitHub Actions or other CI checks fail on a branch or pull request, or when the user pastes a CI error log.
argument-hint: "[run-id | pr-number | pasted log]"
allowed-tools: Read Grep Glob Bash(gh run list *) Bash(gh run view *) Bash(gh pr checks *) Bash(git log *) Bash(git diff *) Bash(git status *) Bash(npm run lint *) Bash(npm run typecheck *) Bash(npm run build *) Bash(npm test *) Bash(npx vitest *)
---

# Fix CI

Input: $ARGUMENTS

## 1. Find the failure

- Log pasted or provided in the prompt (for example by a CI workflow): use it.
- PR number: `gh pr checks <n>` to find the failing check, then `gh run view <run-id> --log-failed`.
- Run id: `gh run view <run-id> --log-failed`.
- Nothing given: `gh run list --branch "$(git branch --show-current)" --limit 5`, take the latest failed run.

Read the workflow file in `.github/workflows/` to see the exact commands,
Node/Python version and env vars CI uses.

## 2. Classify before fixing

| Kind | Sign | Action |
| --- | --- | --- |
| Real failure | Fails locally with the same command | Fix the code (or the test, if the test is wrong) |
| Environment | Passes locally; version, env var, service or OS differs | Fix the workflow or config, explain why |
| Flaky | Passes on rerun, timing or ordering dependent | Fix the race or isolation; do not just retry |
| Infra | Runner, network or registry outage | Report it; change nothing |

## 3. Reproduce and fix

1. Run the failing command locally exactly as CI does (same script name and flags).
2. Find the root cause. Check `git log` and `git diff origin/main...HEAD` for
   the change that introduced it.
3. Make the smallest fix that addresses the cause.
4. Re-run the failing command, then the full gate (lint, typecheck, tests, build).

## Never

- Skip, delete or `.skip` a test, or loosen an assertion, just to go green
- Add `// @ts-ignore`, `eslint-disable` or `any` to silence an error
- Change CI to stop running a check
- Push, force-push or merge, unless the prompt explicitly allows a push to a named fix branch (the fix-CI workflow does)

## Report

- Root cause in one or two sentences, with the failing file:line
- What you changed and why it fixes the cause
- The commands you ran to verify, with results
