import { describe, expect, it } from 'vitest';
import { CRAB_ENTER, CRAB_STEP, ESCAPE_CHANCE, planCrabScene } from '../src/ui/crab';
import { SEA_FOLK } from '../src/ui/reef';
import type { SceneStage } from '../src/ui/scenes';

function makeStage(): SceneStage {
  const tiles: SceneStage['tiles'] = [];
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      tiles.push({ x: 60 + col * 40, y: 200 + row * 40, size: 36 });
    }
  }
  return {
    table: { left: 20, top: 160, right: 320, bottom: 480 },
    board: { left: 24, top: 164, right: 316, bottom: 476 },
    tiles,
    view: { width: 360, height: 700 },
  };
}

describe('crab feast', () => {
  it('walks across the board from the side it enters on', () => {
    const stage = makeStage();
    const plan = planCrabScene(stage, () => 0.2);
    expect(plan.side).toBe('left');
    for (const pick of [0, 0.2, 0.5, 0.8, 0.99]) {
      for (const variant of ['grumpy', 'pearl'] as const) {
        const { length } = planCrabScene(stage, () => pick, variant).stops;
        expect(length).toBeGreaterThanOrEqual(4);
        expect(length).toBeLessThanOrEqual(6);
      }
    }
    for (const stop of plan.stops) {
      expect(stop.x).toBeGreaterThanOrEqual(stage.table.left);
      expect(stop.x).toBeLessThanOrEqual(stage.table.right);
    }
    // The crab moves one way across the board, never back over a tile it ate.
    const visited = new Set(plan.stops.map((stop) => stop.tile));
    expect(visited.size).toBe(plan.stops.length);
    const xs = plan.stops.map((stop) => stop.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));

    const back = planCrabScene(stage, () => 0.8);
    expect(back.side).toBe('right');
    const backXs = back.stops.map((stop) => stop.x);
    expect(backXs).toEqual([...backXs].sort((a, b) => b - a));
  });

  it('bites each number before it moves on and ends under the wave', () => {
    const plan = planCrabScene(makeStage(), () => 0.2);
    for (const [index, stop] of plan.stops.entries()) {
      expect(stop.at).toBe(CRAB_ENTER + index * CRAB_STEP);
      expect(stop.bite).toBeGreaterThan(stop.at);
      expect(stop.leave).toBeGreaterThanOrEqual(stop.bite);
    }
    expect(plan.stops[1]!.at - plan.stops[0]!.at).toBeGreaterThanOrEqual(700);
    const lastBite = plan.stops[plan.stops.length - 1]?.bite ?? 0;
    expect(plan.waveFrom).toBeGreaterThan(lastBite);
    expect(plan.duration).toBeGreaterThan(plan.waveFrom + plan.waveMs);
    expect(plan.duration).toBeGreaterThan(7000);
  });

  it('stands still until it has swallowed the number, even in a hurry', () => {
    for (const variant of ['grumpy', 'pearl', 'pair', 'hungry'] as const) {
      for (const { stops } of planCrabScene(makeStage(), () => 0.2, variant).crabs) {
        for (const [index, stop] of stops.entries()) {
          expect(stop.go).toBeGreaterThan(stop.bite);
          const next = stops[index + 1];
          if (next) expect(next.at).toBeGreaterThan(stop.go);
        }
      }
    }
  });

  it('sends in the crab the variant names, and one of each for the pair', () => {
    for (const pick of [0.2, 0.8]) {
      const folk = (variant: 'grumpy' | 'pearl' | 'pair' | 'hungry') =>
        planCrabScene(makeStage(), () => pick, variant).crabs.map((crab) => crab.folk);
      expect(folk('grumpy')).toEqual(['grumpy']);
      expect(folk('pearl')).toEqual(['pearl']);
      expect(folk('pair').sort()).toEqual(['grumpy', 'pearl']);
      expect(folk('hungry')).toHaveLength(1);
    }
  });

  it('visits four or five tiles when it is very hungry', () => {
    const counts = [0, 0.2, 0.45, 0.7, 0.99].map((pick) => planCrabScene(makeStage(), () => pick, 'hungry').stops.length);
    expect([...new Set(counts)].sort()).toEqual([4, 5]);
  });

  it('ends its walk with every leg inside the water', () => {
    const stage = makeStage();
    for (const variant of ['grumpy', 'pearl', 'pair', 'hungry'] as const) {
      for (const pick of [0, 0.2, 0.45, 0.7, 0.99]) {
        const plan = planCrabScene(stage, () => pick, variant);
        for (const crab of plan.crabs) {
          const last = crab.stops[crab.stops.length - 1]!;
          const width = plan.size * SEA_FOLK[crab.folk].width;
          const height = width * SEA_FOLK[crab.folk].aspect;
          expect(last.x - width / 2).toBeGreaterThanOrEqual(stage.board!.left - 10);
          expect(last.x + width / 2).toBeLessThanOrEqual(stage.board!.right + 10);
          expect(last.y - height * 0.8).toBeGreaterThanOrEqual(stage.board!.top - 10);
          expect(last.y + height * 0.2).toBeLessThanOrEqual(stage.board!.bottom + 10);
        }
      }
    }
  });

  it('sometimes runs from the wave, before it breaks and never before its last bite', () => {
    for (const variant of ['grumpy', 'pearl', 'pair', 'hungry'] as const) {
      const brave = planCrabScene(makeStage(), () => ESCAPE_CHANCE + 0.1, variant);
      for (const crab of brave.crabs) expect(crab.escapeAt).toBeNull();
      const scared = planCrabScene(makeStage(), () => ESCAPE_CHANCE - 0.1, variant);
      for (const crab of scared.crabs) {
        expect(crab.escapeAt).toBeLessThan(scared.waveFrom);
        expect(crab.escapeAt).toBeGreaterThan(crab.stops[crab.stops.length - 1]!.leave);
      }
    }
  });

  it('sends a catfish across the water after a crab on its own', () => {
    for (const variant of ['grumpy', 'pearl', 'pair', 'hungry'] as const) {
      const { catfish, waveFrom, duration } = planCrabScene(makeStage(), () => 0.2, variant);
      expect(catfish !== null).toBe(variant === 'grumpy' || variant === 'pearl');
      if (!catfish) continue;
      expect(catfish.shape).toBe('catfish');
      expect(catfish.delay).toBeGreaterThan(waveFrom + 1000);
      expect(catfish.delay + catfish.duration).toBeLessThanOrEqual(duration);
    }
  });

  it('crunches, scuttles and splashes in time order', () => {
    const plan = planCrabScene(makeStage(), () => 0.2);
    expect(plan.sounds.filter((cue) => cue.sound === 'chomp')).toHaveLength(plan.stops.length);
    expect(plan.sounds.filter((cue) => cue.sound === 'scuttle').length).toBeGreaterThanOrEqual(3);
    expect(plan.sounds.some((cue) => cue.sound === 'splash')).toBe(true);
    const times = plan.sounds.map((cue) => cue.at);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    const splash = plan.sounds.find((cue) => cue.sound === 'splash');
    expect(splash?.at).toBeGreaterThan(plan.waveFrom - 1);
  });
});
