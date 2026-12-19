---
paths:
  - 'migrations/**/*.sql'
---

# Migration rules

- Never edit a migration that is already applied. Add a new file.
- Name new files NNN_description.sql, with the next free number.
- Every migration must be safe to run on a database that has data.
