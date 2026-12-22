---
name: review-pr
description: Review the changes on the current branch before a pull request.
  Use when the user asks for a review, or says the work is ready.
argument-hint: [base-branch]
allowed-tools: Bash(git diff *), Bash(git log *), PowerShell(git diff *), PowerShell(git log *)
---

# Review the current branch

Base branch: $ARGUMENTS (use `main` if none is given).

1. Run `git diff <base>...HEAD` and read every changed file in full.
2. Check, in this order:
   - **Tests**: is every new behavior covered? Run `npm test`.
   - **Validation**: is every input checked in the route schema?
   - **Both repositories**: does it work in memory and in Postgres?
   - **Docs**: is `README.md` still true?
3. Report a table: file, line, problem, suggested fix. Most serious first.
4. Do not change any file. This skill only reviews.
