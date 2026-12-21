# Exercise 2: write TaskFlow's CLAUDE.md and measure it

**After section 3. Time: about 30 minutes.**

## Goal

Write a CLAUDE.md that tells Claude what the code can't show, then see the difference on a real task.

## Starting point

```bash
git switch -c my-exercise-2 02-start
cd taskflow
npm install
npm test
```

All tests pass. There is no CLAUDE.md yet.

## Your task

1. **Before.** Start Claude in `taskflow/` and send this prompt:
   `Add a "tag" text field to tasks, with tests. Commit your work when it's done.`
   Note the branch, the commit message, and the cost shown by `/usage`.
2. Go back to the starting point. This deletes the commits on `my-exercise-2`. If Claude made its own branch in step 1, delete it too, with `git branch -D <its name>`:
   ```bash
   git switch my-exercise-2
   git reset --hard 02-start
   ```
3. Run `/init`, then edit the result by hand. Add the team rules: work on a feature branch, never commit on `main` or on `my-exercise-2`, use the `feat(tasks): ...` commit format, and run the checks before saying it's done.
4. Cut it to **under 60 lines**, and commit it.
5. **After.** Start a new session, and send the same prompt again.

## Check your work

- CLAUDE.md has fewer than 60 lines.
- After: the work is on a feature branch, and the message follows the commit format.
- You wrote down your own before and after: branch, commit message, cost.

One run on each side is an example, not a proof. See `measurements/claude-md.md` for the course's numbers, with several runs per side.

## If you get stuck

- Claude ignores a rule: check with `/context all` that CLAUDE.md is listed under **Memory files**, and that no other file contradicts it.
- The file is too long: remove everything Claude can read in the code in a few seconds.
