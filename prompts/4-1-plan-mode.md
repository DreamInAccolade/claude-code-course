# Lecture 4.1: Plan Mode: explore and propose before touching code

Start from the tag `lecture-4-1`. In `taskflow/`, start Claude Code in plan mode, or start it normally and press Shift+Tab until the mode bar says plan mode.

## Start in plan mode

```bash
claude --permission-mode plan
```

## The request

```text
Add a text search to GET /tasks: ?q=report returns the tasks whose title contains the text, case-insensitive. It must work with both repositories.
```
