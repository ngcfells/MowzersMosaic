import { describe, expect, it } from 'vitest';
import {
  MECH_FIRE_FROM,
  cowLift,
  MECH_MS,
  SMOKE_FROM,
  UFO_LIFT_MS,
  planMechScene,
  planUfoScene,
  ufoVariant,
  mechSoundCues,
  ufoSoundCues,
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
  it('flies one or two saucers in from opposite sides and lifts each tile once, inside its stop', () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const plan = planUfoScene(stage(), seeded(seed));
      expect(plan.ufos.length).toBeGreaterThanOrEqual(1);
      expect(plan.ufos.length).toBeLessThanOrEqual(2);
      if (plan.ufos.length === 2) {
        expect(plan.ufos[0]?.side).not.toBe(plan.ufos[1]?.side);
      } else {
        expect(plan.cow).toBe(true);
        expect(plan.variant).toBe('calm');
        expect(plan.ufos[0]?.stops.some((stop) => stop.cow)).toBe(true);
      }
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

  it('brings a cow along about one time in four', () => {
    expect(planUfoScene(stage(), () => 0.05).cow).toBe(true);
    expect(planUfoScene(stage(), () => 0.5).cow).toBe(false);
    const withCow = planUfoScene(stage(), () => 0.05);
    const cowStops = withCow.ufos.flatMap((ufo) => ufo.stops).filter((stop) => stop.cow);
    expect(cowStops).toHaveLength(1);
    // The moo starts as the beam pulls the cow up, long before it is at the saucer (owner, 2027-01-01).
    const lift = cowLift(withCow);
    const stop = cowStops[0];
    expect(lift).not.toBeNull();
    if (lift !== null && stop) {
      expect(lift).toBeGreaterThan(stop.start);
      expect(lift - stop.start).toBeLessThan((stop.end - stop.start) * 0.25);
    }
    if (stop) {
      // The cow rises slowly so it is easy to watch.
      expect(stop.end - stop.start).toBeGreaterThanOrEqual(4000);
    }
    expect(cowLift(planUfoScene(stage(), () => 0.5))).toBeNull();
    // A calm cow run uses one saucer half the time so the cow stands out.
    const firstCow = [0.05, 0.2, 0.1, 0.4];
    let firstIndex = 0;
    const single = planUfoScene(stage(), () => firstCow[firstIndex++] ?? 0.6);
    expect(single.ufos).toHaveLength(1);
    expect(single.ufos[0]?.stops.some((each) => each.cow)).toBe(true);
    const secondCow = [0.05, 0.2, 0.1, 0.6];
    let secondIndex = 0;
    const double = planUfoScene(stage(), () => secondCow[secondIndex++] ?? 0.6);
    expect(double.ufos).toHaveLength(2);
    let cows = 0;
    const random = seeded(7);
    for (let run = 0; run < 2000; run += 1) {
      if (planUfoScene(stage(), random).cow) cows += 1;
    }
    expect(cows).toBeGreaterThan(420);
    expect(cows).toBeLessThan(580);
  });

  it('picks calm, tanks, a saucer fight or a landing', () => {
    expect(ufoVariant(0.1)).toBe('calm');
    expect(ufoVariant(0.74)).toBe('calm');
    expect(ufoVariant(0.78)).toBe('tanks');
    expect(ufoVariant(0.86)).toBe('fight');
    expect(ufoVariant(0.95)).toBe('landing');
    expect(ufoVariant(0.999999)).toBe('landing');
    // One run in four is out of the ordinary, the three twists about evenly.
    const counts: Record<string, number> = { calm: 0, tanks: 0, fight: 0, landing: 0 };
    const random = seeded(11);
    for (let run = 0; run < 3000; run += 1) counts[planUfoScene(stage(), random).variant]! += 1;
    expect(3000 - counts.calm!).toBeGreaterThan(640);
    expect(3000 - counts.calm!).toBeLessThan(860);
    for (const twist of ['tanks', 'fight', 'landing']) {
      expect(counts[twist]).toBeGreaterThan(180);
      expect(counts[twist]).toBeLessThan(330);
    }
  });

  it('lands one saucer, its alien aboard, on tiles it pushes off the board', () => {
    // Draws: cow no, side, landing, then the rest.
    const draws = [0.9, 0.3, 0.95];
    let index = 0;
    const plan = planUfoScene(stage(), () => draws[index++] ?? 0.6);
    expect(plan.variant).toBe('landing');
    const landed = plan.ufos[1]!.stops.filter((stop) => stop.land !== null);
    expect(landed).toHaveLength(1);
    const stop = landed[0]!;
    expect(stop.lifts).toHaveLength(0);
    // The landing waits long enough to see the alien climb out and back in.
    expect(stop.end - stop.start).toBeGreaterThanOrEqual(2400);
    expect(stop.crushed.length).toBeGreaterThan(0);
    expect(stop.land!).toBeGreaterThan(plan.ufos[1]!.y);
    expect(plan.aliens[1]).toBe(true);
    expect(plan.ufos[0]!.stops.every((each) => each.land === null)).toBe(true);
  });

  it('has the tanks shell the saucers while they hover, and the saucers fire back', () => {
    for (let seed = 1; seed < 30; seed += 1) {
      const random = seeded(seed);
      const plan = planUfoScene(stage(), random);
      if (plan.variant !== 'tanks') continue;
      expect(plan.tanks).toHaveLength(2);
      const shells = plan.shots.filter((shot) => shot.kind === 'shell');
      expect(shells.length).toBeGreaterThan(3);
      expect(shells.some((shot) => shot.hitsUfo >= 0)).toBe(true);
      expect(plan.shots.some((shot) => shot.hitsTank >= 0)).toBe(true);
      for (const shot of plan.shots) {
        expect(shot.hitAt).toBeGreaterThan(shot.at);
        expect(shot.hitAt).toBeLessThanOrEqual(plan.duration);
        // Shells leave once the tanks have rolled in.
        if (shot.kind === 'shell') expect(shot.at).toBeGreaterThanOrEqual(650);
      }
    }
  });

  it('has the saucers zap each other, stray shots knocking tiles once each', () => {
    let fights = 0;
    for (let seed = 1; seed < 60; seed += 1) {
      const plan = planUfoScene(stage(), seeded(seed));
      if (plan.variant !== 'fight') continue;
      fights += 1;
      expect(plan.shots.length).toBeGreaterThanOrEqual(2);
      const strays = plan.shots.filter((shot) => shot.tile >= 0).map((shot) => shot.tile);
      const lifted = plan.ufos.flatMap((ufo) => ufo.stops.flatMap((stop) => stop.lifts.map((lift) => lift.tile)));
      expect(new Set([...strays, ...lifted]).size).toBe(strays.length + lifted.length);
      expect(plan.shots.some((shot) => shot.hitsUfo >= 0)).toBe(true);
    }
    expect(fights).toBeGreaterThan(0);
  });
});

describe('scene sounds', () => {
  it('times the saucer sounds to the plan: hums, beams, shots and blasts', () => {
    for (let seed = 1; seed < 40; seed += 1) {
      const plan = planUfoScene(stage(), seeded(seed));
      const cues = ufoSoundCues(plan);
      expect(cues.filter((cue) => cue.sound === 'hum').length).toBeGreaterThanOrEqual(plan.ufos.length);
      expect(cues.some((cue) => cue.sound === 'beam')).toBe(true);
      for (const [index, cue] of cues.entries()) {
        expect(cue.at).toBeGreaterThanOrEqual(0);
        expect(cue.at).toBeLessThanOrEqual(plan.duration);
        if (index > 0) expect(cue.at).toBeGreaterThanOrEqual(cues[index - 1]!.at);
      }
      const zaps = plan.shots.filter((shot) => shot.kind === 'zap').length;
      expect(cues.filter((cue) => cue.sound === 'zap')).toHaveLength(zaps);
    }
  });

  it('has the mechs stomp in, pew their lasers, whoosh their missiles and blast', () => {
    const plan = planMechScene(stage(), seeded(4));
    const cues = mechSoundCues(plan);
    expect(cues.filter((cue) => cue.sound === 'stomp')).toHaveLength(4);
    const lasers = plan.shots.filter((shot) => shot.kind === 'laser').length;
    expect(cues.filter((cue) => cue.sound === 'pew')).toHaveLength(lasers);
    expect(cues.filter((cue) => cue.sound === 'boom')).toHaveLength(plan.shots.length);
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
