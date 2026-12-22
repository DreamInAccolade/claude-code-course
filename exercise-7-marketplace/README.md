# Exercise 7: one good answer

This folder is the content of the **separate, private repository** the exercise asks you to create. It sits here only so you can compare.

- `.claude-plugin/marketplace.json`: the marketplace `taskflow-market`, the same name as in lecture 11.2
- `plugins/taskflow-team/`: the plugin, with the `review-pr` and `new-endpoint` skills and the migration hook of exercise 6

In a clean clone of the course repository:

```text
/plugin marketplace add <your-org>/<your-private-repo>
/plugin install taskflow-team@taskflow-market
```
