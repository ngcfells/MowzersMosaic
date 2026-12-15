#!/usr/bin/env bash
# Run test commands one at a time. Every test run must go through this script.
#
#   scripts/test-lock.sh npx vitest run tests/premium.test.ts
#
# A second caller waits for the first to finish. A lock left by a dead process
# is removed, so a crash cannot block later runs.
set -u

root="$(cd "$(dirname "$0")/.." && pwd)"
lock="$root/.test-lock"
waited=0

while ! mkdir "$lock" 2>/dev/null; do
  if [ -f "$lock/pid" ]; then
    pid="$(cat "$lock/pid" 2>/dev/null || true)"
    if [ -n "${pid:-}" ] && ! kill -0 "$pid" 2>/dev/null; then
      echo "test-lock: removing a lock left by pid $pid" >&2
      rm -rf "$lock"
      continue
    fi
  fi
  if [ "$waited" -ge 900 ]; then
    echo "test-lock: another run still holds the lock after ${waited}s" >&2
    exit 75
  fi
  sleep 1
  waited=$((waited + 1))
done

echo "$$" > "$lock/pid"
cleanup() {
  rm -rf "$lock"
}
trap cleanup EXIT INT TERM

"$@"
status=$?
exit "$status"
