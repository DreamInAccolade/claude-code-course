---
name: review-pr
description: Review a pull request or the current branch's changes for bugs, security problems, missing tests and violations of this project's conventions, and report findings by severity with file and line. Use when the user asks to review a PR, review "my changes" or a branch, or check code before merging.
argument-hint: "[pr-number]"
arguments: [pr]
allowed-tools: Read Grep Glob Bash(git diff *) Bash(git log *) Bash(git status *) Bash(git branch *) Bash(gh pr view *) Bash(gh pr diff *) Bash(gh pr checks *)
---

# Review a pull request

Current branch: !`git branch --show-current`

## 1. Get the change

- PR number: "$pr" (empty means no PR). With a number, run `gh pr view <n>` and `gh pr diff <n>`.
- Otherwise review the current branch: `git diff origin/main...HEAD` (use the
  repo's default branch if it is not `main`) plus `git diff` for uncommitted work.
- Read the PR description or commit messages: review against what the change
  claims to do.

## 2. Read beyond the diff

For each changed file, open enough of the surrounding code to judge the change:
callers of changed functions, the tests for the changed module, and the
CLAUDE.md rules for that area. A diff alone hides most real bugs.

## 3. Check, in this order

Use [checklist.md](checklist.md) for the full list. Focus on what can break
production; skip style nits that a formatter or linter would catch.

1. Correctness: logic errors, edge cases (empty, null, large, concurrent), error paths
2. Security: input validation, authz on every new route, injection, secrets in code or logs
3. Data: migrations safe on existing data, no edits to applied migrations, transactions
4. Tests: changed behaviour has a test that would fail without the change
5. Contracts: API responses, status codes and types stay backward compatible

## 4. Report

```
## Review: <PR title or branch>
Verdict: approve | approve with nits | request changes

### Blocking
- path/to/file.ts:42 - what is wrong, why it matters, suggested fix

### Should fix
- ...

### Nits (optional)
- ...

### What is good
- one or two specific points
```

Rules: every finding has a file:line and a concrete fix. Say "no blocking
issues" rather than inventing some. Do not edit files or post comments unless
the user asks.
