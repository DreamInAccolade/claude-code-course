# Lecture 8.3: Hook 1: format after every edit

The hook from the video is `taskflow/.claude/hooks/format.mjs`, registered in `taskflow/.claude/settings.json` (both on `main`). From `lecture-8-3`, copy the file and its settings block from `main`, then start `claude` in `taskflow/`. Production versions for bash and PowerShell are in `templates/hooks/format-after-edit/`.

## Badly formatted on purpose

```text
Create src/domain/priority-label.ts with a function priorityLabel that returns Low, Medium or High. Write it badly formatted: double quotes, everything on one line.
```
