/**
 * Two new-puzzle scenes drawn on the shuffle layer with the Web Animations API:
 *
 * - Flying saucers: one or two saucers sweep in, hover back and forth over the board and
 *   beam tiles up. About one time in four a cow goes up too, and some cow runs use one
 *   saucer only so the cow is easy to watch. Aliens peek out of the domes, and some runs
 *   add a twist: tanks roll in and shoot at the saucers, the saucers fight each other, or
 *   one lands on the board and its alien steps out to wave.
 *   A fleet sends three smaller saucers at once, and in the herd variants two saucers beam
 *   up cows, goats, horses, people or a whole farm, one after another.
 * - Mechs: two walkers stomp in from the sides and trade laser and missile fire, blasting
 *   tiles off the board, until a smokescreen covers it. The smoke thins out over the new
 *   board once it is in place (fadeSmokeScreen). Some fights use only lasers or only
 *   missiles, and in some the mechs drop in from the sky instead of walking.
 *
 * The planners are pure (they take the tile centres and a random source) so the timing
 * can be tested; the play functions only turn a plan into elements and animations.
 * Reduced motion never gets here: the app skips the shuffle altogether.
 */
import type { SoundCue, VoiceCue, VoiceName } from '../audio/engine';
import { clamp, lerp } from '../math';
import { GOAT_SVG, HORSE_SVG, PERSON_LOOKS, personSvg } from './critters';
import {
  CAT_FACES,
  besideMowzer,
  castOf,
  catCoat,
  catFace,
  catHeadSvg,
  catPilotSvg,
  catRiderSvg,
  dogCoat,
  dogFace,
  crewBadge,
  sideBadges,
} from './pets';
import type { Box, Size } from './sweep';
import type { ShuffleVariant } from './variants';

export interface SceneTile {
  /** Centre of the tile on screen. */
  x: number;
  y: number;
  size: number;
}

export interface SceneStage {
  /** The part of the board's table that is on screen. */
  table: Box;
  /** The part of the board itself that is on screen: the smoke covers this. */
  board?: Box;
  tiles: SceneTile[];
  view: Size;
  /**
   * How big this board's squares are against a Large board's (10 columns) on the same screen: see sceneScale.
   * Left out, 1.
   */
  scale?: number;
}

/** The columns of a Large board: the scenes were drawn for it, and their sizes are kept for it. */
export const LARGE_COLUMNS = 10;

/**
 * The scale for a board of `columns` (owner, 2026-12-21): anything a scene sizes against the board (actors, the
 * tiles they carry, their limits in px) is multiplied by this, and a count of actors that follows the board's width is
 * divided by it, so a scene looks the same against the squares at every size. Large is 1, Medium 1.25, Small 1.5,
 * Extra large 0.83; custom boards are held between 0.5 and 1.62.
 *
 * Small boards (6 columns and under) are a tenth under the plain rule, and 7 columns half that: there the actors
 * crowded the board (owner, 2026-12-22).
 */
export function sceneScale(columns: number): number {
  const trim = clamp(0.9 + (columns - 6) * 0.05, 0.9, 1);
  return clamp(LARGE_COLUMNS / Math.max(1, columns), 0.5, 1.8) * trim;
}

/** The scale a stage carries (1 when it has none). */
export const scaleOf = (stage: SceneStage): number => stage.scale ?? 1;

/**
 * What a size taken straight from the squares is multiplied by, so that it gets the same trim on the smallest boards as
 * the scale has: 0.9 on Small and under, 1 from Medium up.
 */
export const smallTrim = (scale: number): number => clamp(1 - (scale - 1.25) * 0.4, 0.9, 1);

/** A count of actors made for a Large board, for a board of this scale: fewer when the squares are bigger. */
export const scaledCount = (count: number, scale: number, least = 1): number =>
  Math.max(least, Math.round(count / scale));

type Random = () => number;

const clampTo = clamp;

/* ---------------------------------------------------------------- saucers */

export const UFO_MS = 4400;
export const COW_CHANCE = 0.25;
/** When a saucer lands, its pilot is the one to watch, so a cow is rare. */
export const LANDING_COW_CHANCE = 0.06;
/** Each saucer that does not land has this chance of an alien peeking out of its dome. */
export const ALIEN_CHANCE = 0.4;
const UFO_LAND_DWELL = 3400;
const SHELL_FLIGHT = 380;
const ZAP_FLIGHT = 90;

export type UfoVariant = ShuffleVariant<'ufo'>;

/** One run in four is out of the ordinary; which twist it gets is an even pick. */
export const UFO_TWIST_CHANCE = 0.25;

/** calm below 0.75; the last quarter is split evenly between tanks, a fight and a landing. */
export function ufoVariant(roll: number): UfoVariant {
  const calmUpTo = 1 - UFO_TWIST_CHANCE;
  if (roll < calmUpTo) return 'calm';
  const twist = Math.floor(((roll - calmUpTo) / UFO_TWIST_CHANCE) * 3);
  return twist <= 0 ? 'tanks' : twist === 1 ? 'fight' : 'landing';
}
const UFO_ENTER = 500;
const UFO_MOVE = 450;
const UFO_DWELL = 900;
const UFO_COW_DWELL = 4200;
const UFO_SECOND_LEAD = 220;

export type RiderKind = Extract<VoiceName, 'cow' | 'goat' | 'horse' | 'person' | 'cat'>;

/** Herds of one kind: each of the two saucers takes one to three of them, by chance. */
export const HERD_KINDS: Partial<Record<UfoVariant, RiderKind>> = {
  cows: 'cow',
  goats: 'goat',
  horses: 'horse',
  people: 'person',
};
/** The most a saucer beams up at one stop. */
export const HERD_MOST = 3;
/** Set herds: the first half goes up with one saucer, the rest with the other. */
export const HERDS: Partial<Record<UfoVariant, readonly RiderKind[]>> = {
  farm: ['cow', 'goat', 'person', 'horse', 'goat', 'cow'],
  kitty: ['cat'],
};
/**
 * Kitty: one saucer beams up one cat, who yowls all the way up. Once it is aboard, its head
 * and the pilot's pop up in the dome together and they purr: the pilot was only saying hello.
 */
export const KITTY_PURR_MS = 2000;
const HERD_DWELL = 3900;
const HERD_LEAD = 1000;
const RIDER_GAP = 480;
export const RIDER_RISE_MS = 2700;
export const UFO_LIFT_MS = 520;
const UFO_LIFT_GAP = 100;
const UFO_LIFTS_PER_STOP = 3;

export interface UfoLift {
  tile: number;
  at: number;
}

export interface UfoRider {
  kind: RiderKind;
  /** Where it stands before the beam takes it. */
  x: number;
  at: number;
  /** How high its voice is. */
  rate: number;
  look: number;
}

export interface UfoStop {
  x: number;
  start: number;
  end: number;
  lifts: UfoLift[];
  cow: boolean;
  /** A herd, beamed up one after another. */
  riders: UfoRider[];
  /** The height the saucer sets down at, when it lands at this stop. */
  land: number | null;
  /** Tiles under a landing saucer, pushed off the board as it touches down. */
  crushed: number[];
}

export interface TankPlan {
  side: 'left' | 'right';
  width: number;
  /** Centre of the tank's treads, where it ends up. */
  x: number;
  ground: number;
  muzzle: { x: number; y: number };
}

export interface UfoShot {
  kind: 'shell' | 'zap';
  at: number;
  hitAt: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** A tile a stray zap knocks off the board, or -1. */
  tile: number;
  /** What it hits: a saucer or a tank by index, or nothing (a near miss). */
  hitsUfo: number;
  hitsTank: number;
}

export interface UfoPlan {
  side: 'left' | 'right';
  /** Width of the saucer; its height is a little under half that. */
  size: number;
  /** The stage's scale (sceneScale), for what the saucer brings with it. */
  scale: number;
  /** Height the saucer hovers at, and where its beam ends. */
  y: number;
  beamTo: number;
  beamHalf: number;
  enterAt: number;
  exitAt: number;
  stops: UfoStop[];
}

export interface UfoScenePlan {
  duration: number;
  ufos: UfoPlan[];
  cow: boolean;
  variant: UfoVariant;
  /** Which saucers have an alien peeking out of the dome. */
  aliens: boolean[];
  tanks: TankPlan[];
  shots: UfoShot[];
  /** Each side's badge: the saucers' and the tanks', or one for each saucer in a fight. */
  badges: [number, number];
}

/** Who goes up with each saucer in a herd variant, or null in the others. */
function planHerds(variant: UfoVariant, random: Random): (readonly RiderKind[])[] | null {
  const kind = HERD_KINDS[variant];
  if (kind) {
    return [0, 1].map(() => Array<RiderKind>(1 + Math.min(HERD_MOST - 1, Math.floor(random() * HERD_MOST))).fill(kind));
  }
  const herd = HERDS[variant];
  if (!herd) return null;
  const half = Math.ceil(herd.length / 2);
  return [herd.slice(0, half), herd.slice(half)];
}

/**
 * A landed saucer's pilot is one cat in one place at a time: it ducks down into the dome, climbs
 * out, meows, hurries back, and only then is in the dome again.
 */
export function landingTimes(stop: UfoStop): { duck: number; out: number; meow: number; back: number; seated: number } {
  const duck = stop.start + 450;
  const out = duck + 320;
  const back = stop.end - 500;
  return { duck, out, meow: out + 550, back, seated: back + 60 };
}

export function planUfoScene(
  stage: SceneStage,
  random: Random = Math.random,
  chosen?: UfoVariant,
): UfoScenePlan {
  const { table, tiles } = stage;
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  const scale = scaleOf(stage);
  const size = clampTo(width * 0.26 * scale, 70 * scale, 150 * scale) * (chosen === 'fleet' ? 0.8 : 1);
  const herds = chosen ? planHerds(chosen, random) : null;
  const cow = random() < (chosen === 'landing' ? LANDING_COW_CHANCE : COW_CHANCE) && !herds;
  const firstSide: 'left' | 'right' = random() < 0.5 ? 'left' : 'right';
  const roll = random();
  const variant = chosen ?? ufoVariant(roll);
  const single = cow && variant === 'calm' && random() < 0.5;
  const taken = new Set<number>();

  const lanes = [
    { side: firstSide, lead: 0, top: 0.12, bottom: 0.6, stops: cow ? [0.3, 0.62] : [0.28, 0.7, 0.44] },
    {
      side: firstSide === 'left' ? ('right' as const) : ('left' as const),
      lead: UFO_SECOND_LEAD,
      top: 0.5,
      bottom: 0.97,
      stops: [0.3, 0.66, 0.42],
    },
  ];

  // A fleet flies three smaller saucers, one above the other, two stops each.
  const fleet = [0.06, 0.36, 0.66].map((top, index) => ({
    side: index % 2 === 0 ? firstSide : lanes[1]!.side,
    lead: index * UFO_SECOND_LEAD,
    top,
    bottom: top + 0.31,
    stops: index === 1 ? [0.34, 0.72] : [0.26, 0.64],
  }));
  const herding = lanes.map((lane, index) => ({
    ...lane,
    lead: index * HERD_LEAD,
    stops: [0.28, 0.64],
  }));
  const activeLanes =
    variant === 'fleet'
      ? fleet
      : variant === 'kitty'
        ? herding.slice(0, 1)
        : herds
          ? herding
          : single
            ? lanes.slice(0, 1)
            : lanes;
  // Whoever is taken is never Mowzer, and no cat is taken twice.
  const herd = besideMowzer(activeLanes.length * HERD_MOST, random);
  const ufos = activeLanes.map((lane, laneIndex): UfoPlan => {
    const y = table.top + height * lane.top;
    const beamTo = table.top + height * lane.bottom;
    const beamHalf = size * 0.3;
    const stops: UfoStop[] = [];
    let clock = lane.lead + UFO_ENTER;
    for (const [stopIndex, along] of lane.stops.entries()) {
      if (stopIndex > 0) clock += UFO_MOVE;
      // Measured from the side it came in on, so it drifts across and back a little.
      const fraction = lane.side === 'left' ? along : 1 - along;
      // Over the board: on a wide screen the table round it is much wider.
      const x = lerp(stage.board?.left ?? table.left, stage.board?.right ?? table.right, fraction);
      const withCow = cow && laneIndex === 0 && stopIndex === lane.stops.length - 1;
      const landing =
        variant === 'landing' && laneIndex === 1 && stopIndex === lane.stops.length - 1;
      const boarding = stopIndex === lane.stops.length - 1 ? (herds?.[laneIndex] ?? []) : [];
      const dwell = withCow
        ? UFO_COW_DWELL
        : boarding.length > 0
          ? variant === 'kitty'
            ? HERD_DWELL + KITTY_PURR_MS
            : HERD_DWELL - (HERD_MOST - boarding.length) * RIDER_GAP
          : landing
            ? UFO_LAND_DWELL
            : UFO_DWELL;
      const start = clock;
      const end = clock + dwell;
      if (landing) {
        // It sets down on the board and pushes the tiles under it away; no beam.
        const land = Math.max(y + size * 0.4, Math.min(beamTo, table.bottom - size * 0.3));
        const crushed = tiles
          .map((tile, index) => ({ tile, index }))
          .filter(
            ({ tile, index }) =>
              !taken.has(index) &&
              Math.abs(tile.x - x) <= size * 0.45 &&
              Math.abs(tile.y - land) <= size * 0.3,
          )
          .map(({ index }) => index);
        for (const index of crushed) taken.add(index);
        stops.push({ x, start, end, lifts: [], cow: false, riders: [], land, crushed });
        clock = end;
        continue;
      }
      const under = tiles
        .map((tile, index) => ({ tile, index }))
        .filter(
          ({ tile, index }) =>
            !taken.has(index) &&
            Math.abs(tile.x - x) <= beamHalf &&
            tile.y > y + size * 0.2 &&
            tile.y <= beamTo,
        );
      const lifts: UfoLift[] = [];
      const want = withCow || boarding.length > 0 ? 2 : UFO_LIFTS_PER_STOP;
      while (lifts.length < want && under.length > 0) {
        const [pick] = under.splice(Math.floor(random() * under.length), 1);
        if (!pick) break;
        taken.add(pick.index);
        lifts.push({ tile: pick.index, at: start + 40 + lifts.length * UFO_LIFT_GAP });
      }
      const riders = boarding.map((kind, index): UfoRider => ({
        kind,
        x: x + (index - (boarding.length - 1) / 2) * size * 0.5,
        at: start + 80 + index * RIDER_GAP,
        // A cat yowls a little low; the others call at their own pitch.
        rate: kind === 'cat' ? 0.8 + random() * 0.1 : 0.86 + random() * 0.34,
        look: index + laneIndex * HERD_MOST + (kind === 'cat' ? herd : 0),
      }));
      stops.push({ x, start, end, lifts, cow: withCow, riders, land: null, crushed: [] });
      clock = end;
    }
    return {
      side: lane.side,
      size,
      scale,
      y,
      beamTo,
      beamHalf,
      enterAt: lane.lead,
      exitAt: clock + UFO_ENTER,
      stops,
    };
  });

  const aliens = ufos.map((_, index) =>
    variant === 'landing' && index === 1 ? true : variant !== 'kitty' && random() < ALIEN_CHANCE,
  );
  const tanks = variant === 'tanks' ? [tankAt('left', table, scale), tankAt('right', table, scale)] : [];
  const shots =
    variant === 'tanks'
      ? planTankFire(ufos, tanks, random)
      : variant === 'fight'
        ? planSaucerFight(ufos, tiles, taken, random)
        : [];
  const last = Math.max(...ufos.map((ufo) => ufo.exitAt));
  return { duration: Math.max(UFO_MS, last + 200), ufos, cow, variant, aliens, tanks, shots, badges: sideBadges(random) };
}

/** Where a saucer hovers at a stop (or sits, when it has landed). */
function stopPoint(ufo: UfoPlan, stop: UfoStop): { x: number; y: number } {
  return { x: stop.x, y: stop.land ?? ufo.y };
}

function tankAt(side: 'left' | 'right', table: Box, scale: number): TankPlan {
  const width = clampTo((table.right - table.left) * 0.16 * scale, 52 * scale, 96 * scale);
  const face = side === 'left' ? 1 : -1;
  const x = side === 'left' ? table.left + width * 0.7 : table.right - width * 0.7;
  const ground = table.bottom - width * 0.12;
  // The barrel points up and in, toward the middle of the sky.
  return {
    side,
    width,
    x,
    ground,
    muzzle: { x: x + face * width * 0.5, y: ground - width * 0.62 },
  };
}

/** Tanks shell the saucers while they hover; most shells burst near them, two hit. */
function planTankFire(ufos: UfoPlan[], tanks: TankPlan[], random: Random): UfoShot[] {
  const shots: UfoShot[] = [];
  const stops = ufos.flatMap((ufo, index) => ufo.stops.map((stop) => ({ ufo, index, stop })));
  for (const [order, { ufo, index, stop }] of stops.entries()) {
    const tankIndex = order % tanks.length;
    const tank = tanks[tankIndex];
    if (!tank) continue;
    // Not before the tanks have rolled in: an early stop gets its shell near its end.
    const hitAt = Math.round(
      Math.max(lerp(stop.start, stop.end, 0.35 + random() * 0.4), 650 + SHELL_FLIGHT),
    );
    const at = hitAt - SHELL_FLIGHT;
    if (hitAt > stop.end - 20) continue;
    const point = stopPoint(ufo, stop);
    const hits = order % 3 === 2;
    const miss = hits ? 0 : (random() < 0.5 ? -1 : 1) * ufo.size * (0.45 + random() * 0.3);
    shots.push({
      kind: 'shell',
      at,
      hitAt,
      from: tank.muzzle,
      to: { x: point.x + miss, y: point.y - (hits ? 0 : ufo.size * 0.2 * random()) },
      tile: -1,
      hitsUfo: hits ? index : -1,
      hitsTank: -1,
    });
  }
  // The saucers fire back once each, from a late stop, at the tank under them.
  for (const [index, ufo] of ufos.entries()) {
    const stop = ufo.stops[ufo.stops.length - 1];
    const tankIndex = index % tanks.length;
    const tank = tanks[tankIndex];
    if (!stop || !tank || stop.land !== null) continue;
    const hitAt = Math.round(lerp(stop.start, stop.end, 0.75));
    shots.push({
      kind: 'zap',
      at: hitAt - ZAP_FLIGHT,
      hitAt,
      from: { x: stop.x, y: ufo.y + ufo.size * 0.18 },
      to: { x: tank.x, y: tank.ground - tank.width * 0.25 },
      tile: -1,
      hitsUfo: -1,
      hitsTank: tankIndex,
    });
  }
  return shots.sort((a, b) => a.at - b.at);
}

/**
 * The saucers zap each other while both hover. Most zaps miss and blast a tile on the
 * board under the line of fire; a couple land.
 */
function planSaucerFight(
  ufos: UfoPlan[],
  tiles: SceneTile[],
  taken: Set<number>,
  random: Random,
): UfoShot[] {
  const [one, two] = ufos;
  if (!one || !two) return [];
  const shots: UfoShot[] = [];
  for (const a of one.stops) {
    for (const b of two.stops) {
      const from = Math.max(a.start, b.start) + 60;
      const to = Math.min(a.end, b.end) - 40;
      if (to - from < 120) continue;
      for (let count = 0; count < 2; count += 1) {
        const hitAt = Math.round(lerp(from, to, count === 0 ? 0.25 : 0.8));
        const shooter = (shots.length % 2) as 0 | 1;
        const [own, other] = shooter === 0 ? [a, b] : [b, a];
        const ownUfo = shooter === 0 ? one : two;
        const otherUfo = shooter === 0 ? two : one;
        const start = stopPoint(ownUfo, own);
        const end = stopPoint(otherUfo, other);
        const hits = shots.length % 3 === 2;
        let target = end;
        let tile = -1;
        if (!hits) {
          // A stray shot: it goes low and blasts a tile near the line between them.
          const along = 0.3 + random() * 0.4;
          const aimX = lerp(start.x, end.x, along);
          const aimY = lerp(start.y, end.y, along) + ownUfo.size * (0.6 + random() * 0.8);
          let best = -1;
          let bestDistance = Infinity;
          for (const [index, spot] of tiles.entries()) {
            if (taken.has(index)) continue;
            const distance = Math.hypot(spot.x - aimX, spot.y - aimY);
            if (distance < bestDistance) {
              best = index;
              bestDistance = distance;
            }
          }
          const spot = tiles[best];
          if (spot) {
            tile = best;
            taken.add(best);
            target = { x: spot.x, y: spot.y };
          }
        }
        shots.push({
          kind: 'zap',
          at: hitAt - ZAP_FLIGHT,
          hitAt,
          from: { x: start.x, y: start.y + ownUfo.size * 0.1 },
          to: target,
          tile,
          hitsUfo: hits ? (shooter === 0 ? 1 : 0) : -1,
          hitsTank: -1,
        });
      }
    }
  }
  return shots;
}

/** The lone cow's way up: it starts 60 ms into the stop and ends 20 ms early, and for the first part it still stands. */
const cowRise = (stop: UfoStop) => ({ from: stop.start + 60, ms: stop.end - stop.start - 80 });
/** How much of that time has gone when its feet leave the ground (a tenth of the way, eased in). */
const COW_STANDS = 0.22;

/** When the beam pulls the lone cow off its feet, which is when it moos (owner, 2027-01-01), or null with no cow. */
export function cowLift(plan: UfoScenePlan): number | null {
  for (const stop of plan.ufos.flatMap((ufo) => ufo.stops)) {
    if (stop.cow) return Math.round(cowRise(stop).from + cowRise(stop).ms * COW_STANDS);
  }
  return null;
}

/** The silence at the start of a recording, so that the voice itself is there when the beam pulls. */
const VOICE_LEAD: Partial<Record<RiderKind, number>> = { person: 160, horse: 40 };

/** The voices of a herd, each calling as the beam starts to pull it up (owner, 2027-01-01), and of a pilot who has landed. */
export function riderVoiceCues(plan: UfoScenePlan): VoiceCue[] {
  const riders = plan.ufos.flatMap((ufo) => ufo.stops.flatMap((stop) => stop.riders));
  const calls: VoiceCue[] = riders.map((rider) => ({
    at: rider.at - (VOICE_LEAD[rider.kind] ?? 0),
    voice: rider.kind,
    rate: rider.rate,
    level: rider.kind === 'cat' ? 0.75 : 0.6,
  }));
  for (const stop of plan.ufos.flatMap((ufo) => ufo.stops)) {
    if (stop.land !== null) calls.push({ at: landingTimes(stop).meow, voice: 'meow', rate: 1, level: 0.6 });
  }
  // The cat yowls as it is lifted; near the top it sees who is there and is glad, and it purrs once it is aboard with the pilot.
  for (const rider of riders) {
    if (rider.kind !== 'cat') continue;
    calls.push({ at: rider.at + 1500, voice: 'meow', rate: 1, level: 0.6 });
    calls.push({ at: kittyHello(rider) + 200, voice: 'purr', rate: 1, level: 0.8 });
  }
  return calls.sort((a, b) => a.at - b.at);
}

/** When a beamed-up cat is aboard and the two cats pop up in the dome. */
export function kittyHello(rider: UfoRider): number {
  return rider.at + RIDER_RISE_MS + 150;
}

/** A flying saucer with its cat pilot in the dome (the `ufo-pilot` group). */
export function ufoSvg(paint = 0, badge?: number): string {
  return (
  '<svg viewBox="0 0 120 56" aria-hidden="true" focusable="false">' +
  '<g class="ufo-legs"><path d="M36 36 L24 54 M84 36 L96 54 M60 40 L60 56"/>' +
  '<path d="M19 54 L29 54 M91 54 L101 54 M55 56 L65 56"/></g>' +
  '<ellipse class="ufo-glow" cx="60" cy="44" rx="34" ry="8"/>' +
  '<path class="ufo-dome" d="M38 26 C37 -1 83 -1 82 26 Z"/>' +
  `<g class="ufo-pilot">${catFace(60, 14.5, 6, catCoat(paint))}</g>` +
  '<path class="ufo-shine" d="M44 18 C44 10 50 6 56 5" fill="none"/>' +
  '<ellipse class="ufo-hull" cx="60" cy="31" rx="56" ry="13"/>' +
  '<ellipse class="ufo-band" cx="60" cy="29" rx="56" ry="5"/>' +
  '<circle class="ufo-light" cx="22" cy="33" r="3.4"/>' +
  '<circle class="ufo-light" cx="41" cy="37" r="3.4"/>' +
  '<circle class="ufo-light" cx="79" cy="37" r="3.4"/>' +
  '<circle class="ufo-light" cx="98" cy="33" r="3.4"/>' +
  crewBadge(60, 34, 8.6, 'cat', badge) +
  '</svg>'
  );
}

/** A small boxy tank, facing right, its barrel raised at the sky, a dog in the hatch. */
export function tankSvg(paint = 0, badge?: number): string {
  return (
  '<svg viewBox="0 0 80 50" aria-hidden="true" focusable="false">' +
  dogFace(36, 10, 6.5, dogCoat(paint)) +
  '<path class="tank-barrel" d="M44 22 L76 3" fill="none"/>' +
  '<path class="tank-hull" d="M8 30 L16 22 L64 22 L72 30 Z"/>' +
  '<path class="tank-turret" d="M28 22 C28 12 52 12 52 22 Z"/>' +
  crewBadge(39, 23.2, 6.6, 'dog', badge) +
  '<rect class="tank-tread" x="2" y="30" width="76" height="16" rx="8"/>' +
  '<g class="tank-wheel"><circle cx="12" cy="38" r="5"/><circle cx="27" cy="38" r="5"/>' +
  '<circle cx="42" cy="38" r="5"/><circle cx="57" cy="38" r="5"/><circle cx="68" cy="38" r="5"/></g>' +
  '</svg>'
  );
}

export const COW_SVG =
  '<svg viewBox="0 0 64 44" aria-hidden="true" focusable="false">' +
  '<g class="cow-legs"><rect x="14" y="27" width="5" height="14" rx="2"/>' +
  '<rect x="22" y="28" width="5" height="13" rx="2"/>' +
  '<rect x="38" y="28" width="5" height="13" rx="2"/>' +
  '<rect x="46" y="27" width="5" height="14" rx="2"/></g>' +
  '<path class="cow-tail" d="M10 16 C3 18 3 26 5 30" fill="none"/>' +
  '<rect class="cow-body" x="9" y="10" width="46" height="22" rx="10"/>' +
  '<path class="cow-spot" d="M18 11 C25 10 28 17 24 22 C19 25 13 20 14 15 Z"/>' +
  '<path class="cow-spot" d="M36 19 C42 17 47 22 44 28 C39 31 33 26 36 19 Z"/>' +
  '<rect class="cow-body" x="47" y="4" width="15" height="17" rx="6"/>' +
  '<path class="cow-horn" d="M49 5 L47 0 M60 5 L62 0" fill="none"/>' +
  '<rect class="cow-snout" x="50" y="15" width="12" height="8" rx="4"/>' +
  '<circle class="cow-eye" cx="51.5" cy="10" r="1.4"/>' +
  '<circle class="cow-eye" cx="58.5" cy="10" r="1.4"/>' +
  '</svg>';

/** How wide each kind of rider is drawn, as a share of its saucer, and its shape. */
const RIDER_SHAPES: Record<RiderKind, { width: number; tall: number }> = {
  cow: { width: 0.54, tall: 44 / 64 },
  goat: { width: 0.42, tall: 50 / 60 },
  horse: { width: 0.66, tall: 62 / 76 },
  person: { width: 0.26, tall: 60 / 36 },
  cat: { width: 0.3, tall: 50 / 40 },
};

function riderSvg(rider: UfoRider): string {
  if (rider.kind === 'cow') return COW_SVG;
  if (rider.kind === 'goat') return GOAT_SVG;
  if (rider.kind === 'horse') return HORSE_SVG;
  if (rider.kind === 'cat') return catRiderSvg(rider.look);
  return personSvg(rider.look % PERSON_LOOKS);
}

/** One of a herd: it stands about, kicks as the beam takes it, and tumbles up into the saucer. */
function beamRider(layer: HTMLElement, ufo: UfoPlan, stop: UfoStop, rider: UfoRider): void {
  const shape = RIDER_SHAPES[rider.kind];
  const width = clampTo(ufo.size * shape.width, 20 * ufo.scale, 90 * ufo.scale);
  const height = width * shape.tall;
  const floor = ufo.beamTo - height * 0.4;
  const element = fixedBox('ufo-cow ufo-rider', rider.x, floor, width, height);
  element.dataset.rider = rider.kind;
  element.innerHTML = riderSvg(rider);
  layer.append(element);
  const dx = stop.x - rider.x;
  const rise = ufo.y + ufo.size * 0.12 - floor;
  const lean = rider.look % 2 === 0 ? 1 : -1;
  const turn = (degrees: number) => `rotate(${(degrees * lean).toFixed(0)}deg)`;
  // Everyone is on the ground as the beam comes on; those still waiting shuffle their feet.
  const wait = Math.max(1, rider.at - stop.start);
  animate(element, [{ opacity: 0 }, { opacity: 1 }], stop.start - 260, 200);
  if (wait > 200) {
    animate(
      element,
      [{ translate: '0 0' }, { translate: `${2 * lean}px -3px`, offset: 0.5 }, { translate: '0 0' }],
      stop.start,
      240,
      'ease-in-out',
      Math.max(1, Math.floor(wait / 240)),
      'none',
    );
  }
  animate(
    element,
    [
      { transform: `translate(0, 0) ${turn(0)} scale(1)` },
      { offset: 0.3, transform: `translate(${(dx * 0.35).toFixed(1)}px, ${(rise * 0.26).toFixed(1)}px) ${turn(-16)} scale(0.98)` },
      { offset: 0.68, transform: `translate(${(dx * 0.8).toFixed(1)}px, ${(rise * 0.66).toFixed(1)}px) ${turn(22)} scale(0.74)` },
      { transform: `translate(${dx.toFixed(1)}px, ${rise.toFixed(1)}px) ${turn(-30)} scale(0.18)` },
    ],
    rider.at,
    RIDER_RISE_MS,
    'ease-in-out',
    1,
    'forwards',
  );
  vanishAt(element, rider.at + RIDER_RISE_MS - 60);
  for (const [index, limb] of Array.from(element.querySelectorAll('.critter-limb, .cow-legs')).entries()) {
    const swing = index % 2 === 0 ? 14 : -14;
    animate(
      limb,
      limb.classList.contains('cow-legs')
        ? [{ transform: 'translateY(0)' }, { transform: 'translateY(1.5px)' }, { transform: 'translateY(0)' }]
        : [{ rotate: `${-swing}deg` }, { rotate: `${swing}deg` }, { rotate: `${-swing}deg` }],
      rider.at,
      260,
      'ease-in-out',
      Math.ceil(RIDER_RISE_MS / 260),
    );
  }
}

export function fixedBox(className: string, x: number, y: number, width: number, height: number): HTMLElement {
  const element = document.createElement('div');
  element.className = className;
  element.style.left = `${(x - width / 2).toFixed(1)}px`;
  element.style.top = `${(y - height / 2).toFixed(1)}px`;
  element.style.width = `${width.toFixed(1)}px`;
  element.style.height = `${height.toFixed(1)}px`;
  return element;
}

/** A copy of a tile that can fly about while the real one is hidden. */
export function tileCopy(cell: HTMLElement, tile: SceneTile): HTMLElement {
  const wrap = fixedBox('scene-tile', tile.x, tile.y, tile.size, tile.size);
  const clone = cell.cloneNode(true) as HTMLElement;
  for (const name of ['id', 'tabindex', 'role', 'aria-rowindex', 'aria-colindex']) {
    clone.removeAttribute(name);
  }
  clone.setAttribute('aria-hidden', 'true');
  clone.style.setProperty('--cell', `${tile.size}px`);
  wrap.append(clone);
  return wrap;
}

/**
 * Takes an element out of sight at its moment. Call it after the element's other animations of opacity.
 * Never animate `visibility`: while everything else on the screen is drawn by the graphics chip alone, Chrome and Safari
 * may apply it seconds late, and marbles that were eaten stayed on the board (owner, 2026-12-24).
 */
export function vanishAt(element: Element, time: number): void {
  animate(element, [{ opacity: 1 }, { opacity: 0 }], time, 1, 'linear', 1, 'forwards');
}

/**
 * Frames that hold still before their first moment and after their last. Without this the browser
 * fills the gap with the element's own style, and something placed only by its transform slides
 * from, or to, the top left corner of the screen.
 */
export function heldFrames(frames: readonly Keyframe[]): Keyframe[] {
  const first = frames[0];
  const last = frames[frames.length - 1];
  if (!first || !last) return [];
  return [
    ...(Number(first.offset) > 0 ? [{ ...first, offset: 0 }] : []),
    ...frames,
    ...(Number(last.offset) < 1 ? [{ ...last, offset: 1 }] : []),
  ];
}

/**
 * The win sheet opens a moment after the win, and a win effect that stands something on it has to wait. Calls `then`
 * once the sheet the layer is in is open, with the sheet's box; with null when the layer is in no sheet (a preview) or
 * the sheet is still shut after three seconds and a half. Never calls it once the layer is cleared or given to another effect.
 */
/** Where an element is in a layer's own coordinates: the win layer starts under the menu bar, not at the top of the page. */
export function onLayer(layer: HTMLElement, element: Element): DOMRect {
  const from = layer.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  return new DOMRect(box.x - from.x, box.y - from.y, box.width, box.height);
}

export function whenSheetOpens(layer: HTMLElement, then: (sheet: DOMRect | null) => void): void {
  const dialog = layer.closest('dialog');
  const variant = layer.dataset.variant;
  const started = performance.now();
  const check = () => {
    if (!layer.isConnected || layer.dataset.variant !== variant) return;
    if (dialog && !dialog.open && performance.now() - started < 3500) {
      requestAnimationFrame(check);
      return;
    }
    then(dialog?.open ? onLayer(layer, dialog) : null);
  };
  check();
}

export function animate(
  element: Element,
  frames: Keyframe[],
  delay: number,
  duration: number,
  easing = 'linear',
  iterations = 1,
  fill: FillMode = 'both',
): void {
  if (typeof element.animate !== 'function') return;
  element.animate(frames, {
    delay: Math.max(0, delay),
    duration: Math.max(1, duration),
    easing,
    fill,
    iterations,
  });
}

/** A round flash, puff or burst that swells where something hits, and fades. */
export function burst(
  layer: HTMLElement,
  className: string,
  at: { x: number; y: number },
  size: number,
  time: number,
  duration: number,
  [small, full, large]: readonly [number, number, number],
): void {
  const element = fixedBox(className, at.x, at.y, size, size);
  layer.append(element);
  animate(
    element,
    [
      { opacity: 0, transform: `scale(${small})` },
      { opacity: 1, transform: `scale(${full})`, offset: 0.25 },
      { opacity: 0, transform: `scale(${large})` },
    ],
    time,
    duration,
    'ease-out',
  );
}

/** The usual blast. */
export function blastAt(layer: HTMLElement, x: number, y: number, size: number, at: number): void {
  burst(layer, 'mech-blast', { x, y }, size, at, 440, [0.15, 0.8, 1.4]);
}

/** A ray that shoots out from one point to another, holds and fades. */
export function fireRay(
  layer: HTMLElement,
  className: string,
  from: { x: number; y: number },
  to: { x: number; y: number },
  time: number,
  duration: number,
  reached = 0.35,
): void {
  const ray = document.createElement('div');
  ray.className = className;
  ray.style.left = `${from.x.toFixed(1)}px`;
  ray.style.top = `${(from.y - 2).toFixed(1)}px`;
  ray.style.width = `${Math.hypot(to.x - from.x, to.y - from.y).toFixed(1)}px`;
  layer.append(ray);
  const turn = `rotate(${((Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI).toFixed(1)}deg)`;
  animate(
    ray,
    [
      { opacity: 0, transform: `${turn} scaleX(0)` },
      { opacity: 1, transform: `${turn} scaleX(1)`, offset: reached },
      { opacity: 0.8, transform: `${turn} scaleX(1)`, offset: 0.7 },
      { opacity: 0, transform: `${turn} scaleX(1)` },
    ],
    time,
    duration,
  );
}

/** Something hit: it flashes bright, tips one way by `tilt` degrees, and rocks back. */
export function jolt(body: HTMLElement, time: number, tilt: number, fill: FillMode = 'both'): void {
  animate(
    body,
    [
      { filter: 'brightness(1)', rotate: '0deg' },
      { filter: 'brightness(2.2)', rotate: `${tilt}deg`, offset: 0.2 },
      { filter: 'brightness(1)', rotate: `${-tilt - 2}deg`, offset: 0.6 },
      { filter: 'brightness(1)', rotate: '0deg' },
    ],
    time,
    420,
    'linear',
    1,
    fill,
  );
}

/** Saucer positions over time, as keyframes for its whole flight. */
function ufoFrames(ufo: UfoPlan, view: Size): Keyframe[] {
  const span = ufo.exitAt - ufo.enterAt;
  const offscreen = ufo.size * 0.8;
  const fromX = ufo.side === 'left' ? -offscreen : view.width + offscreen;
  const toX = ufo.side === 'left' ? view.width + offscreen : -offscreen;
  const height = ufo.size * 0.47;
  const at = (time: number) => clampTo((time - ufo.enterAt) / span, 0, 1);
  const pose = (x: number, y: number, tilt: number, offset: number): Keyframe => ({
    offset,
    transform: `translate(${(x - ufo.size / 2).toFixed(1)}px, ${(y - height / 2).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg)`,
    easing: 'ease-in-out',
  });
  const frames: Keyframe[] = [pose(fromX, ufo.y - ufo.size * 0.3, 0, 0)];
  let previousX = fromX;
  let previousEnd = ufo.enterAt;
  for (const stop of ufo.stops) {
    const lean = stop.x > previousX ? 9 : -9;
    frames.push(pose(lerp(previousX, stop.x, 0.5), ufo.y + 4, lean, at((previousEnd + stop.start) / 2)));
    frames.push(pose(stop.x, ufo.y, 0, at(stop.start)));
    if (stop.land !== null) {
      // Down onto the board, a wait while the alien looks about, and back up.
      frames.push(pose(stop.x, stop.land, 0, at(stop.start + 420)));
      frames.push(pose(stop.x, stop.land, 0, at(stop.end - 420)));
    }
    frames.push(pose(stop.x, ufo.y, 0, at(stop.end)));
    previousX = stop.x;
    previousEnd = stop.end;
  }
  const lean = toX > previousX ? 12 : -12;
  frames.push(pose(lerp(previousX, toX, 0.4), ufo.y - ufo.size * 0.15, lean, at(previousEnd + 150)));
  frames.push(pose(toX, ufo.y - ufo.size * 0.4, lean, 1));
  return frames;
}

/** A tile sucked up into a robot vacuum whose mouth is at `to` when it gets there. */
export function suckTile(
  layer: HTMLElement,
  cell: HTMLElement,
  tile: SceneTile,
  to: { x: number; y: number },
  at: number,
): void {
  const copy = tileCopy(cell, tile);
  layer.append(copy);
  const dx = to.x - tile.x;
  const dy = to.y - tile.y;
  animate(
    copy,
    [
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
      { transform: `translate(${(dx * 0.6).toFixed(1)}px, ${(dy * 0.6).toFixed(1)}px) rotate(90deg) scale(0.55)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(200deg) scale(0.1)`, opacity: 0 },
    ],
    at - 60,
    260,
    'ease-in',
  );
}

/** Knocks a copy of a tile off the board, away from where the blow came from. */
export function knockTile(
  layer: HTMLElement,
  cell: HTMLElement,
  tile: SceneTile,
  fromX: number,
  at: number,
  bottom: number,
  seed: number,
  lift = 1.1,
  duration = 880,
): void {
  const copy = tileCopy(cell, tile);
  layer.append(copy);
  const away = Math.sign(tile.x - fromX) || (seed % 2 === 0 ? 1 : -1);
  const dx = away * tile.size * (0.8 + ((seed * 31) % 10) / 6);
  const fall = Math.max(tile.size * 2, bottom - tile.y + tile.size);
  const spin = away * (160 + ((seed * 53) % 200));
  animate(
    copy,
    [
      { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
      {
        offset: 0.3,
        transform: `translate(${(dx * 0.55).toFixed(1)}px, ${(-tile.size * lift).toFixed(1)}px) rotate(${(spin * 0.35).toFixed(0)}deg) scale(1.05)`,
        opacity: 1,
      },
      { transform: `translate(${dx.toFixed(1)}px, ${fall.toFixed(1)}px) rotate(${spin}deg) scale(0.6)`, opacity: 0 },
    ],
    at,
    duration,
    'cubic-bezier(0.3, 0, 0.7, 1)',
  );
}

/**
 * The kitty variant's ending: once the beamed-up cat is aboard, its head and the pilot's pop
 * up over the rim of the dome, side by side, sway and purr, while hearts float up.
 */
function kittyHelloInDome(body: HTMLElement, ufo: UfoPlan, guest: UfoRider, pilotPaint: number): void {
  const stop = ufo.stops.find((each) => each.riders.includes(guest));
  if (!stop) return;
  const hello = kittyHello(guest);
  const done = stop.end - 160;
  const pilot = body.querySelector('.ufo-pilot');
  if (pilot) {
    // The pilot in the dome is one of the two heads, so it steps out of the glass meanwhile.
    animate(pilot, [{ opacity: 1 }, { opacity: 0 }], hello, 80, 'linear', 1, 'forwards');
    animate(pilot, [{ opacity: 0 }, { opacity: 1 }], done + 120, 80, 'linear', 1, 'forwards');
  }
  const headWidth = ufo.size * 0.2;
  const sway = done - hello;
  for (const [index, paint] of [pilotPaint, guest.look].entries()) {
    const head = document.createElement('div');
    head.className = 'ufo-kitty-head';
    head.style.width = `${headWidth.toFixed(1)}px`;
    head.style.height = `${(headWidth * (26 / 30)).toFixed(1)}px`;
    head.style.left = `${(ufo.size * (index === 0 ? 0.31 : 0.49)).toFixed(1)}px`;
    head.innerHTML = catHeadSvg(paint, 'happy');
    body.append(head);
    const lean = index === 0 ? 1 : -1;
    animate(
      head,
      [
        { opacity: 0, transform: 'translateY(60%) rotate(0deg)' },
        { opacity: 1, transform: 'translateY(-8%) rotate(0deg)', offset: 0.08 },
        { opacity: 1, transform: `translateY(0) rotate(${8 * lean}deg)`, offset: 0.3 },
        { opacity: 1, transform: `translateY(0) rotate(${-4 * lean}deg)`, offset: 0.55 },
        { opacity: 1, transform: `translateY(0) rotate(${8 * lean}deg)`, offset: 0.8 },
        { opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: 0.92 },
        { opacity: 0, transform: 'translateY(60%) rotate(0deg)' },
      ],
      hello,
      sway,
      'ease-in-out',
    );
  }
  for (let index = 0; index < 4; index += 1) {
    const heart = document.createElement('div');
    heart.className = 'ufo-kitty-heart';
    heart.textContent = '♥';
    heart.style.left = `${(ufo.size * (0.47 + (index % 2 === 0 ? -0.04 : 0.05))).toFixed(1)}px`;
    heart.style.fontSize = `${Math.max(10, ufo.size * 0.09).toFixed(1)}px`;
    body.append(heart);
    animate(
      heart,
      [
        { opacity: 0, transform: 'translate(0, 0) scale(0.6)' },
        { opacity: 1, transform: `translate(${index % 2 === 0 ? -6 : 6}px, -${(ufo.size * 0.12).toFixed(1)}px) scale(1)`, offset: 0.35 },
        { opacity: 0, transform: `translate(${index % 2 === 0 ? -10 : 10}px, -${(ufo.size * 0.32).toFixed(1)}px) scale(1.1)` },
      ],
      hello + 300 + index * 520,
      1100,
      'ease-out',
    );
  }
}

function alienElement(className: string, width: number, paint: number): HTMLElement {
  const alien = document.createElement('div');
  alien.className = className;
  alien.style.width = `${width.toFixed(1)}px`;
  alien.style.height = `${(width * 1.4).toFixed(1)}px`;
  alien.innerHTML = catPilotSvg(paint);
  return alien;
}

/** The arm waves hello. */
function wave(alien: HTMLElement, delay: number, duration: number): void {
  const arm = alien.querySelector('.alien-arm');
  if (!arm) return;
  animate(
    arm,
    [{ rotate: '0deg' }, { rotate: '-28deg' }, { rotate: '0deg' }],
    delay,
    260,
    'ease-in-out',
    Math.max(1, Math.floor(duration / 260)),
  );
}

/** Plays the saucer scene. Returns the cells it took, which the caller hides. */
export function playUfoScene(
  layer: HTMLElement,
  plan: UfoScenePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  // Each saucer has its own cat at the controls, and none of them is aboard as a guest.
  const guests = plan.ufos.flatMap((ufo) => ufo.stops.flatMap((stop) => stop.riders)).filter(({ kind }) => kind === 'cat');
  const pilots = castOf(plan.ufos.length, Math.random, guests.map(({ look }) => look % CAT_FACES.length));
  for (const ufo of plan.ufos) {
    const height = ufo.size * 0.47;
    for (const stop of ufo.stops) {
      // A landed saucer has no beam: it sits on the board.
      if (stop.land !== null) continue;
      // The beam: a cone of light from the saucer's belly down to the table.
      const top = ufo.y + height * 0.35;
      const beamHeight = Math.max(20, ufo.beamTo - top + 16);
      const beam = fixedBox('ufo-beam', stop.x, top + beamHeight / 2, ufo.beamHalf * 2.4, beamHeight);
      layer.append(beam);
      const dwell = stop.end - stop.start;
      animate(
        beam,
        [
          { opacity: 0, transform: 'scaleY(0.05)' },
          { opacity: 0.9, transform: 'scaleY(1)', offset: 0.14 },
          { opacity: 0.8, transform: 'scaleY(1)', offset: 0.86 },
          { opacity: 0, transform: 'scaleY(0.4)' },
        ],
        stop.start,
        dwell,
      );

      for (const lift of stop.lifts) {
        const tile = stage.tiles[lift.tile];
        const cell = cells[lift.tile];
        if (!tile || !cell) continue;
        const copy = tileCopy(cell, tile);
        copy.classList.add('is-beamed');
        layer.append(copy);
        taken.add(cell);
        const dx = stop.x - tile.x;
        const dy = ufo.y + height * 0.2 - tile.y;
        const spin = (tile.x < stop.x ? 1 : -1) * (90 + ((lift.tile * 47) % 120));
        animate(
          copy,
          [
            { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
            {
              offset: 0.22,
              transform: `translate(${(dx * 0.1).toFixed(1)}px, ${(-tile.size * 0.25).toFixed(1)}px) rotate(${(spin * 0.15).toFixed(0)}deg) scale(1.06)`,
              opacity: 1,
            },
            {
              transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${spin}deg) scale(0.18)`,
              opacity: 0,
            },
          ],
          lift.at,
          UFO_LIFT_MS,
          'cubic-bezier(0.4, 0, 0.7, 1)',
        );
        // The beam lights the tile up as it takes it.
        const face = copy.firstElementChild;
        if (face) {
          animate(
            face,
            [
              { boxShadow: '0 0 0 0 rgba(150, 255, 190, 0)' },
              { boxShadow: '0 0 14px 3px rgba(150, 255, 190, 0.8)' },
            ],
            lift.at,
            140,
          );
        }
      }

      for (const rider of stop.riders) beamRider(layer, ufo, stop, rider);
      if (stop.cow) {
        const cowWidth = clampTo(ufo.size * 0.62, 46 * ufo.scale, 96 * ufo.scale);
        const cowHeight = cowWidth * 0.69;
        const cow = fixedBox('ufo-cow', stop.x, ufo.beamTo - cowHeight * 0.4, cowWidth, cowHeight);
        cow.innerHTML = COW_SVG;
        layer.append(cow);
        const rise = ufo.y + height * 0.25 - (ufo.beamTo - cowHeight * 0.4);
        animate(
          cow,
          [
            { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 0 },
            { offset: 0.1, transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
            { offset: 0.35, transform: `translate(0, ${(rise * 0.3).toFixed(1)}px) rotate(-12deg) scale(0.95)`, opacity: 1 },
            { offset: 0.65, transform: `translate(0, ${(rise * 0.65).toFixed(1)}px) rotate(10deg) scale(0.7)`, opacity: 1 },
            { transform: `translate(0, ${rise.toFixed(1)}px) rotate(-4deg) scale(0.2)`, opacity: 0 },
          ],
          cowRise(stop).from,
          cowRise(stop).ms,
          'ease-in-out',
        );
        const legs = cow.querySelector('.cow-legs');
        if (legs) {
          animate(legs, [{ transform: 'translateY(0)' }, { transform: 'translateY(1.5px)' }], 0, 140, 'ease-in-out', 12);
        }
      }
    }

    const saucer = document.createElement('div');
    saucer.className = 'ufo';
    saucer.style.width = `${ufo.size.toFixed(1)}px`;
    saucer.style.height = `${height.toFixed(1)}px`;
    const body = document.createElement('div');
    body.className = 'ufo-body';
    const ufoIndex = plan.ufos.indexOf(ufo);
    // Each saucer has its own cat at the controls.
    const paint = pilots[ufoIndex]!;
    const fighting = plan.variant === 'fight' || plan.variant === 'tanks';
    const badge = fighting ? plan.badges[plan.variant === 'fight' ? ufoIndex % 2 : 0] : undefined;
    body.innerHTML = ufoSvg(paint, badge);
    // A pilot who peeks out or climbs out is that same cat, so the one in the dome steps away.
    if (plan.aliens[ufoIndex] || ufo.stops.some((stop) => stop.land !== null)) {
      body.querySelector('.ufo-pilot')?.setAttribute('visibility', 'hidden');
    }
    if (plan.aliens[ufoIndex]) {
      // An alien in the dome rises to peek out over the rim at each stop, then ducks.
      const alienWidth = ufo.size * 0.2;
      const alien = alienElement('ufo-alien', alienWidth, paint);
      body.prepend(alien);
      const down = alienWidth * 0.55;
      const span = ufo.exitAt - ufo.enterAt;
      const frames: Keyframe[] = [{ offset: 0, transform: `translateY(${down.toFixed(1)}px)` }];
      for (const stop of ufo.stops) {
        const up = (time: number) => clampTo((time - ufo.enterAt) / span, 0, 1);
        frames.push({ offset: up(stop.start + 40), transform: `translateY(${down.toFixed(1)}px)` });
        frames.push({ offset: up(stop.start + 200), transform: 'translateY(0px)' });
        if (stop.land !== null) {
          // Down out of the dome altogether, for as long as it is outside.
          const { duck, out, seated } = landingTimes(stop);
          const gone = `translateY(${(alienWidth * 1.4).toFixed(1)}px)`;
          frames.push({ offset: up(duck), transform: 'translateY(0px)', opacity: 1 });
          frames.push({ offset: up(out - 60), transform: gone, opacity: 1 });
          frames.push({ offset: up(out - 59), transform: gone, opacity: 0 });
          frames.push({ offset: up(seated), transform: gone, opacity: 0 });
          frames.push({ offset: up(seated + 1), transform: gone, opacity: 1 });
          frames.push({ offset: up(stop.end - 180), transform: 'translateY(0px)', opacity: 1 });
        }
        frames.push({ offset: up(stop.end - 160), transform: 'translateY(0px)' });
        frames.push({ offset: up(stop.end), transform: `translateY(${down.toFixed(1)}px)` });
      }
      frames.push({ offset: 1, transform: `translateY(${down.toFixed(1)}px)` });
      animate(alien, frames, ufo.enterAt, span);
      wave(alien, ufo.enterAt, span);
    }
    const guest = ufo.stops.flatMap((stop) => stop.riders).find((rider) => rider.kind === 'cat');
    if (guest) kittyHelloInDome(body, ufo, guest, paint);
    saucer.append(body);
    layer.append(saucer);

    for (const stop of ufo.stops) {
      if (stop.land === null) continue;
      // Legs out for the landing, and back in for take-off.
      const legs = body.querySelector('.ufo-legs');
      if (legs) {
        animate(
          legs,
          [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }],
          stop.start + 150,
          stop.end - stop.start - 300,
        );
      }
      // The tiles it sets down on are pushed off the board.
      for (const index of stop.crushed) {
        const tile = stage.tiles[index];
        const cell = cells[index];
        if (!tile || !cell) continue;
        taken.add(cell);
        knockTile(layer, cell, tile, stop.x, stop.start + 380, stage.table.bottom, index);
      }
      // Its pilot climbs out, steps aside to wave at you, and hurries back in.
      const walkerWidth = clampTo(ufo.size * 0.3, 24 * ufo.scale, 46 * ufo.scale);
      const walker = alienElement('ufo-walker', walkerWidth, paint);
      const groundY = stop.land + height * 0.45 - walkerWidth * 0.7;
      walker.style.left = `${(stop.x - walkerWidth / 2).toFixed(1)}px`;
      walker.style.top = `${(groundY - walkerWidth * 0.7).toFixed(1)}px`;
      layer.append(walker);
      const step = ufo.size * 0.62 * (stop.x > (stage.table.left + stage.table.right) / 2 ? -1 : 1);
      const { out, back } = landingTimes(stop);
      animate(
        walker,
        [
          { opacity: 0, transform: 'translate(0, 0) scale(0.5)' },
          { opacity: 1, transform: `translate(${(step * 0.4).toFixed(1)}px, ${(-walkerWidth * 0.5).toFixed(1)}px) scale(1)`, offset: 0.12 },
          { opacity: 1, transform: `translate(${step.toFixed(1)}px, 0) scale(1)`, offset: 0.25 },
          { opacity: 1, transform: `translate(${step.toFixed(1)}px, 0) scale(1)`, offset: 0.78 },
          { opacity: 1, transform: `translate(${(step * 0.4).toFixed(1)}px, ${(-walkerWidth * 0.5).toFixed(1)}px) scale(1)`, offset: 0.9 },
          { opacity: 0, transform: 'translate(0, 0) scale(0.5)' },
        ],
        out,
        back - out,
        'ease-in-out',
      );
      wave(walker, out + 300, back - out - 500);
    }
    animate(saucer, ufoFrames(ufo, stage.view), ufo.enterAt, ufo.exitAt - ufo.enterAt);
    for (const shot of plan.shots) {
      if (shot.hitsUfo === ufoIndex) jolt(body, shot.hitAt, -8);
    }
    animate(
      body,
      [{ transform: 'translateY(-2px)' }, { transform: 'translateY(3px)' }],
      0,
      320,
      'ease-in-out',
      Math.ceil(ufo.exitAt / 320) + 1,
    );
  }
  playUfoBattle(layer, plan, stage, cells, taken);
  return taken;
}

/** The tanks, and the shells and zaps of the tank and fight variants. */
function playUfoBattle(
  layer: HTMLElement,
  plan: UfoScenePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
  taken: Set<HTMLElement>,
): void {
  const tankBodies: HTMLElement[] = [];
  for (const tank of plan.tanks) {
    const height = tank.width * (50 / 80);
    const element = document.createElement('div');
    element.className = 'ufo-tank';
    element.style.width = `${tank.width.toFixed(1)}px`;
    element.style.height = `${height.toFixed(1)}px`;
    const frame = document.createElement('div');
    frame.className = 'ufo-tank-frame';
    if (tank.side === 'right') frame.classList.add('is-facing-left');
    frame.innerHTML = tankSvg(Math.floor(Math.random() * 5), plan.badges[1]);
    element.append(frame);
    layer.append(element);
    tankBodies.push(frame);
    const left = tank.x - tank.width / 2;
    const top = tank.ground - height;
    const start = tank.side === 'left' ? -tank.width * 1.2 : stage.view.width + tank.width * 0.2;
    animate(
      element,
      [
        { transform: `translate(${start.toFixed(1)}px, ${top.toFixed(1)}px)` },
        { transform: `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)` },
      ],
      0,
      620,
      'cubic-bezier(0.25, 0.1, 0.35, 1)',
    );
    animate(
      frame,
      [{ translate: '0 0' }, { translate: '0 -1.5px', offset: 0.5 }, { translate: '0 0' }],
      0,
      120,
      'linear',
      5,
    );
  }

  for (const shot of plan.shots) {
    const flight = shot.hitAt - shot.at;
    if (shot.kind === 'shell') {
      const tankIndex = plan.tanks.findIndex(
        (tank) => tank.muzzle.x === shot.from.x && tank.muzzle.y === shot.from.y,
      );
      const recoil = tankBodies[tankIndex];
      if (recoil) {
        const back = plan.tanks[tankIndex]?.side === 'left' ? -4 : 4;
        animate(recoil, [{ transform: 'translateX(0)' }, { transform: `translateX(${back}px)`, offset: 0.25 }, { transform: 'translateX(0)' }], shot.at, 260, 'ease-out');
      }
      const shell = fixedBox('ufo-shell', 0, 0, 7, 7);
      shell.style.left = '0px';
      shell.style.top = '0px';
      layer.append(shell);
      animate(
        shell,
        [
          { opacity: 1, transform: `translate(${(shot.from.x - 3.5).toFixed(1)}px, ${(shot.from.y - 3.5).toFixed(1)}px)` },
          { opacity: 1, transform: `translate(${(shot.to.x - 3.5).toFixed(1)}px, ${(shot.to.y - 3.5).toFixed(1)}px)` },
        ],
        shot.at,
        flight,
        'cubic-bezier(0.2, 0.6, 0.5, 1)',
      );
      animate(shell, [{ opacity: 0 }, { opacity: 1 }], 0, 1);
      vanishAt(shell, shot.hitAt);
      burst(layer, 'ufo-flak', shot.to, 38 * scaleOf(stage), shot.hitAt, 520, [0.2, 0.9, 1.5]);
      continue;
    }

    fireRay(layer, 'ufo-zap', shot.from, shot.to, shot.at, flight + 160);
    const size = clampTo((stage.tiles[0]?.size ?? 40) * 2 * smallTrim(scaleOf(stage)), 44 * scaleOf(stage), 110 * scaleOf(stage));
    blastAt(layer, shot.to.x, shot.to.y, size, shot.hitAt);
    const struck = tankBodies[shot.hitsTank];
    if (struck) {
      animate(
        struck,
        [
          { filter: 'brightness(1)', transform: 'rotate(0deg)' },
          { filter: 'brightness(2.4)', transform: 'rotate(-6deg)', offset: 0.2 },
          { filter: 'brightness(0.7)', transform: 'rotate(0deg)', offset: 0.6 },
          { filter: 'brightness(0.75)', transform: 'rotate(0deg)' },
        ],
        shot.hitAt,
        600,
      );
    }
    const tile = stage.tiles[shot.tile];
    const cell = cells[shot.tile];
    if (tile && cell) {
      taken.add(cell);
      knockTile(layer, cell, tile, shot.from.x, shot.hitAt, stage.table.bottom, shot.tile);
    }
  }
}

/* ------------------------------------------------------------------ mechs */

export const MECH_MS = 3900;
export const MECH_WALK_MS = 760;
/** A mech that drops in lands this long after it appears. */
export const MECH_DROP_MS = 430;
export const MECH_FIRE_FROM = 820;
export const MECH_FIRE_TO = 2900;
export const SMOKE_FROM = 2750;
export const SMOKE_FULL = 3700;
export const SMOKE_FADE_MS = 1500;
const LASER_FLIGHT = 70;
const MISSILE_FLIGHT = 420;

export interface MechPlan {
  side: 'left' | 'right';
  width: number;
  height: number;
  /** Where the mech stands: the centre of its feet line. */
  x: number;
  ground: number;
  muzzle: { x: number; y: number };
  pod: { x: number; y: number };
}

export interface MechShot {
  from: 0 | 1;
  kind: 'laser' | 'missile';
  at: number;
  hitAt: number;
  /** Index of the tile it blows away, or -1 when it hits the other mech. */
  tile: number;
  target: { x: number; y: number };
}

/** Paint for the two mechs: body, then the darker parts. The first two are the originals. */
export const MECH_PAINTS = [
  ['#6f8f5a', '#4f6941'],
  ['#b86a3c', '#8a4a26'],
  ['#5f7fa8', '#3f5a80'],
  ['#a8a08c', '#7a7362'],
  ['#8c5f94', '#643f6b'],
  ['#c9a440', '#947424'],
] as const;

export type MechVariant = ShuffleVariant<'mechs'>;

export interface MechScenePlan {
  variant: MechVariant;
  /** Indexes into the paint jobs, always two different ones. */
  paints: [number, number];
  badges: [number, number];
  duration: number;
  mechs: [MechPlan, MechPlan];
  shots: MechShot[];
}

function mechAt(side: 'left' | 'right', table: Box, groundShare: number, scale: number): MechPlan {
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  // Against the squares (sceneScale), but never more than half the board high.
  const tall = Math.min(height * 0.5, clampTo(Math.min(height * 0.44, width * 0.4) * scale, 84 * scale, 210 * scale));
  const wide = tall * 0.9;
  const x = side === 'left' ? table.left + wide * 0.3 : table.right - wide * 0.3;
  const ground = table.top + height * groundShare;
  const top = ground - tall;
  const face = side === 'left' ? 1 : -1;
  // Local points from the drawing (viewBox 100 x 110), turned to face the other mech.
  const local = (px: number, py: number) => ({
    x: x + face * (px / 100 - 0.5) * wide,
    y: top + (py / 110) * tall,
  });
  return {
    side,
    width: wide,
    height: tall,
    x,
    ground,
    muzzle: local(98, 50),
    pod: local(36, 16),
  };
}

export function planMechScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: MechVariant = 'duel',
): MechScenePlan {
  const { table, tiles } = stage;
  const height = table.bottom - table.top;
  const leftFirst = random() < 0.5;
  const mechs: [MechPlan, MechPlan] = [
    mechAt('left', table, leftFirst ? 0.72 : 0.6, scaleOf(stage)),
    mechAt('right', table, leftFirst ? 0.6 : 0.72, scaleOf(stage)),
  ];
  const count = clampTo(Math.round(tiles.length * 0.35), 10, 22);
  const destroyed = new Set<number>();
  const shots: MechShot[] = [];
  const spacing = (MECH_FIRE_TO - MECH_FIRE_FROM) / Math.max(1, count - 1);
  for (let index = 0; index < count; index += 1) {
    const from = ((index + (leftFirst ? 0 : 1)) % 2) as 0 | 1;
    const shooter = mechs[from];
    const other = mechs[from === 0 ? 1 : 0];
    const lasers = variant === 'lasers' ? 1 : variant === 'missiles' ? 0 : 0.55;
    const kind: MechShot['kind'] = random() < lasers ? 'laser' : 'missile';
    const at = Math.round(MECH_FIRE_FROM + index * spacing + (random() - 0.5) * spacing * 0.5);
    const hitAt = at + (kind === 'laser' ? LASER_FLIGHT : MISSILE_FLIGHT);
    const origin = kind === 'laser' ? shooter.muzzle : shooter.pod;
    // Each mech lands a hit on the other near the end; the rest go wide and wreck the board.
    const onTarget = index >= count - 2;
    let tile = -1;
    let target = { x: other.x, y: other.ground - other.height * 0.55 };
    if (!onTarget) {
      const t = 0.2 + random() * 0.65;
      const aimX = lerp(origin.x, other.muzzle.x, t) + (random() - 0.5) * (table.right - table.left) * 0.16;
      const aimY = lerp(origin.y, other.muzzle.y, t) + (random() - 0.5) * height * 0.7;
      let best = -1;
      let bestDistance = Infinity;
      for (const [candidate, spot] of tiles.entries()) {
        if (destroyed.has(candidate)) continue;
        const distance = Math.hypot(spot.x - aimX, spot.y - aimY);
        if (distance < bestDistance) {
          best = candidate;
          bestDistance = distance;
        }
      }
      const spot = tiles[best];
      if (spot) {
        tile = best;
        destroyed.add(best);
        target = { x: spot.x, y: spot.y };
      }
    }
    shots.push({ from, kind, at, hitAt, tile, target });
  }
  const first = Math.floor(random() * MECH_PAINTS.length) % MECH_PAINTS.length;
  const second =
    (first + 1 + (Math.floor(random() * (MECH_PAINTS.length - 1)) % (MECH_PAINTS.length - 1))) %
    MECH_PAINTS.length;
  return { variant, paints: [first, second], badges: sideBadges(random), duration: MECH_MS, mechs, shots };
}

/** Swings a mech's legs as it walks: `count` strides of `ms` each. */
export function stride(body: HTMLElement, from: number, ms: number, count: number): void {
  for (const [index, leg] of Array.from(body.querySelectorAll('.mech-leg')).entries()) {
    const swing = index === 0 ? 14 : -14;
    const frames = [{ rotate: `${swing}deg` }, { rotate: `${-swing}deg` }, { rotate: `${swing}deg` }];
    animate(leg, frames, from, ms, 'ease-in-out', count, 'none');
  }
}

/** A mech, a dog at the controls behind the glass. */
export function mechSvg(paint = 0, badge?: number): string {
  return (
    '<svg viewBox="0 0 100 110" aria-hidden="true" focusable="false">' +
    '<g class="mech-leg mech-leg-back"><path d="M34 60 L30 82 L38 84 L42 62 Z"/>' +
    '<path d="M30 82 L36 104 L44 104 L38 84 Z"/><rect x="26" y="102" width="24" height="6" rx="2"/></g>' +
    '<rect class="mech-part" x="20" y="10" width="30" height="16" rx="3"/>' +
    '<g class="mech-dark"><circle cx="27" cy="18" r="2.6"/><circle cx="35" cy="18" r="2.6"/><circle cx="43" cy="18" r="2.6"/></g>' +
    '<path class="mech-body" d="M24 26 L70 24 L80 36 L76 62 L30 64 L20 46 Z"/>' +
    '<path class="mech-glass" d="M59 28 L76 32 L74 46 L57 44 Z"/>' +
    dogFace(66.5, 37.5, 5.6, dogCoat(paint)) +
    '<path class="mech-trim" d="M28 50 L72 48" fill="none"/>' +
    crewBadge(40.5, 37.5, 9.5, 'dog', badge) +
    '<g class="mech-leg mech-leg-front"><path d="M52 60 L56 82 L64 82 L60 60 Z"/>' +
    '<path d="M56 82 L54 104 L62 104 L64 82 Z"/><rect x="48" y="102" width="26" height="6" rx="2"/></g>' +
    '<rect class="mech-part" x="56" y="46" width="42" height="8" rx="2"/>' +
    '<rect class="mech-dark" x="92" y="47" width="6" height="6" rx="1"/>' +
    '<circle class="mech-part" cx="58" cy="50" r="7"/>' +
    '</svg>'
  );
}

/** Plays the mech fight. Returns the cells it blew away, which the caller hides. */
export function playMechScene(
  layer: HTMLElement,
  plan: MechScenePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  const { table, view } = stage;
  const bodies: HTMLElement[] = [];

  for (const [index, mech] of plan.mechs.entries()) {
    const element = document.createElement('div');
    element.className = `mech mech-${index === 0 ? 'a' : 'b'}`;
    element.style.width = `${mech.width.toFixed(1)}px`;
    element.style.height = `${mech.height.toFixed(1)}px`;
    const paint = MECH_PAINTS[plan.paints[index] ?? index] ?? MECH_PAINTS[0];
    element.style.setProperty('--mech-body', paint[0]);
    element.style.setProperty('--mech-part', paint[1]);
    const body = document.createElement('div');
    body.className = 'mech-frame';
    if (mech.side === 'right') body.classList.add('is-facing-left');
    body.innerHTML = mechSvg(plan.paints[index] ?? index, plan.badges[index]);
    element.append(body);
    layer.append(element);
    bodies.push(body);

    const left = mech.x - mech.width / 2;
    const top = mech.ground - mech.height;
    if (plan.variant === 'drop-in') {
      // Down from the sky, a squash as the feet hit, and up straight again.
      animate(
        element,
        [
          { transform: `translate(${left.toFixed(1)}px, ${(-mech.height * 1.3).toFixed(1)}px)` },
          { transform: `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)` },
        ],
        index * 160,
        MECH_DROP_MS,
        'cubic-bezier(0.5, 0, 0.9, 0.5)',
      );
      animate(
        body,
        [
          { scale: '1 1', transformOrigin: '50% 100%' },
          { scale: '1.12 0.82', transformOrigin: '50% 100%', offset: 0.35 },
          { scale: '1 1', transformOrigin: '50% 100%' },
        ],
        index * 160 + MECH_DROP_MS,
        230,
        'ease-out',
      );
      continue;
    }
    const start = mech.side === 'left' ? -mech.width * 1.1 : view.width + mech.width * 0.1;
    animate(
      element,
      [
        { transform: `translate(${start.toFixed(1)}px, ${top.toFixed(1)}px)` },
        { transform: `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)` },
      ],
      index * 90,
      MECH_WALK_MS,
      'cubic-bezier(0.3, 0.1, 0.4, 1)',
    );
    // Stomping: a bob on each step, the legs swinging as it walks in.
    const steps = 4;
    animate(
      body,
      [{ translate: '0 0' }, { translate: '0 -5px', offset: 0.5 }, { translate: '0 0' }],
      index * 90,
      MECH_WALK_MS / steps,
      'ease-in-out',
      steps,
    );
    stride(body, index * 90, (MECH_WALK_MS / steps) * 2, steps / 2);
  }

  for (const shot of plan.shots) {
    const shooter = plan.mechs[shot.from];
    const shooterBody = bodies[shot.from];
    const color = shot.from === 0 ? 'is-red' : 'is-blue';
    if (shooterBody) {
      animate(
        shooterBody,
        [{ transform: 'translateX(0)' }, { transform: `translateX(${shooter.side === 'left' ? -5 : 5}px)`, offset: 0.3 }, { transform: 'translateX(0)' }],
        shot.at,
        220,
        'ease-out',
      );
    }
    if (shot.kind === 'laser') {
      fireRay(layer, `mech-laser ${color}`, shooter.muzzle, shot.target, shot.at, 240, 0.3);
    } else {
      const from = shooter.pod;
      const missile = fixedBox(`mech-missile ${color}`, 0, 0, 12, 5);
      missile.style.left = '0px';
      missile.style.top = '0px';
      layer.append(missile);
      const arc = Math.max(30, Math.abs(shot.target.x - from.x) * 0.3);
      const midX = lerp(from.x, shot.target.x, 0.5);
      const midY = Math.min(from.y, shot.target.y) - arc;
      const heading = (a: { x: number; y: number }, b: { x: number; y: number }) =>
        (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      const place = (x: number, y: number, angle: number) =>
        `translate(${(x - 6).toFixed(1)}px, ${(y - 2.5).toFixed(1)}px) rotate(${angle.toFixed(0)}deg)`;
      animate(
        missile,
        [
          { transform: place(from.x, from.y, heading(from, { x: midX, y: midY })) },
          { transform: place(midX, midY, heading(from, shot.target)), offset: 0.5 },
          { transform: place(shot.target.x, shot.target.y, heading({ x: midX, y: midY }, shot.target)) },
        ],
        shot.at,
        MISSILE_FLIGHT,
        'cubic-bezier(0.4, 0, 0.8, 1)',
      );
      animate(missile, [{ opacity: 0 }, { opacity: 1 }], shot.at, 1);
      vanishAt(missile, shot.hitAt);
    }

    // The blast where it lands.
    const blastSize = clampTo((stage.tiles[0]?.size ?? 40) * 2.2 * smallTrim(scaleOf(stage)), 50 * scaleOf(stage), 130 * scaleOf(stage));
    burst(layer, 'mech-blast', shot.target, blastSize, shot.hitAt, 460, [0.15, 0.8, 1.5]);

    if (shot.tile < 0) {
      const victim = bodies[shot.from === 0 ? 1 : 0];
      if (victim) {
        animate(
          victim,
          [{ filter: 'brightness(1)' }, { filter: 'brightness(2.2)', offset: 0.2 }, { filter: 'brightness(1)' }],
          shot.hitAt,
          300,
        );
      }
      continue;
    }

    const tile = stage.tiles[shot.tile];
    const cell = cells[shot.tile];
    if (!tile || !cell) continue;
    taken.add(cell);
    const scorch = fixedBox('mech-scorch', tile.x, tile.y, tile.size * 1.3, tile.size * 1.3);
    layer.append(scorch);
    animate(scorch, [{ opacity: 0 }, { opacity: 0.85 }], shot.hitAt, 160);

    knockTile(layer, cell, tile, shooter.x, shot.hitAt, table.bottom, shot.tile, 1.2, 900);
    // A few chips of the tile go every which way.
    for (let chip = 0; chip < 4; chip += 1) {
      const angle = ((shot.tile * 97 + chip * 91) % 360) * (Math.PI / 180);
      const reach = tile.size * (0.8 + chip * 0.3);
      const piece = fixedBox('mech-chip', tile.x, tile.y, tile.size * 0.22, tile.size * 0.22);
      layer.append(piece);
      animate(
        piece,
        [
          { transform: 'translate(0, 0) rotate(0deg)', opacity: 0 },
          { opacity: 1, offset: 0.02 },
          {
            transform: `translate(${(Math.cos(angle) * reach).toFixed(1)}px, ${(Math.sin(angle) * reach + tile.size * 0.6).toFixed(1)}px) rotate(${chip * 120 + 90}deg)`,
            opacity: 0,
          },
        ],
        shot.hitAt,
        620,
        'cubic-bezier(0.2, 0.7, 0.4, 1)',
      );
    }
  }

  // The smokescreen rolls in from the blasts and the sides until it covers the board.
  addSmoke(layer, stage.board ?? table, (puff, sheet) => {
    animate(
      puff.element,
      [
        { opacity: 0, transform: 'scale(0.3)' },
        { opacity: 0.95, transform: 'scale(1)' },
      ],
      SMOKE_FROM + puff.delay,
      SMOKE_FULL - SMOKE_FROM - puff.delay,
      'ease-out',
    );
    if (sheet) {
      animate(sheet, [{ opacity: 0 }, { opacity: 1 }], SMOKE_FROM + 350, SMOKE_FULL - SMOKE_FROM - 350, 'ease-in');
    }
  });
  return taken;
}

interface Puff {
  element: HTMLElement;
  delay: number;
  driftX: number;
  driftY: number;
}

/** Fills a smoke container: a solid sheet over the table and soft puffs around it. */
function addSmoke(
  container: HTMLElement,
  table: Box,
  each: (puff: Puff, sheet: HTMLElement | null) => void,
): void {
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  const margin = 24;
  const sheet = document.createElement('div');
  sheet.className = 'smoke-sheet';
  sheet.style.left = `${(table.left - margin).toFixed(1)}px`;
  sheet.style.top = `${(table.top - margin).toFixed(1)}px`;
  sheet.style.width = `${(width + margin * 2).toFixed(1)}px`;
  sheet.style.height = `${(height + margin * 2).toFixed(1)}px`;
  container.append(sheet);
  const big = Math.max(width, height);
  const count = 16;
  for (let index = 0; index < count; index += 1) {
    // Spread over a loose grid so the edges are always covered.
    const column = index % 4;
    const row = Math.floor(index / 4);
    const jitter = ((index * 37) % 11) / 10 - 0.5;
    const x = table.left + width * ((column + 0.5) / 4 + jitter * 0.12);
    const y = table.top + height * ((row + 0.5) / 4 - jitter * 0.12);
    const size = big * (0.42 + ((index * 53) % 7) / 20);
    const element = fixedBox('smoke-puff', x, y, size, size);
    container.append(element);
    each(
      {
        element,
        delay: ((index * 61) % 9) * 60,
        driftX: (x - (table.left + width / 2)) * 0.35,
        driftY: (y - (table.top + height / 2)) * 0.35 - big * 0.08,
      },
      index === 0 ? sheet : null,
    );
  }
}

/**
 * The smokescreen over the new board, thinning out to show it. Fills the same spot as the
 * smoke the fight ended with, so the swap underneath is never seen. Removes itself.
 */
export function fadeSmokeScreen(host: HTMLElement, table: Box): HTMLElement {
  const screen = document.createElement('div');
  screen.className = 'smoke-screen';
  screen.setAttribute('aria-hidden', 'true');
  host.append(screen);
  addSmoke(screen, table, (puff, sheet) => {
    animate(
      puff.element,
      [
        { opacity: 0.95, transform: 'translate(0, 0) scale(1)' },
        {
          opacity: 0,
          transform: `translate(${puff.driftX.toFixed(1)}px, ${puff.driftY.toFixed(1)}px) scale(1.5)`,
        },
      ],
      puff.delay * 1.5,
      SMOKE_FADE_MS - puff.delay * 1.5,
      'ease-in',
    );
    if (sheet) animate(sheet, [{ opacity: 1 }, { opacity: 0 }], 0, SMOKE_FADE_MS * 0.6, 'ease-in');
  });
  window.setTimeout(() => screen.remove(), SMOKE_FADE_MS + 100);
  return screen;
}

/* ------------------------------------------------------------------ sounds */

/** The saucer scene's sounds, from its plan. */
export function ufoSoundCues(plan: UfoScenePlan): SoundCue[] {
  const cues: SoundCue[] = [];
  for (const ufo of plan.ufos) {
    cues.push({ at: ufo.enterAt, sound: 'hum' });
    for (const stop of ufo.stops) {
      if (stop.land !== null) {
        cues.push({ at: stop.start + 400, sound: 'thud' });
        cues.push({ at: stop.end - 420, sound: 'hum' });
      } else if (stop.lifts.length > 0 || stop.cow || stop.riders.length > 0) {
        cues.push({ at: stop.start, sound: 'beam' });
      }
    }
  }
  if (plan.tanks.length > 0) cues.push({ at: 0, sound: 'rumble' });
  for (const shot of plan.shots) {
    if (shot.kind === 'shell') {
      cues.push({ at: shot.at, sound: 'pop' });
      cues.push({ at: shot.at + 40, sound: 'whoosh' });
      cues.push({ at: shot.hitAt, sound: shot.hitsUfo >= 0 ? 'boom' : 'pop' });
    } else {
      cues.push({ at: shot.at, sound: 'zap' });
      if (shot.tile >= 0 || shot.hitsTank >= 0 || shot.hitsUfo >= 0) {
        cues.push({ at: shot.hitAt, sound: 'boom' });
      }
    }
  }
  return cues.sort((a, b) => a.at - b.at);
}

/** The mech fight's sounds: footsteps, pew-pew lasers, whooshing missiles, blasts. */
export function mechSoundCues(plan: MechScenePlan): SoundCue[] {
  const cues: SoundCue[] = [];
  if (plan.variant === 'drop-in') {
    for (const index of [0, 1]) {
      cues.push({ at: index * 160, sound: 'whoosh' });
      cues.push({ at: index * 160 + MECH_DROP_MS, sound: 'stomp' });
    }
  } else {
    for (let step = 0; step < 4; step += 1) {
      cues.push({ at: Math.round((MECH_WALK_MS / 4) * step + 60), sound: 'stomp' });
    }
  }
  for (const shot of plan.shots) {
    cues.push({ at: shot.at, sound: shot.kind === 'laser' ? 'pew' : 'whoosh' });
    cues.push({ at: shot.hitAt, sound: 'boom' });
  }
  cues.push({ at: SMOKE_FROM, sound: 'whoosh' });
  return cues.sort((a, b) => a.at - b.at);
}

/* What the wins of several seasons share: flames, and words on a card. More of it is in season-kit.ts. */
export const FLAME_SVG =
  '<svg viewBox="0 0 20 34" aria-hidden="true" focusable="false">' +
  '<path d="M10 1 C11 9 18 14 18 23 C18 30 14.4 33 10 33 C5.6 33 2 30 2 23 C2 15 9 11 10 1 Z" fill="#f5a623"/>' +
  '<path d="M10 13 C11 18 14.6 21 14.6 26 C14.6 30 12.6 32 10 32 C7.4 32 5.4 30 5.4 26 C5.4 21 9.4 19 10 13 Z" fill="#fff0b0"/></svg>';

/** A flame catches and then flickers until `until`, each `index` a little out of step with the others. */
export function lightFlame(flame: HTMLElement, at: number, until: number, index: number): void {
  flame.innerHTML = FLAME_SVG;
  animate(flame, [{ opacity: 0, scale: '0.2' }, { opacity: 1, scale: '1.25', offset: 0.6 }, { opacity: 1, scale: '1' }], at, 420, 'ease-out');
  animate(
    flame.firstElementChild!,
    [{ transform: 'scaleY(1) skewX(0deg)' }, { transform: 'scaleY(1.07) skewX(2.5deg)' }, { transform: 'scaleY(0.95) skewX(-2deg)' }, { transform: 'scaleY(1) skewX(0deg)' }],
    at,
    620 + ((index * 97) % 240),
    'ease-in-out',
    Math.ceil((until - at) / 620),
  );
}

/** Words on a card of their own, `y` pixels down the page, from one moment to another. */
export function showWords(group: HTMLElement, y: number, title: string, line: string, from: number, to: number, look = ''): void {
  const card = document.createElement('div');
  card.className = `season-words ${look}`.trim();
  card.style.top = `${y.toFixed(1)}px`;
  const name = document.createElement('strong');
  name.textContent = title;
  card.append(name);
  if (line) {
    const more = document.createElement('span');
    more.textContent = line;
    card.append(more);
  }
  group.append(card);
  const soft = Math.min(0.2, 140 / (to - from));
  animate(card, [{ opacity: 0 }, { opacity: 1, offset: soft }, { opacity: 1, offset: 1 - soft }, { opacity: 0 }], from, to - from);
}
