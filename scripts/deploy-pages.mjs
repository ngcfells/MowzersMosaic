/**
 * Publishes dist on GitHub Pages. In two steps, so that the first can run while the tests do (owner, 2026-12-27: a release must be quick):
 * `--upload` sends the site to the branch `pages-next`, which no player sees; `--live` makes that the live one, which takes seconds.
 * Without a word it does both.
 */
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { keepSeasons } from './keep-seasons.mjs';

const root = process.cwd();
const dist = path.join(root, 'dist');
const work = path.join(tmpdir(), `mowzers-mosaic-pages-${process.pid}`);

function run(args, options = {}) {
  return execFileSync('git', args, { cwd: root, ...options });
}

if (!existsSync(dist)) {
  throw new Error('dist is missing. Run bun run build first.');
}

const branch = run(['rev-parse', '--abbrev-ref', 'HEAD']).toString().trim();
if (branch !== 'main') throw new Error('Deploy from main.');

// HANDOFF.md is a local note and is never part of the site.
const changes = run(['status', '--porcelain'])
  .toString()
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && line !== '?? HANDOFF.md');
if (changes.length > 0) {
  throw new Error(`Commit your changes before deploying:\n${changes.join('\n')}`);
}

/** Kept in this repository between the steps: what was uploaded, and what was live then. */
const NEXT = 'refs/pages/next';
const BEFORE = 'refs/pages/before';
const quiet = { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } };

const version = JSON.parse(readFileSync(path.join(dist, 'version.json'), 'utf8')).version;
const remote = run(['remote', 'get-url', 'origin']).toString().trim();

function goLive() {
  run(['fetch', '--quiet', 'origin', 'main']);
  if (run(['rev-parse', 'HEAD']).toString() !== run(['rev-parse', 'origin/main']).toString()) throw new Error('Push main before deploying.');
  const what = run(['log', '-1', '--format=%s', NEXT]).toString().trim();
  if (what !== `Deploy ${version}`) throw new Error(`Uploaded is "${what}", and this is ${version}.`);
  // To GitHub alone: `origin` pushes to the mirror as well, and that would send the whole site there.
  // Not when somebody else published since the upload: the files of that version would be gone.
  const before = run(['rev-parse', BEFORE]).toString().trim();
  run(['push', '--quiet', '--atomic', `--force-with-lease=gh-pages:${before}`, remote, `+${NEXT}:refs/heads/gh-pages`, ':refs/heads/pages-next'], { stdio: 'inherit', ...quiet });
  console.log(`${version} is on gh-pages. Pages will publish it shortly.`);
}

/** Git in the folder of the site. What it stores goes right into this repository, where the files that are live are already, so that nothing has to be copied. */
function git(args, stdio = 'inherit') {
  const objects = path.resolve(root, run(['rev-parse', '--git-path', 'objects']).toString().trim());
  return execFileSync('git', args, { cwd: work, stdio, env: { ...quiet.env, GIT_OBJECT_DIRECTORY: objects } });
}

/** For the log: what takes long. */
const tell = (what) => console.log(`[${performance.now() / 1000 | 0} s] ${what}`);

function upload() {
  try {
    rmSync(work, { recursive: true, force: true });
    mkdirSync(work, { recursive: true });
    for (const entry of readdirSync(dist)) {
      cpSync(path.join(dist, entry), path.join(work, entry), { recursive: true });
    }
    // Players stay on the version they have until Check for updates: the pages and files of recent versions stay up for them.
    try {
      run(['fetch', '--quiet', 'origin', '+gh-pages:refs/remotes/origin/gh-pages']);
    } catch {
      console.log('Could not fetch what is live; using the last copy here.');
    }
    const kept = keepSeasons({ root, site: work, live: 'origin/gh-pages', version });
    tell(`Kept ${kept.length} files of earlier versions.`);
    // GitHub Pages runs Jekyll unless this file is present.
    writeFileSync(path.join(work, '.nojekyll'), '');

    // One commit per deploy keeps the published branch small.
    git(['init', '-q']);
    // A commit without a parent makes git send the whole site (111 MB), also when the other side has it. In a repository that is marked
    // shallow it leaves out what the live commit holds. That commit has no parent, so the mark changes nothing else.
    const live = run(['rev-parse', 'refs/remotes/origin/gh-pages']).toString().trim();
    writeFileSync(path.join(work, '.git', 'shallow'), `${live}\n`);
    git(['checkout', '-q', '-b', 'gh-pages']);
    git(['add', '-A']);
    git(['commit', '-q', '-m', `Deploy ${version}`]);
    git(['remote', 'add', 'origin', remote]);
    const made = git(['rev-parse', 'gh-pages'], 'pipe').toString().trim();
    run(['update-ref', NEXT, made]);
    run(['update-ref', BEFORE, live]);
    tell('Committed; sending.');
    git(['push', '--progress', '--force', 'origin', 'gh-pages:refs/heads/pages-next']);
    tell(`Uploaded ${version}.`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (!process.argv.includes('--live')) upload();
if (!process.argv.includes('--upload')) goLive();
