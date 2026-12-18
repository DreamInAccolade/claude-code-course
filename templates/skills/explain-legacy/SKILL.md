---
name: explain-legacy
description: Explain how an unfamiliar or legacy part of the codebase works - entry points, data flow, side effects, hidden coupling and risks - without changing any code. Use when the user asks how a module, feature or flow works, where something is handled, what a piece of old code does, or wants to understand code before changing it.
argument-hint: "<file, folder, feature or question>"
arguments: [target]
context: fork
agent: Explore
background: false
allowed-tools: Read Grep Glob Bash(git log *) Bash(git blame *) Bash(git show *)
---

# Explain: $target

You are mapping legacy code for a developer who has to change it safely.
Read only; do not edit anything. Question or target: $ARGUMENTS

## Investigate

1. Locate the code: search for the names, routes, tables or messages in the
   target. Note every file that matters.
2. Find the entry points: HTTP routes, CLI commands, jobs, event handlers,
   exported functions. Who calls this, and how often?
3. Trace one real request or call end to end: inputs, validation,
   transformations, database reads/writes, external calls, outputs.
4. List side effects: writes, emails, queues, caches, files, global state.
5. Find the tests that cover it, and what they do not cover.
6. Use history for intent: `git log --follow -p -n 5 -- <file>` and
   `git blame -L <start>,<end> <file>` on confusing lines. Commit messages
   often explain the "why" that the code does not.

## Answer in this shape

```markdown
## <target> in one paragraph
What it does and why it exists.

## Entry points
- path/file.ts:12 `functionName` - called by ...

## How a call flows
1. ... (file:line)

## Data touched
| Table / store | Read | Write | Where |

## Side effects and coupling
- ...

## Risks when changing it
- Untested paths, implicit contracts, magic values, order dependencies

## Open questions
- Things the code does not answer; who or what could
```

Cite file:line for every claim. Mark guesses as guesses.
