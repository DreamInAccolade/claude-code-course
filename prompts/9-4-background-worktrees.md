# Lecture 9.4: Background agents and worktrees

Start `claude` in `taskflow/`. In the video the first try fails, because worktrees start from the remote's main branch. With this public repository you won't hit that error, and the fix, `worktree.baseRef` set to `head`, is already in `taskflow/.claude/settings.json`.

## Two agents at once

```text
Run two test-writer agents in parallel: one for src/domain/task.ts, one for src/routes/health.routes.ts.
```

## See the worktrees

```text
!git worktree list
```

## Then

```text
Where are the two new test files now? Answer in two lines.
```
