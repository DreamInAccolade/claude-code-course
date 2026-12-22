# Lecture 12.3: Code review: /code-review, /security-review, REVIEW.md

Review rules are in `REVIEW.md` at the root. The branch under review is `demo/12-3-sort-tasks`: fetch it, then start `claude --model opus` in `taskflow/` on `main`.

## Review a branch against main

```text
/code-review medium main...feat/sort-tasks
```

## Then a security review

```text
/clear
/security-review
```
