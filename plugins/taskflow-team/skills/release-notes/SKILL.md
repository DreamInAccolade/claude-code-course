---
name: release-notes
description: Write release notes from the latest commits.
  Use when the user asks for release notes or a changelog.
context: fork
---

# Release notes

The latest commits:

!`git log --oneline -8`

Write release notes for the users of the TaskFlow API:

- Three groups: Features, Fixes, Breaking changes.
- A commit marked with `!` is a breaking change. Say what the client must change.
- Skip chore and docs commits.
- Plain language, ten lines at most.
