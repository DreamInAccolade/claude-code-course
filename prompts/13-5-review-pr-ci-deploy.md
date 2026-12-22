# Lecture 13.5: Review, pull request, green CI, deploy

Start from the branch `demo/13-5-start` (the result is `demo/13-5-end`). The pull request, CI and release run on GitHub, so do this part in your own fork: copy `templates/github-actions/taskflow-ci.yml` and `taskflow-release.yml` into `.github/workflows/`. `taskflow/Dockerfile` builds the image. Write a short pull request description in `pr.md` first. Start `claude` in `taskflow/`.

## Review

```text
/code-review medium main...feat/tf-42-webhooks
```

## Fix what must be fixed

```text
Fix the two findings to fix before merging, each with a test. I'm on the branch. Don't commit, I'll do it myself.
```

## Commit, push, open the pull request, watch CI

```bash
git commit -am 'fix(webhooks): close the review findings'
git push -u origin feat/tf-42-webhooks
gh pr create --title 'TF-42: webhooks when a task is done' --body-file pr.md
gh pr checks --watch
```

## Merge, then run the released image

```bash
gh pr merge --squash --delete-branch
gh release download --pattern taskflow-image.tar.gz
docker load -i taskflow-image.tar.gz
docker run -d --name taskflow -p 8080:3000 taskflow:latest
curl http://localhost:8080/health
```
