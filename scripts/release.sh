#!/usr/bin/env bash
# bash scripts/release.sh [words of more tests]
# Checks the last commit of main, pushes it, publishes it, and waits until a device can get it. It works in a copy of its own, so this
# folder may hold unfinished work meanwhile. Browser tests: only those that the changes since the live version could have affected
# (scripts/affected.mjs; owner, 2026-12-27). In Git Bash on Windows.
# All of it stands in braces: bash then reads it whole before it begins, and an edit during a release does no harm.
{
SITE=https://ngcfells.github.io/MowzersMosaic/
ROOT=$(git rev-parse --show-toplevel) || exit 9
COPY=${MOSAIC_RELEASE:-$(cygpath -m "${TEMP:-/tmp}")/mosaic-release}
LOGS=$COPY-logs
mkdir -p "$LOGS"
say() { echo "[$SECONDS s] $*"; }
# Three tries, for a connection that drops for a moment.
again() { for try in 1 2 3; do "$@" && return 0; [ $try = 3 ] || { say "try $try failed: $1 $2"; sleep 10; }; done; return 1; }

[ -e /tmp/freebuff-test.lock/owner ] && { echo "another heavy command has the lock"; exit 7; }
mkdir "$COPY-running" 2>/dev/null || { echo "a release is running already ($COPY-running)"; exit 10; }
# Turbo while it works, for the heat (owner, 2026-12-31). The list of names in that script keeps it on for whoever still needs it.
turbo() { [ -f ~/.claude/tools/gpu-boost.ps1 ] && powershell.exe -NoProfile -ExecutionPolicy Bypass -File ~/.claude/tools/gpu-boost.ps1 "$1" mosaic-release; }
trap 'kill $SERVER 2>/dev/null; wait $UPLOAD; rmdir "$COPY-running"; turbo off' EXIT
turbo on
HEAT=$(node "$ROOT/scripts/heat.mjs") || { echo "$HEAT: nothing starts"; exit 11; }
curl -s -o /dev/null http://127.0.0.1:4173/ && { echo "port 4173 is in use"; exit 8; }

if [ ! -d "$COPY" ]; then
  git clone -q --no-checkout "$ROOT" "$COPY" || exit 9
  git -C "$COPY" remote set-url origin "$(git -C "$ROOT" remote get-url origin)"
  for url in $(git -C "$ROOT" remote get-url --push --all origin); do git -C "$COPY" remote set-url --add --push origin "$url"; done
  echo node_modules >> "$COPY/.git/info/exclude"
  powershell.exe -NoProfile -Command "New-Item -ItemType Junction -Path '$COPY/node_modules' -Target '$ROOT/node_modules' | Out-Null"
fi
cd "$COPY" || exit 9
git fetch -q "$ROOT" main && git checkout -q -B main FETCH_HEAD || exit 9
[ -z "$(git status --porcelain)" ] || { echo "the copy is not clean"; git status --short | head; exit 9; }
HEAD=$(git rev-parse HEAD)
LIVE=$(curl -s "${SITE}version.json?t=$RANDOM" | sed -E 's/.*"version":"([0-9a-f]+)".*/\1/')
git cat-file -e "$LIVE^{commit}" 2>/dev/null || { echo "cannot tell what is live: $LIVE"; exit 9; }
say "from $LIVE to ${HEAD:0:7}"

# Beside other work on the graphics card (music, painting) it takes a small share of the processor and gives way, so that neither has to
# stop for the other (owner, 2026-12-30). A test that fails only for want of time gets a second try then, and is listed as flaky.
BUSY=0
for _ in 1 2 3 4; do
  NOW=$(nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits 2>/dev/null | head -1 | tr -dc 0-9)
  [ "${NOW:-0}" -gt "$BUSY" ] && BUSY=$NOW
  sleep 1
done
UNITS=3 RETRIES=0
if [ "$BUSY" -ge 25 ] || [ "$HEAT" = warm ]; then
  RETRIES=1
  if [ "$HEAT" = warm ]; then WORKERS=${WORKERS:-2} UNITS=2; else WORKERS=${WORKERS:-4}; fi
  # What it starts from here on inherits the low priority.
  powershell.exe -NoProfile -Command "(Get-Process -Id $(cat /proc/$$/winpid)).PriorityClass = 'BelowNormal'"
  say "heat $HEAT, graphics card at $BUSY %: $WORKERS browser workers, low priority"
fi

# What does not depend on each other runs side by side.
node node_modules/typescript/bin/tsc --noEmit > "$LOGS/types.log" 2>&1 & TYPES=$!
npx vitest run --maxWorkers=$UNITS > "$LOGS/unit.log" 2>&1 & UNIT=$!
node node_modules/vite/bin/vite.js build > "$LOGS/build.log" 2>&1 || { tail -5 "$LOGS/build.log"; exit 2; }
say "built"

# It goes to a branch of its own meanwhile, which no player sees. When all is well, only that branch has to become the live one.
node scripts/deploy-pages.mjs --upload > "$LOGS/upload.log" 2>&1 & UPLOAD=$!

node scripts/affected.mjs "$LIVE" "$@" > "$LOGS/affected.txt" || exit 2
if [ -s "$LOGS/affected.txt" ]; then
  node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort > "$LOGS/preview.log" 2>&1 & SERVER=$!
  for _ in $(seq 1 40); do curl -s -o /dev/null http://127.0.0.1:4173/ && break; sleep 0.25; done
  node node_modules/@playwright/test/cli.js test -g "$(cat "$LOGS/affected.txt")" --workers="${WORKERS:-5}" --retries=$RETRIES --reporter=line > "$LOGS/browser.log" 2>&1 < /dev/null || FAILED=1
  say "browser tests: $(grep -aE '^ +[0-9]+ (passed|failed|flaky)' "$LOGS/browser.log" | tr -s ' \n' ' ')"
  grep -aE '^  +[0-9]+\) ' "$LOGS/browser.log" | sort -u
  kill $SERVER
fi
wait $TYPES || { tail -20 "$LOGS/types.log"; FAILED=1; }
wait $UNIT || FAILED=1
say "unit tests: $(grep -aE 'Tests |FAIL' "$LOGS/unit.log" | tr -s ' \n' ' ')"
[ -z "$FAILED" ] || { echo "a check failed: nothing goes out"; exit 3; }

# Only forward: what is out there must be in what goes out.
again git fetch -q origin main && git merge-base --is-ancestor origin/main "$HEAD" || { echo "origin has something that this commit has not"; exit 4; }
again git push -q origin main 2> "$LOGS/push.log" || { cat "$LOGS/push.log"; echo "the push did not get through"; exit 5; }
again git fetch -q origin main; [ "$(git rev-parse origin/main)" = "$HEAD" ] || { cat "$LOGS/push.log"; echo "the push did not arrive"; exit 5; }
again git -C "$ROOT" fetch -q origin main
say "pushed"
wait $UPLOAD || again node scripts/deploy-pages.mjs --upload > "$LOGS/upload.log" 2>&1 || { tail -8 "$LOGS/upload.log"; exit 6; }
say "uploaded"
again node scripts/deploy-pages.mjs --live > "$LOGS/deploy.log" 2>&1 || { tail -8 "$LOGS/deploy.log"; exit 6; }
say "published; waiting for the site"
node scripts/live.mjs "$SITE" dist && say "done"
exit
}
