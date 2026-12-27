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

run(['fetch', '--quiet', 'origin', 'main']);
const head = run(['rev-parse', 'HEAD']).toString().trim();
const remoteHead = run(['rev-parse', 'origin/main']).toString().trim();
if (head !== remoteHead) throw new Error('Push main before deploying.');

const version = JSON.parse(readFileSync(path.join(dist, 'version.json'), 'utf8')).version;
const remote = run(['remote', 'get-url', 'origin']).toString().trim();

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

function git(args, options = {}) {
  return execFileSync('git', args, { cwd: work, stdio: 'inherit', ...options });
}

try {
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
  console.log(`Kept ${kept.length} files of earlier versions.`);
  // GitHub Pages runs Jekyll unless this file is present.
  writeFileSync(path.join(work, '.nojekyll'), '');

  // One commit per deploy keeps the published branch small.
  git(['init', '-q']);
  // The files that are live already are in this repository (fetched above). Git may look there, so that it sends only what is new.
  const objects = path.resolve(root, run(['rev-parse', '--git-path', 'objects']).toString().trim());
  writeFileSync(path.join(work, '.git', 'objects', 'info', 'alternates'), `${objects.replaceAll('\\', '/')}\n`);
  // A commit without a parent makes git send the whole site (111 MB), also when the other side has it. In a repository that is marked
  // shallow it leaves out what the live commit holds. That commit has no parent, so the mark changes nothing else.
  const live = run(['rev-parse', 'refs/remotes/origin/gh-pages']).toString().trim();
  writeFileSync(path.join(work, '.git', 'shallow'), `${live}\n`);
  git(['checkout', '-q', '-b', 'gh-pages']);
  git(['add', '-A']);
  git(['commit', '-q', '-m', `Deploy ${version}`]);
  git(['remote', 'add', 'origin', remote]);
  git(['push', '--progress', '--force', 'origin', 'gh-pages'], {
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  console.log(`Pushed ${version} to gh-pages. Pages will publish it shortly.`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
