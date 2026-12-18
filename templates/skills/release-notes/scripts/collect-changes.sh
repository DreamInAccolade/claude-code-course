#!/usr/bin/env bash
# Prints the commits between two refs for the release-notes skill.
# Usage: collect-changes.sh [from-ref] [to-ref]
#   from-ref defaults to the latest tag (or the first commit if there is none)
#   to-ref   defaults to HEAD
# Always exits 0 so the skill still loads when something is missing.

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "(not a git repository)"
  exit 0
fi

TO=${2:-HEAD}
FROM=${1:-$(git describe --tags --abbrev=0 "$TO" 2>/dev/null)}
if [ -z "$FROM" ]; then
  FROM=$(git rev-list --max-parents=0 "$TO" 2>/dev/null | tail -n 1)
  echo "No tag found; using the first commit ($FROM) as the start."
fi

echo "Range: $FROM..$TO"
echo "Commits: $(git rev-list --count "$FROM..$TO" 2>/dev/null || echo 0)"
echo
echo "### Commits (newest first)"
git log --no-merges --pretty='- %h %s' "$FROM..$TO" 2>/dev/null | head -n 200
echo
echo "### Merged pull requests"
git log --merges --pretty='- %h %s' "$FROM..$TO" 2>/dev/null | head -n 100
echo
echo "### Migrations and config touched"
git diff --name-status "$FROM..$TO" -- 'migrations/' '*.sql' '.env.example' 'package.json' 2>/dev/null | head -n 50
exit 0
