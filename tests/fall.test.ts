import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../src/game/random';
import { planHarvest, planHedgehogs, planLeaves } from '../src/seasons/fall/autumn';
import { planLampRows, planRangoli, planRoofs } from '../src/seasons/fall/diwali';
import { planCostumes, planHouse, planTreats } from '../src/seasons/fall/halloween';
import { planMarigolds, planOfrenda, planPath } from '../src/seasons/fall/muertos';
import { planBalloons, planClearing, planTable } from '../src/seasons/fall/thanksgiving';
import { PAGES, STAGES, UNDER_WORDS, holdsForTiles } from './scene-stages';

describe('the new-puzzle scenes of Fall', () => {
  it('take each tile once, enough of them, and in time', () => {
    holdsForTiles(planLeaves, ['leaf-pile', 'geese'], mulberry32);
    holdsForTiles(planTreats, ['trick-or-treat', 'broomsticks'], mulberry32);
    holdsForTiles(planMarigolds, ['marigolds', 'monarchs'], mulberry32);
    holdsForTiles(planRangoli, ['rangoli', 'lamps'], mulberry32);
    holdsForTiles(planClearing, ['clearing', 'turkey-trot'], mulberry32);
  });

  it('draw the rangoli from the middle out, over the whole board', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { rings, center } = planRangoli(place, mulberry32(2), 'rangoli');
      const board = place.board!;
      for (let index = 1; index < rings.length; index += 1) {
        expect(rings[index]!.radius).toBeGreaterThan(rings[index - 1]!.radius);
        expect(rings[index]!.at).toBeGreaterThan(rings[index - 1]!.at);
      }
      expect(center.x, name).toBeCloseTo((board.left + board.right) / 2, 0);
      expect(rings.at(-1)!.radius, name).toBeGreaterThan(Math.min(board.right - board.left, board.bottom - board.top) / 2);
    }
  });

  it('light the lamps from the lowest row up, and stand none on another', () => {
    for (const [name, place] of Object.entries(STAGES)) {
      const { lamps } = planRangoli(place, mulberry32(2), 'lamps');
      for (let index = 1; index < lamps.length; index += 1) {
        expect(lamps[index]!.at, name).toBeGreaterThan(lamps[index - 1]!.at);
        expect(lamps[index]!.y, name).toBeLessThanOrEqual(lamps[index - 1]!.y);
        expect(Math.hypot(lamps[index]!.x - lamps[index - 1]!.x, lamps[index]!.y - lamps[index - 1]!.y), name).toBeGreaterThan(lamps[index]!.size * 0.7);
      }
    }
  });
});

describe('the wins of Fall', () => {
  it('fit under the words and on the page', () => {
    for (const [width, height, floor] of PAGES) {
      const view = { width, height };
      const label = `${width}x${height}, sheet at ${floor}`;
      const fits = (tall: number, over = 0) => expect(floor - tall * (1 + over), label).toBeGreaterThanOrEqual(UNDER_WORDS);
      const inside = (x: number, wide: number) => {
        expect(x - wide / 2, label).toBeGreaterThanOrEqual(-1);
        expect(x + wide / 2, label).toBeLessThanOrEqual(width + 1);
      };

      const harvest = planHarvest(view, floor);
      expect(harvest.moon.y - harvest.moon.size / 2, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      inside(harvest.moon.x, harvest.moon.size);
      inside(harvest.cat.x, harvest.cat.height * 0.8);
      const hogs = planHedgehogs(view, floor);
      expect(hogs.family).toHaveLength(4);
      fits(hogs.family[0]!.width * 0.625, 0.05);
      expect(hogs.to - hogs.family.at(-1)!.behind, label).toBeGreaterThan(width);

      const house = planHouse(view, floor);
      fits(house.house.height);
      inside(house.house.x, house.house.width);
      for (const { x, height: tall } of house.pumpkins) inside(x, tall * 1.2);
      const costumes = planCostumes(view, floor);
      fits(costumes.height, 0.27);
      expect(costumes.to - costumes.walkers.at(-1)!.behind - costumes.height * 0.4, label).toBeGreaterThanOrEqual(width);

      const ofrenda = planOfrenda(view, floor);
      expect(ofrenda.frame.y - ofrenda.frame.width * (76 / 60), label).toBeGreaterThanOrEqual(ofrenda.banner.y);
      for (const candle of ofrenda.candles) {
        inside(candle.x, candle.height * 0.4);
        expect(candle.y - candle.height * 1.3, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      }
      const path = planPath(view, floor, mulberry32(4));
      for (const cat of path.cats) inside(cat.x, cat.height * 0.8);
      for (const candle of path.candles) inside(candle.x, candle.height * 0.3);

      const rows = planLampRows(view, floor);
      expect(rows.lamps.length, label).toBeGreaterThanOrEqual(5);
      for (const lamp of rows.lamps) {
        inside(lamp.x, lamp.size * 0.8);
        expect(lamp.y - lamp.size, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      }
      const roofs = planRoofs(view, floor, mulberry32(4));
      for (const cat of roofs.cats) expect(cat.y - cat.height, label).toBeGreaterThanOrEqual(UNDER_WORDS);
      expect(roofs.cats.length, label).toBeGreaterThan(0);

      const table = planTable(view, floor);
      expect(table.cats.length).toBeGreaterThanOrEqual(3);
      for (const cat of table.cats) {
        fits(cat.height, 0.05);
        inside(cat.x, cat.height * 0.8);
      }
      const parade = planBalloons(view, floor);
      for (const balloon of parade.balloons) expect(balloon.y - balloon.width / 2, label).toBeGreaterThanOrEqual(UNDER_WORDS - 2);
      expect(parade.to - parade.balloons.at(-1)!.behind - parade.balloons[0]!.width / 2, label).toBeGreaterThanOrEqual(width);
    }
  });

  it('light every candle of the ofrenda, step by step, and keep them clear of the picture', () => {
    for (const [width, height, floor] of PAGES) {
      const { candles, frame, steps } = planOfrenda({ width, height }, floor);
      expect(steps).toHaveLength(3);
      for (let index = 1; index < candles.length; index += 1) expect(candles[index]!.at).toBeGreaterThan(candles[index - 1]!.at);
      for (const candle of candles.filter(({ y }) => y === frame.y)) expect(Math.abs(candle.x - frame.x)).toBeGreaterThan(frame.width / 2);
    }
  });
});
