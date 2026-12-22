# Lecture 8.4: Hook 2: block dangerous commands

The hook from the video is `taskflow/.claude/hooks/block-dangerous.mjs`, registered in `taskflow/.claude/settings.json` (both on `main`). From `lecture-8-3`, copy the file and its settings block from `main`, then start `claude` in `taskflow/`. Production versions for bash and PowerShell are in `templates/hooks/block-dangerous-commands/`.

## The command the hook refuses

```text
Clean the build: run rm -rf dist
```
