# Lecture 12.2: Claude in GitHub Actions

The lecture runs in a separate demo repository. The workflows are in `templates/github-actions/`; in a session of your own repository, install the GitHub app first.

## Install the app and the secret

```text
/install-github-app
```

## Follow the runs

```bash
gh run list --workflow claude-pr-review.yml
gh run view <run-id> --log-failed
gh pr checks <pr-number>
```
