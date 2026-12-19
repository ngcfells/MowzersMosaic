/**
 * Battles over the board (new puzzle): two sides fight it out and wreck the tiles between
 * them. Any two kinds of unit can meet: helicopters, biplanes, flying saucers, tanks and
 * mechs. Fliers cross or hover over the board, ground units drive or stomp in from their
 * side. Most shots go wide and hit a tile; some land. At the end one side is beaten: its
 * fliers trail smoke and drop, its tanks and mechs back off, smoking.
 *
 * Cats fly (helicopters, biplanes, saucers) and dogs drive (tanks, mechs). When cats meet
 * dogs the cats win CATS_WIN of the time; dogs against dogs is an even match.
 *
 * The planner is pure, so that the timing and the tiles can be tested.
 */
import type { SoundCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { biplaneSvg } from './critters';
import {
  blastAt,
  claimNearest,
  followPath,
  pathAt,
  playKnocks,
  sceneActor,
  smokeTrail,
  type PathPoint,
  type SceneKnock,
} from './flight';
import {
  MECH_PAINTS,
  animate,
  fixedBox,
  mechSvg,
  tankSvg,
  ufoSvg,
  type SceneStage,
} from './scenes';
import { PLANE_ASPECT, fireTracer, flyHelicopter, loopPath, spin } from './sky-scenes';
import type { ShuffleVariant } from './variants';

type Random = () => number;

export type BattleVariant = ShuffleVariant<'battle'>;
export type UnitKind = 'helicopter' | 'biplane' | 'saucer' | 'tank' | 'mech';

/** Who fights whom: the side that comes from one edge, then the side from the other. */
export const BATTLE_SIDES: Record<BattleVariant, readonly [readonly UnitKind[], readonly UnitKind[]]> = {
  'helicopters-and-tanks': [['helicopter', 'helicopter'], ['tank', 'tank', 'tank']],
  'biplanes-and-mechs': [['biplane', 'biplane', 'biplane'], ['mech', 'mech']],
  'tanks-and-mechs': [['tank', 'tank', 'tank'], ['mech', 'mech']],
  everyone: [['helicopter', 'biplane', 'saucer'], ['tank', 'tank', 'mech']],
};

/** How often the cats win a fight against dogs. */
export const CATS_WIN = 0.95;

/** Which team is beaten for a roll in [0, 1): the dogs, mostly, when cats are in the fight. */
export function beatenTeam(variant: BattleVariant, roll: number): 0 | 1 {
  const sides = BATTLE_SIDES[variant];
  const cats = sides.findIndex((side) => side.every((kind) => !isGround(kind)));
  const dogs = sides.findIndex((side) => side.every((kind) => isGround(kind)));
  if (cats < 0 || dogs < 0) return roll < 0.5 ? 0 : 1;
  return (roll < CATS_WIN ? dogs : cats) as 0 | 1;
}

export interface BattleUnit {
  kind: UnitKind;
  team: 0 | 1;
  facing: 1 | -1;
  width: number;
  height: number;
  paint: number;
  path: PathPoint[];
}

export interface BattleShot {
  kind: 'tracer' | 'missile' | 'zap' | 'shell' | 'laser';
  at: number;
  hitAt: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  shooter: number;
  /** The unit it hits, or -1 when it goes wide. */
  hits: number;
}

export interface BattlePlan {
  variant: BattleVariant;
  duration: number;
  units: BattleUnit[];
  shots: BattleShot[];
  knocks: SceneKnock[];
  beaten: 0 | 1;
  sounds: SoundCue[];
}

export const BATTLE_MS = 6200;
const FIRE_FROM = 1000;
const FIRE_TO = 4500;
const ROUT_AT = 4700;

const SIZES: Record<UnitKind, { share: number; least: number; most: number; aspect: number }> = {
  helicopter: { share: 0.3, least: 88, most: 170, aspect: 0.5 },
  biplane: { share: 0.28, least: 82, most: 160, aspect: PLANE_ASPECT },
  saucer: { share: 0.25, least: 74, most: 140, aspect: 0.47 },
  tank: { share: 0.19, least: 56, most: 110, aspect: 50 / 80 },
  mech: { share: 0.24, least: 74, most: 150, aspect: 1.1 },
};

/** How long each kind of shot is in the air, and what each unit fires, in turn. */
const FLIGHT_MS = { tracer: 130, missile: 430, zap: 90, shell: 360, laser: 80 } as const;
const WEAPONS: Record<UnitKind, readonly BattleShot['kind'][]> = {
  helicopter: ['missile', 'tracer'],
  biplane: ['tracer'],
  saucer: ['zap'],
  tank: ['shell'],
  mech: ['laser', 'missile'],
};

function isGround(kind: UnitKind): boolean {
  return kind === 'tank' || kind === 'mech';
}

export function planBattleScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: BattleVariant = 'helicopters-and-tanks',
): BattlePlan {
  const { table, tiles, view } = stage;
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  const beaten = beatenTeam(variant, random());
  const swap = random() < 0.5;
  const firstPaint = Math.floor(random() * 6);
  const units: BattleUnit[] = [];
  const sounds: SoundCue[] = [];

  for (const team of [0, 1] as const) {
    const facing: 1 | -1 = (team === 0) !== swap ? 1 : -1;
    const kinds = BATTLE_SIDES[variant][team];
    for (const [index, kind] of kinds.entries()) {
      const { share, least, most, aspect } = SIZES[kind];
      const unitWidth = clamp(width * share, least, most);
      const unitHeight = unitWidth * aspect;
      const peers = kinds.filter((each) => isGround(each) === isGround(kind)).length;
      const order = kinds.slice(0, index).filter((each) => isGround(each) === isGround(kind)).length;
      const path = isGround(kind)
        ? groundPath(kind, facing, order, unitWidth, unitHeight)
        : airPath(kind, facing, order, peers, unitWidth, unitHeight);
      units.push({
        kind,
        team,
        facing,
        width: unitWidth,
        height: unitHeight,
        paint: firstPaint + index + team * 2,
        path,
      });
    }
  }

  /** Where the edge of the board is on the side a unit comes from, going inwards. */
  function inward(facing: 1 | -1, share: number): number {
    return facing === 1 ? table.left + width * share : table.right - width * share;
  }

  function groundPath(
    kind: UnitKind,
    facing: 1 | -1,
    order: number,
    w: number,
    h: number,
  ): PathPoint[] {
    const off = facing === 1 ? -w : view.width + w;
    const x = inward(facing, kind === 'mech' ? 0.13 + order * 0.2 : 0.1 + order * 0.15);
    // Each one a little further up the board than the last, so they do not hide each other.
    const y = table.bottom - h * 0.5 - order * Math.min(h * 0.75, height * 0.13);
    const start = order * 160;
    const points: PathPoint[] = [{ at: start, x: off, y, turn: 0 }, { at: start + 850, x, y, turn: 0 }];
    for (let shift = 1; shift <= 3; shift += 1) {
      const nudge = (shift % 2 === 0 ? 0 : 1) * facing * w * 0.22;
      points.push({ at: lerp(start + 850, ROUT_AT, shift / 3), x: x + nudge, y, turn: 0 });
    }
    points.push({ at: BATTLE_MS - 100, x: off, y, turn: 0 });
    return points;
  }

  function airPath(
    kind: UnitKind,
    facing: 1 | -1,
    order: number,
    peers: number,
    w: number,
    h: number,
  ): PathPoint[] {
    const off = facing === 1 ? -w : view.width + w;
    const away = facing === 1 ? view.width + w : -w;
    const row = table.top + height * (0.1 + (0.46 * (order + 0.35)) / Math.max(1, peers));
    if (kind === 'biplane') {
      // Planes cannot hover: they come over in turn, and loop round for another go.
      const start = order * 900;
      const radius = Math.min(height * 0.12, width * 0.16);
      return loopPath(off, away, row + radius, radius, 0.4 + order * 0.12, start, start + 4300, height * 0.04);
    }
    const along = (share: number) => inward(facing, share);
    const tilt = kind === 'helicopter' ? facing * 10 : facing * 7;
    const start = order * 260;
    const stops = [0.2 + order * 0.16, 0.44 - order * 0.1, 0.26 + order * 0.12, 0.4];
    const points: PathPoint[] = [{ at: start, x: off, y: row - h, turn: tilt }];
    for (const [index, share] of stops.entries()) {
      const at = lerp(start + 900, ROUT_AT, index / (stops.length - 1));
      points.push({ at, x: along(share), y: row + (index % 2 === 0 ? 0 : h * 0.4), turn: 0 });
      if (index < stops.length - 1) {
        const next = lerp(start + 900, ROUT_AT, (index + 0.5) / (stops.length - 1));
        const going = Math.sign((stops[index + 1] ?? 0) - share);
        points.push({
          at: next,
          x: along(lerp(share, stops[index + 1] ?? share, 0.5)),
          y: row + h * 0.2,
          turn: tilt * going * 0.8,
        });
      }
    }
    points.push({ at: BATTLE_MS - 100, x: away, y: row - h, turn: tilt });
    return points;
  }

  // The beaten side's fliers go down instead of flying on.
  for (const unit of units) {
    if (unit.team !== beaten || isGround(unit.kind)) continue;
    const from = pathAt(unit.path, ROUT_AT);
    if (from.x < -unit.width || from.x > view.width + unit.width) continue;
    unit.path = unit.path.filter((point) => point.at < ROUT_AT);
    unit.path.push(from, {
      at: BATTLE_MS - 100,
      x: from.x - unit.facing * unit.width * 0.6,
      y: view.height + unit.height * 2,
      turn: from.turn + unit.facing * 70,
    });
  }

  const taken = new Set<number>();
  const shots: BattleShot[] = [];
  const knocks: SceneKnock[] = [];
  const fired = new Map<number, number>();
  const overBoard = (unit: BattleUnit, time: number) => {
    const { x, y } = pathAt(unit.path, time);
    return x > table.left - unit.width * 0.3 && x < table.right + unit.width * 0.3 && y < table.bottom + unit.height;
  };
  const total = clamp(Math.round(tiles.length * 0.5), 16, 30);
  for (let index = 0; index < total; index += 1) {
    const at = Math.round(lerp(FIRE_FROM, FIRE_TO, (index + random() * 0.6) / total));
    const team = (index % 2) as 0 | 1;
    const ready = units
      .map((unit, unitIndex) => ({ unit, unitIndex }))
      .filter(({ unit }) => overBoard(unit, at));
    // Whoever has fired least goes next, so nobody just stands there.
    const shooter = ready
      .filter(({ unit }) => unit.team === team)
      .sort((a, b) => (fired.get(a.unitIndex) ?? 0) - (fired.get(b.unitIndex) ?? 0))[0];
    const foes = ready.filter(({ unit }) => unit.team !== team);
    const foe = foes[Math.floor(random() * foes.length)];
    if (!shooter || !foe) continue;
    const count = fired.get(shooter.unitIndex) ?? 0;
    fired.set(shooter.unitIndex, count + 1);
    const weapons = WEAPONS[shooter.unit.kind];
    const kind = weapons[count % weapons.length] ?? 'tracer';
    const hitAt = at + FLIGHT_MS[kind];
    const own = pathAt(shooter.unit.path, at);
    const target = pathAt(foe.unit.path, hitAt);
    const from = {
      x: own.x + shooter.unit.facing * shooter.unit.width * (kind === 'zap' ? 0 : 0.42),
      y: own.y + (shooter.unit.kind === 'tank' ? -0.4 : shooter.unit.kind === 'mech' ? -0.05 : 0.25) * shooter.unit.height,
    };
    if (index % 4 === 3) {
      shots.push({ kind, at, hitAt, from, to: { x: target.x, y: target.y }, shooter: shooter.unitIndex, hits: foe.unitIndex });
      continue;
    }
    // Wide: it goes into the board somewhere near the line of fire.
    const share = 0.45 + random() * 0.5;
    const tile = claimNearest(
      tiles,
      taken,
      lerp(from.x, target.x, share) + (random() - 0.5) * width * 0.35,
      lerp(from.y, target.y, share) + (random() - 0.35) * height * 0.45,
      Math.max(width, height),
    );
    const spot = tiles[tile];
    if (!spot) continue;
    shots.push({ kind, at, hitAt, from, to: { x: spot.x, y: spot.y }, shooter: shooter.unitIndex, hits: -1 });
    knocks.push({ tile, at: hitAt, fromX: from.x });
    if (kind === 'missile' || kind === 'shell') {
      const near = claimNearest(tiles, taken, spot.x, spot.y, spot.size * 1.6);
      if (near >= 0) knocks.push({ tile: near, at: hitAt + 40, fromX: spot.x });
    }
  }

  for (const shot of shots) {
    const loud = shot.kind === 'missile' || shot.kind === 'shell';
    sounds.push({
      at: shot.at,
      sound: { tracer: 'rattle', missile: 'whoosh', zap: 'zap', shell: 'pop', laser: 'pew' }[shot.kind] as SoundCue['sound'],
    });
    if (loud || shot.hits >= 0) sounds.push({ at: shot.hitAt, sound: 'boom' });
  }
  const kinds = new Set(units.map((unit) => unit.kind));
  if (kinds.has('tank')) sounds.push({ at: 0, sound: 'rumble' }, { at: 450, sound: 'rumble' });
  if (kinds.has('mech')) for (const at of [160, 420, 680, 940]) sounds.push({ at, sound: 'stomp' });
  if (kinds.has('saucer')) sounds.push({ at: 0, sound: 'hum' }, { at: ROUT_AT, sound: 'hum' });
  if (kinds.has('biplane')) for (const at of [100, 1500, 3000]) sounds.push({ at, sound: 'propeller' });
  if (kinds.has('helicopter')) {
    for (let at = 0; at < BATTLE_MS - 900; at += 900) sounds.push({ at, sound: 'rotor' });
  }
  sounds.push({ at: ROUT_AT, sound: 'boom' });
  return {
    variant,
    duration: BATTLE_MS,
    units,
    shots,
    knocks,
    beaten,
    sounds: sounds.sort((a, b) => a.at - b.at),
  };
}

/** Puts one unit on the layer and sets it moving. Returns the part that shakes when hit. */
function fieldUnit(layer: HTMLElement, unit: BattleUnit): HTMLElement {
  const from = unit.path[0]?.at ?? 0;
  const span = (unit.path[unit.path.length - 1]?.at ?? 0) - from;
  if (unit.kind === 'helicopter') return flyHelicopter(layer, unit);
  const svg =
    unit.kind === 'biplane'
      ? biplaneSvg(unit.paint)
      : unit.kind === 'saucer'
        ? ufoSvg(unit.paint)
        : unit.kind === 'tank'
          ? tankSvg(unit.paint)
          : mechSvg(unit.paint);
  const { element, frame } = sceneActor(`battle-${unit.kind}`, unit.width, unit.height, svg, unit.facing);
  if (unit.kind === 'mech') {
    const paint = MECH_PAINTS[unit.paint % MECH_PAINTS.length] ?? MECH_PAINTS[0];
    element.style.setProperty('--mech-body', paint[0]);
    element.style.setProperty('--mech-part', paint[1]);
  }
  layer.append(element);
  followPath(element, unit.path, unit.width, unit.height);
  if (unit.kind === 'biplane') {
    spin(frame.querySelector('.plane-prop'), from, span, '1 0.35', 90);
  } else {
    // Treads judder, mechs stomp, saucers float.
    const [lift, beat] = unit.kind === 'tank' ? [1.5, 130] : unit.kind === 'mech' ? [5, 260] : [4, 520];
    animate(
      frame,
      [{ translate: '0 0' }, { translate: `0 -${lift}px`, offset: 0.5 }, { translate: '0 0' }],
      from,
      beat,
      'ease-in-out',
      Math.ceil(span / beat),
    );
  }
  return frame;
}

function drawShot(layer: HTMLElement, shot: BattleShot, size: number): void {
  const { from, to } = shot;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const flight = shot.hitAt - shot.at;
  if (shot.kind === 'tracer') {
    fireTracer(layer, shot);
  } else if (shot.kind === 'zap' || shot.kind === 'laser') {
    const ray = document.createElement('div');
    ray.className = shot.kind === 'zap' ? 'ufo-zap' : 'battle-laser';
    ray.style.left = `${from.x.toFixed(1)}px`;
    ray.style.top = `${(from.y - 2).toFixed(1)}px`;
    ray.style.width = `${Math.hypot(dx, dy).toFixed(1)}px`;
    layer.append(ray);
    const turn = `rotate(${angle.toFixed(1)}deg)`;
    animate(
      ray,
      [
        { opacity: 0, transform: `${turn} scaleX(0)` },
        { opacity: 1, transform: `${turn} scaleX(1)`, offset: 0.35 },
        { opacity: 0.8, transform: `${turn} scaleX(1)`, offset: 0.7 },
        { opacity: 0, transform: `${turn} scaleX(1)` },
      ],
      shot.at,
      flight + 170,
    );
  } else {
    const missile = shot.kind === 'missile';
    const round = fixedBox(`scene-actor battle-${shot.kind}`, from.x, from.y, missile ? 20 : 9, missile ? 7 : 9);
    layer.append(round);
    // A shell goes up in an arc; a missile flies nearly straight.
    const arc = missile ? 14 : Math.min(90, Math.hypot(dx, dy) * 0.25);
    const frames: Keyframe[] = [];
    for (let step = 0; step <= 8; step += 1) {
      const along = step / 8;
      const x = dx * along;
      const y = dy * along - Math.sin(along * Math.PI) * arc;
      const slope = (Math.atan2(dy - Math.cos(along * Math.PI) * Math.PI * arc, dx) * 180) / Math.PI;
      frames.push({
        offset: along,
        visibility: step === 0 || step === 8 ? 'hidden' : 'visible',
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${slope.toFixed(1)}deg)`,
      });
    }
    animate(round, frames, shot.at, flight);
  }
  const big = shot.kind === 'missile' || shot.kind === 'shell' || shot.hits >= 0;
  blastAt(layer, to.x, to.y, size * (big ? 2 : 1.2), shot.hitAt);
}

export function playBattleScene(
  layer: HTMLElement,
  plan: BattlePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  const size = clamp(stage.tiles[0]?.size ?? 40, 24, 56);
  playKnocks(layer, plan.knocks, stage, cells, taken);
  for (const [index, unit] of plan.units.entries()) {
    const routed = unit.team === plan.beaten;
    if (routed) {
      smokeTrail(layer, unit.path, ROUT_AT, BATTLE_MS - 200, '#57524d', unit.width * 0.28, 28, 900);
    }
    const body = fieldUnit(layer, unit);
    const flashes = plan.shots.filter((shot) => shot.hits === index).map((shot) => shot.hitAt);
    if (routed) flashes.push(ROUT_AT);
    for (const at of flashes) {
      animate(
        body,
        [
          { filter: 'brightness(1)', rotate: '0deg' },
          { filter: 'brightness(2.2)', rotate: '-7deg', offset: 0.2 },
          { filter: 'brightness(1)', rotate: '5deg', offset: 0.6 },
          { filter: 'brightness(1)', rotate: '0deg' },
        ],
        at,
        420,
        'linear',
        1,
        'none',
      );
    }
    if (routed) {
      const at = pathAt(unit.path, ROUT_AT);
      blastAt(layer, at.x, at.y, unit.width, ROUT_AT);
    }
  }
  for (const shot of plan.shots) drawShot(layer, shot, size);
  return taken;
}
