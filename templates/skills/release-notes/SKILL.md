---
name: release-notes
description: Write release notes for the changes between two git refs (default - last tag to HEAD), grouped for users into features, fixes, breaking changes and upgrade steps. Use when the user asks for release notes, a changelog entry, or "what changed since the last release".
argument-hint: "[from-ref] [to-ref]"
arguments: [from, to]
disable-model-invocation: true
allowed-tools: Read Grep Glob Bash(bash "${CLAUDE_SKILL_DIR}/scripts/collect-changes.sh" *) Bash(git log *) Bash(git show *) Bash(git diff *) Bash(gh pr view *)
---

# Release notes

Changes since the last tag (collected before you started):

```!
bash "${CLAUDE_SKILL_DIR}/scripts/collect-changes.sh"
```

Requested range: from "$from" to "$to". If both are empty, use the range
above. Otherwise re-run the script with them:
`bash "${CLAUDE_SKILL_DIR}/scripts/collect-changes.sh" <from> <to>`.

## How to write them

1. Read every commit subject. For unclear ones, read the commit body
   (`git show --stat <sha>`) or the PR (`gh pr view <number>`).
2. Group by what a user of the product notices, not by commit type:
   - **Breaking changes**: anything that needs action (removed fields, changed
     status codes, new required env vars, migrations that need downtime)
   - **New**: features and new endpoints
   - **Improved**: behaviour or performance changes users can feel
   - **Fixed**: bugs users could hit
   - Leave out refactors, CI, test-only and dependency bumps unless they matter
3. One line per item, plain language, present tense. End with the PR or
   commit reference: `(#123)` or `(abc1234)`.
4. If there are migrations or config changes, add an **Upgrade steps** list.

## Output

Print the notes as Markdown in this shape. Do not commit, tag or publish
anything; the user decides where the notes go.

```markdown
## <version or "Unreleased"> - <YYYY-MM-DD>

### Breaking changes
- ...

### New
- ...

### Improved
- ...

### Fixed
- ...

### Upgrade steps
1. ...
```

Omit empty sections.
