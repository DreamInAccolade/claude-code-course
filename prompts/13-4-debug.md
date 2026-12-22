# Lecture 13.4: Debug a real bug, start to finish

Start from the tag `lecture-13-1`, then start `claude` in `taskflow/`.

## Reproduce, find the cause, fix, prove

```text
Bug: a PATCH /tasks/:id with an unknown field returns 200 and drops the field, but CLAUDE.md says unknown fields get a 400. First reproduce it with a failing test. Then find the root cause, fix it, and show me the test going green.
```

## Move the fix to its own branch

```text
Good. Put this fix on its own branch from main, fix/reject-unknown-fields, and commit it there.
```
