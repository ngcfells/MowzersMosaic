/**
 * Cat knights jousting over the board (new puzzle). Two cats ride at each other, tilting
 * with long poles that have feather toys on the end. The toys burst
 * into feathers in the middle, and the steeds clear the tiles along the way.
 *
 * Variants: the toys break and both ride back for another pass; one cat is knocked off, lands
 * on its feet, and the winner rides back with its pole held high; or a tourney, with two pairs
 * in two lanes. Each comes on capybaras, whose feet kick the tiles up, and on robot
 * vacuums, which suck them up. At the end the winner's banner unrolls over the board, or both
 * when nobody fell.
 *
 * A crowd of cats in the foreground (tourney-crowd.ts) watches them all.
 *
 * And the salute (owner, 2027-01-01): one knight comes before the crowd. It canters in, halt
 * in the middle and raise its lance to them while its banner unrolls behind it. It canters off as the roll gets down to its
 * helm. Every time another knight, until all ten have been. They come on capybaras, or on robot vacuums.
 *
 * The planner is pure, so the timing can be tested.
 */
import type { EngineCue, SoundCue, VoiceCue } from '../audio/engine';
import { TUNES, tune } from '../audio/tunes';
import { clamp, lerp } from '../math';
import { VACUUM_SEAT, joustVacuumSvg } from './pets';
import {
  claimNearest,
  followPath,
  pathAt,
  playKnocks,
  sceneActor,
  type PathPoint,
  type SceneKnock,
} from './flight';
import { planCrowd, playCrowd, squabbleSounds, type CrowdPlan } from './tourney-crowd';
import { LIVERIES, bannerRollSvg, capybaraSvg, catKnightSvg, heraldBannerSvg } from './knights';
import { scaleOf, type SceneStage, animate, fixedBox, suckTile } from './scenes';
import { planVacuums } from './vacuum-motor';
import type { ShuffleVariant } from './variants';

type Random = () => number;

export type JoustVariant = ShuffleVariant<'joust'>;

export interface KnightRide {
  facing: 1 | -1;
  /** Whose arms it bears: an index of `LIVERIES`. */
  livery: number;
  width: number;
  path: PathPoint[];
  /** When its lance strikes, or null on a ride with nobody to meet. */
  strikeAt: number | null;
  /** This cat is knocked off as it is struck. */
  falls: boolean;
  /** Rides with the lance held up. */
  salute: boolean;
  /** Halts on the way to salute the crowd. */
  halt?: { from: number; to: number };
}

export interface JoustPlan {
  variant: JoustVariant;
  steed: 'capybara' | 'vacuum';
  duration: number;
  rides: KnightRide[];
  clashes: { x: number; y: number; at: number }[];
  knocks: SceneKnock[];
  /** Tiles sucked up by a vacuum, when, and by which ride. */
  sucked: { tile: number; at: number; ride: number }[];
  sounds: SoundCue[];
  voices: VoiceCue[];
  /** The motors of the vacuums, one for each ride. */
  engines: EngineCue[];
  /** The arms of each winner, or of both knights after a draw, hung up at the end; `unrolls` is how long one takes that is seen to unroll. */
  banners: { livery: number; x: number; y: number; width: number; at: number; unrolls?: number }[];
  /** Who watches from the foreground. */
  crowd?: CrowdPlan;
}

const RIDE_MS = 3600;
const REST_MS = 150;
/** One turn of a vacuum's brush. */
const BRUSH_TURN_MS = 520;
/** How long the banners hang, from unrolling to the end. */
const BANNER_MS = 2400;
const BANNER_ASPECT = 1.4;
export const KNIGHT_ASPECT = 0.8;

/** The knights who have not saluted yet: all ten have their turn before any comes again. */
const waiting: number[] = [];
function nextKnight(random: Random): number {
  if (waiting.length === 0) waiting.push(...LIVERIES.keys());
  return waiting.splice(Math.min(waiting.length - 1, Math.floor(random() * waiting.length)), 1)[0]!;
}

// The heralds play one stanza as it comes in, which closes as it halts, and another as it leaves (owner, 2027-01-01).
const IN_AT = 500;
const HALT_AT = 3700;
const OFF_AT = 5300;
const SALUTE_END = 8500;
/** The banner unrolls during the salute, and the knight sets off when this much of it is down: the roll is then at its helm (owner, 2027-01-01). */
const UNROLL_MS = 1500;
const OFF_AT_UNROLLED = 2 / 3;
/** What shows of a banner that is still rolled up: its bar and loops. */
const ROLLED = 0.11;
/** Just over the plume of the helm, from the top of the ride's box, in heights of it. */
const HELM_TOP = -0.2;
/** The motor of the vacuum under the music of the heralds. */
const MOTOR_LEVEL = 0.32;

/** How large a knight is that has the field for itself. */
function knightWidth(stage: SceneStage): number {
  const [boardWidth, scale] = [stage.table.right - stage.table.left, scaleOf(stage)];
  return Math.min(boardWidth * 0.7, clamp(boardWidth * 0.5 * scale, 150 * scale, 270 * scale));
}

/** The crowd in the foreground, under the hoofs at `ground`. Its heads go along `path`, and wait where that begins. */
function crowdUnder(stage: SceneStage, ground: number, about: Pick<Parameters<typeof planCrowd>[0], 'cheerAt' | 'livery' | 'rival' | 'until'>, path: readonly Pick<PathPoint, 'at' | 'x'>[], random: Random): CrowdPlan {
  const { table, view } = stage;
  const width = knightWidth(stage) * 0.46;
  const watched = path.map(({ at, x }) => ({ at, along: clamp(x / view.width, 0, 1) }));
  if (watched[0]!.at > 0) watched.unshift({ at: 0, along: watched[0]!.along });
  return planCrowd({ view, top: Math.max(ground + width * 0.1, Math.min(table.bottom - width * 0.8, view.height - width * 1.1)), width, watched, ...about }, random);
}

function planSalute(stage: SceneStage, random: Random, variant: 'salute' | 'vacuum-salute'): JoustPlan {
  const vacuum = variant === 'vacuum-salute';
  const { table, tiles, view } = stage;
  const board = stage.board ?? table;
  const boardWidth = table.right - table.left;
  const boardHeight = table.bottom - table.top;
  const width = knightWidth(stage);
  const height = width * KNIGHT_ASPECT;
  const livery = nextKnight(random);
  const facing: 1 | -1 = random() < 0.5 ? 1 : -1;
  const middle = (board.left + board.right) / 2;
  const fromX = facing === 1 ? -width : view.width + width;
  const toX = facing === 1 ? view.width + width : -width;
  const ground = table.top + boardHeight * 0.66;
  const y = ground - height / 2;
  const path: PathPoint[] = [];
  const canterTo = (start: number, end: number, from: number, to: number, ease: (along: number) => number) => {
    const strides = Math.max(6, Math.round((end - start) / (RIDE_MS / 14)));
    for (let step = 0; step <= strides; step += 1) {
      const beat = step % 2 === 0 || step === strides;
      path.push({ at: Math.round(lerp(start, end, step / strides)), x: lerp(from, to, ease(step / strides)), y: y - (beat || vacuum ? 0 : height * 0.05), turn: step === 0 || step === strides ? 0 : (vacuum ? (beat ? -0.5 : 0.5) : beat ? -1.5 : 2) * facing });
    }
  };
  // It slows down to a halt, and sets off again slowly.
  canterTo(IN_AT, HALT_AT, fromX, middle, (along) => 1 - (1 - along) ** 1.5);
  canterTo(OFF_AT, SALUTE_END, middle, toX, (along) => along ** 1.5);
  const ride: KnightRide = { facing, livery, width, path, strikeAt: null, falls: false, salute: true, halt: { from: HALT_AT, to: OFF_AT } };
  // The tiles along the track go as it gets to them.
  const taken = new Set<number>();
  const knocks: SceneKnock[] = [];
  const sucked: JoustPlan['sucked'] = [];
  for (let step = 0; step < 16; step += 1) {
    const x = lerp(board.left, board.right, (step + 0.2 + random() * 0.6) / 16);
    const tile = claimNearest(tiles, taken, x, ground + (random() - 0.5) * height * 0.5, height * 0.8);
    const spot = tiles[tile];
    if (!spot) continue;
    const there = path.find((point) => (point.x - spot.x) * facing >= 0) ?? path.at(-1)!;
    if (vacuum) sucked.push({ tile, at: there.at, ride: 0 });
    else knocks.push({ tile, at: there.at, fromX: spot.x - facing * 10 });
  }
  const bannerWidth = Math.min(210, boardWidth * 0.5, (boardHeight * 0.5) / BANNER_ASPECT);
  const bannerHeight = bannerWidth * BANNER_ASPECT;
  const hungAt = Math.round(OFF_AT - UNROLL_MS * OFF_AT_UNROLLED);
  const duration = OFF_AT + TUNES['salute-out'].ms;
  // Hung so that the roll is at the helm as the knight sets off.
  const helm = y - height / 2 + height * (HELM_TOP + (vacuum ? VACUUM_SEAT : 0));
  const bannerTop = Math.max(4, helm - bannerHeight * lerp(ROLLED, 1, OFF_AT_UNROLLED));
  const crowd = crowdUnder(stage, ground, { cheerAt: HALT_AT + 500, livery, until: duration - 500 }, path, random);
  const squabble = squabbleSounds(crowd);
  const hoofs = (at: number): VoiceCue[] => (vacuum ? [] : [{ at, voice: 'gallop', rate: 1.05 + random() * 0.1, level: 0.35 }]);
  const cheers = [0, 180, 420, 700].map((wait, index): VoiceCue => ({ at: HALT_AT + 500 + wait, voice: 'trill', rate: 0.92 + random() * 0.3, level: 0.45 - index * 0.05 }));
  return {
    variant,
    steed: vacuum ? 'vacuum' : 'capybara',
    duration,
    rides: [ride],
    clashes: [],
    knocks,
    sucked,
    sounds: squabble.sounds,
    voices: [
      tune('salute-in', 0),
      { at: 350, voice: 'trill', rate: 1 + random() * 0.1, level: 0.55 },
      // Heard just before it is seen, and over as it halts.
      ...hoofs(200),
      ...cheers,
      tune('salute-out', OFF_AT),
      ...hoofs(OFF_AT + 100),
      ...squabble.voices,
    ],
    engines: vacuum ? planVacuums([path], view.width, [], MOTOR_LEVEL) : [],
    banners: [{ livery, x: clamp(middle, bannerWidth / 2, view.width - bannerWidth / 2), y: bannerTop + bannerHeight / 2, width: bannerWidth, at: hungAt, unrolls: UNROLL_MS }],
    crowd,
  };
}

export function planJoustScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: JoustVariant = 'two-passes',
): JoustPlan {
  if (variant === 'salute' || variant === 'vacuum-salute') return planSalute(stage, random, variant);
  const { table, tiles, view } = stage;
  const board = stage.board ?? table;
  const boardWidth = table.right - table.left;
  const boardHeight = table.bottom - table.top;
  const vacuums = variant.startsWith('vacuum-');
  const tourney = variant === 'tourney' || variant === 'vacuum-tourney';
  const scale = scaleOf(stage);
  const width = Math.min(
    boardWidth * 0.7,
    clamp(boardWidth * (tourney ? 0.36 : 0.46) * scale, (tourney ? 110 : 130) * scale, 250 * scale),
  );
  const height = width * KNIGHT_ASPECT;
  const middle = (board.left + board.right) / 2;
  const off = width;
  const taken = new Set<number>();
  const rides: KnightRide[] = [];
  const clashes: JoustPlan['clashes'] = [];
  const knocks: SceneKnock[] = [];
  const sucked: JoustPlan['sucked'] = [];
  const sounds: SoundCue[] = [{ at: 0, sound: 'trumpet' }];
  const voices: VoiceCue[] = [{ at: 350, voice: 'trill', rate: 1 + random() * 0.1, level: 0.55 }];
  // Four different coats of arms, for as many knights as there can be.
  const arms = [...LIVERIES.keys()];
  const liveries = Array.from({ length: 4 }, () => arms.splice(Math.floor(random() * arms.length), 1)[0]!);
  const honoured: number[] = [];
  const loserFacing: 1 | -1 = random() < 0.5 ? 1 : -1;

  /** The ground under one knight: the near one rides a little lower than the far one. */
  const groundOf = (lane: number, facing: 1 | -1) => lane + (facing === 1 ? height * 0.12 : -height * 0.12);

  const ride = (
    lane: number,
    facing: 1 | -1,
    livery: number,
    start: number,
    meets: boolean,
    falls: boolean,
  ): KnightRide => {
    const fromX = facing === 1 ? -off : view.width + off;
    const toX = facing === 1 ? view.width + off : -off;
    const y = groundOf(lane, facing) - height / 2;
    const path: PathPoint[] = [];
    const strides = 14;
    for (let step = 0; step <= strides; step += 1) {
      const along = step / strides;
      const beat = step % 2 === 0;
      // A capybara bounds along; a vacuum glides, with a slight wobble.
      path.push({
        at: lerp(start, start + RIDE_MS, along),
        x: lerp(fromX, toX, along),
        y: y - (beat || vacuums ? 0 : height * 0.05),
        turn: (vacuums ? (beat ? -0.5 : 0.5) : beat ? -1.5 : 2) * facing,
      });
    }
    // The pole reaches out ahead, so it strikes just before the two are level.
    const speed = Math.abs(toX - fromX) / RIDE_MS;
    const middleAt = start + (Math.abs(middle - fromX) / Math.abs(toX - fromX)) * RIDE_MS;
    const strikeAt = meets ? Math.round(middleAt - (width * 0.42) / speed) : null;
    const made: KnightRide = { facing, livery, width, path, strikeAt, falls, salute: !meets };
    rides.push(made);
    // The tiles along the track go as the steed gets to them.
    const row = groundOf(lane, facing);
    const count = tourney ? 5 : 7;
    for (let step = 0; step < count; step += 1) {
      const x = lerp(board.left, board.right, (step + 0.2 + random() * 0.6) / count);
      const tile = claimNearest(tiles, taken, x, row + (random() - 0.5) * height * 0.5, height * 0.8);
      const spot = tiles[tile];
      if (!spot) continue;
      const at = Math.round(start + (Math.abs(spot.x - fromX) / Math.abs(toX - fromX)) * RIDE_MS);
      if (vacuums) sucked.push({ tile, at, ride: rides.length - 1 });
      else knocks.push({ tile, at, fromX: spot.x - facing * 10 });
    }
    return made;
  };

  /** Paws drumming over the board. The vacuums have their motors. */
  const canter = (at: number, rate: number, level: number) => {
    if (!vacuums) voices.push({ at, voice: 'gallop', rate, level });
  };

  const pass = (lane: number, start: number, swap: boolean, pair: number, falls: 0 | 1 | -1) => {
    const [first, second] = [liveries[pair]!, liveries[pair + 1]!];
    const one = ride(lane, swap ? -1 : 1, first, start, true, falls === (swap ? -1 : 1));
    ride(lane, swap ? 1 : -1, second, start, true, falls === (swap ? 1 : -1));
    const at = one.strikeAt ?? start;
    const y = lane - height * (0.66 - (vacuums ? VACUUM_SEAT : 0));
    clashes.push({ x: middle, y, at });
    // Feather toys meet with a swish; the unseated cat yowls and lands lightly.
    sounds.push({ at, sound: 'swish' }, { at: at + 10, sound: 'clank' });
    if (falls !== 0) {
      voices.push({ at: at + 40, voice: 'cat', rate: 0.95, level: 0.6 });
      sounds.push({ at: at + 760, sound: 'thud' });
    }
    canter(start + 100, 1.05 + random() * 0.1, 0.5);
    for (let shock = 0; shock < 4; shock += 1) {
      const tile = claimNearest(tiles, taken, middle, lane, boardWidth * 0.3);
      if (tile >= 0) knocks.push({ tile, at: at + shock * 35, fromX: middle });
    }
  };

  if (tourney) {
    const lanes = [table.top + boardHeight * 0.36, table.top + boardHeight * 0.68];
    for (const [index, lane] of lanes.entries()) {
      pass(lane, index * 1560, index === 1, index * 2, index === 0 ? 0 : loserFacing);
    }
    // The first pair broke even; the second pair rides the other way round.
    honoured.push(liveries[0]!, liveries[1]!, liveries[loserFacing === -1 ? 3 : 2]!);
  } else {
    const lane = table.top + boardHeight * 0.62;
    const unseated = variant === 'unseated' || variant === 'vacuum-unseated';
    pass(lane, 0, false, 0, unseated ? loserFacing : 0);
    const again = RIDE_MS + REST_MS;
    if (unseated) {
      // The winner left by the far side and comes back from there, pole in the air.
      const winner = loserFacing === 1 ? -1 : 1;
      ride(lane, winner === 1 ? -1 : 1, liveries[winner === 1 ? 0 : 1]!, again, false, false);
      honoured.push(liveries[winner === 1 ? 0 : 1]!);
      sounds.push({ at: again, sound: 'trumpet' });
      canter(again, 1.02, 0.45);
    } else {
      pass(lane, again, true, 0, 0);
      honoured.push(liveries[0]!, liveries[1]!);
    }
  }
  const last = Math.max(...rides.map((each) => each.path[each.path.length - 1]?.at ?? 0));
  const hungAt = Math.max(...clashes.map((clash) => clash.at)) + 500;
  // As big as fits side by side above the riders.
  const room = Math.min(view.width * 0.94, Math.max(boardWidth, 300));
  const bannerWidth = Math.min(
    (room / honoured.length) * 0.86,
    (boardHeight * 0.5) / BANNER_ASPECT,
    honoured.length === 1 ? 210 : 180,
  );
  const banners = honoured.map((livery, index) => ({
    livery,
    x: clamp(middle, room / 2, view.width - room / 2) + (index - (honoured.length - 1) / 2) * bannerWidth * 1.14,
    y: table.top + boardHeight * 0.06 + (bannerWidth * BANNER_ASPECT) / 2,
    width: bannerWidth,
    at: hungAt + index * 160,
  }));
  sounds.push({ at: hungAt, sound: 'trumpet' });
  const duration = Math.round(Math.max(last + 80, hungAt + BANNER_MS));
  // A crowd watches, as at the salute (owner, 2027-01-01). Their heads go with the first knight of each pass.
  const firsts = rides.filter((each, index) => each.salute || rides.findIndex((other) => other.path[0]!.at === each.path[0]!.at) === index);
  const followed = firsts.flatMap(({ path }, index) => {
    const turned = 500;
    const [from, to] = [index ? path[0]!.at + turned : 0, (firsts[index + 1]?.path[0]!.at ?? Infinity) + (firsts[index + 1] ? 0 : turned)];
    return path.filter(({ at }) => at >= from && at < to);
  });
  const cheerAt = clashes[0]!.at + 150;
  const crowd = crowdUnder(stage, Math.max(...rides.map((each) => each.path[0]!.y)) + height / 2, { cheerAt, livery: honoured[0]!, rival: honoured[1] ?? honoured[0]!, until: duration - 500 }, followed, random);
  const squabble = squabbleSounds(crowd);
  sounds.push(...squabble.sounds);
  voices.push(...[0, 200, 460].map((wait, index): VoiceCue => ({ at: cheerAt + 200 + wait, voice: 'trill', rate: 0.95 + random() * 0.25, level: 0.36 - index * 0.04 })), ...squabble.voices);
  return {
    variant,
    steed: vacuums ? 'vacuum' : 'capybara',
    duration,
    rides,
    clashes,
    knocks,
    sucked,
    sounds: sounds.sort((a, b) => a.at - b.at),
    voices: voices.sort((a, b) => a.at - b.at),
    engines: vacuums ? planVacuums(rides.map((each) => each.path), view.width, clashes.map((clash) => clash.at)) : [],
    banners,
    crowd,
  };
}

function playRide(layer: HTMLElement, ride: KnightRide, steed: JoustPlan['steed']): void {
  const height = ride.width * KNIGHT_ASPECT;
  const mount = steed === 'vacuum' ? joustVacuumSvg(ride.livery) : capybaraSvg(ride.livery);
  const { element, frame } = sceneActor(`joust-knight is-on-${steed}`, ride.width, height, mount, ride.facing);
  const rider = document.createElement('div');
  rider.className = 'joust-rider';
  if (steed === 'vacuum') {
    // Moved down whole: with only its top set, the box would shrink, and the cat in it.
    rider.style.top = `${(VACUUM_SEAT * 100).toFixed(1)}%`;
    rider.style.bottom = `${(-VACUUM_SEAT * 100).toFixed(1)}%`;
  }
  rider.innerHTML = catKnightSvg(ride.livery, steed === 'vacuum' ? 'shell' : 'saddle');
  frame.append(rider);
  layer.append(element);
  followPath(element, ride.path, ride.width, height);
  const start = ride.path[0]?.at ?? 0;
  const span = (ride.path[ride.path.length - 1]?.at ?? 0) - start;
  for (const [index, leg] of Array.from(frame.querySelectorAll('.mount-leg')).entries()) {
    const swing = index < 2 ? 26 : -26;
    const stride = (RIDE_MS / 14) * 2;
    if (ride.halt) {
      // On its feet while it halts: the strides are one run of keyframes, with a stand in the middle.
      const beats = (from: number, to: number) => {
        const count = Math.max(2, Math.round((to - from) / (stride / 2)));
        return Array.from({ length: count + 1 }, (_, beat) => ({
          offset: (lerp(from, to, beat / count) - start) / span,
          rotate: `${beat === 0 || beat === count ? 0 : beat % 2 ? swing : -swing * 0.8}deg`,
          easing: 'ease-in-out',
        }));
      };
      animate(leg, [...beats(start, ride.halt.from), ...beats(ride.halt.to, start + span)], start, span);
      continue;
    }
    animate(
      leg,
      [{ rotate: `${swing}deg` }, { rotate: `${-swing * 0.8}deg`, offset: 0.5 }, { rotate: `${swing}deg` }],
      start + (index % 2) * 60,
      stride,
      'ease-in-out',
      Math.ceil(span / stride),
    );
  }
  // The vacuum's brush sweeps round and round as it goes.
  const brush = frame.querySelector('.vacuum-brush');
  if (brush && ride.halt) {
    // It stands still with it: one run of keyframes, since a second animation would hold the brush from the start.
    const { from, to } = ride.halt;
    const turned = (ms: number) => `${Math.round(ms / BRUSH_TURN_MS) * 360}deg`;
    const [before, after] = [turned(from - start), turned(from - start + (start + span - to))];
    animate(brush, [{ rotate: '0deg' }, { rotate: before, offset: (from - start) / span }, { rotate: before, offset: (to - start) / span }, { rotate: after }], start, span);
  } else if (brush) animate(brush, [{ rotate: '0deg' }, { rotate: '360deg' }], start, BRUSH_TURN_MS, 'linear', Math.ceil(span / BRUSH_TURN_MS));
  const lance = rider.querySelector('.knight-lance');
  if (ride.halt) {
    const { from, to } = ride.halt;
    const at = (when: number) => (when - start) / span;
    // Held low on the way in; raised high, dipped to the crowd and raised again; and up on the way out.
    const lifts: [number, number][] = [[start, -24], [from, -24], [from + 450, -78], [from + 850, -78], [from + 1150, -44], [from + 1450, -78], [to, -70], [start + span, -62]];
    if (lance) animate(lance, lifts.map(([when, turn]) => ({ offset: at(when), rotate: `${turn}deg`, easing: 'ease-in-out' })), start, span);
    // And it bows in the saddle.
    const bows: [number, number][] = [[start, 0], [from + 850, 0], [from + 1150, 9], [from + 1450, 0], [start + span, 0]];
    animate(rider, bows.map(([when, turn]) => ({ offset: at(when), rotate: `${turn * ride.facing}deg`, transformOrigin: '48% 60%', easing: 'ease-in-out' })), start, span);
  } else if (lance && ride.salute) {
    animate(lance, [{ rotate: '-62deg' }, { rotate: '-74deg', offset: 0.5 }, { rotate: '-62deg' }], start, 600, 'ease-in-out', Math.ceil(span / 600));
  }
  if (ride.strikeAt === null) return;
  const tip = rider.querySelector('.knight-lance-tip');
  if (tip) {
    animate(tip, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '14px -30px' }], ride.strikeAt, 120);
  }
  if (ride.falls) {
    // Knocked off backwards, a twist in the air, and down on all four feet behind the
    // steed, which runs on without it. Then it saunters off, as if it meant to.
    animate(
      rider,
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(0.2, 0.6, 0.5, 1)' },
        { transform: 'translate(-60%, -70%) rotate(-160deg)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(0.5, 0, 0.8, 0.5)' },
        { transform: 'translate(-110%, 10%) rotate(-360deg)', opacity: 1, offset: 0.6 },
        { transform: 'translate(-120%, 14%) rotate(-360deg)', opacity: 1, offset: 0.72 },
        { transform: 'translate(-200%, 14%) rotate(-360deg)', opacity: 0 },
      ],
      ride.strikeAt,
      1300,
    );
    return;
  }
  animate(
    rider,
    [
      { transform: 'rotate(0deg)', transformOrigin: '48% 60%' },
      { transform: 'rotate(-20deg)', transformOrigin: '48% 60%', offset: 0.25 },
      { transform: 'rotate(4deg)', transformOrigin: '48% 60%', offset: 0.7 },
      { transform: 'rotate(0deg)', transformOrigin: '48% 60%' },
    ],
    ride.strikeAt,
    700,
    'ease-out',
  );
}

/** Hangs a rolled-up banner and lets it unroll, the roll going down ahead of the cloth; then it sways until the end. */
function unrollBanner(layer: HTMLElement, banner: JoustPlan['banners'][number], unrolls: number, until: number): void {
  const element = fixedBox('scene-actor joust-banner', banner.x, banner.y, banner.width, banner.width * BANNER_ASPECT);
  element.innerHTML = `<div class="joust-banner-cloth">${heraldBannerSvg(banner.livery)}</div><div class="joust-banner-roll">${bannerRollSvg(banner.livery)}</div>`;
  layer.append(element);
  const hung = banner.at - 250;
  const span = until - hung;
  const at = (when: number) => (when - hung) / span;
  animate(
    element,
    [
      { opacity: 0, transform: 'translateY(-12%) rotate(0deg)', easing: 'ease-out' },
      { opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: at(banner.at) },
      { opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: at(banner.at + unrolls), easing: 'ease-in-out' },
      { opacity: 1, transform: 'translateY(0) rotate(-1.6deg)', offset: at(lerp(banner.at + unrolls, until, 0.3)), easing: 'ease-in-out' },
      { opacity: 1, transform: 'translateY(0) rotate(1.4deg)', offset: at(lerp(banner.at + unrolls, until, 0.62)), easing: 'ease-in-out' },
      { opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: at(until - 350), easing: 'ease-in' },
      { opacity: 0, transform: 'translateY(-12%) rotate(0deg)' },
    ],
    hung,
    span,
  );
  const cloth = element.querySelector('.joust-banner-cloth')!;
  const roll = element.querySelector('.joust-banner-roll')!;
  // Room at the sides and below for the ends of the bar and the tassels.
  const shown = (share: number) => `inset(-5% -5% ${((1 - share) * 100 - (share === 1 ? 5 : 0)).toFixed(1)}% -5%)`;
  animate(cloth, [{ clipPath: shown(ROLLED) }, { clipPath: shown(1) }], banner.at, unrolls);
  // The roll gets thinner as the cloth leaves it, and is gone with the last of it.
  animate(
    roll,
    [
      { top: `${ROLLED * 100}%`, scale: '1 1', opacity: 1 },
      { top: `${lerp(ROLLED, 1, 0.85) * 100}%`, scale: '1 0.55', opacity: 1, offset: 0.85 },
      { top: '100%', scale: '1 0.3', opacity: 0 },
    ],
    banner.at,
    unrolls,
  );
}

/** Drops a banner from above the board; it unrolls, sways and hangs there until the end. */
function hangBanner(layer: HTMLElement, banner: JoustPlan['banners'][number], until: number): void {
  const element = fixedBox('scene-actor joust-banner', banner.x, banner.y, banner.width, banner.width * BANNER_ASPECT);
  element.innerHTML = heraldBannerSvg(banner.livery);
  layer.append(element);
  animate(
    element,
    [
      { opacity: 0, transform: 'translateY(-40%) scaleY(0.05) rotate(0deg)', easing: 'cubic-bezier(0.2, 0.9, 0.4, 1)' },
      { opacity: 1, transform: 'translateY(0) scaleY(1.06) rotate(0deg)', offset: 0.18, easing: 'ease-in-out' },
      { opacity: 1, transform: 'translateY(0) scaleY(1) rotate(-2deg)', offset: 0.34, easing: 'ease-in-out' },
      { opacity: 1, transform: 'translateY(0) scaleY(1) rotate(1.6deg)', offset: 0.6, easing: 'ease-in-out' },
      { opacity: 1, transform: 'translateY(0) scaleY(1) rotate(-1deg)', offset: 0.88, easing: 'ease-in' },
      { opacity: 0, transform: 'translateY(-12%) scaleY(1) rotate(0deg)' },
    ],
    banner.at,
    until - banner.at,
  );
}

export function playJoustScene(
  layer: HTMLElement,
  plan: JoustPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  playKnocks(layer, plan.knocks, stage, cells, taken);
  for (const suck of plan.sucked) {
    const tile = stage.tiles[suck.tile];
    const cell = cells[suck.tile];
    const ride = plan.rides[suck.ride];
    if (!tile || !cell || !ride) continue;
    taken.add(cell);
    const under = pathAt(ride.path, suck.at + 140);
    suckTile(layer, cell, tile, { x: under.x, y: under.y + ride.width * KNIGHT_ASPECT * 0.42 }, suck.at);
  }
  // The far knight of a pair goes behind the near one.
  for (const ride of [...plan.rides].sort((a, b) => a.facing - b.facing)) playRide(layer, ride, plan.steed);
  for (const clash of plan.clashes) {
    for (let shard = 0; shard < 14; shard += 1) {
      const length = 8 + ((shard * 7) % 16);
      // The feather toys burst into a flurry of feathers.
      const piece = fixedBox('scene-actor joust-feather', clash.x, clash.y, length + 6, 7);
      piece.dataset.color = String(shard % 3);
      layer.append(piece);
      const angle = -Math.PI * (0.05 + (0.9 * shard) / 13);
      const reach = 50 + ((shard * 37) % 70);
      animate(
        piece,
        [
          { opacity: 0, transform: 'translate(0, 0) rotate(0deg)', easing: 'ease-out' },
          { opacity: 1, transform: 'translate(0, 0) rotate(0deg)', offset: 0.02, easing: 'ease-out' },
          {
            opacity: 1,
            offset: 0.45,
            transform: `translate(${(Math.cos(angle) * reach).toFixed(0)}px, ${(Math.sin(angle) * reach).toFixed(0)}px) rotate(${shard * 70}deg)`,
            easing: 'ease-in',
          },
          {
            opacity: 0,
            transform: `translate(${(Math.cos(angle) * reach * 1.6).toFixed(0)}px, ${(Math.sin(angle) * reach + 150).toFixed(0)}px) rotate(${shard * 150}deg)`,
          },
        ],
        clash.at,
        1000,
      );
    }
  }
  for (const banner of plan.banners) {
    if (banner.unrolls) unrollBanner(layer, banner, banner.unrolls, plan.duration);
    else hangBanner(layer, banner, plan.duration);
  }
  if (plan.crowd) playCrowd(layer, plan.crowd, stage.view, plan.duration);
  return taken;
}
