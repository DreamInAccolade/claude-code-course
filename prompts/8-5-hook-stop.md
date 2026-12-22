# Lecture 8.5: Hook 3: no finish while tests are red

Install the hook from `templates/hooks/stop-until-tests-pass/`, then start `claude` in `taskflow/`.

## A change that breaks a test

```text
In src/domain/overdue.ts, a task due today must count as overdue too. Change only that file.
```
