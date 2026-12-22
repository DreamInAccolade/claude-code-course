# Lecture 4.2: Checkpoints: /rewind, Esc Esc, restore code or conversation

Continue the session of lecture 4.1 (tag `lecture-4-1`), after the text search is built.

## The change you will regret

```text
Rename the query parameter q to search, everywhere: code, tests and schema.
```

## Go back (or press Esc twice on an empty prompt)

```text
/rewind
```

## Check the code yourself with a shell command

```text
!git grep -n "q=" test/routes/tasks.test.ts
```
