# Lecture 4.4: Measured: Opus, Sonnet and Haiku on 3 real tasks

Each run starts from a fresh clone at tag `01-start`, in `taskflow/`, with one headless call: `claude -p --model <opus|sonnet|haiku> --output-format json "<prompt>"`. The method and the results are in [measurements/models.md](../measurements/models.md).

## Task 1: Bug

```text
Two tests fail in this project. Find the cause and fix it in the code, not in the tests. Tell me what was wrong.
```

## Task 2: Assignee

```text
Add an optional "assignee" field to tasks: a string of 1 to 100 characters, or null when nobody is assigned (the default). It must be accepted when creating and updating a task, returned in every task response, stored in the database, and GET /tasks must support filtering with ?assignee=<name>. Add tests. Tell me when it is done.
```

## Task 3: Pagination

```text
Add pagination to GET /tasks. Query parameters: limit (integer 1 to 100, default 20) and offset (integer 0 or more, default 0); invalid values return 400. The response becomes an object { items, total, limit, offset } where total is the number of tasks matching the filters before pagination. The existing status, priority and overdue filters must keep working. Update the existing tests and add new ones. Tell me when it is done.
```
