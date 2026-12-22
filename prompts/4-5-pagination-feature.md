# Lecture 4.5: Demo: a complete feature (pagination) in 4 steps

Start from the tag `lecture-4-5` (search done, no pagination yet), then start `claude` in `taskflow/`.

## Step 1, explore (in plan mode)

```text
How does GET /tasks build its response today, and which tests cover it? Do not change anything.
```

## Step 2, the feature with its proof

```text
Add pagination to GET /tasks: limit (1 to 100, default 20) and offset (default 0), invalid values return 400. The response becomes { items, total, limit, offset }, where total counts the tasks matching the filters. Proof: update the existing tests, add new ones, run format, lint, typecheck and test.
```

## Step 4, commit

```text
Commit this.
```
