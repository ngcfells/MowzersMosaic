import { describe, expect, it } from 'vitest';
import {
  MECH_FIRE_FROM,
  MOO_MS,
  cowArrival,
  MECH_MS,
  SMOKE_FROM,
  UFO_LIFT_MS,
  planMechScene,
  planUfoScene,
  type SceneStage,
} from '../src/ui/scenes';

function stage(columns = 7, rows = 7, size = 44): SceneStage {
  const left = 20;
  const top = 100;
  const tiles = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      tiles.push({ x: left + size * (x + 0.5), y: top + size * (y + 0.5), size });
    }
  }
  return {
    table: { left, top, right: left + columns * size, bottom: top + rows * size },
    tiles,
    view: { width: 400, height: 800 },
  };
}

/** A repeatable stand-in for Math.random. */
function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

describe('flying saucer scene', () => {
  it('flies two saucers in from opposite sides and lifts each tile once, inside its stop', () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const plan = planUfoScene(stage(), seeded(seed));
      expect(plan.ufos).toHaveLength(2);
      expect(plan.ufos[0]?.side).not.toBe(plan.ufos[1]?.side);
      const lifted = new Set<number>();
      for (const ufo of plan.ufos) {
        expect(ufo.exitAt).toBeLessThanOrEqual(plan.duration);
        let previousEnd = ufo.enterAt;
        for (const stop of ufo.stops) {
          expect(stop.start).toBeGreaterThan(previousEnd);
          previousEnd = stop.end;
          for (const lift of stop.lifts) {
            expect(lifted.has(lift.tile)).toBe(false);
            lifted.add(lift.tile);
            expect(lift.at).toBeGreaterThanOrEqual(stop.start);
            expect(lift.at + UFO_LIFT_MS).toBeLessThanOrEqual(stop.end);
          }
        }
      }
      expect(lifted.size).toBeGreaterThan(3);
    }
  });

  it('goes back and forth: the stops do not all run the same way', () => {
    const plan = planUfoScene(stage(), () => 0.9);
    const xs = plan.ufos[0]?.stops.map((stop) => stop.x) ?? [];
    const steps = xs.slice(1).map((x, index) => Math.sign(x - (xs[index] ?? x)));
    expect(new Set(steps).size).toBe(2);
  });

  it('brings a cow along about one time in ten', () => {
    expect(planUfoScene(stage(), () => 0.05).cow).toBe(true);
    expect(planUfoScene(stage(), () => 0.5).cow).toBe(false);
    const withCow = planUfoScene(stage(), () => 0.05);
    const cowStops = withCow.ufos.flatMap((ufo) => ufo.stops).filter((stop) => stop.cow);
    expect(cowStops).toHaveLength(1);
    // The moo plays while the cow rises and ends as it goes into the saucer.
    const arrival = cowArrival(withCow);
    const stop = cowStops[0];
    expect(arrival).not.toBeNull();
    if (arrival !== null && stop) {
      expect(arrival - MOO_MS).toBeGreaterThanOrEqual(stop.start);
      expect(arrival).toBeLessThanOrEqual(stop.end);
    }
    expect(cowArrival(planUfoScene(stage(), () => 0.5))).toBeNull();
    let cows = 0;
    const random = seeded(7);
    for (let run = 0; run < 2000; run += 1) {
      if (planUfoScene(stage(), random).cow) cows += 1;
    }
    expect(cows).toBeGreaterThan(120);
    expect(cows).toBeLessThan(290);
  });
});

describe('mech battle scene', () => {
  it('puts a mech on each side and has them trade fire for two to three seconds', () => {
    const plan = planMechScene(stage(), seeded(3));
    expect(plan.mechs[0].side).toBe('left');
    expect(plan.mechs[1].side).toBe('right');
    const times = plan.shots.map((shot) => shot.at);
    const span = Math.max(...times) - Math.min(...times);
    expect(span).toBeGreaterThanOrEqual(1800);
    expect(span).toBeLessThanOrEqual(3000);
    expect(Math.min(...times)).toBeGreaterThanOrEqual(MECH_FIRE_FROM - 200);
    expect(new Set(plan.shots.map((shot) => shot.from)).size).toBe(2);
    expect(plan.duration).toBe(MECH_MS);
  });

  it('wrecks the board, each tile at most once, with the smoke after the last blast', () => {
    for (let seed = 1; seed < 30; seed += 1) {
      const plan = planMechScene(stage(), seeded(seed));
      const hits = plan.shots.filter((shot) => shot.tile >= 0).map((shot) => shot.tile);
      expect(hits.length).toBeGreaterThanOrEqual(8);
      expect(new Set(hits).size).toBe(hits.length);
      for (const shot of plan.shots) {
        expect(shot.hitAt).toBeGreaterThan(shot.at);
        expect(shot.hitAt).toBeLessThan(SMOKE_FROM + 700);
      }
      // Each mech lands one on the other.
      expect(plan.shots.filter((shot) => shot.tile < 0)).toHaveLength(2);
    }
  });

  it('copes with a tiny board', () => {
    const plan = planMechScene(stage(3, 3), seeded(5));
    const hits = plan.shots.filter((shot) => shot.tile >= 0);
    expect(hits.length).toBeLessThanOrEqual(9);
  });
});
