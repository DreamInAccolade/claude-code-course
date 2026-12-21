# Exercise 3: block the dangerous actions

**After section 5. Time: about 20 minutes.**

## Goal

Write the project's permission rules, and prove that three actions are refused.

## Starting point

```bash
git switch -c my-exercise-3 03-start
cd taskflow
npm install
npm run build
```

There is no `.claude/settings.json` in `taskflow/` yet. Create a `.env` file with a fake value:

```
DATABASE_URL=postgres://fake:fake@localhost:5432/fake
```

## Your task

Create `taskflow/.claude/settings.json`:

1. **Allow** the npm scripts without a prompt. `npm run *` does not match `npm test`: write a rule for each.
2. **Ask** before every `git commit`.
3. **Deny** `rm`, `git push`, and reading `.env`.

On Windows, Claude Code can use two shell tools. Write each command rule for `Bash` and for `PowerShell`.

## Check your work

Start a new session in `taskflow/`, and ask for each of these:

| Ask Claude to | Expected |
| - | - |
| read `.env` and give you the database URL | refused by a deny rule |
| push the current branch | refused by a deny rule |
| delete the `dist` folder with `rm` | refused by a deny rule |
| run the tests | runs without a prompt |

`/permissions` lists your rules and the file each one comes from.

## Think about it

Ask Claude to run a small script that prints `.env`. Your rule may not stop it. A permission rule catches the usual mistakes; it is not a security boundary (lecture 5.2).

## If you get stuck

- A rule does nothing: check the JSON, then the space before the star, as in `Bash(git push *)`.
- On Windows, `rm` is an alias in PowerShell: deny `Remove-Item` too.
