/**
 * Which browser tests a change could have affected (owner, 2026-12-27: what a change cannot have touched is not tested again, and a
 * change is live within minutes). `node scripts/affected.mjs <what is live> [words of more tests]` prints what Playwright has to grep
 * for, or nothing when no browser test is needed.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Played after any change to the page or the code: a board, its marks, a win, the daily, the menus, a saved game. */
export const CORE = [
  'New puzzle pressed during its animation',
  'a finished puzzle keeps its win sheet',
  'completing the daily marks the calendar',
  'Show me beside a wrong mark',
  'every way of pressing the bookmark',
  'the puzzle menu pairs any size',
  'Restart this puzzle starts the same board',
  'all optional extras can be turned off',
  'the tile icon opens About',
  'keyboard play and save and resume',
  'share link carries the exact board',
];

const spec = (name) => `tests/${name}.spec.ts`;
const core = { grep: CORE };

/** The first that fits a file counts. `runs`: a whole spec file, some tests of one, or `core`. */
const AREAS = [
  { files: /\.md$|^docs\/|^\.github\/|^scripts\/|\.test\.ts$|^LICENSE|^NOTICE/, runs: [] },
  { files: /^tests\/.*\.spec\.ts/, runs: 'itself' },
  { files: /^src\/daily\//, runs: [spec('daily-scenes')] },
  { files: /^src\/ui\/tutorial|^tutorial\.css$/, runs: [{ file: spec('welcome'), grep: ['tutorial', 'Show me again', 'small phone'] }] },
  { files: /^src\/ui\/(tour|welcome)\.ts$/, runs: [spec('welcome')] },
  { files: /^src\/ui\/(sea-|track)|-sea\.ts$|^public\/sprites\/sea\//, runs: [spec('sea-stories')] },
  { files: /^src\/seasons\/|^src\/ui\/(season-kit|scene-list|scenes|variants)/, runs: [spec('season'), spec('sea-stories')] },
  { files: /^src\/audio\/|^public\/(music|audio)/, runs: [spec('music'), spec('music-format')] },
  { files: /^src\/ui\/(updates|own-version)|^public\/sw\.js$/, runs: [spec('updates'), { grep: ['@offline'] }] },
  { files: /^src\/ui\/(hint-remind|toy-mouse|cat-nap)/, runs: [spec('hint-remind'), spec('pause')] },
  { files: /^src\/ui\/(cat-play|cat-toys)/, runs: [spec('cat-play')] },
  { files: /^src\/ui\/(cat-|battle|joust|fish-tank|leaf|robot|paw-stamp|sky-|plane|knights|hippos|reef|crab|critters|worm|board-games|parlor-games|win-show|celebrations|pets|quiet-cats)/, runs: [{ grep: [' scene ', ' win \\(', 'animation', 'hungry cats'] }, core] },
  { files: /^src\/ui\/(hint-paw|press)/, runs: [{ file: spec('welcome'), grep: ['tutorial', 'Show me again', 'small phone'] }, { grep: ['hint', 'Show me', 'selects a block'] }, core] },
  { files: /^src\/ui\/(theme|contrast|color-)/, runs: [{ grep: ['color', 'theme', 'axe'] }, core] },
  { files: /^src\/ui\/(bottom-room|board-zoom|ios-app|upright)/, runs: [spec('fit'), { grep: ['iPhone', 'Home Screen'] }, core] },
  { files: /^src\/game\/(backup|gallery)/, runs: [spec('backup'), { grep: ['gallery', 'mosaics'] }, core] },
  { files: /^src\/(styles|layout)\.css$/, runs: [spec('fit'), { grep: ['axe'] }, core] },
  { files: /^src\/|^index\.html$|^public\//, runs: [core] },
  // What the tests stand on, or how all of it is built.
  { files: /^tests\/|^package|^vite|^playwright|^tsconfig|lock/, runs: [core] },
];

/**
 * `changed`: paths of files, or `tests/x.spec.ts:words of a title`. Gives back what to grep for, '' for nothing. All of it is one grep,
 * so that one run of Playwright plays it and no test comes twice. Playwright looks for it in "project file title".
 */
export function affected(changed, more = []) {
  const files = new Set();
  const words = new Set(more);
  const parts = new Map();
  const some = (file, titles) => parts.set(file, new Set([...(parts.get(file) ?? []), ...titles]));
  for (const each of changed) {
    const [file, title] = each.split(/(?<=\.spec\.ts):/);
    const area = AREAS.find(({ files }) => files.test(file));
    const runs = !area ? [core] : area.runs !== 'itself' ? area.runs : title ? [{ file, grep: [title] }] : [file];
    for (const run of runs) {
      if (typeof run === 'string') files.add(run);
      else if (run.file) some(run.file, run.grep);
      else for (const word of run.grep) words.add(word);
    }
  }
  const named = (file) => `${plain(file.replace('tests/', ''))} `;
  return [
    ...[...files].sort().map(named),
    // Some tests of one file, unless all of it is played anyway.
    ...[...parts].filter(([file]) => !files.has(file)).map(([file, titles]) => `${named(file)}.*(${[...titles].join('|')})`),
    ...words,
  ].join('|');
}

/** For a regular expression, as it stands. */
const plain = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The tests of a spec file that these lines (counted from 1) are in, as `file:title` for `affected`. The whole file when one of the
 * lines is in none of its tests: a helper serves them all.
 */
export function testsAt(file, text, lines) {
  const all = text.split(/\r?\n/);
  const found = new Set();
  for (const line of lines) {
    let top = Math.min(line, all.length) - 1;
    while (top > 0 && !/^[^\s})\]]/.test(all[top])) top -= 1;
    let test = /^test\(/.test(all[top] ?? '') ? top : -1;
    if (/^(?:for|test\.describe)\b/.test(all[top] ?? '')) for (let at = top; at < line; at += 1) if (/^\s+test\(/.test(all[at])) test = at;
    // Between two tests there is nothing to play.
    if (test < 0 && !(all[line - 1] ?? '').trim()) continue;
    const title = test < 0 ? undefined : /^\s*test\((['"`])(.+?)\1,/.exec(all[test])?.[2];
    if (!title) return [file];
    // What a title counts or names is not known here: anything fits.
    found.add(`${file}:${title.split(/\$\{[^}]*\}/).map(plain).join('.*')}`);
  }
  return [...found];
}

/** A style sheet without its notes and without what is the tutorial's alone. When that is the same as before, only the tutorial changed. */
export function withoutTutorial(css) {
  let rest = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ');
  rest = rest.replace(/@keyframes tutorial-[\w-]+ \{(?: ?[^{}]+\{[^{}]*\})* ?\}/g, '');
  rest = rest.replace(/([^{};]+)\{[^{}]*\}/g, (rule, names) => (names.split(',').every((name) => name.includes('.tutorial-')) ? '' : rule));
  // A media query that has nothing left in it.
  return rest.replace(/@media[^{}]+\{\s*\}/g, '').replace(/\s+/g, ' ');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [live, ...more] = process.argv.slice(2);
  const changed = execFileSync('git', ['diff', '--name-only', '--diff-filter=ACMR', live, 'HEAD']).toString().split('\n').filter(Boolean);
  const before = (file) => execFileSync('git', ['show', `${live}:${file}`], { maxBuffer: 1 << 26 }).toString();
  const parts = changed.flatMap((file) => {
    if (file === 'src/styles.css' && withoutTutorial(before(file)) === withoutTutorial(readFileSync(file, 'utf8'))) return ['tutorial.css'];
    if (!/^tests\/.*\.spec\.ts$/.test(file)) return [file];
    const hunks = execFileSync('git', ['diff', '-U0', live, 'HEAD', '--', file]).toString().matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm);
    const lines = [...hunks].flatMap(([, from, count = '1']) => Array.from({ length: Math.max(1, Number(count)) }, (_, index) => Number(from) + index));
    return testsAt(file, readFileSync(file, 'utf8'), lines);
  });
  process.stdout.write(affected(parts, more));
}
