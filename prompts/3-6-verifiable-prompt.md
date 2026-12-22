# Lecture 3.6: The verifiable prompt: goal, constraints, proof

Start `claude` in `taskflow/`.

## Goal, constraints, expected proof

```text
Add GET /tasks/stats: it returns the number of tasks per status, for example {"todo":2,"in_progress":1,"done":0}. Constraints: no new dependency, follow the existing routes and schemas. Proof: add tests for an empty list and a mixed list, run npm test, lint and typecheck, and show me the last lines of each.
```
