import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { planBeach, planSunset } from '../src/seasons/summer/beach';
import { planBoxes, planPortrait, planTower } from '../src/seasons/summer/cat-day';
import { planLiberty, planPorch, planRockets } from '../src/seasons/summer/independence';
import { planCookout } from '../src/seasons/summer/cookout';
import { MARKET_MS, planMarket, planParty } from '../src/seasons/summer/june-fair';
import { bandSvg, planHorizon, planSecondLine } from '../src/seasons/summer/juneteenth';
import { planBonfire, planMaypole, planMidnight } from '../src/seasons/summer/midsummer';
import { ALLY_OVER, COUPLES_MS, COUPLES_TUNE, COUPLE_WIDE, FLOAT_ASPECT, PARADE_MS, PARADE_TUNE, coupleSvg, marchersSvg, planCouples, planPrideMarch, planPrideParade, scarfAtLean } from '../src/seasons/summer/pride';
import { PRIDE_FLAGS, billow, prideFlag } from '../src/seasons/summer/pride-flags';
import { TUNES, type TuneName } from '../src/audio/tunes';
import { CAT_FACES } from '../src/ui/pets';
import { PAGES, STAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

describe('the new-puzzle scenes of Summer', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planBeach, ['tide', 'beach-ball'], mulberry32);
    holdsForTiles(planPrideMarch, ['march', 'giant-flag'], mulberry32);
    holdsForTiles(planSecondLine, ['brass-band', 'stars'], mulberry32);
    holdsForTiles(planMaypole, ['maypole', 'fireflies'], mulberry32);
    holdsForTiles(planRockets, ['skyrockets', 'parade', 'kitten-wagon'], mulberry32);
    holdsForTiles(planBoxes, ['boxes', 'zoomies'], mulberry32);
  });

  it('has the brass band play while it goes by', () => {
    for (const place of Object.values(STAGES)) {
      const { passes, sounds, voices, duration } = planSecondLine(place, mulberry32(2), 'brass-band');
      expect(sounds).toEqual([]);
      const [band] = voices!;
      expect(band!.voice).toBe('brass-band-2');
      expect(Math.abs(band!.at - Math.min(...passes.map(({ enterAt }) => enterAt)))).toBeLessThanOrEqual(20);
      expect(band!.at + TUNES['brass-band-2'].ms).toBeLessThanOrEqual(duration);
    }
  });

  it('have a tide that comes farther up each time', () => {
    for (const place of Object.values(STAGES)) {
      const { tides } = planBeach(place, mulberry32(2), 'tide');
      expect(tides).toHaveLength(3);
      for (let index = 1; index < tides.length; index += 1) {
        expect(tides[index]!.y).toBeLessThan(tides[index - 1]!.y);
        expect(tides[index]!.at).toBeGreaterThan(tides[index - 1]!.at + 1000);
      }
    }
  });

  it('keep the maypole and its dancers on the board', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { pole, ring, height } = planMaypole(place, mulberry32(2), 'maypole');
      const board = place.board!;
      expect(pole!.x - ring.rx - height * 0.4, name).toBeGreaterThanOrEqual(board.left - 2);
      expect(ring.y + ring.ry, name).toBeLessThanOrEqual(board.bottom + height * 0.4);
      expect(pole!.top).toBeGreaterThan(board.top);
    }
  });

  it('send the rockets up through every part of the board', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { rockets } = planRockets(place, mulberry32(2), 'skyrockets');
      expect(new Set(rockets.map(({ x }) => Math.round(x))).size, name).toBe(rockets.length);
      for (const { from, to } of rockets) expect(from - to, name).toBeGreaterThan((place.board!.bottom - place.board!.top) * 0.6);
    }
  });

  it('march with every flag of Pride, and the Ally flag in the first row', () => {
    const rows = [0, 1, 2].map((row) => [...marchersSvg(1, row).matchAll(/data-flag="([\w-]+)"/g)].map(([, kind]) => kind));
    expect(rows[0]).toContain('ally');
    expect(rows.flat().sort()).toEqual([...PRIDE_FLAGS].sort());
  });

  it('have the Progress flag in the order it was drawn in: white at the pole, then pink, light blue, brown and black', () => {
    const chevrons = [...prideFlag('progress', 0, 0, 100).matchAll(/L([\d.]+) 31 L[^"]*" fill="(#\w+)"/g)];
    expect(chevrons.map(([, , color]) => color).reverse()).toEqual(['#ffffff', '#ffafc8', '#74d7ee', '#613915', '#17151c']);
    const tips = chevrons.map(([, tip]) => Number(tip));
    for (let index = 1; index < tips.length; index += 1) expect(tips[index - 1]! - tips[index]!).toBeCloseTo(8, 0);
  });

  it('have folds on the giant flag that repeat with its waves', () => {
    const [, x, y] = /x2="([\d.]+)" y2="([\d.]+)" spreadMethod/.exec(billow(['#fff']))!.map(Number);
    expect((x! * x! + y! * y!) / x!).toBeCloseTo(100, 1);
  });

  it('has show tunes of its own for Pride, each at times, and the cats of the march step to the one that plays', () => {
    for (const variant of ['march', 'giant-flag'] as const) {
      const heard = new Set<string>();
      for (let seed = 1; seed <= 40; seed += 1) {
        const { voices, beat, duration } = planPrideMarch(Object.values(STAGES)[0]!, mulberry32(seed), variant);
        const name = voices![0]!.voice as TuneName;
        heard.add(name);
        expect(beat).toBe(TUNES[name].beat);
        expect(voices![0]!.at + TUNES[name].ms).toBeLessThan(duration);
        expect(COUPLES_TUNE + TUNES[name].ms).toBeLessThan(COUPLES_MS);
      }
      expect([...heard].sort(), variant).toEqual(['mambo-band', 'mambo-band-2', 'show-band']);
    }
  });

  it('ends the tunes of the Pride parade before the parade itself', () => {
    for (const name of ['mambo-band-long', 'mambo-band-2-long'] as const) expect(PARADE_TUNE + TUNES[name].ms, name).toBeLessThan(PARADE_MS);
  });

  it('cover the whole board with the giant flag', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { passes } = planPrideMarch(place, mulberry32(2), 'giant-flag');
      const board = place.board!;
      expect(passes, name).toHaveLength(1);
      expect(passes[0]!.height, name).toBeCloseTo(board.bottom - board.top, 0);
      expect(passes[0]!.width / 1.3, name).toBeCloseTo(board.right - board.left, 0);
    }
  });

  it('have a band of three', () => {
    expect(bandSvg(1).match(/class="pet-cat-face"/g)).toHaveLength(3);
  });
});

describe('the wins of Summer', () => {
  it('fit under the words and on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const view = { width, height };
      const label = `${width}x${height}, sheet at ${floor}`;
      const fits = (tall: number, over = 0) => expect(floor - tall * (1 + over), label).toBeGreaterThanOrEqual(UNDER_WORDS);
      const inside = (x: number, wide: number) => {
        expect(x - wide / 2, label).toBeGreaterThanOrEqual(-1);
        expect(x + wide / 2, label).toBeLessThanOrEqual(width + 1);
      };

      const sunset = planSunset(view, floor);
      fits(sunset.parasol.height);
      expect(sunset.sun.from - sunset.sun.size / 2, label).toBeGreaterThanOrEqual(UNDER_WORDS - 2);
      expect(sunset.sun.to).toBeGreaterThan(sunset.sun.from);
      inside(sunset.cat.x, sunset.cat.height * 0.8);

      const { star, crowd: watchers } = planHorizon(view, floor);
      expect(star.y - star.size / 2, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      // The town is there, from one side of the page to the other, and nobody hides the star.
      for (const row of watchers) {
        expect(row.xs.length, label).toBeGreaterThanOrEqual(5);
        expect(row.foot - row.height * 1.1, label).toBeGreaterThan(star.y);
      }
      const market = planMarket(view, floor);
      expect(market.stalls.length, label).toBeGreaterThanOrEqual(2);
      for (const stall of market.stalls) {
        inside(stall.x, stall.width);
        expect(stall.foot - (stall.width * 112) / 120, label).toBeGreaterThanOrEqual(UNDER_WORDS - 2);
      }
      expect(market.shoppers.length + market.lookers.xs.length + market.stalls.length, label).toBeGreaterThanOrEqual(10);
      for (const { at, ms } of market.shoppers) expect(at + ms).toBeLessThan(MARKET_MS + 1200);
      const party = planParty(view, floor);
      expect(party.crowd.flatMap(({ xs }) => xs).length, label).toBeGreaterThanOrEqual(15);
      inside(party.stage.x, party.stage.width);
      // The band is seen over the heads.
      expect(party.crowd[0]!.foot - party.crowd[0]!.height * 0.75, label).toBeGreaterThan(party.stage.foot - party.stage.width * 0.42);
      const cookout = planCookout(view, floor);
      expect(cookout.lights.y, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      for (const cat of cookout.cats) {
        expect(cat.foot - cat.height, label).toBeGreaterThanOrEqual(UNDER_WORDS - 2);
        // The table and what is on it reach to its chest at most.
        expect(floor - cat.foot + cat.height * 0.5, label).toBeGreaterThan(cookout.table.width * 0.3);
        inside(cat.x, cat.height * 0.8);
      }

      const parade = planPrideParade(view, floor);
      inside(parade.float.x, parade.float.width);
      expect(parade.float.foot - parade.float.width * FLOAT_ASPECT, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      // Those in front do not hide who is on the float.
      expect(parade.near.foot - parade.near.height, label).toBeGreaterThan(parade.float.foot - parade.float.width * FLOAT_ASPECT * 0.62);
      const pride = planCouples(view, floor);
      expect(pride.rainbow.y - pride.rainbow.radius, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      fits(pride.height, ALLY_OVER);
      expect(pride.couples).toHaveLength(2);
      for (const pair of pride.couples) inside(pair.x, pride.height * COUPLE_WIDE);

      const midnight = planMidnight(view, floor, mulberry32(3));
      expect(midnight.sun.high - midnight.sun.size / 2, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      expect(midnight.sun.low, label).toBeLessThan(midnight.land);
      for (const cat of midnight.cats) fits(cat.height, 0.05);
      const bonfire = planBonfire(view, floor);
      fits(bonfire.fire.height);
      for (const cat of bonfire.cats) inside(cat.x, cat.height * 0.8);

      const liberty = planLiberty(view, floor, mulberry32(3));
      fits(liberty.statue.height);
      const porch = planPorch(view, floor);
      expect(porch.cats.length).toBeGreaterThanOrEqual(2);
      for (const cat of porch.cats) {
        fits(cat.height, 0.45);
        inside(cat.x, cat.height * 0.8);
      }

      const tower = planTower(view, floor);
      expect(tower.shelves.length, label).toBeGreaterThanOrEqual(3);
      for (const shelf of tower.shelves) {
        expect(shelf.y - tower.cat, label).toBeGreaterThanOrEqual(UNDER_WORDS);
        inside(shelf.x, tower.cat * 0.8);
        expect(shelf.at).toBeLessThan(4400);
      }
      const portrait = planPortrait(view, floor);
      expect(portrait.cats).toHaveLength(CAT_FACES.length);
      fits(portrait.frame.height);
      for (const cat of portrait.cats) {
        expect(cat.x - cat.height * 0.4, label).toBeGreaterThanOrEqual(0);
        expect(cat.x + cat.height * 0.4, label).toBeLessThanOrEqual(portrait.frame.width);
        expect(cat.y - cat.height, label).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('the scarf that two share', () => {
  it('goes with each cat: a part in the group of each, and a middle that ends where the two necks are', () => {
    const svg = coupleSvg(0, 3, 0);
    const [, one, two] = svg.split('class="pride-lean"');
    expect(one).toContain('M13.6 30.60');
    expect(two!.split('class="pride-scarf"')[0]).toContain('M48 31.00');
    expect(svg.match(/class="pride-scarf"/g)).toHaveLength(1);
    expect(coupleSvg(0, 3, 1)).not.toContain('pride-scarf');
    const { lower, narrower } = scarfAtLean(4);
    // The inner edge of the left neck, turned by 4 degrees about the cat's foot at (25, 64).
    const turn = (4 * Math.PI) / 180;
    expect(42 - 6 * narrower).toBeCloseTo(25 + 11 * Math.cos(turn) + 33 * Math.sin(turn), 6);
    expect(31 + lower).toBeCloseTo(64 + 11 * Math.sin(turn) - 33 * Math.cos(turn), 6);
  });
});
