# Legacy codebase takeover checklist (with Claude Code)

For the first two weeks on a codebase you did not write. Goal: understand it,
make it safe to change, then change it in small verified steps.

## Day 1: get it running, change nothing
- [ ] Clone, create a branch `chore/onboarding`, never work on `main`
- [ ] Copy a security profile (`templates/security/team.json`) so secrets and destructive commands are denied from the start
- [ ] Install `block-dangerous-commands`, `protect-env-files` and `guard-main-branch` hooks
- [ ] Ask Claude (Plan mode) to find how to install, build, test and run the project; verify each command yourself
- [ ] Get the app running locally and record every manual step that was needed
- [ ] Run the test suite; note how long it takes and what fails before you touched anything

## Days 2-3: map the system
- [ ] `/explain-legacy` (or a read-only Explore subagent) on: entry points, main domain modules, data access, background jobs
- [ ] Produce a one-page map: modules, who calls whom, databases, queues, external APIs
- [ ] List the data model: tables, owners, which code writes to each
- [ ] Find configuration: env vars, feature flags, per-environment differences; fill `.env.example`
- [ ] Read the last ~50 commits and open issues; ask Claude to summarize hot spots (`git log --stat`)
- [ ] Note what has no tests, no owner, or obvious dead code
- [ ] Write down open questions for the previous team; ask them before they are gone

## Days 3-4: write the CLAUDE.md
- [ ] Start from a template in `templates/claude-md/`
- [ ] Commands that actually work, verified on a clean checkout
- [ ] Layout, conventions as they are (not as you wish they were), and the traps you found
- [ ] "Do not touch" list: generated code, vendored code, applied migrations, fragile modules
- [ ] Commit it; it is the onboarding doc for the next person too

## Week 1: build a safety net
- [ ] Get the existing tests green, or quarantine known failures with a tracked issue
- [ ] Add characterization tests around the code you will change first: they record current behaviour, bugs included
- [ ] Add CI if there is none: install, lint, typecheck, test on every PR
- [ ] Add the PR review workflow (`templates/github-actions/claude-pr-review.yml`)
- [ ] Back up the database and test a restore before any migration
- [ ] Add `protect-applied-migrations` and `stop-until-tests-pass` hooks

## Week 2+: change in small steps
- [ ] One change per branch and PR; each PR reviewable in under 15 minutes
- [ ] Plan first, then let Claude implement, then review the diff yourself
- [ ] Refactor only code covered by tests; behaviour changes and refactors in separate PRs
- [ ] Upgrade dependencies one major version at a time, with the changelog read
- [ ] Keep a decision log (ADRs) for anything surprising you keep or change
- [ ] Update `CLAUDE.md` whenever Claude gets something wrong twice

## Red flags: stop and ask a human
- [ ] Code that touches money, auth, personal data or deletes data
- [ ] No way to run it locally, or tests that hit production services
- [ ] Migrations that rewrite large tables or cannot be rolled back
- [ ] Credentials found in the repository: rotate them, then remove them from history
