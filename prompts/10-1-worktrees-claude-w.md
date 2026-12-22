# Lecture 10.1: Two features at once with claude -w

Two terminals, both at the root of the repository. A new worktree starts from the remote default branch, not from your unpushed commits: push first, or set `worktree.baseRef` to `head` in your settings (lecture 9.4).

## Terminal 1

```bash
claude -w due-soon
```

## Prompt in terminal 1

```text
In taskflow/, add a dueSoon=true filter to GET /tasks: tasks due in the next 3 days, with tests. Run npm ci first. No commit.
```

## Terminal 2

```bash
claude -w sort-due
```

## Prompt in terminal 2

```text
In taskflow/, add sort=dueDate to GET /tasks: earliest first, tasks without a due date last, with tests. Run npm ci first. No commit.
```

## After /exit in both

```bash
git worktree list
```
