---
name: write-tests
description: Write or extend automated tests for a file, function, endpoint or bug, matching the project's test framework, helpers and style, and run them until they pass for the right reason. Use when the user asks for tests, more coverage, a regression test for a bug, or after code was changed without tests.
argument-hint: "<file | function | endpoint | bug description>"
arguments: [target]
allowed-tools: Read Grep Glob Bash(npm test *) Bash(npm run test *) Bash(npx vitest *) Bash(git diff *) Bash(git status *)
---

# Write tests for: $target

## 1. Learn how this project tests

- Framework and commands: `package.json` scripts and CLAUDE.md
  (TaskFlow: Vitest, `npx vitest run <file>`).
- Find two or three existing tests next to the code under test and copy their
  structure: file naming, helpers, fixtures, how the app and DB are set up.
- Reuse existing helpers and factories; do not create a parallel set.

## 2. Decide what to test

List the behaviours before writing code, then cover them in this order:

1. The main success path
2. Each validation or error branch (bad input, not found, unauthorized, conflict)
3. Edge cases: empty lists, boundaries, duplicates, time zones, large input
4. For a bug: a test that reproduces it, and fails without the fix

Test behaviour through the public interface (HTTP via `app.inject()`,
exported functions), not private internals.

## 3. Write them

- One behaviour per test; the name says what should happen
  (`returns 404 when the task does not exist`).
- Arrange / act / assert, with each test creating its own data.
- Assert on outcomes: status code, body, database state. Avoid snapshotting
  whole responses that change for unrelated reasons.
- Mock only what you do not own (external HTTP, clock, randomness).
- No `.only`, no `.skip`, no sleeps; use fake timers for time.

## 4. Prove the tests work

1. Run the new tests: they must pass.
2. Prove they can fail: temporarily break the code under test (or check the
   test against the unfixed bug) and confirm the test fails, then restore it.
   Check `git diff` afterwards so only test files changed, unless the user
   asked for a fix too.
3. Run the whole suite once to catch interference.

## Report

- Tests added (file and test names) and what each protects
- Anything you could not test, and why
