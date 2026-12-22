# Lecture 11.2: Package TaskFlow as a team plugin

Start `claude` in `taskflow/`. The result is on `main`: `plugins/taskflow-team/` and `.claude-plugin/marketplace.json`. (`templates/plugin/` is a different, bigger example: `taskflow-team-pro`.)

## Build the plugin and its marketplace

```text
Package our team setup as a plugin named taskflow-team, in ../plugins/taskflow-team. Include the skills review-pr and release-notes, the agents reviewer and test-writer, and our three hooks, with paths that use ${CLAUDE_PLUGIN_ROOT}. Then add a marketplace named taskflow-market in ../.claude-plugin/marketplace.json that lists it. Run claude plugin validate on both. Leave .claude/ as it is.
```

## Add the marketplace, then install from the manager

```text
/plugin marketplace add ../
/plugin
```

## Use it

```text
/taskflow-team:
```
