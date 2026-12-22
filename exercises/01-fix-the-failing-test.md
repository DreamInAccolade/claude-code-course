# Exercise 1: install Claude Code and fix the failing tests

**After section 2. Time: about 15 minutes.**

## Goal

Run your first real session: let Claude Code find a bug in TaskFlow, prove it, and fix it.

## Starting point

```bash
git switch -c my-exercise-1 01-start
cd taskflow
npm install
npm test
```

You should see 13 tests: 11 pass and 2 fail. The 2 failures are on purpose.

## Your task

1. Start Claude Code in the `taskflow/` folder.
2. Ask for an overview of the project. Do not ask for a change yet.
3. Ask Claude to run the tests, then to fix the bug **in the code, not in the tests**.
4. Ask Claude to create a branch and commit the fix.

You may reuse the prompts of lecture 2.5 (`prompts/2-5-first-session.md`, open it on GitHub: the tag is older than the prompts folder), or write your own. The fix is the commit tagged `02-start`, also on the branch `solution/exercise-1`.

## Check your work

```bash
npm test
```

- All 13 tests pass.
- `git diff 01-start --stat` shows a change under `src/` only. Nothing under `test/` changed.
- The fix is committed on a branch that is not `main`.

## If you get stuck

- `claude` is not found: see `checklists/install-troubleshooting.md`.
- Claude edited a test to make it pass: say so, ask it to revert the test and fix the code instead.
