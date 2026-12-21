# Exercise 7: publish the TaskFlow plugin

**After section 11. Time: about 40 minutes. You need a GitHub account, or any Git host.**

## Goal

Package your skills and your hook as a plugin, and install it from a private Git repository.

## Starting point

```bash
git switch -c my-exercise-7 06-start
```

Bring your own work with you: the skill from exercise 5 and the hook from exercise 6. If you skipped them, use the versions in `templates/`.

## Your task

1. In a **new, empty folder outside the course repository**, create the marketplace: `.claude-plugin/marketplace.json`, and the plugin in `plugins/taskflow-team/`.
2. In the plugin: the manifest `.claude-plugin/plugin.json`, a `skills/` folder with `review-pr` and `new-endpoint`, and `hooks/hooks.json` with your migration hook.
3. In `hooks.json`, find the script through `${CLAUDE_PLUGIN_ROOT}`, not through the project path.
4. Validate it: `claude plugin validate .`
5. Push the folder to a **private** repository. Check first that it contains no secret and no personal path.
6. In a clean clone of the course repository, add the marketplace with `/plugin marketplace add`, then install the plugin.

## Check your work

- `claude plugin validate .` reports no error.
- In the clean clone, `/taskflow-team:review-pr` and `/taskflow-team:new-endpoint` are in the menu.
- `/hooks` shows the migration hook, and it comes from the plugin.
- An edit to `001_create_tasks.sql` is refused by the hook in the clean clone too. Use the test prompt from exercise 6: the project rules alone can make Claude refuse.

## If you get stuck

- The hook runs twice: the original is still in the project's settings (lecture 11.2).
- A teammate can't add the marketplace: they need read access to the private repository.
