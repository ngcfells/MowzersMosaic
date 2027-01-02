import { describe, expect, it } from 'vitest';
import { TUNES, isTune } from '../src/audio/tunes';
import { BAIL_AT, BATTLE_MS, BATTLE_SIDES, BEAM_AT, DRIFT, FLIP, PURSUE_AT, RETREATED_AT, ROUT_AT, TURN_MS, planBattleScene } from '../src/ui/battle';
import { planCheckersScene, planChessScene } from '../src/ui/board-games';
import { planCatArms } from '../src/ui/cat-arm';
import { planCrabScene } from '../src/ui/crab';
import { planFishTank } from '../src/ui/fish-tank';
import { pathAt, samplePath, type PathPoint } from '../src/ui/flight';
import { planHippoScene } from '../src/ui/hippos';
import { planSleighScene } from '../src/seasons/winter-2026/christmas';
import { KNIGHT_ASPECT, planJoustScene } from '../src/ui/joust';
import { crowdCatSvg } from '../src/ui/tourney-crowd';
import { MOWZER } from '../src/ui/pets';
import { planLeafGust } from '../src/ui/leaf-gust';
import { planRobotScene } from '../src/ui/robot-arm';
import {
  HERDS,
  HERD_KINDS,
  HERD_MOST,
  RIDER_RISE_MS,
  planMechScene,
  landingTimes,
  planUfoScene,
  riderVoiceCues,
  type SceneStage,
} from '../src/ui/scenes';
import { lineSwing, planBiplaneScene, planHelicopterScene, planHotAirScene, ropeAt } from '../src/ui/sky-scenes';
import { DANCE_MS, heartFlight, heartSide, planSaucerDance } from '../src/ui/sky-shows';
import { SHUFFLE_VARIANTS, VariantPicker, WIN_VARIANTS, pickVariant } from '../src/ui/variants';

/** A board on a phone, or a narrow one in the middle of a wide table. */
function stage(wide = false, columns = 9, rows = 12, size = 40): SceneStage {
  const left = wide ? 460 : 8;
  const top = 100;
  const tiles = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < columns; x += 1) {
      tiles.push({ x: left + size * (x + 0.5), y: top + size * (y + 0.5), size });
    }
  }
  const board = { left, top, right: left + columns * size, bottom: top + rows * size };
  return {
    table: wide ? { left: 20, top: 90, right: 1260, bottom: 600 } : board,
    board,
    tiles,
    view: wide ? { width: 1280, height: 760 } : { width: 376, height: 760 },
  };
}

const SMALL = stage(false, 5, 5, 60);
const STAGES = [stage(), stage(true), SMALL];

function seeded(seed: number): () => number {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}

/** Runs a check for every variant, on every stage, with several rolls of the dice. */
function each<T extends string>(
  variants: readonly T[],
  check: (variant: T, stage: SceneStage, random: () => number) => void,
): void {
  for (const variant of variants) {
    for (const place of STAGES) {
      for (let seed = 1; seed <= 25; seed += 1) check(variant, place, seeded(seed * 7919));
    }
  }
}

function expectInOrder(path: readonly PathPoint[]): void {
  for (let index = 1; index < path.length; index += 1) {
    expect(path[index]!.at).toBeGreaterThanOrEqual(path[index - 1]!.at);
  }
}

function expectOffScreen(path: readonly PathPoint[], width: number, place: SceneStage): void {
  for (const point of [path[0]!, path[path.length - 1]!]) {
    const inside =
      point.x > -width * 0.45 &&
      point.x < place.view.width + width * 0.45 &&
      point.y > -width * 0.2 &&
      point.y < place.view.height + width * 0.2;
    expect(inside).toBe(false);
  }
}

function expectOnce(tiles: readonly number[], place: SceneStage): void {
  expect(new Set(tiles).size).toBe(tiles.length);
  for (const tile of tiles) expect(place.tiles[tile]).toBeDefined();
}

function expectSoundsInTime(
  cues: readonly { at: number }[],
  duration: number,
): void {
  expect(cues.length).toBeGreaterThan(0);
  for (const cue of cues) {
    expect(cue.at).toBeGreaterThanOrEqual(0);
    expect(cue.at).toBeLessThanOrEqual(duration);
  }
}

describe('picking a variant', () => {
  it('gives every animation more than one variant, each named once', () => {
    for (const list of [...Object.values(SHUFFLE_VARIANTS), ...Object.values(WIN_VARIANTS)]) {
      expect(list.length).toBeGreaterThanOrEqual(2);
      expect(new Set(list).size).toBe(list.length);
    }
  });

  it('never plays the same variant twice in a row, and gets round to all of them', () => {
    const picker = new VariantPicker();
    for (const kind of Object.keys(SHUFFLE_VARIANTS) as (keyof typeof SHUFFLE_VARIANTS)[]) {
      const seen = new Set<string>();
      let last = '';
      for (let run = 0; run < 200; run += 1) {
        const variant = picker.shuffle(kind);
        expect(variant).not.toBe(last);
        last = variant;
        seen.add(variant);
      }
      expect(seen.size).toBe(SHUFFLE_VARIANTS[kind].length);
    }
  });

  it('blows leaves only with Fall and petals only with Hanami, never the same twice in a row (owner, 2027-01-02)', () => {
    const picker = new VariantPicker();
    const plays = (kind: 'leaf-pile' | 'blossom-wind' | 'paws') => {
      const seen = new Set<string>();
      let last = '';
      for (let run = 0; run < 300; run += 1) {
        const played = picker.withWind(kind);
        const now = `${played}:${picker.shuffle(played)}`;
        if (kind !== 'paws') expect(now).not.toBe(last);
        last = now;
        seen.add(now);
      }
      return [...seen].sort();
    };
    expect(plays('leaf-pile')).toEqual(['gust:changing-wind', 'gust:leaves', 'gust:pounce', 'gust:whirlwind', 'leaf-pile:geese', 'leaf-pile:leaf-pile']);
    expect(plays('blossom-wind')).toEqual(['blossom-wind:petal-wind', 'blossom-wind:rolling-dango', 'gust:blossom']);
    expect(plays('paws').every((each) => each.startsWith('paws:'))).toBe(true);
  });

  it('copes with a list of one and with the edges of the roll', () => {
    expect(pickVariant(['only'], 'only')).toBe('only');
    expect(pickVariant(['a', 'b', 'c'], undefined, () => 0)).toBe('a');
    expect(pickVariant(['a', 'b', 'c'], undefined, () => 0.999999)).toBe('c');
    expect(pickVariant(['a', 'b', 'c'], 'a', () => 0)).toBe('b');
  });
});

describe('paths', () => {
  it('waits at either end and runs evenly between', () => {
    const path = [
      { at: 100, x: 0, y: 0, turn: 0 },
      { at: 200, x: 10, y: 20, turn: 40 },
    ];
    expect(pathAt(path, 0).x).toBe(0);
    expect(pathAt(path, 150)).toMatchObject({ x: 5, y: 10, turn: 20 });
    expect(pathAt(path, 900).y).toBe(20);
  });

  it('turns the nose steadily all the way round a loop', () => {
    const circle = (along: number) => ({
      x: Math.sin(along * Math.PI * 2) * 50,
      y: -(1 - Math.cos(along * Math.PI * 2)) * 50,
    });
    const path = samplePath(circle, 0, 1000, 40, 1);
    for (let index = 1; index < path.length; index += 1) {
      expect(Math.abs(path[index]!.turn - path[index - 1]!.turn)).toBeLessThan(20);
    }
    expect(Math.abs(path[40]!.turn - path[0]!.turn)).toBeGreaterThan(300);
  });
});

describe('fish variants', () => {
  it('cross slowly enough to watch and are gone in time', () => {
    const area = { left: 20, top: 100, right: 420, bottom: 700 };
    for (const variant of SHUFFLE_VARIANTS.fish) {
      for (let seed = 1; seed < 25; seed += 1) {
        const plan = planFishTank(seed % 2 ? 'left' : 'right', area, seeded(seed), variant);
        for (const fish of plan.fishes) {
          // Slow enough to see each fish.
          expect(fish.duration).toBeGreaterThanOrEqual(variant === 'chase' ? 1500 : 3000);
          expect(fish.delay + fish.duration).toBeLessThanOrEqual(plan.duration);
        }
      }
    }
  });

  it('come in one after another, not all at once', () => {
    const area = { left: 20, top: 100, right: 420, bottom: 700 };
    for (const variant of ['staggered', 'parade'] as const) {
      const plan = planFishTank('left', area, seeded(5), variant);
      const starts = plan.fishes.map((fish) => fish.delay).sort((a, b) => a - b);
      expect(starts[starts.length - 1]! - starts[0]!).toBeGreaterThan(1500);
    }
  });
});

describe('herds', () => {
  it('beams up every one of the herd, one after another, each with its own voice', () => {
    const counts = new Set<number>();
    for (const variant of ['cows', 'goats', 'horses', 'people', 'farm'] as const) {
      for (const place of STAGES) {
        for (let seed = 1; seed < 15; seed += 1) {
          const plan = planUfoScene(place, seeded(seed), variant);
          expect(plan.cow).toBe(false);
          const riders = plan.ufos.flatMap((ufo) => ufo.stops.flatMap((stop) => stop.riders));
          const kind = HERD_KINDS[variant];
          if (kind) {
            for (const ufo of plan.ufos) {
              const aboard = ufo.stops.flatMap((stop) => stop.riders);
              expect(aboard.length).toBeGreaterThanOrEqual(1);
              expect(aboard.length).toBeLessThanOrEqual(HERD_MOST);
              expect(new Set(aboard.map((rider) => rider.kind))).toEqual(new Set([kind]));
              counts.add(aboard.length);
            }
          } else {
            expect(riders.map((rider) => rider.kind)).toEqual(HERDS[variant]);
          }
          for (const ufo of plan.ufos) {
            for (const stop of ufo.stops) {
              for (const rider of stop.riders) {
                expect(rider.at).toBeGreaterThanOrEqual(stop.start);
                expect(rider.at + RIDER_RISE_MS).toBeLessThanOrEqual(stop.end);
              }
              const starts = stop.riders.map((rider) => rider.at);
              expect(new Set(starts).size).toBe(starts.length);
            }
          }
          const voices = riderVoiceCues(plan);
          expect(voices).toHaveLength(riders.length);
          // Each calls as the beam starts to pull it up (owner, 2027-01-01).
          for (const rider of riders) expect(voices.some((cue) => cue.voice === rider.kind && cue.at <= rider.at && cue.at > rider.at - 200)).toBe(true);
          expectSoundsInTime(voices, plan.duration);
          for (const cue of voices) {
            expect(cue.rate).toBeGreaterThan(0.7);
            expect(cue.rate).toBeLessThan(1.4);
          }
        }
      }
    }
    expect([...counts].sort()).toEqual([1, 2, 3]);
  });

  it('lands one cat, who meows outside and is not in the dome meanwhile, and seldom a cow', () => {
    let cows = 0;
    for (const place of STAGES) {
      for (let seed = 1; seed <= 100; seed += 1) {
        const plan = planUfoScene(place, seeded(seed * 7919), 'landing');
        if (plan.cow) cows += 1;
        const landings = plan.ufos.flatMap((ufo) => ufo.stops).filter((stop) => stop.land !== null);
        expect(landings).toHaveLength(1);
        const { duck, out, meow, back, seated } = landingTimes(landings[0]!);
        const order = [landings[0]!.start, duck, out, meow, back, seated, landings[0]!.end];
        expect(order).toEqual([...order].sort((a, b) => a - b));
        expect(riderVoiceCues(plan)).toEqual([expect.objectContaining({ voice: 'meow', at: meow })]);
      }
    }
    expect(cows).toBeLessThan(45);
  });

  it('brings no herd in the other saucer variants', () => {
    const plan = planUfoScene(stage(), seeded(3), 'fleet');
    expect(plan.ufos).toHaveLength(3);
    expect(riderVoiceCues(plan)).toHaveLength(0);
  });
});

describe('things that go away', () => {
  it('never do so by an animation of visibility, which browsers apply seconds late', () => {
    const sources = import.meta.glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    expect(Object.keys(sources).length).toBeGreaterThan(100);
    expect(Object.keys(sources).filter((path) => /\bvisibility: '(visible|hidden)'/.test(sources[path]!))).toEqual([]);
    expect(Object.keys(sources).filter((path) => /\bvisibility: [a-z]+ .*\?/.test(sources[path]!))).toEqual([]);
  });
});

describe('hippos', () => {
  it('eat each tile once, and have time to open, bite and go back between lunges', () => {
    each(SHUFFLE_VARIANTS.hippos, (variant, place, random) => {
      const plan = planHippoScene(place, random, variant);
      expect(plan.hippos).toHaveLength({ four: 4, two: 2, marbles: 4, giant: 1, kitties: 4 }[variant]);
      const eaten = plan.hippos.flatMap((hippo) => hippo.lunges.flatMap((lunge) => lunge.tiles));
      expectOnce([...eaten, ...plan.marbles.map((marble) => marble.tile)], place);
      expect(eaten.length + plan.marbles.length).toBeGreaterThan(12);
      for (const hippo of plan.hippos) {
        let ready = hippo.enterAt + 420;
        for (const lunge of hippo.lunges) {
          // Keyframes must run forwards: 250 ms out and 230 ms back.
          expect(lunge.biteAt - 250).toBeGreaterThanOrEqual(ready);
          ready = lunge.biteAt + 230;
        }
        expect(ready).toBeLessThanOrEqual(plan.duration - 420);
      }
      if (variant === 'marbles' || variant === 'kitties') {
        // Few enough to see each one eaten: a dozen, and three that get away over the edge once the cats are done.
        const away = plan.marbles.filter(({ escapes }) => escapes);
        expect(plan.marbles).toHaveLength(15);
        expect(away).toHaveLength(3);
        const box = place.board ?? place.table;
        const lastBite = Math.max(...plan.hippos.flatMap(({ lunges }) => lunges.map(({ biteAt }) => biteAt)));
        for (const { stops, size } of away) {
          const end = stops.at(-1)!;
          expect(end.at).toBeGreaterThan(lastBite);
          expect(end.at).toBeLessThan(plan.duration);
          expect(end.x < box.left - size || end.x > box.right + size).toBe(true);
          expect(end.y < box.top - size || end.y > box.bottom + size).toBe(true);
        }
      }
      for (const marble of plan.marbles) {
        for (let stop = 1; stop < marble.stops.length; stop += 1) {
          expect(marble.stops[stop]!.at).toBeGreaterThan(marble.stops[stop - 1]!.at);
        }
      }
      expectSoundsInTime(plan.sounds, plan.duration);
    });
  });
});

describe('balloons, biplanes and helicopters', () => {
  it('fly hot-air balloons that carry tiles off or bomb them with sand', () => {
    each(SHUFFLE_VARIANTS.hotair, (variant, place, random) => {
      const plan = planHotAirScene(place, random, variant);
      const carried = plan.balloons.flatMap((balloon) => balloon.carries);
      expectOnce([...carried.map((each) => each.tile), ...plan.knocks.map((knock) => knock.tile)], place);
      expect(carried.length + plan.knocks.length).toBeGreaterThan(5);
      for (const balloon of plan.balloons) {
        expectInOrder(balloon.path);
        expectOffScreen(balloon.path, balloon.width, place);
        for (const each of balloon.carries) {
          expect(each.at).toBeGreaterThan(balloon.path[0]!.at);
          expect(each.at).toBeLessThan(balloon.path[balloon.path.length - 1]!.at);
        }
      }
      expect(plan.bags.length > 0).toBe(variant === 'sandbags');
      expect(plan.duration).toBeLessThan(7500);
      expectSoundsInTime(plan.sounds, plan.duration);
    });
  });

  it('fly biplanes from one side of the screen to the other', () => {
    each(SHUFFLE_VARIANTS.biplanes, (variant, place, random) => {
      const plan = planBiplaneScene(place, random, variant);
      expectOnce(plan.knocks.map((knock) => knock.tile), place);
      expect(plan.knocks.length).toBeGreaterThan(5);
      for (const plane of plan.planes) {
        expectInOrder(plane.path);
        expectOffScreen(plane.path, plane.width, place);
        // A banner is only ever towed from left to right, so that it reads the right way.
        if (plane.banner) expect(plane.facing).toBe(1);
      }
      expect(plan.planes.some((plane) => plane.banner)).toBe(variant === 'banner');
      expect(plan.tracers.length > 0).toBe(variant === 'dogfight');
      expect(plan.engines).toHaveLength(plan.planes.length);
      expect(plan.duration).toBeLessThan(7500);
      expectSoundsInTime([...plan.sounds, ...plan.engines], plan.duration);
      for (const engine of plan.engines) expect(engine.at + engine.duration).toBeLessThanOrEqual(plan.duration);
    });
  });

  it('winch tiles up with helicopters, or blow them away', () => {
    each(SHUFFLE_VARIANTS.helicopters, (variant, place, random) => {
      const plan = planHelicopterScene(place, random, variant);
      const carried = plan.helicopters.flatMap((each) => each.carries.map((tile) => tile.tile));
      expectOnce([...carried, ...plan.knocks.map((knock) => knock.tile)], place);
      expect(variant === 'airlift' ? carried.length : plan.knocks.length).toBeGreaterThan(3);
      for (const helicopter of plan.helicopters) {
        expectInOrder(helicopter.path);
        expectOffScreen(helicopter.path, helicopter.width, place);
      }
      expect(plan.duration).toBeLessThan(7500);
      expectSoundsInTime(plan.sounds, plan.duration);
    });
  });
});

describe('battles', () => {
  it('puts both sides in the field, has both shoot, and beats one of them', () => {
    const beaten = new Set<number>();
    each(SHUFFLE_VARIANTS.battle, (variant, place, random) => {
      const plan = planBattleScene(place, random, variant);
      beaten.add(plan.beaten);
      for (const team of [0, 1] as const) {
        const side = plan.units.filter((unit) => unit.team === team);
        expect(side.map((unit) => unit.kind)).toEqual(BATTLE_SIDES[variant][team]);
        expect(new Set(side.map((unit) => unit.facing)).size).toBe(1);
        expect(plan.shots.some((shot) => plan.units[shot.shooter]?.team === team)).toBe(true);
      }
      expect(plan.units[0]!.facing).not.toBe(plan.units[plan.units.length - 1]!.facing);
      expectOnce(plan.knocks.map((knock) => knock.tile), place);
      expect(plan.knocks.length).toBeGreaterThan(7);
      for (const shot of plan.shots) {
        expect(shot.hitAt).toBeGreaterThan(shot.at);
        // Nobody shoots their own side.
        if (shot.hits >= 0) {
          expect(plan.units[shot.hits]!.team).not.toBe(plan.units[shot.shooter]!.team);
        }
      }
      for (const unit of plan.units) {
        expectInOrder(unit.path);
        expect(unit.fate === null).toBe(unit.team !== plan.beaten);
        // Only a wreck is still on the field at the end.
        if (unit.fate !== 'wreck') expectOffScreen(unit.path, unit.width, place);
        expect(unit.path[unit.path.length - 1]!.at).toBeLessThanOrEqual(plan.duration);
      }
      expectSoundsInTime(plan.sounds, plan.duration);
    });
    expect(beaten.size).toBe(2);
  });
});

describe('the end of a battle', () => {
  /** Every battle as it comes, and once more with the cats beaten, which is rare. */
  const eachBattle = (check: (plan: ReturnType<typeof planBattleScene>, place: SceneStage) => void) =>
    each(SHUFFLE_VARIANTS.battle, (variant, place, random) => {
      check(planBattleScene(place, random, variant), place);
      let rolls = 0;
      check(planBattleScene(place, () => ((rolls += 1) === 1 ? 0.99 : random()), variant), place);
    });

  it('has every driver out of a lost vehicle before it is lost, and off the screen (owner, 2027-01-01)', () => {
    let fliers = 0;
    eachBattle((plan, place) => {
      const lost = [...plan.units.entries()].filter(([, unit]) => unit.fate === 'wreck' || unit.fate === 'crash').map(([index]) => index);
      expect(plan.bails.filter(({ mate }) => !mate).map((bail) => bail.unit)).toEqual(lost);
      for (const bail of plan.bails) {
        const unit = plan.units[bail.unit]!;
        expectInOrder(bail.path);
        expect(Math.abs(pathAt(bail.path, plan.duration).x - place.view.width / 2)).toBeGreaterThanOrEqual(place.view.width / 2 + bail.width * 0.5);
        const [first, last] = [bail.path[0]!, bail.path[bail.path.length - 1]!];
        if (plan.flip?.tank === bail.unit) {
          // The crew is out before the light lifts the tank.
          expect(pathAt(unit.path, first.at)).toMatchObject({ y: pathAt(unit.path, ROUT_AT).y, turn: 0 });
        } else {
          expect(first.at).toBe(unit.kind === 'saucer' ? BEAM_AT : BAIL_AT);
          expect(first.at).toBeLessThan(ROUT_AT);
        }
        // A saucer beams its pilot down, all the way before it is hit, and fires no more.
        expect(Boolean(bail.beam)).toBe(unit.kind === 'saucer');
        expect(bail.chute).toBe(unit.kind === 'helicopter' || unit.kind === 'biplane');
        if (bail.beam) {
          expect(bail.landAt).toBeLessThan(ROUT_AT);
          for (const shot of plan.shots) if (shot.shooter === bail.unit) expect(shot.at).toBeLessThanOrEqual(BEAM_AT);
        }
        expect(last.at).toBeLessThan(plan.duration);
        expect(plan.duration).toBeLessThan(9500);
        if (bail.landAt === null) {
          // Under a parachute: all with one wind, slowly, never up again once it is open, and off over the side while still in the air.
          fliers += 1;
          expect(bail.chute).toBe(true);
          expect(new Set(plan.bails.filter(({ chute }) => chute).map(({ path }) => path[path.length - 1]!.x < 0)).size).toBe(1);
          expect(last.at - first.at).toBeGreaterThanOrEqual(DRIFT.least);
          const open = bail.path.filter(({ at }) => at >= BAIL_AT + 500);
          open.slice(1).forEach(({ y }, index) => expect(y).toBeGreaterThanOrEqual(open[index]!.y));
          expect(last.y).toBeLessThan(place.view.height - bail.width * 0.5);
          continue;
        }
        expect(last.x < 0).toBe(unit.facing === 1);
        const land = pathAt(bail.path, bail.landAt);
        expect(land.x).toBeGreaterThan(0);
        expect(land.x).toBeLessThan(place.view.width);
        expect(land.y).toBeLessThan(place.view.height);
      }
    });
    expect(fliers).toBeGreaterThan(0);
  });

  it('brings each craft down from the speed and the angle it had (owner, 2027-01-01)', () => {
    const seen = new Set<string>();
    eachBattle((plan, place) => {
      for (const unit of plan.units.filter(({ fate }) => fate === 'crash')) {
        seen.add(unit.kind);
        expectInOrder(unit.path);
        const [hit, end] = [pathAt(unit.path, ROUT_AT), unit.path[unit.path.length - 1]!];
        // All of it is off the screen, in good time.
        const out = end.x < -unit.width || end.x > place.view.width + unit.width || end.y > place.view.height + unit.height * 0.5;
        expect(out, `${unit.kind} ${JSON.stringify([pathAt(unit.path, ROUT_AT - 100), hit, end])}`).toBe(true);
        expect(end.at).toBeLessThanOrEqual(ROUT_AT + 3000);
        if (unit.kind === 'helicopter') {
          expect(end.at - ROUT_AT).toBeLessThan(1200);
          expect(Math.abs(end.x - hit.x)).toBeLessThan(unit.width);
        } else if (unit.kind === 'biplane') {
          // No jump in its speed: it goes on as it flew.
          const [before, after] = [pathAt(unit.path, ROUT_AT - 50), pathAt(unit.path, ROUT_AT + 50)];
          expect(Math.abs(after.x - hit.x - (hit.x - before.x))).toBeLessThan(5);
          expect(Math.abs(after.turn - hit.turn)).toBeLessThan(25);
        }
      }
    });
    expect(seen).toEqual(new Set(['helicopter', 'biplane', 'saucer']));
  });

  it('has a saucer turn a tank over now and then (owner, 2027-01-01)', () => {
    let [flips, fights] = [0, 0];
    each(['everyone'] as const, (variant, place, random) => {
      if (planBattleScene(place, random, variant).flip) flips += 1;
      fights += 1;
      // Low rolls: the cats win, and a tank is turned over.
      const { flip, units, bails, duration } = planBattleScene(place, () => 0.19 * random(), variant);
      if (!flip) throw new Error('No tank is turned over.');
      const [saucer, tank] = [units[flip.saucer]!, units[flip.tank]!];
      expect([saucer.kind, saucer.fate, tank.kind, tank.fate]).toEqual(['saucer', null, 'tank', 'wreck']);
      const at = (time: number) => pathAt(tank.path, time);
      // The saucer is all on the screen while it does it, over the tank, and takes its time (owner).
      for (let time = FLIP.at; time <= FLIP.down; time += 100) {
        const { x, y } = pathAt(saucer.path, time);
        expect(x - saucer.width * 0.5).toBeGreaterThanOrEqual(0);
        expect(x + saucer.width * 0.5).toBeLessThanOrEqual(place.view.width);
        expect(y - saucer.height * 0.5).toBeGreaterThan(0);
        expect(Math.abs(x - at(time).x)).toBeLessThan(tank.width * 0.5);
      }
      expect(pathAt(saucer.path, FLIP.drop).x).toBeCloseTo(at(FLIP.drop).x);
      expect(duration).toBe(FLIP.end);
      // Under the saucer all the time, and on its back at the end.
      expect(at(FLIP.drop).y).toBeLessThan(at(FLIP.at).y);
      expect(at(FLIP.drop).y - tank.height * 0.5).toBeGreaterThan(pathAt(saucer.path, FLIP.drop).y + saucer.height * 0.2);
      expect(Math.abs(at(FLIP.end).turn)).toBe(180);
      expect(bails.filter(({ unit }) => unit === flip.tank)).toHaveLength(2);
    });
    expect(flips).toBeGreaterThan(fights * 0.05);
    expect(flips).toBeLessThan(fights * 0.35);
  });

  it('has the beaten side wrecked, shot down or nearly gone before the winners give chase', () => {
    each(SHUFFLE_VARIANTS.battle, (variant, place, random) => {
      const plan = planBattleScene(place, random, variant);
      const ground = (unit: { kind: string }) => unit.kind === 'tank' || unit.kind === 'mech';
      for (const unit of plan.units) {
        const start = pathAt(unit.path, ROUT_AT).x;
        const end = unit.path[unit.path.length - 1]!;
        const along = (time: number) => (pathAt(unit.path, time).x - start) * unit.facing;
        if (unit.fate === 'retreat' && unit.kind !== 'biplane') {
          const home = (end.x - start) * unit.facing;
          expect(home).toBeLessThan(0);
          expect(along(ROUT_AT + TURN_MS)).toBeCloseTo(0);
          expect(along(PURSUE_AT) / home).toBeGreaterThan(0.75);
          expect(end.at).toBe(RETREATED_AT);
        } else if (plan.flip && unit === plan.units[plan.flip.saucer]) {
          expect(end.x > 0).toBe(unit.facing === 1);
        } else if (unit.fate === null && unit.kind !== 'biplane') {
          expect(along(PURSUE_AT)).toBeCloseTo(0);
          expect(along(BATTLE_MS)).toBeGreaterThan(0);
        } else if (unit.fate === null) {
          // Planes do not wait: they are in again, from behind, and away over the far side.
          expect(end.at).toBeGreaterThan(ROUT_AT);
          expect(end.x > 0).toBe(unit.facing === 1);
        }
      }
      const routed = plan.units.filter((unit) => unit.team === plan.beaten && ground(unit));
      if (routed.length > 0) {
        expect(new Set(routed.map((unit) => unit.fate))).toEqual(new Set(['wreck', 'retreat']));
      }
    });
  });
});

describe('ropes', () => {
  it('keep every tile on the end of its line, however it swings', () => {
    let widest = 0;
    each(['airlift'] as const, (variant, place, random) => {
      for (const carrier of planHelicopterScene(place, random, variant).helicopters) {
        const swing = lineSwing(carrier);
        const end = carrier.path[carrier.path.length - 1]!.at;
        for (const carried of carrier.carries) {
          const tile = place.tiles[carried.tile]!;
          const lifted = ropeAt(carrier, swing, carried, tile, carried.at);
          expect(lifted.tile).toEqual({ x: tile.x, y: tile.y });
          for (let time = carried.at + 450; time < end; time += 100) {
            const rope = ropeAt(carrier, swing, carried, tile, time);
            const [dx, dy] = [rope.tile.x - rope.top.x, rope.tile.y - rope.top.y];
            expect(Math.hypot(dx, dy)).toBeCloseTo(carried.below - carrier.height * 0.48, 3);
            expect(Math.atan2(-dx, dy)).toBeCloseTo(swing(time), 3);
            widest = Math.max(widest, Math.abs(swing(time)));
          }
        }
        // It trails behind as the helicopter makes off.
        expect(Math.sign(swing(end - 400))).toBe(carrier.facing);
      }
    });
    expect(widest).toBeGreaterThan(0.2);
    expect(widest).toBeLessThan(0.9);
  });
});

describe('jousting', () => {
  it('rides cat knights at each other, and only unhorses one where it should', () => {
    each(SHUFFLE_VARIANTS.joust.filter((variant) => !variant.endsWith('salute')), (variant, place, random) => {
      const plan = planJoustScene(place, random, variant);
      expect(plan.rides.filter((ride) => ride.falls)).toHaveLength(variant.endsWith('passes') ? 0 : 1);
      expect(plan.clashes).toHaveLength(variant.endsWith('unseated') ? 1 : 2);
      expect(plan.rides.some((ride) => ride.salute)).toBe(variant.endsWith('unseated'));
      const vacuums = variant.startsWith('vacuum-');
      expect(plan.steed).toBe(vacuums ? 'vacuum' : 'capybara');
      // Vacuums suck the tiles up; capybaras kick them.
      expect(plan.sucked.length > 0).toBe(vacuums);
      const cleared = [...plan.knocks, ...plan.sucked].map((entry) => entry.tile);
      expectOnce(cleared, place);
      expect(cleared.length).toBeGreaterThan(8);
      for (const ride of plan.rides) {
        expectInOrder(ride.path);
        expectOffScreen(ride.path, ride.width, place);
      }
      const saluting = plan.rides.find((ride) => ride.salute);
      const fallen = plan.rides.find((ride) => ride.falls);
      // It is the winner, in the same colours, who rides back.
      if (saluting && fallen) expect(saluting.livery).not.toBe(fallen.livery);
      // The winner's arms are hung up, or both knights' when neither fell; never the loser's.
      const hung = plan.banners.map((banner) => banner.livery);
      expect(hung).toHaveLength(variant.endsWith('unseated') ? 1 : variant.endsWith('passes') ? 2 : 3);
      expect(new Set(hung).size).toBe(hung.length);
      if (fallen) expect(hung).not.toContain(fallen.livery);
      if (saluting) expect(hung).toEqual([saluting.livery]);
      for (const banner of plan.banners) {
        expect(plan.rides.some((ride) => ride.livery === banner.livery)).toBe(true);
        expect(banner.x - banner.width / 2).toBeGreaterThanOrEqual(0);
        expect(banner.x + banner.width / 2).toBeLessThanOrEqual(place.view.width);
        expect(plan.duration - banner.at).toBeGreaterThan(1900);
      }
      expect(plan.duration).toBeLessThan(9000);
      expectSoundsInTime([...plan.sounds, ...plan.voices], plan.duration);
    });
  });
});

describe('the salute', () => {
  it('has one knight halt in the middle before a crowd, and go off when its banner has unrolled down to its helm', () => {
    each(['salute', 'vacuum-salute'] as const, (variant, place, random) => {
      const plan = planJoustScene(place, random, variant);
      expect(plan.rides).toHaveLength(1);
      const ride = plan.rides[0]!;
      const { from, to } = ride.halt!;
      expectInOrder(ride.path);
      expectOffScreen(ride.path, ride.width, place);
      // It stands still in the middle while it salutes.
      const stands = ride.path.filter(({ at }) => at >= from && at <= to);
      expect(new Set(stands.map(({ x, y }) => `${x} ${y}`)).size).toBe(1);
      const board = place.board ?? place.table;
      expect(stands[0]!.x).toBeCloseTo((board.left + board.right) / 2, 3);
      expect(plan.banners).toHaveLength(1);
      expect(plan.banners[0]).toMatchObject({ livery: ride.livery });
      // Unrolling starts with the salute, and two thirds are down as it sets off: about at the helm, never lower than the saddle.
      const banner = plan.banners[0]!;
      expect(banner.at).toBeGreaterThan(from);
      expect((to - banner.at) / banner.unrolls!).toBeCloseTo(2 / 3, 2);
      const tall = banner.width * 1.4;
      const roll = banner.y - tall / 2 + tall * 0.7;
      const top = stands[0]!.y - (ride.width * KNIGHT_ASPECT) / 2;
      expect(roll).toBeGreaterThan(top - ride.width * KNIGHT_ASPECT * 0.25);
      expect(roll).toBeLessThan(top + ride.width * KNIGHT_ASPECT * 0.4);
      expect(banner.y - tall / 2).toBeGreaterThanOrEqual(0);
      // One stanza is over before the other begins, and the second is heard to its end.
      const [comes, goes] = plan.voices.filter(({ voice }) => isTune(voice));
      expect([comes?.voice, goes?.voice]).toEqual(['salute-in', 'salute-out']);
      expect(comes!.at + TUNES['salute-in'].ms).toBeLessThan(goes!.at);
      expect(goes!.at + TUNES['salute-out'].ms).toBeLessThanOrEqual(plan.duration);
      expect(plan.duration).toBeLessThan(10100);
      // A vacuum sucks the tiles up, hums lower while it stands, and has no hoofs.
      const vacuum = variant === 'vacuum-salute';
      expect(plan.steed).toBe(vacuum ? 'vacuum' : 'capybara');
      expect(plan.knocks.length > 0).toBe(!vacuum);
      expect(plan.voices.some(({ voice }) => voice === 'gallop')).toBe(!vacuum);
      expect(plan.engines).toHaveLength(vacuum ? 1 : 0);
      for (const { at, duration, rates } of plan.engines) {
        const rateAt = (when: number) => rates[Math.round(((when - at) / duration) * (rates.length - 1))]!;
        expect(rateAt((from + to) / 2)).toBeLessThan(rateAt(from - 800));
        expect(rateAt(to + 800)).toBe(rateAt(from - 800));
      }
      const gone = [...plan.knocks, ...plan.sucked].map(({ tile }) => tile);
      expectOnce(gone, place);
      expect(gone.length).toBeGreaterThan(5);
      expectSoundsInTime([...plan.sounds, ...plan.voices], plan.duration);
      // The crowd is in the foreground: under the hoofs, from side to side, and down to the lower edge.
      const { cats, watched } = plan.crowd!;
      const ground = stands[0]!.y + (ride.width * KNIGHT_ASPECT) / 2;
      for (const cat of cats) expect(cat.y - cat.width * 0.65).toBeGreaterThan(ground - cat.width * 0.12);
      expect(Math.min(...cats.map(({ x }) => x))).toBeLessThan(ride.width);
      expect(Math.max(...cats.map(({ x }) => x))).toBeGreaterThan(place.view.width - ride.width);
      expect(cats.filter(({ coat }) => coat === MOWZER).length).toBeLessThanOrEqual(1);
      expect(watched[0]!.at).toBe(0);
      for (const cat of cats) expect(cat.cheerAt).toBeGreaterThan(from);
    });
  });

  it('has each of the ten knights in turn before any comes again', () => {
    const random = seeded(5);
    const turns = Array.from({ length: 40 }, () => planJoustScene(stage(), random, 'salute').rides[0]!.livery);
    // Other tests may have begun a round: whole rounds are found after it.
    const first = turns.findIndex((_, at) => new Set(turns.slice(at, at + 10)).size === 10 && new Set(turns.slice(at + 10, at + 20)).size === 10);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(first).toBeLessThan(10);
    expect(turns.slice(first, first + 10)).not.toEqual(turns.slice(first + 10, first + 20));
  });

  it('has turkey legs and grilled fish in the crowd, two of each at most, at times bitten', () => {
    const random = seeded(9);
    const crowds = Array.from({ length: 400 }, () => planJoustScene(stage(), random, 'salute').crowd!);
    for (const food of ['turkey-leg', 'grilled-fish']) {
      const had = crowds.map(({ cats }) => cats.filter(({ holds }) => holds === food));
      expect(Math.max(...had.map(({ length }) => length))).toBe(2);
      expect([...new Set(had.flat().map(({ bites }) => bites))].sort()).toEqual([0, 1, 2]);
    }
    const eaters = crowds.map(({ cats }) => cats.filter(({ bites }) => bites !== undefined));
    for (const eater of eaters.flat().slice(0, 60)) expect(crowdCatSvg(eater).includes('mask="url(#treat-bite-')).toBe(eater.bites! > 0);
    const share = eaters.filter(({ length }) => length > 0).length / crowds.length;
    expect(share).toBeGreaterThan(0.6);
    expect(share).toBeLessThan(0.9);
  });

  it('has one cat hit its neighbor with what it eats at times, who takes it and has a bite', () => {
    let seen = 0;
    each(['salute', 'vacuum-salute'] as const, (variant, place, random) => {
      for (let turn = 0; turn < 6; turn += 1) {
        const plan = planJoustScene(place, random, variant);
        const { squabble, cats } = plan.crowd!;
        if (!squabble) continue;
        seen += 1;
        const { waver, taker, at } = squabble;
        expect(taker.takes).toEqual({ holds: waver.holds, bites: waver.bites });
        expect(taker.holds).toBe('nothing');
        expect([taker.row, taker.y, taker.width, taker.side]).toEqual([waver.row, waver.y, waver.width, -waver.side]);
        // They face each other, both whole on the screen, and the one who hits is drawn over the other.
        expect(Math.sign(taker.x - waver.x)).toBe(waver.side);
        for (const { x, width } of [waver, taker]) expect(Math.abs(x - place.view.width / 2) + width / 4).toBeLessThan(place.view.width / 2);
        expect(cats.indexOf(waver)).toBe(cats.indexOf(taker) + 1);
        // It is over before the crowd goes down.
        expect(at + 2600 + 7 * 190).toBeLessThan(plan.duration - 500);
        expect(plan.sounds.map(({ sound }) => sound)).toEqual(['tok', 'chomp', 'chomp']);
      }
    });
    expect(seen).toBeGreaterThan(5);
  });
});

describe('the other animations, every variant', () => {
  it('plan without trouble on any board and stay within a sensible time', () => {
    const { view } = stage();
    const area = stage().board!;
    for (let seed = 1; seed < 12; seed += 1) {
      for (const variant of SHUFFLE_VARIANTS.paws) {
        const arms = planCatArms({ direction: 'left', area, view, variant });
        expect(arms.length).toBeGreaterThan(0);
      }
      for (const variant of SHUFFLE_VARIANTS.gust) {
        const plan = planLeafGust('left', area, seeded(seed), variant);
        for (const leaf of plan.leaves) {
          expect(leaf.delay + leaf.duration).toBeLessThanOrEqual(plan.duration);
        }
      }
      for (const place of STAGES) {
        for (const variant of SHUFFLE_VARIANTS.robot) {
          const plan = planRobotScene(place, seeded(seed), variant);
          expect(plan.variant).toBe(variant);
          expect(plan.duration).toBeLessThan(11_000);
        }
        for (const variant of SHUFFLE_VARIANTS.crab) {
          const plan = planCrabScene(place, seeded(seed), variant);
          expect(plan.crabs).toHaveLength(variant === 'pair' ? 2 : 1);
          expect(plan.duration).toBeLessThan(11_500);
        }
        for (const variant of SHUFFLE_VARIANTS.mechs) {
          const plan = planMechScene(place, seeded(seed), variant);
          expect(plan.paints[0]).not.toBe(plan.paints[1]);
          const kinds = new Set(plan.shots.map((shot) => shot.kind));
          if (variant === 'lasers') expect([...kinds]).toEqual(['laser']);
          if (variant === 'missiles') expect([...kinds]).toEqual(['missile']);
        }
        for (const variant of SHUFFLE_VARIANTS.sleigh) {
          const plan = planSleighScene(place, seeded(seed), variant);
          expectOnce(
            plan.drops.flatMap((drop) => [drop.tile, drop.neighbour]).filter((tile) => tile >= 0),
            place,
          );
        }
      }
    }
  });

  it('plays board games in which every move starts where the piece stands', () => {
    const games = [
      ...SHUFFLE_VARIANTS.checkers.map((variant) => planCheckersScene(stage(), variant)),
      ...SHUFFLE_VARIANTS.chess.map((variant) => planChessScene(stage(), seeded(1), variant)),
    ];
    for (const plan of games) {
      const places = new Map(plan.pieces.map((piece) => [piece.id, `${piece.file},${piece.rank}`]));
      const sides = new Map(plan.pieces.map((piece) => [piece.id, piece.side]));
      for (const move of plan.moves) {
        expect(places.get(move.piece), `${plan.variant} ${move.piece}`).toBe(`${move.from.file},${move.from.rank}`);
        if (move.capture) {
          expect(sides.get(move.capture)).not.toBe(sides.get(move.piece));
          expect(places.has(move.capture)).toBe(true);
          places.delete(move.capture);
        }
        const to = `${move.to.file},${move.to.rank}`;
        // Castling moves the king and the rook together; nothing else may share a square.
        for (const [piece, place] of places) {
          if (piece !== move.piece && place === to) throw new Error(`${plan.variant}: ${to} is taken`);
        }
        places.set(move.piece, to);
        expect(move.at).toBeLessThan(plan.duration);
      }
    }
  });
});

describe('win effects in the sky', () => {
  it('brings the dancing saucers in from off screen and takes them away again', () => {
    for (const variant of WIN_VARIANTS.saucers) {
      for (const view of [{ width: 375, height: 812 }, { width: 1280, height: 960 }]) {
        const { size, paths } = planSaucerDance(variant, view);
        expect(paths.length).toBeGreaterThanOrEqual(3);
        for (const path of paths) {
          expectInOrder(path);
          expectOffScreen(path, size, { ...stage(), view });
          expect(path[path.length - 1]!.at).toBe(DANCE_MS);
          // In the middle of the dance every saucer is where it can be seen.
          const { x, y } = pathAt(path, DANCE_MS / 2);
          expect(x).toBeGreaterThan(-size * 0.2);
          expect(x).toBeLessThan(view.width + size * 0.2);
          expect(y).toBeGreaterThan(0);
          expect(y).toBeLessThan(view.height * 0.7);
        }
      }
    }
  });

  it('draws both halves of a heart that meet at the notch and at the point', () => {
    for (const along of [0, 1]) {
      expect(heartSide(along, 1).x).toBeCloseTo(0, 5);
      expect(heartSide(along, -1).x).toBeCloseTo(0, 5);
      expect(heartSide(along, 1).y).toBeCloseTo(heartSide(along, -1).y, 5);
    }
    expect(heartSide(0.5, 1).x).toBeGreaterThan(0.9);
    expect(heartSide(1, 1).y).toBeGreaterThan(heartSide(0, 1).y);
  });

  it('flies the heart without a stop, a jump or a snap of the nose', () => {
    for (const view of [{ width: 1400, height: 800 }, { width: 390, height: 780 }]) {
      for (const side of [1, -1] as const) {
        const path = heartFlight(view, 120, side);
        const speeds = path.slice(1).map((to, index) => {
          const from = path[index]!;
          expect(Math.abs(to.turn - from.turn)).toBeLessThan(12);
          return Math.hypot(to.x - from.x, to.y - from.y) / (to.at - from.at);
        });
        const drawing = speeds.filter((_, index) => path[index]!.at >= 1300 && path[index + 1]!.at <= 4700);
        expect(Math.min(...drawing)).toBeGreaterThan(Math.max(...drawing) * 0.9);
        for (const [index, speed] of speeds.slice(1).entries()) {
          expect(Math.abs(speed - speeds[index]!)).toBeLessThan(Math.max(...speeds) * 0.1);
        }
      }
    }
  });
});
