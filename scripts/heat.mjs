// node scripts/heat.mjs
// Are the owner's heat guards up, and is the machine cool enough for heavy work? (owner, 2026-12-30: make sure of it before work begins.)
// Prints "ok" or "warm" (then: fewer workers) and ends with 0, or says what is wrong and ends with 1.
// The monitor writes its readings every 2 seconds. It loses them for half a minute at times, and heat passes: so it waits up to 5 minutes.
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const file = process.env.HEAT_STATUS ?? join(homedir(), '.claude', 'ram-heat', 'status.json');
const until = Date.now() + 1000 * Number(process.env.HEAT_WAIT ?? 300);

function look() {
  let status;
  try {
    status = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return { wrong: 'the heat guards have no readings' };
  }
  const age = Math.round(Date.now() / 1000 - status.time);
  if (!(age < 30)) return { wrong: `the heat guards are not running: the last reading is ${age} s old` };
  if (!['ok', 'warm', 'hot'].includes(status.level) || !status.guard) return { wrong: 'the heat guards get no readings' };
  if (status.level === 'hot' || ['pause', 'freeze'].includes(status.guard.step)) return { wrong: 'the machine is too hot' };
  return { state: status.level === 'ok' && status.guard.step === 'ok' ? 'ok' : 'warm' };
}

let now = look();
while (now.wrong && Date.now() < until) {
  await new Promise((done) => setTimeout(done, 3000));
  now = look();
}
console.log(now.state ?? now.wrong);
process.exit(now.wrong ? 1 : 0);
