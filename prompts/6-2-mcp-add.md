# Lecture 6.2: claude mcp add: stdio, HTTP, local, project and user scopes

In a normal terminal in `taskflow/`, not inside a session.

## Add a remote HTTP server for the whole project

```bash
claude mcp add --transport http --scope project claude-code-docs https://code.claude.com/docs/mcp
```

## Look at the result

```bash
cat .mcp.json
claude mcp get claude-code-docs
```

## In a session: list the servers and their tools

```text
/mcp
```
