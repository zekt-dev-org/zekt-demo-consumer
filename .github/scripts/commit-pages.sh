#!/usr/bin/env bash
# Commits docs/ and pushes it: commit-pages.sh "<commit message>". Does nothing when docs/ has not changed.
# Two visitors can publish at the same moment. The second push is then refused, so take the other commit in and push
# again. Each run writes only its own page, so there is nothing to merge by hand.
set -euo pipefail

git config user.name "zekt-deploy-bot"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

git add docs/
if git diff --cached --quiet; then
  echo "Nothing to commit."
  exit 0
fi
git commit --quiet -m "$1"

for attempt in 1 2 3 4 5; do
  if git push; then exit 0; fi
  echo "The push was refused (attempt $attempt of 5). Taking in the other commits."
  sleep $((RANDOM % 3 + 1))
  if ! git pull --rebase --quiet; then
    git rebase --abort || true
  fi
done

echo "::error::The page could not be pushed after 5 attempts."
exit 1
