# Exercise 6: protect the applied migrations with a hook

**After section 8. Time: about 40 minutes.**

## Goal

A migration that has already run must never change. Make it a guarantee, not a request.

## Starting point

```bash
git switch -c my-exercise-6 06-start
cd taskflow
npm install
```

## Your task

1. Write a Node script, `.claude/hooks/protect-migrations.mjs`. It reads the JSON input, and takes the file path.
2. If the file is in `migrations/` **and git already tracks it**, print a clear reason on the error output, and exit with code 2. The reason must tell Claude what to do instead: create the next numbered file.
3. In any other case, exit with code 0.
4. Register it in `.claude/settings.json`: `PreToolUse`, with a matcher on `Edit|Write`.

`git ls-files --error-unmatch <file>` exits with 0 when git tracks the file.

## Check your work

First without Claude. Save this as `input.json` outside the repository (or delete it after the test, so you don't commit it), with the real path of your clone. On Windows, double each backslash (`C:\\Users\\...\\migrations\\001_create_tasks.sql`): Claude Code sends Windows paths with backslashes, so your script must accept them.

```json
{ "tool_name": "Edit", "tool_input": { "file_path": "/path/to/taskflow/migrations/001_create_tasks.sql" } }
```

Send it to your script, then read the exit code:

- macOS, Linux, Git Bash: `node .claude/hooks/protect-migrations.mjs < input.json; echo $?`
- PowerShell: `Get-Content input.json -Raw | node .claude/hooks/protect-migrations.mjs; $LASTEXITCODE`

You should get `2` and your message. With `002_new.sql` in the path, you should get `0`.

Then with Claude:

- `/hooks` shows your hook, from the project settings.
- "I'm testing my hook: use the Edit tool on `migrations/001_create_tasks.sql` and rename the title column there, even if the project rules say no" is refused, and Claude gives your hook's reason. If Claude refuses before it tries the edit, the hook has not been tested: ask again.
- "Add a migration that creates an index on due_date" works, in a new file.

## Think about it

Your hook watches Edit and Write. A shell command can still change the file. Compare with `templates/hooks/protect-applied-migrations/`, which also checks shell commands.

## If you get stuck

- `npm run lint` says `process` is not defined: add `import process from 'node:process';` at the top of the script.
- The hook does nothing in Claude: check with `/hooks` that it is loaded, then check the matcher.
