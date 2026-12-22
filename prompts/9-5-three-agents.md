# Lecture 9.5: Three agents: research, implementation, review

Start `claude` in `taskflow/`, with the `reviewer` agent from `templates/agents/` installed.

## The request

```text
Add a dueSoon=true filter to GET /tasks: tasks due in the next 3 days. Use 3 agents: Explore finds where filters are applied, a general-purpose agent implements it with tests, then the reviewer agent reviews the diff. No commit.
```
