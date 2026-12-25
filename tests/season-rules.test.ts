/** What the owner decided about the holiday wins (2026-12-23), read from the source of every season. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = 'src/seasons';
const SOURCES = readdirSync(ROOT, { recursive: true, encoding: 'utf8' })
  .filter((name) => name.endsWith('.ts'))
  .map((name) => ({ name: name.replaceAll('\\', '/'), text: readFileSync(join(ROOT, name), 'utf8').replaceAll('\r\n', '\n') }));

describe('the wins of the seasons', () => {
  it('have no ordinary cat under water: the snail cat is the cat there', () => {
    const seas = SOURCES.flatMap(({ name, text }) => [...text.matchAll(/^export function (play\w*Sea\w*)\([\s\S]*?^\}/gm)].map((match) => ({ name: `${name} ${match[1]}`, body: match[0] })));
    expect(seas.length).toBeGreaterThan(25);
    // The dragon boats have cats aboard, except with fish for a crew.
    for (const { name, body } of seas) for (const [boat] of body.matchAll(/boatSvg\([^)]*\)/g)) expect(boat, name).toMatch(/, true\)$/);
    for (const { name, body } of seas) expect(body, name).not.toMatch(/cat(Sit|Side|Head|Face)|CAT_FACES|dressedCat|boxSvg/);
  });

  it('greet nobody with the name of a holiday of faith', () => {
    const names = /(Hanukkah|Kwanzaa|Galungan|Ramadan|Eid|Easter|Lucia’s Day|Diwali|Obon|Loy Krathong|Songkran|Yule|Holi|Nowruz|Passover|Pesach|Seder|Vesak|Wesak|Rosh Hashanah|Shana Tova|Navratri|Eid al-Adha|Tres Reyes|Epiphany)( Mubarak| Hai)?!|A peaceful|D[ií]a de los Muertos'|Ogres out/;
    // The pictures' own names are in the packs.
    for (const { name, text } of SOURCES) if (!name.endsWith('-pack.ts')) for (const line of text.split('\n')) if (/GREETING =|greeting:|showWords\(/.test(line)) expect(line, name).not.toMatch(names);
  });
});
