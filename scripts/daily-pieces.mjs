// Writes the lists of the drawn daily specials anew: src/daily/<mm>/season-daily-<mm>.ts and src/daily/moving/season-daily-moving.ts.
// Run it after adding a day's file (src/daily/<mm>/<mm-dd>.ts or src/daily/moving/<id>.ts): node scripts/daily-pieces.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const root = fileURLToPath(new URL('../src/daily/', import.meta.url));
const loaders = readFileSync(`${root}load.ts`, 'utf8');

const filesIn = (folder, name) => readdirSync(root + folder).filter((file) => name.test(file)).map((file) => file.slice(0, -3)).sort();

function write(folder, about, days) {
  const file = `${root}${folder}/season-daily-${folder}.ts`;
  const text =
    `/** ${about} (../load.ts). A day that is not here yet gets the usual animations, and its name. */\n` +
    `import type { DailyPiece } from '../season-kit-daily';\n` +
    days.map(({ id, name }) => `import ${name} from './${id}';\n`).join('') +
    `\nconst days: DailyPiece = {\n${days.map(({ id, name }) => (id === name ? `  ${id},\n` : `  '${id}': ${name},\n`)).join('')}};\nexport default days;\n`;
  const changed = !existsSync(file) || readFileSync(file, 'utf8') !== text;
  if (changed) writeFileSync(file, text);
  console.log(`${folder}: ${days.length} days${changed ? ', list written' : ''}`);
  if (!loaders.includes(`season-daily-${folder}'`)) {
    console.error(`  src/daily/load.ts has no line for it in LOADERS: these days will not play.`);
    process.exitCode = 1;
  }
}

for (const [index, month] of MONTHS.entries()) {
  const folder = String(index + 1).padStart(2, '0');
  if (!existsSync(root + folder)) continue;
  const days = filesIn(folder, new RegExp(`^${folder}-\\d\\d\\.ts$`));
  write(folder, `${month}'s daily specials`, days.map((id) => ({ id, name: `d${id.slice(3)}` })));
}
const moving = filesIn('moving', /^(?!season-)[a-z0-9-]+\.ts$/);
write('moving', 'The daily specials of the days that move', moving.map((id) => ({ id, name: id.replace(/-(\w)/g, (_, letter) => letter.toUpperCase()) })));
