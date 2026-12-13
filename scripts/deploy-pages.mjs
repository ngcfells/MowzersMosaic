import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const work = path.join(tmpdir(), `mosaic-plus-pages-${process.pid}`);
const remote = 'https://github.com/ngcfells/MosaicPlus.git';

if (!existsSync(dist)) {
  throw new Error('dist is missing. Run bun run build first.');
}

const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: root })
  .toString()
  .trim();
if (branch !== 'main') throw new Error('Deploy from main.');

const dirty = execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], {
  cwd: root,
})
  .toString()
  .trim();
if (dirty) throw new Error('Commit your changes before deploying.');

function git(args, options = {}) {
  return execFileSync('git', args, { cwd: work, stdio: 'inherit', ...options });
}

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

try {
  for (const entry of readdirSync(dist)) {
    cpSync(path.join(dist, entry), path.join(work, entry), { recursive: true });
  }
  // GitHub Pages runs Jekyll unless this file is present.
  writeFileSync(path.join(work, '.nojekyll'), '');

  const version = execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], { cwd: root })
    .toString()
    .trim();

  // One commit per deploy keeps the published branch small.
  git(['init', '-q']);
  git(['checkout', '-q', '-b', 'gh-pages']);
  git(['add', '-A']);
  git(['commit', '-q', '-m', `Deploy ${version}`]);
  git(['remote', 'add', 'origin', remote]);
  git(['push', '-q', '--force', 'origin', 'gh-pages'], {
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  });
  console.log(`Published ${version} to gh-pages.`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
