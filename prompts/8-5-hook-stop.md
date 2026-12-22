# Lecture 8.5: Hook 3: no finish while tests are red

The hook from the video is `taskflow/.claude/hooks/tests-green.mjs`, registered in `taskflow/.claude/settings.json` (both on `main`). From `lecture-8-3`, copy the file and its settings block from `main`, then start `claude` in `taskflow/`. Production versions for bash and PowerShell are in `templates/hooks/stop-until-tests-pass/`.

## A change that breaks a test

```text
In src/domain/overdue.ts, a task due today must count as overdue too. Change only that file.
```
