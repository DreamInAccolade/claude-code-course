# Exercise 8, final project: export the tasks as CSV

**After section 13. Time: about 90 minutes. You need a GitHub account.**

## Goal

Ship one feature the way you would at work: plan, build, review, pull request, green CI.

## The ticket

> **TF-50: export the tasks as CSV**
> The support team wants to open the task list in a spreadsheet.
>
> - `GET /tasks/export.csv` returns every task that matches the filters of `GET /tasks`, without pagination.
> - The columns are `id,title,status,priority,dueDate,createdAt`, with a header line.
> - The content type is `text/csv; charset=utf-8`, and the browser downloads the file as `tasks.csv`.
> - Commas, quotes and line breaks in a title don't break the file.
> - A title that starts with `=`, `+`, `-` or `@` must not run as a formula in a spreadsheet.
> - No new dependency.
>
> **Done means:** tested, documented in the README, reviewed, and merged with a green CI.

## Starting point

Create an empty **private** repository on GitHub, then:

```bash
git switch -c main-project 08-start
git remote add project <your repository URL>
git push project main-project:main
git switch -c feat/csv-export
cd taskflow
npm install
```

The project's settings stop Claude from pushing. You push yourself.

## Your task

1. **Plan** in Plan Mode. Give Claude the ticket. Correct the plan before you approve it.
2. **CI first.** The repository has no workflow yet. Add one that runs format, lint, typecheck, tests and build on every pull request. It goes in `.github/workflows/` at the root of the repository, and its commands run in `taskflow/`.
3. **Build** in small commits, with tests in each one.
4. **Review** with `/code-review`, then `/security-review`. Decide what to fix.
5. **Open a pull request**, wait for the green CI, then merge.

## Check your work

- [ ] The pull request is merged, and its checks are green.
- [ ] A test exports a title that contains a comma, a quote and a line break.
- [ ] A test exports the title `=1+1`, and it does not start a formula.
- [ ] A test exports more than 100 tasks: nothing is cut by the pagination.
- [ ] `GET /tasks/export.csv?status=done` only returns the tasks that are done.
- [ ] The README explains the endpoint.
- [ ] You read every line of the diff before you merged.

Bonus: open the file in your spreadsheet, and check the accents. Excel on Windows needs a UTF-8 byte order mark (`\uFEFF`) at the start of the file to read accents right.
