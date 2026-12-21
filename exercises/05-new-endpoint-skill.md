# Exercise 5: build a /new-endpoint skill

**After section 7. Time: about 30 minutes.**

## Goal

Turn "how we add an endpoint" into one command that gives the route, the tests and the docs every time.

## Starting point

```bash
git switch -c my-exercise-5 05-start
cd taskflow
npm install
npm test
```

## Your task

1. Create `.claude/skills/new-endpoint/SKILL.md` in `taskflow/`.
2. Write a description with the words a person would use: add, create, endpoint, route.
3. Add an argument hint: the method and the path.
4. Write the steps: read the closest existing route, write the schema, the route and the tests, update the README, then run format, lint, typecheck and tests.
5. Run it: `/new-endpoint GET /tasks/stats`, and ask for the number of tasks per status.

Write your own version first. Then compare it with `templates/skills/new-endpoint/`.

## Check your work

- `/new-endpoint` appears in the menu, with your description.
- One command gave you a route, at least two tests and a README change.
- `npm run format:check`, `npm run lint`, `npm run typecheck` and `npm test` all pass.
- `GET /tasks/stats` is not read as `GET /tasks/:id`: a test proves it.
- In a new session, "add an endpoint that returns one random task" loads the skill without the slash.

## If you get stuck

- The skill is missing from the menu: run `/reload-skills`, then check the block between the dashes.
- It runs with the slash, but not without: rewrite the description (lecture 7.5).
