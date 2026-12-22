#!/usr/bin/env bash
# Removes demo pages whose last commit is more than 24 hours old from the working tree. The caller commits.
# Needs the full history (actions/checkout with fetch-depth: 0): in a shallow clone every page looks as new as the
# latest commit, and nothing is removed.
set -euo pipefail

cutoff=$(( $(date +%s) - 24 * 60 * 60 ))
removed=0

for dir in docs/demo-*/; do
  [ -d "$dir" ] || continue

  last_commit=$(git log -1 --format=%ct -- "$dir")

  # A page with no commit is the one being published by this run: keep it.
  if [ -z "$last_commit" ] || [ "$last_commit" -ge "$cutoff" ]; then
    echo "Keeping:  $dir"
  else
    echo "Removing: $dir"
    rm -rf -- "$dir"
    removed=$((removed + 1))
  fi
done

echo "Removed $removed old demo page(s)."
