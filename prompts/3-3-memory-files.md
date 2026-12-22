# Lecture 3.3: CLAUDE.local.md, user memory, imports and per-folder rules

Start `claude` in `taskflow/`.

## First, create taskflow/CLAUDE.local.md (it is git-ignored)

```markdown
# My local notes (not committed)

- My local Postgres listens on port 5433, not 5432.
- I use PowerShell: give me PowerShell commands, not bash.
```

## Prompt 1

```text
Which port does my local database use? One line.
```

## Prompt 2

```text
Read migrations/001_create_tasks.sql. Which rules apply to this file, and where do they come from?
```
