#!/usr/bin/env bash
# Waits until a page answers 200: wait-until-online.sh <url> <seconds>. Fails when it does not in that time.
# Each try carries its own query string, so a "not found" from before the page existed cannot be served from a cache
# under the address the visitor opens.
set -euo pipefail

url="$1"
deadline=$((SECONDS + $2))

while true; do
  status=$(curl --silent --output /dev/null --max-time 10 --write-out '%{http_code}' "$url?check=$SECONDS" || true)
  if [ "$status" = "200" ]; then
    echo "Online after $SECONDS seconds."
    exit 0
  fi
  if [ "$SECONDS" -ge "$deadline" ]; then
    echo "::error::Still HTTP $status after $2 seconds."
    exit 1
  fi
  sleep 5
done
