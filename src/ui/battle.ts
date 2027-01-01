/**
 * Battles over the board (new puzzle): two sides fight it out and wreck the tiles between
 * them. Any two kinds of unit can meet: helicopters, biplanes, flying saucers, tanks and
 * mechs. Fliers cross or hover over the board, ground units drive or stomp in from their
 * side. Most shots go wide and hit a tile; some land. At the end one side is beaten: its
 * fliers trail smoke and drop, its tanks and mechs back off, smoking. Nobody is ever in a
 * vehicle that is lost: the driver jumps out just before, and runs off with the others
 * (owner, 2027-01-01).
 *
 * Cats fly (helicopters, biplanes, saucers) and dogs drive (tanks, mechs). When cats meet
 * dogs the cats win CATS_WIN of the time; dogs against dogs is an even match.
 *
 * The planner is pure, so that the timing and the tiles can be tested.
 */
import type { EngineCue, SoundCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { biplaneSvg } from './critters';
import {
  claimNearest,
  followPath,
  pathAt,
  playKnocks,
  sceneActor,
  smokeTrail,
  type PathPoint,
  type SceneKnock,
} from './flight';
import { catCoat, catSideSvg, dogSideSvg, sideBadges } from './pets';
import { planEngines } from './plane-engine';
import { scaleOf, smallTrim, type SceneStage, MECH_PAINTS, animate, blastAt, fireRay, stride, fixedBox, jolt, mechSvg, tankSvg, ufoSvg, vanishAt } from './scenes';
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
export const CATS_WIN = 0.92;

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
  /** The picture its whole side wears. */
  badge: number;
  path: PathPoint[];
  /**
   * How a beaten unit leaves the field: it turns tail, is left as a smoking wreck, or falls
   * out of the sky. Null for the winners.
   */
  fate: 'retreat' | 'wreck' | 'crash' | null;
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

/** How a driver leaves a vehicle that is about to be lost: out, and home, on foot or under a parachute. */
export interface BattleBail {
  /** The unit it leaves empty. */
  unit: number;
  /** The way of the middle of the runner, all of it. */
  path: PathPoint[];
  /** When it has its feet on the ground; it runs from then on. One under a parachute is off the screen before it lands. */
  landAt: number | null;
  width: number;
  /** A flier drifts away under a parachute, but for the pilot of a saucer. */
  chute: boolean;
  /** The second of a crew. */
  mate?: boolean;
  /** The saucer's light that sets its pilot down: from where to where. */
  beam?: { top: number; bottom: number };
}

export interface BattlePlan {
  variant: BattleVariant;
  duration: number;
  units: BattleUnit[];
  shots: BattleShot[];
  knocks: SceneKnock[];
  bails: BattleBail[];
  /** A saucer of the winners turns a tank over: which does it to which. */
  flip: { saucer: number; tank: number } | null;
  beaten: 0 | 1;
  sounds: SoundCue[];
  engines: EngineCue[];
}

export const BATTLE_MS = 7600;
const FIRE_FROM = 1000;
const FIRE_TO = 4200;
/** The beaten side breaks, */
export const ROUT_AT = 4400;
/** but whoever sits in something that is lost is out of it before that, */
export const BAIL_AT = ROUT_AT - 360;
/** (a saucer beams its pilot down, which takes a little longer) */
export const BEAM_AT = ROUT_AT - 680;
const BEAM_MS = 620;
/** (a saucer that turns a tank over has it in its light from here on, lets go of it, and it is on its back; that scene is longer) */
export const FLIP = { chance: 0.2, at: 5100, drop: 7100, down: 7380, end: 9200 } as const;
/** the winners set off after it once it is nearly out of sight, */
export const PURSUE_AT = 5500;
/** and the last of it is gone. */
export const RETREATED_AT = 5700;
/** How long a beaten unit takes to turn its back before it makes off. */
export const TURN_MS = 260;
/**
 * A parachute takes its time (owner, 2027-01-01: "slow down the parachutes and have them drift off screen"): a whole screen would take it
 * `screen` ms, and the scene is as much longer as the last one needs.
 */
export const DRIFT = { least: 3600, most: 5200, screen: 9000, sway: 1700, lean: 8 } as const;
/** A winning plane does not wait: it comes round again and is after them at once. */
const CHASE_MS = 1500;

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

/** Where each unit's driver sits, in parts of its picture from the middle, for one that faces right. */
const SEATS: Record<UnitKind, readonly [number, number]> = {
  helicopter: [0.26, -0.03],
  biplane: [-0.05, -0.22],
  saucer: [0, -0.24],
  tank: [-0.05, -0.3],
  mech: [0.165, -0.16],
};

/** The driver's way out of a unit that is lost at ROUT_AT, and off the screen: on the side it came from, or the way the wind blows (-1 is left). */
function planBail(unit: BattleUnit, index: number, stage: SceneStage, wind: number, leaveAt: number): BattleBail {
  const { view, table } = stage;
  const scale = scaleOf(stage);
  const home = -unit.facing;
  const width = clamp(unit.width * 0.6, 38 * scale, 78 * scale);
  const half = width * 0.3;
  const beamed = unit.kind === 'saucer';
  const own = pathAt(unit.path, leaveAt);
  const [seatX, seatY] = SEATS[unit.kind];
  const turn = (own.turn * Math.PI) / 180;
  const [dx, dy] = [seatX * unit.facing * unit.width, seatY * unit.height];
  const from = { x: own.x + dx * Math.cos(turn) - dy * Math.sin(turn), y: own.y + dx * Math.sin(turn) + dy * Math.cos(turn) };
  const hop = Math.max(width * 0.45, unit.height * 0.3);
  const path: PathPoint[] = [];
  const exit = home < 0 ? -width : view.width + width;
  // With the others when it is near, and never slower than a screen in a second and a half.
  const runHome = (landAt: number, x: number, y: number) => {
    const run = Math.max(RETREATED_AT - landAt, (Math.abs(exit - x) / view.width) * 1500, 500);
    path.push({ at: landAt + 70, x, y, turn: 0 }, { at: Math.min(landAt + 70 + run, BATTLE_MS - 200), x: exit, y, turn: 0 });
  };
  if (beamed) {
    // Down in the light, under the saucer as that moves, to where the board ends, and home on foot.
    const landAt = BEAM_AT + BEAM_MS;
    const top = pathAt(unit.path, BEAM_AT).y + unit.height * 0.25;
    const ground = Math.max(top + width, Math.min(table.bottom, view.height - 6) - half);
    for (let time = 0; time <= BEAM_MS; time += 62) {
      const along = time / BEAM_MS;
      path.push({ at: BEAM_AT + time, x: pathAt(unit.path, BEAM_AT + time).x, y: lerp(top, ground, along * along * (3 - 2 * along)), turn: 0 });
    }
    runHome(landAt, path[path.length - 1]!.x, ground);
    return { unit: index, path, landAt, width, chute: false, beam: { top, bottom: ground + half } };
  }
  if (!isGround(unit.kind)) return { unit: index, path: driftOff(from, wind, width, hop, view), landAt: null, width, chute: true };
  // A tank's dog lands beside its tracks.
  const floor = own.y + unit.height * 0.5;
  const land = { x: clamp(from.x + home * unit.width * 0.55, width * 0.6, view.width - width * 0.6), y: Math.max(from.y, floor - half) };
  const fall = 420;
  const landAt = Math.round(leaveAt + fall);
  const steps = 12;
  for (let step = 0; step <= steps; step += 1) {
    const along = step / steps;
    // Up and over.
    path.push({ at: leaveAt + fall * along, x: lerp(from.x, land.x, along), y: lerp(from.y, land.y, along * along) - Math.sin(along * Math.PI) * hop, turn: 0 });
  }
  runHome(landAt, land.x, land.y);
  return { unit: index, path, landAt, width, chute: false };
}

/** Under a parachute: a hop out of the seat, and then slowly down and away with the wind, swaying, until it is off the screen. */
function driftOff(from: { x: number; y: number }, wind: number, width: number, hop: number, view: SceneStage['view']): PathPoint[] {
  const exit = wind < 0 ? -width * 1.2 : view.width + width * 1.2;
  const far = Math.abs(exit - from.x);
  const span = Math.round(clamp((far / view.width) * DRIFT.screen, DRIFT.least, DRIFT.most));
  // It leaves over the side, still in the air.
  const down = Math.max(0, Math.min(far * 0.8, (view.height - width - from.y) * 0.7));
  const jump = 500;
  const path: PathPoint[] = [];
  for (let at = 0; at < span + 100; at += 100) {
    const time = Math.min(at, span);
    const along = time / span;
    const up = time < jump ? Math.sin((time / jump) * Math.PI) * hop * 0.6 : 0;
    const sway = Math.sin((Math.max(0, time - jump) / DRIFT.sway) * 2 * Math.PI);
    path.push({ at: BAIL_AT + time, x: lerp(from.x, exit, along) - sway * width * 0.1, y: from.y + down * along - up, turn: sway * DRIFT.lean });
  }
  return path;
}

/**
 * The way down of a flier that is hit at ROUT_AT, from the speed and the angle it has then (owner, 2027-01-01): a helicopter drops like
 * a brick; a plane still has its wings, and goes on the way it was heading, lower and lower, nose first, off the screen; a saucer
 * either sails off like a thrown disc or rocks down like a leaf.
 */
function crashPath(unit: BattleUnit, view: SceneStage['view'], random: Random): PathPoint[] {
  const { kind, width, height } = unit;
  const from = pathAt(unit.path, ROUT_AT);
  const before = pathAt(unit.path, ROUT_AT - 25);
  // All in px and seconds.
  const [vx, vy] = [(from.x - before.x) * 40, (from.y - before.y) * 40];
  const disc = kind === 'saucer' && random() < 0.5;
  const leaf = kind === 'saucer' && !disc;
  const way = Math.sign(vx) || -unit.facing;
  const pull = view.height * (kind === 'helicopter' ? 1.9 : kind === 'biplane' ? 0.55 : disc ? 0.22 : 0.75);
  const sail = disc ? way * Math.max(Math.abs(vx), view.width * 0.42) : vx;
  const path: PathPoint[] = [from];
  let turn = from.turn;
  let heading = Math.atan2(vy, vx);
  for (let time = 50; time <= 3000; time += 50) {
    const s = time / 1000;
    // A helicopter without its rotor has nothing that carries it on.
    const over = kind === 'helicopter' ? (vx * (1 - Math.exp(-3 * s))) / 3 : leaf ? vx * s * 0.5 + Math.sin(s * 6) * width * 0.35 : sail * s;
    const y = from.y + (kind === 'helicopter' ? Math.max(0, vy) : vy) * s + (pull * s * s) / 2;
    if (kind === 'biplane') {
      // The nose follows the way it flies.
      const next = Math.atan2(vy + pull * s, vx);
      turn += (Math.atan2(Math.sin(next - heading), Math.cos(next - heading)) * 180) / Math.PI;
      heading = next;
    } else if (kind === 'helicopter') turn = from.turn + unit.facing * Math.min(38, 70 * s);
    else turn = from.turn + (disc ? way * (Math.min(24, 40 * s) + Math.sin(s * 14) * 4) : Math.cos(s * 6) * 20 * Math.min(1, s * 4));
    const x = from.x + over;
    path.push({ at: ROUT_AT + time, x, y, turn });
    if (x < -width || x > view.width + width || y > view.height + Math.max(width, height)) break;
  }
  return path;
}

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
  const scale = scaleOf(stage);
  const beaten = beatenTeam(variant, random());
  const swap = random() < 0.5;
  const firstPaint = Math.floor(random() * 6);
  const badges = sideBadges(random);
  const units: BattleUnit[] = [];
  const sounds: SoundCue[] = [];

  for (const team of [0, 1] as const) {
    const facing: 1 | -1 = (team === 0) !== swap ? 1 : -1;
    const kinds = BATTLE_SIDES[variant][team];
    for (const [index, kind] of kinds.entries()) {
      const { share, least, most, aspect } = SIZES[kind];
      const unitWidth = clamp(width * share * scale, least * scale, most * scale);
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
        badge: badges[team],
        path,
        fate: null,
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
    return points;
  }

  // One of the beaten tanks or mechs is always wrecked and another always gets away.
  const routed = units.filter((unit) => unit.team === beaten && isGround(unit.kind));
  let wreck = Math.floor(random() * routed.length);
  // Now and then a saucer has its own way with a tank (owner, 2027-01-01): "beam a dog's tank and flip it".
  const saucer = units.findIndex((unit) => unit.kind === 'saucer' && unit.team !== beaten);
  const tanks = routed.filter((unit) => unit.kind === 'tank');
  const turned = saucer >= 0 && tanks.length > 0 && random() < FLIP.chance ? tanks[Math.floor(random() * tanks.length)]! : null;
  if (turned) wreck = routed.indexOf(turned);
  const flip = turned ? { saucer, tank: units.indexOf(turned) } : null;
  for (const [index, unit] of routed.entries()) {
    const spared = index === (wreck + 1) % routed.length;
    unit.fate = index === wreck || (!spared && random() < 0.4) ? 'wreck' : 'retreat';
  }
  for (const unit of units) {
    const { facing, path, width: w, height: h } = unit;
    const home = facing === 1 ? -w : view.width + w;
    const away = facing === 1 ? view.width + w : -w;
    const last = path[path.length - 1]!;
    const lean = unit.kind === 'helicopter' ? 10 : unit.kind === 'saucer' ? 7 : 0;
    const climb = isGround(unit.kind) ? 0 : h;
    if (unit.team !== beaten) {
      if (unit.kind === 'biplane') {
        // Off the far side, and in again from behind for a low pass over the runaways.
        const again = Math.max(ROUT_AT, last.at);
        const y = last.y + h * 0.4;
        path.push({ at: again, x: last.x, y: last.y, turn: 0 }, { at: again, x: home, y, turn: 0 });
        path.push({ at: again + CHASE_MS, x: away, y, turn: 0 });
      } else if (turned && units[saucer] === unit) {
        // Over to the tank, and after the others once that is done.
        const tank = pathAt(turned.path, ROUT_AT);
        // All of it on the screen, also where the tank stands at the edge.
        const over = { x: clamp(tank.x, w * 0.56, view.width - w * 0.56), y: Math.max(h * 0.7, Math.min(last.y, tank.y - turned.height * 2 - h * 0.5)), turn: 0 };
        const lean = Math.sign(over.x - last.x) * 7;
        path.push({ ...last, at: ROUT_AT + 120, turn: lean }, { ...over, at: FLIP.at - 60, turn: lean }, { ...over, at: FLIP.at + 40 }, { ...over, at: FLIP.down });
        path.push({ ...over, at: FLIP.down + 200, turn: facing * 7 }, { at: FLIP.end - 200, x: away, y: over.y - h, turn: facing * 7 });
      } else {
        path.push({ ...last, at: PURSUE_AT });
        if (lean) path.push({ ...last, at: PURSUE_AT + 250, turn: facing * lean });
        path.push({ at: BATTLE_MS - 100, x: away, y: last.y - climb, turn: facing * lean });
      }
      continue;
    }
    if (isGround(unit.kind)) {
      if (unit === turned) {
        // Up in the light, over on its back, and down with a bump. On its turret it lies a little lower than on its tracks.
        const at = pathAt(path, FLIP.at);
        const [up, low, over] = [at.y - h * 1.1, at.y + h * 0.2, -facing * 180];
        // The light draws it in under the saucer.
        const wide = units[saucer]!.width * 0.56;
        const under = clamp(at.x, wide, view.width - wide);
        path.push(
          { ...at, at: FLIP.at + 400 },
          { at: FLIP.at + 800, x: lerp(at.x, under, 0.5), y: lerp(at.y, up, 0.5), turn: over * 0.06 },
          { at: FLIP.at + 1100, x: lerp(at.x, under, 0.85), y: lerp(at.y, up, 0.85), turn: over * 0.25 },
          { at: FLIP.at + 1400, x: under, y: up, turn: over * 0.6 },
          { at: FLIP.at + 1700, x: under, y: up, turn: over * 0.95 },
          { at: FLIP.at + 1800, x: under, y: up, turn: over },
          { at: FLIP.drop, x: under, y: up, turn: over },
          { at: lerp(FLIP.drop, FLIP.down, 0.5), x: under, y: lerp(up, low, 0.25), turn: over },
          { at: FLIP.down, x: under, y: low, turn: over },
          { at: FLIP.down + 110, x: under, y: low - h * 0.14, turn: over * 1.04 },
          { at: FLIP.down + 230, x: under, y: low, turn: over },
          { at: FLIP.end - 100, x: under, y: low, turn: over },
        );
        continue;
      }
      if (unit.fate === 'wreck') {
        path.push({ ...last, at: BATTLE_MS - 100 });
        continue;
      }
    } else {
      const from = pathAt(path, ROUT_AT);
      // A plane that has flown over and gone by now is out of it.
      if (from.x <= -w * 0.5 || from.x >= view.width + w * 0.5) {
        unit.fate = 'retreat';
        continue;
      }
      // A plane in a loop can only come down; the others may get away.
      if (unit.kind === 'biplane' || random() < 0.6) {
        unit.fate = 'crash';
        const falling = crashPath(unit, view, random);
        unit.path = path.filter((point) => point.at < ROUT_AT);
        unit.path.push(...falling);
        continue;
      }
    }
    unit.fate = 'retreat';
    path.push(
      { ...last, at: ROUT_AT + TURN_MS, turn: -facing * lean },
      { at: RETREATED_AT, x: home, y: last.y - climb, turn: -facing * lean },
    );
  }

  // One wind for all parachutes: to their own side, unless they have flown past the middle, from where that is too far to drift.
  const fallen = units.filter((unit) => unit.fate === 'crash' && unit.kind !== 'saucer');
  const middle = fallen.reduce((sum, unit) => sum + pathAt(unit.path, BAIL_AT).x, 0) / Math.max(1, fallen.length);
  const wind = middle < view.width / 2 ? -1 : 1;
  const bails = units.flatMap((unit, index) => (unit.fate === 'wreck' || unit.fate === 'crash' ? [planBail(unit, index, stage, wind, unit === turned ? FLIP.at + 60 : BAIL_AT)] : []));
  // From the tank that is turned over the whole crew runs.
  if (flip) bails.push({ ...planBail(turned!, flip.tank, stage, wind, FLIP.at + 250), mate: true });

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
      // Nobody is at the trigger of a saucer whose pilot is on the way down.
      .filter(({ unit }) => unit.team === team && !(unit.kind === 'saucer' && unit.fate === 'crash' && at > BEAM_AT))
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
  if (kinds.has('helicopter')) {
    for (let at = 0; at < BATTLE_MS - 900; at += 900) sounds.push({ at, sound: 'rotor' });
  }
  sounds.push({ at: ROUT_AT, sound: 'boom' });
  if (bails.some(({ beam }) => !beam)) sounds.push({ at: BAIL_AT, sound: 'hop' });
  if (bails.some(({ beam }) => beam)) sounds.push({ at: BEAM_AT, sound: 'beam' });
  for (const unit of units) {
    if (unit.fate === 'crash') sounds.push({ at: unit.path[unit.path.length - 1]!.at, sound: 'boom' });
    if (unit === turned) sounds.push({ at: FLIP.at, sound: 'beam' }, { at: FLIP.down, sound: 'clank' }, { at: FLIP.down, sound: 'boom' });
    else if (unit.fate === 'wreck') sounds.push({ at: ROUT_AT + 120, sound: 'clank' });
    if (unit.fate === null && unit.kind === 'tank') sounds.push({ at: PURSUE_AT, sound: 'rumble' });
    if (unit.fate === null && unit.kind === 'mech') {
      for (let step = 0; step < 4; step += 1) sounds.push({ at: PURSUE_AT + 130 + step * 260, sound: 'stomp' });
    }
  }
  return {
    variant,
    duration: Math.max(flip ? FLIP.end : BATTLE_MS, ...bails.map(({ path }) => path[path.length - 1]!.at + 100)),
    units,
    shots,
    knocks,
    bails,
    flip,
    beaten,
    sounds: sounds.sort((a, b) => a.at - b.at),
    engines: planEngines(units.filter((unit) => unit.kind === 'biplane').flatMap(flights), view.width, 0.36),
  };
}

/** A plane's path cut where it jumps, off screen, from one side to the other. */
function flights(unit: BattleUnit): { path: PathPoint[]; paint: number }[] {
  const { path, paint } = unit;
  const cut = path.findIndex((point, index) => index > 0 && point.at === path[index - 1]!.at);
  const legs = cut < 0 ? [path] : [path.slice(0, cut), path.slice(cut)];
  return legs.map((leg) => ({ path: leg, paint }));
}

/** Smoke rising from a wreck. */
function smokePlume(layer: HTMLElement, x: number, y: number, size: number, from: number, to: number): void {
  for (let time = from, puffs = 0; time < to - 700; time += 90, puffs += 1) {
    const puff = fixedBox('scene-actor sky-smoke', x + Math.sin(puffs * 2.4) * size * 0.3, y, size, size);
    puff.style.background = puffs % 3 === 0 ? '#3b3734' : '#57524d';
    layer.append(puff);
    const drift = Math.sin(puffs * 1.7) * size * 0.5;
    animate(
      puff,
      [
        { opacity: 0, transform: 'scale(0.3)' },
        { opacity: 0.85, transform: `translate(${(drift * 0.2).toFixed(1)}px, ${(-size * 0.5).toFixed(1)}px) scale(0.7)`, offset: 0.15 },
        { opacity: 0, transform: `translate(${drift.toFixed(1)}px, ${(-size * 3.2).toFixed(1)}px) scale(1.7)` },
      ],
      time,
      1100,
    );
  }
}

/** A tank slumps with its gun down; a mech goes over on its back. Both are gone by the end. */
function wreckUnit(element: HTMLElement, drawing: Element, unit: BattleUnit): void {
  const mech = unit.kind === 'mech';
  const over = -unit.facing * (mech ? 86 : 7);
  animate(
    drawing,
    [
      { rotate: '0deg', translate: '0 0', filter: 'brightness(1)' },
      { rotate: `${over}deg`, translate: `0 ${mech ? -6 : 5}%`, filter: 'brightness(0.45)', offset: 0.7 },
      { rotate: `${over * 0.93}deg`, translate: `0 ${mech ? -6 : 5}%`, filter: 'brightness(0.42)', offset: 0.85 },
      { rotate: `${over}deg`, translate: `0 ${mech ? -6 : 5}%`, filter: 'brightness(0.4)' },
    ],
    ROUT_AT + 60,
    mech ? 700 : 350,
    'ease-in',
  );
  const barrel = drawing.querySelector('.tank-barrel');
  if (barrel) animate(barrel, [{ rotate: '0deg' }, { rotate: '34deg' }], ROUT_AT + 100, 400, 'ease-in');
  animate(element, [{ opacity: 1 }, { opacity: 0 }], BATTLE_MS - 500, 400);
}

/** Puts one unit on the layer and sets it moving. Returns the part that shakes when hit. */
function fieldUnit(layer: HTMLElement, unit: BattleUnit, flipped: boolean): HTMLElement {
  const from = unit.path[0]?.at ?? 0;
  const span = (unit.path[unit.path.length - 1]?.at ?? 0) - from;
  if (unit.kind === 'helicopter') {
    const body = flyHelicopter(layer, unit);
    if (unit.fate === 'retreat') turnTail(body);
    return body;
  }
  const svg =
    unit.kind === 'biplane'
      ? biplaneSvg(unit.paint, unit.badge)
      : unit.kind === 'saucer'
        ? ufoSvg(unit.paint, unit.badge)
        : unit.kind === 'tank'
          ? tankSvg(unit.paint, unit.badge)
          : mechSvg(unit.paint, unit.badge);
  const { element, frame } = sceneActor(`battle-${unit.kind}`, unit.width, unit.height, svg, unit.facing);
  if (unit.kind === 'mech') {
    const paint = MECH_PAINTS[unit.paint % MECH_PAINTS.length] ?? MECH_PAINTS[0];
    element.style.setProperty('--mech-body', paint[0]);
    element.style.setProperty('--mech-part', paint[1]);
  }
  layer.append(element);
  followPath(element, unit.path, unit.width, unit.height);
  if (unit.kind === 'mech') {
    stride(frame, from, 520, 2);
    if (unit.fate === 'retreat') stride(frame, ROUT_AT + TURN_MS, 420, 3);
    if (unit.fate === null) stride(frame, PURSUE_AT, 520, 4);
  }
  if (unit.fate === 'retreat' && unit.kind !== 'biplane') turnTail(frame);
  const drawing = frame.querySelector('svg');
  if (flipped) {
    // Its gun gives way as it lands on it.
    const barrel = frame.querySelector('.tank-barrel');
    if (barrel) animate(barrel, [{ rotate: '0deg' }, { rotate: '34deg' }], FLIP.down - 120, 140, 'ease-in');
    animate(element, [{ opacity: 1 }, { opacity: 0 }], FLIP.end - 500, 400);
  } else if (unit.fate === 'wreck' && drawing) wreckUnit(element, drawing, unit);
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
      Math.ceil((unit.fate === 'wreck' ? ROUT_AT - from : span) / beat),
    );
  }
  return frame;
}

/** Turns a beaten unit round to face the way it runs. */
function turnTail(frame: HTMLElement): void {
  const drawing = frame.querySelector('svg');
  if (drawing) animate(drawing, [{ scale: '1 1' }, { scale: '-1 1' }], ROUT_AT, TURN_MS, 'ease-in-out');
}

/** A canopy with its lines and the strap round whoever hangs in it, over a runner's box of 100 x 60. */
const CHUTE_SVG =
  '<svg viewBox="0 0 100 60" aria-hidden="true" focusable="false">' +
  '<path d="M-6 -46 L44 22 L94 -46 M28 -42 L44 22 L60 -42" fill="none" stroke="#5a4a3c" stroke-width="1.6" stroke-linejoin="round"/>' +
  '<path d="M44 21 L44 44" fill="none" stroke="#7a4a2a" stroke-width="4.5"/>' +
  '<g stroke="#5a3a22" stroke-width="2" stroke-linejoin="round"><path d="M-6 -46 C-4 -104 92 -104 94 -46 Q77 -56 60 -42 Q44 -54 28 -42 Q11 -56 -6 -46 Z" fill="#f6efe0"/>' +
  '<path d="M28 -42 C28 -70 36 -88 44 -89.5 C52 -88 60 -70 60 -42 Q44 -54 28 -42 Z" fill="#e2574c"/></g></svg>';

/** The light under a saucer, behind it and behind what is in it, for as long as `way` lasts. */
function shineDown(layer: HTMLElement, saucer: HTMLElement, way: readonly PathPoint[], width: number, height: number): void {
  const light = document.createElement('div');
  light.className = 'scene-actor battle-beam';
  light.style.width = `${width.toFixed(1)}px`;
  light.style.height = `${height.toFixed(1)}px`;
  layer.insertBefore(light, saucer.closest('.scene-actor'));
  followPath(light, way, width, height);
  const [from, to] = [way[0]!.at, way[way.length - 1]!.at];
  animate(light, [{ opacity: 0 }, { opacity: 0.9, offset: 0.15 }, { opacity: 0.9, offset: 0.85 }, { opacity: 0 }], from - 60, to - from + 120);
}

/** The driver of a lost unit: its seat is empty from here on, and it is on its way home, not a hair out of place. */
function bailOut(layer: HTMLElement, unit: BattleUnit, body: HTMLElement, bail: BattleBail): void {
  const pilot = body.querySelector('.plane-pilot, .ufo-pilot, .pet-cat-face, .pet-dog-face');
  const from = bail.path[0]!.at;
  if (pilot) vanishAt(pilot, from);
  const svg = unit.kind === 'helicopter' ? catSideSvg(catCoat(unit.paint + 2)) : isGround(unit.kind) ? dogSideSvg(unit.paint + (bail.mate ? 3 : 0)) : catSideSvg(catCoat(unit.paint));
  const height = bail.width * 0.6;
  const { element, frame } = sceneActor('battle-runner', bail.width, height, svg, bail.path[bail.path.length - 1]!.x < bail.path[0]!.x ? -1 : 1);
  layer.append(element);
  followPath(element, bail.path, bail.width, height);
  if (bail.beam && bail.landAt !== null) {
    // The light goes with the saucer, and out of it: behind the saucer, and behind whoever comes down in it.
    const { top, bottom } = bail.beam;
    const [wide, high] = [bail.width * 1.25, bottom - top];
    const way = bail.path.filter(({ at }) => at <= bail.landAt!).map((point) => ({ ...point, y: top + high / 2 }));
    shineDown(layer, body, way, wide, high);
  }
  const gone = bail.path[bail.path.length - 1]!.at;
  animate(element, [{ opacity: 0 }, { opacity: 1 }], from, 1);
  animate(frame, [{ scale: '0.55' }, { scale: '1' }], from, 220, 'ease-out');
  const legs = [...frame.querySelectorAll('.pet-leg')];
  const stretch = (index: number) => (index % 2 === 0 ? 1 : -1);
  for (const [index, leg] of legs.entries()) {
    // Stretched out in the jump, then a gallop: hind legs together and front legs together.
    const far = 30 * stretch(index);
    if (bail.landAt === null) {
      // The legs hang, and swing a little.
      animate(leg, [{ rotate: '0deg' }, { rotate: `${far * 0.5}deg` }, { rotate: '0deg' }], BAIL_AT, 850, 'ease-in-out', Math.ceil((gone - BAIL_AT) / 850), 'none');
      continue;
    }
    animate(leg, [{ rotate: '0deg' }, { rotate: `${far * 0.7}deg`, offset: 0.3 }, { rotate: `${far * 0.4}deg`, offset: 0.8 }, { rotate: '0deg' }], from, bail.landAt - from, 'ease-in-out', 1, 'none');
    animate(leg, [{ rotate: '0deg' }, { rotate: `${far}deg` }, { rotate: '0deg' }, { rotate: `${-far}deg` }, { rotate: '0deg' }], bail.landAt + 70, 300, 'linear', Math.ceil((gone - bail.landAt) / 300), 'none');
  }
  if (bail.landAt !== null) {
    animate(frame, [{ translate: '0 0' }, { translate: '0 -9%', offset: 0.5 }, { translate: '0 0' }], bail.landAt + 70, 300, 'ease-in-out', Math.ceil((gone - bail.landAt) / 300), 'none');
  }
  if (!bail.chute) return;
  const chute = document.createElement('div');
  chute.className = 'battle-chute';
  chute.innerHTML = CHUTE_SVG;
  frame.append(chute);
  // It opens over the hop.
  const open = BAIL_AT + 200;
  animate(chute, [{ opacity: 0 }, { opacity: 1 }], open, 90);
  animate(chute, [{ scale: '0.2 0.5' }, { scale: '1.06 0.96', offset: 0.7 }, { scale: '1 1' }], open, 360, 'ease-out');
}

function drawShot(layer: HTMLElement, shot: BattleShot, size: number): void {
  const { from, to } = shot;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const flight = shot.hitAt - shot.at;
  if (shot.kind === 'tracer') {
    fireTracer(layer, shot);
  } else if (shot.kind === 'zap' || shot.kind === 'laser') {
    fireRay(layer, shot.kind === 'zap' ? 'ufo-zap' : 'battle-laser', from, to, shot.at, flight + 170);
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
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${slope.toFixed(1)}deg)`,
      });
    }
    animate(round, frames, shot.at, flight);
    // There only while it flies.
    animate(round, [{ opacity: 0 }, { opacity: 1, offset: 0.04 }, { opacity: 1, offset: 0.98 }, { opacity: 0 }], shot.at, flight);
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
  const size = clamp((stage.tiles[0]?.size ?? 40) * smallTrim(scaleOf(stage)), 24 * scaleOf(stage), 56 * scaleOf(stage));
  playKnocks(layer, plan.knocks, stage, cells, taken);
  const bodies: HTMLElement[] = [];
  for (const [index, unit] of plan.units.entries()) {
    const at = pathAt(unit.path, ROUT_AT);
    const seen = at.x > -unit.width * 0.5 && at.x < stage.view.width + unit.width * 0.5;
    const routed = unit.fate !== null && seen && plan.flip?.tank !== index;
    if (routed && unit.fate !== 'wreck') {
      smokeTrail(layer, unit.path, ROUT_AT, unit.path[unit.path.length - 1]!.at, '#57524d', unit.width * 0.28, unit.kind === 'biplane' ? 40 : 28, 900);
    }
    const body = fieldUnit(layer, unit, plan.flip?.tank === index);
    bodies.push(body);
    if (unit.fate === 'wreck' && routed) smokePlume(layer, at.x, at.y, unit.width * 0.4, ROUT_AT + 200, BATTLE_MS);
    const flashes = plan.shots.filter((shot) => shot.hits === index).map((shot) => shot.hitAt);
    if (routed) flashes.push(ROUT_AT);
    for (const moment of flashes) jolt(body, moment, -7, 'none');
    if (routed) blastAt(layer, at.x, at.y, unit.width * (unit.fate === 'retreat' ? 0.7 : 1.2), ROUT_AT);
  }
  for (const shot of plan.shots) drawShot(layer, shot, size);
  if (plan.flip) {
    const [saucer, tank] = [plan.units[plan.flip.saucer]!, plan.units[plan.flip.tank]!];
    const [over, under] = [pathAt(saucer.path, FLIP.at + 40), pathAt(tank.path, FLIP.at)];
    const top = over.y + saucer.height * 0.25;
    const high = under.y + tank.height * 0.5 - top;
    const spot = { x: over.x, y: top + high / 2, turn: 0 };
    shineDown(layer, layer.querySelector<HTMLElement>('.scene-actor')!, [{ ...spot, at: FLIP.at }, { ...spot, at: FLIP.drop }], tank.width * 1.3, high);
  }
  // In front of everything, so that they are seen.
  for (const bail of plan.bails) bailOut(layer, plan.units[bail.unit]!, bodies[bail.unit]!, bail);
  return taken;
}
