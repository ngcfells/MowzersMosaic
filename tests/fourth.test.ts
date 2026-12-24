import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { FOURTH_ART, armed, type FourthArt } from '../src/seasons/spring-2027/fourth-art';
import { onBackdrop, planDunes, planHall, planMoon, planSaga, planTavern, planThrone, sweptHits } from '../src/seasons/spring-2027/fourth';
import { SEA_FOLK } from '../src/ui/reef';
import { PAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

describe('the painted cast of May the Fourth', () => {
  const folder = new URL('../public/sprites/fourth/', import.meta.url);
  const names = Object.keys(FOURTH_ART) as FourthArt[];

  it('is in the folder, in the table with its size, and saved for offline play', () => {
    expect(readdirSync(folder).sort()).toEqual(names.map((name) => `${name}.webp`).sort());
    const worker = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
    for (const name of names) expect(worker, name).toContain(`'sprites/fourth/${name}.webp'`);
  });

  it('has arms with a beam only where the pointer is lit', () => {
    expect(armed('kitten-robe', true)).toContain('fourth-beam');
    expect(armed('kitten-robe')).not.toContain('fourth-beam');
    expect(armed('kitten-robe')).toContain('kitten-robe-arms.webp');
  });
});

describe('the new-puzzle scenes of May the Fourth', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planSaga, ['laser-duel', 'paw-power', 'dark-lightning', 'star-chase', 'butler-sweep', 'cat-tree-walker', 'eel-duel', 'manta-squadron'], mulberry32);
  });

  it('draw most tiles into the butler', () => {
    const tiles = Array.from({ length: 100 }, (_, index) => ({ x: 20 + (index % 10) * 36, y: 120 + Math.floor(index / 10) * 36, size: 36 }));
    const box = { left: 2, right: 362, top: 102, bottom: 462, width: 360, height: 360 };
    const stage = { table: box, board: box, tiles, view: { width: 390, height: 844 } };
    const hits = sweptHits(planSaga(stage, mulberry32(2), 'butler-sweep'), stage);
    expect(hits.filter(({ to }) => to).length).toBeGreaterThan(hits.length * 0.9);
  });
});

describe('the wins of May the Fourth', () => {
  it('fit under the words and on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const view = { width, height };
      const label = `${width}x${height}, sheet at ${floor}`;
      const top = (y: number, what: string) => expect(y, `${what}, ${label}`).toBeGreaterThanOrEqual(UNDER_WORDS - 3);
      const inside = (x: number, wide: number, what: string) => {
        expect(x - wide / 2, `${what}, ${label}`).toBeGreaterThanOrEqual(-width * 0.04);
        expect(x + wide / 2, `${what}, ${label}`).toBeLessThanOrEqual(width * 1.04);
      };
      const { moon, ships } = planMoon(view, floor);
      top(moon.y - moon.size / 2, 'moon');
      inside(moon.x, moon.size, 'moon');
      for (const ship of ships) expect(ship.y, label).toBeLessThan(floor);
      for (const { x, height: tall, name } of planTavern(view, floor).players) {
        top(floor - tall * 1.1, name);
        inside(x, (tall * FOURTH_ART[name].w) / FOURTH_ART[name].h, name);
      }
      const dunes = planDunes(view, floor);
      top(floor - dunes.kitten.height * 1.1, 'kitten');
      inside(dunes.kitten.x, dunes.kitten.height * 0.64, 'kitten');
      inside(dunes.butler.x, dunes.butler.height * 1.33, 'butler');
      const throne = planThrone(view, floor);
      top(throne.emperor.y - throne.emperor.width * SEA_FOLK.grumpy.aspect, 'emperor');
      inside(throne.guard.x, throne.guard.height * 0.71, 'guard');
      inside(throne.kitten.x, throne.kitten.height * 0.64, 'kitten at the throne');
      const hall = planHall(view, floor);
      top(hall.princess.y - hall.princess.width * SEA_FOLK.pearl.aspect, 'princess');
      for (const hero of hall.heroes) inside(hero.x, hero.height * 0.64, 'hero');
      inside(hall.snail.x, hall.snail.width, 'snail');
      // A background covers the whole scene.
      const { at } = onBackdrop(view, floor);
      expect(at(0, 0).x, label).toBeLessThanOrEqual(0.5);
      expect(at(0, 0).y, label).toBeLessThanOrEqual(0.5);
      expect(at(1280, 720).x, label).toBeGreaterThanOrEqual(width - 0.5);
    }
  });
});
