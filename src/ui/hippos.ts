/**
 * Hungry cats (new puzzle), after the hungry-hippo game, which still gives the code its names:
 * cats seen from above stick their heads in from the edges of the board and lunge at the
 * tiles, gobbling them up.
 *
 * Variants: four cats, one on each side; two big ones facing each other; tiles that turn into
 * marbles and roll about while four cats snap at them; one giant cat that takes whole
 * mouthfuls; or the marble game with clockwork mice, which scurry about until each one is
 * snapped up.
 *
 * The planner is pure, so the timing can be tested.
 */
import type { SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { sceneActor } from './flight';
import { CAT_FACES, catTopSvg, clockworkMouseSvg } from './pets';
import { scaleOf, animate, fixedBox, tileCopy, type SceneStage, type SceneTile } from './scenes';
import type { ShuffleVariant } from './variants';

type Random = () => number;

export type HippoVariant = ShuffleVariant<'hippos'>;
export type HippoSide = 'top' | 'right' | 'bottom' | 'left';

export interface HippoLunge {
  /** When the mouth snaps shut on its food. */
  biteAt: number;
  /** Where the mouth is then. */
  x: number;
  y: number;
  tiles: number[];
}

export interface Hippo {
  side: HippoSide;
  paint: number;
  width: number;
  height: number;
  /** Where the middle of the mouth rests between lunges. */
  rest: { x: number; y: number };
  enterAt: number;
  lunges: HippoLunge[];
}

export interface Marble {
  /** The tile it comes from. */
  tile: number;
  color: number;
  size: number;
  /** Where it rolls, and when; the last place is the mouth that gets it, or over the edge for one that gets away. */
  stops: { at: number; x: number; y: number }[];
  /** Nobody gets it: it leaves between two cats once they are done. */
  escapes: boolean;
}

export interface HippoPlan {
  variant: HippoVariant;
  duration: number;
  hippos: Hippo[];
  marbles: Marble[];
  sounds: SoundCue[];
  voices: VoiceCue[];
}

export const HIPPO_MS = 5600;
const ENTER_MS = 420;
const FIRST_BITE = 900;
const LAST_BITE = 4850;
/** Out with the mouth opening, snap, and back again. */
const REACH_MS = 250;
const BACK_MS = 230;
/** A marble or mouse is gone this soon after the bite: it shrinks away in the shut mouth. */
const GULP_MS = 70;
const HIPPO_ASPECT = 1.4;
/**
 * In the marble games each of the four gets this many, and a few more get away. With 28 on the board nobody saw that they
 * were eaten (owner, 2026-12-23).
 */
export const MARBLES_EACH = 3;
export const MARBLES_OVER = 3;
/** The middle of the mouth, as shares of the drawing's height from its top. */
const MOUTH_AT = 0.25;

const TURNS: Record<HippoSide, number> = { top: 180, right: 270, bottom: 0, left: 90 };
/** Which way each one faces. */
const AHEAD: Record<HippoSide, { x: number; y: number }> = {
  top: { x: 0, y: 1 },
  right: { x: -1, y: 0 },
  bottom: { x: 0, y: -1 },
  left: { x: 1, y: 0 },
};

export function planHippoScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: HippoVariant = 'four',
): HippoPlan {
  const { tiles } = stage;
  const box = stage.board ?? stage.table;
  const boardWidth = box.right - box.left;
  const boardHeight = box.bottom - box.top;
  const middle = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
  const short = Math.min(boardWidth, boardHeight);
  const marbleGame = variant === 'marbles' || variant === 'kitties';
  const tall = boardHeight > boardWidth * 1.15;
  const sides: HippoSide[] =
    variant === 'giant'
      ? ['bottom']
      : variant === 'two'
        ? tall
          ? ['top', 'bottom']
          : ['left', 'right']
        : ['bottom', 'left', 'top', 'right'];
  const share = variant === 'giant' ? 0.62 : variant === 'two' ? 0.42 : 0.29;
  const scale = scaleOf(stage);
  // Against the squares (sceneScale), but never so big that the hippos meet in the corners.
  const width = Math.min(short * (share + 0.15), clamp(short * share * scale, 70 * scale, (variant === 'giant' ? 340 : 230) * scale));
  const bites = marbleGame ? MARBLES_EACH : variant === 'giant' ? 8 : variant === 'two' ? 8 : 7;
  const perBite = variant === 'giant' ? 8 : variant === 'two' ? 5 : 3;
  const firstPaint = Math.floor(random() * CAT_FACES.length);
  const taken = new Set<number>();
  const marbles: Marble[] = [];
  const sounds: SoundCue[] = [{ at: 60, sound: 'thud' }];

  const hippos = sides.map((side, index): Hippo => {
    const ahead = AHEAD[side];
    // It looks in over the edge of the board, its mouth just inside.
    const inside = width * 0.12;
    const rest = {
      x: ahead.x === 0 ? middle.x : (ahead.x > 0 ? box.left : box.right) + ahead.x * inside,
      y: ahead.y === 0 ? middle.y : (ahead.y > 0 ? box.top : box.bottom) + ahead.y * inside,
    };
    return {
      side,
      paint: firstPaint + index,
      width,
      height: width * HIPPO_ASPECT,
      rest,
      enterAt: index * 90,
      lunges: [],
    };
  });

  /** Somewhere near the middle, where the marbles roll about. */
  const spread = () => ({
    x: middle.x + (random() - 0.5) * boardWidth * 0.55,
    y: middle.y + (random() - 0.5) * boardHeight * 0.55,
  });
  const total = bites * hippos.length;
  const gap = (LAST_BITE - FIRST_BITE) / Math.max(1, total - 1);
  for (let bite = 0; bite < total; bite += 1) {
    const hippo = hippos[bite % hippos.length]!;
    const ahead = AHEAD[hippo.side];
    const deep = Math.abs(ahead.x) * boardWidth + Math.abs(ahead.y) * boardHeight;
    const wide = Math.abs(ahead.x) * boardHeight + Math.abs(ahead.y) * boardWidth;
    const biteAt = Math.round(FIRST_BITE + bite * gap);
    // How far in, and how far to one side, a tile is from where this hippo waits.
    const places = tiles
      .map((tile, index) => ({
        index,
        tile,
        far: (tile.x - hippo.rest.x) * ahead.x + (tile.y - hippo.rest.y) * ahead.y,
        aside: Math.abs((tile.x - hippo.rest.x) * ahead.y) + Math.abs((tile.y - hippo.rest.y) * ahead.x),
      }))
      .filter(({ index }) => !taken.has(index));
    const depth = variant === 'giant' ? 0.95 : 0.55;
    const inReach = places.filter(({ far, aside }) => far > 0 && far < deep * depth && aside < wide * 0.42);
    const pool = inReach.length > 0 ? inReach : places;
    const pick = pool[Math.floor(random() * pool.length)];
    if (!pick) break;
    if (marbleGame) {
      // The marbles roll about near the middle; a hippo gets each one where it ends up.
      taken.add(pick.index);
      const size = clamp(pick.tile.size * 0.72, 16 * scale, 34 * scale);
      const end = {
        x: lerp(hippo.rest.x, middle.x, 0.45 + random() * 0.4) + ahead.y * (random() - 0.5) * wide * 0.3,
        y: lerp(hippo.rest.y, middle.y, 0.45 + random() * 0.4) + ahead.x * (random() - 0.5) * wide * 0.3,
      };
      const stops: Marble['stops'] = [{ at: 350, x: pick.tile.x, y: pick.tile.y }];
      const rolls = Math.max(1, Math.round((biteAt - 600) / 650));
      for (let roll = 1; roll < rolls; roll += 1) {
        stops.push({ at: lerp(350, biteAt, roll / rolls), ...spread() });
      }
      stops.push({ at: biteAt, ...end });
      marbles.push({ tile: pick.index, color: bite % 5, size, stops, escapes: false });
      hippo.lunges.push({ biteAt, ...end, tiles: [] });
    } else {
      const reach = hippo.width * 0.42;
      const eaten = places
        .map((place) => ({
          index: place.index,
          distance: Math.hypot(place.tile.x - pick.tile.x, place.tile.y - pick.tile.y),
        }))
        .filter(({ distance }) => distance <= Math.max(reach, pick.tile.size * 0.5))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, perBite)
        .map(({ index }) => index);
      for (const index of eaten) taken.add(index);
      hippo.lunges.push({ biteAt, x: pick.tile.x, y: pick.tile.y, tiles: eaten });
    }
    sounds.push({ at: biteAt, sound: 'chomp' });
  }
  if (marbleGame) {
    // The lucky ones: they roll about with the others to the end, then away over a corner, where no cat is.
    const free = tiles.map((_, index) => index).filter((index) => !taken.has(index));
    const corner = Math.floor(random() * 4);
    for (let index = 0; index < MARBLES_OVER && free.length > 0; index += 1) {
      const [tile] = free.splice(Math.floor(random() * free.length), 1);
      const from = tiles[tile!]!;
      const size = clamp(from.size * 0.72, 16 * scale, 34 * scale);
      const stops: Marble['stops'] = [{ at: 350, x: from.x, y: from.y }];
      for (let at = 1000; at <= LAST_BITE; at += 640) stops.push({ at: at + index * 60, ...spread() });
      const [right, down] = [(corner + index) % 4 < 2, (corner + index) % 2 === 0];
      stops.push({ at: HIPPO_MS - 100, x: right ? box.right + size * 2 : box.left - size * 2, y: down ? box.bottom + size * 2 : box.top - size * 2 });
      marbles.push({ tile: tile!, color: (total + index) % 5, size, stops, escapes: true });
    }
  }
  // Full, and glad of it.
  const voices: VoiceCue[] = variant === 'kitties' ? [{ at: Math.max(...sounds.map(({ at }) => at)) + 320, voice: 'trill', rate: 1, level: 0.55 }] : [];
  return { variant, duration: HIPPO_MS, hippos, marbles, sounds, voices };
}

/** Where the middle of the drawing goes for the mouth to be at a point. */
function bodyFrame(hippo: Hippo, x: number, y: number, scale = 1): string {
  const ahead = AHEAD[hippo.side];
  const back = hippo.height * (0.5 - MOUTH_AT);
  const cx = x - ahead.x * back - hippo.width / 2;
  const cy = y - ahead.y * back - hippo.height / 2;
  return `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) rotate(${TURNS[hippo.side]}deg) scale(${scale})`;
}

function playHippo(layer: HTMLElement, hippo: Hippo, duration: number): void {
  const { element, frame } = sceneActor('hippo', hippo.width, hippo.height, catTopSvg(hippo.paint));
  layer.append(element);
  const ahead = AHEAD[hippo.side];
  const away = {
    x: hippo.rest.x - ahead.x * hippo.height * 1.3,
    y: hippo.rest.y - ahead.y * hippo.height * 1.3,
  };
  const body: Keyframe[] = [];
  const jaw: Keyframe[] = [];
  const at = (time: number) => clamp(time / duration, 0, 1);
  const move = (time: number, x: number, y: number, easing = 'ease-in-out') =>
    body.push({ offset: at(time), transform: bodyFrame(hippo, x, y), easing });
  const mouth = (time: number, open: number) =>
    jaw.push({ offset: at(time), transform: `scaleY(${open})` });
  const { rest } = hippo;
  move(0, away.x, away.y);
  mouth(0, 1);
  if (hippo.enterAt > 0) move(hippo.enterAt, away.x, away.y, 'ease-out');
  move(hippo.enterAt + ENTER_MS, rest.x, rest.y);
  for (const lunge of hippo.lunges) {
    move(lunge.biteAt - REACH_MS, rest.x, rest.y, 'cubic-bezier(0.5, 0, 0.8, 0.7)');
    move(lunge.biteAt, lunge.x, lunge.y, 'ease-out');
    move(lunge.biteAt + BACK_MS, rest.x, rest.y);
    mouth(lunge.biteAt - REACH_MS, 1);
    mouth(lunge.biteAt - REACH_MS * 0.35, 0.34);
    mouth(lunge.biteAt - 30, 0.34);
    mouth(lunge.biteAt + 40, 1);
    mouth(lunge.biteAt + 130, 0.88);
    mouth(lunge.biteAt + 210, 1);
  }
  move(duration - 420, rest.x, rest.y, 'ease-in');
  move(duration - 60, away.x, away.y);
  move(duration, away.x, away.y);
  mouth(duration, 1);
  animate(element, body, 0, duration);
  const snout = frame.querySelector('.hippo-snout');
  if (snout) animate(snout, jaw, 0, duration);
}

/** Which way a mouse running from one place to the next faces, in degrees. */
function heading(from: { x: number; y: number }, to: { x: number; y: number }): number {
  return (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
}

function swallow(
  copy: HTMLElement,
  tile: SceneTile,
  lunge: HippoLunge,
): void {
  animate(
    copy,
    [
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      {
        transform: `translate(${(lunge.x - tile.x).toFixed(1)}px, ${(lunge.y - tile.y).toFixed(1)}px) scale(0.5)`,
        opacity: 1,
        offset: 0.8,
      },
      {
        transform: `translate(${(lunge.x - tile.x).toFixed(1)}px, ${(lunge.y - tile.y).toFixed(1)}px) scale(0.2)`,
        opacity: 0,
      },
    ],
    lunge.biteAt - 90,
    110,
  );
}

export function playHippoScene(
  layer: HTMLElement,
  plan: HippoPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const hippo of plan.hippos) {
    for (const lunge of hippo.lunges) {
      for (const index of lunge.tiles) {
        const tile = stage.tiles[index];
        const cell = cells[index];
        if (!tile || !cell) continue;
        taken.add(cell);
        const copy = tileCopy(cell, tile);
        layer.append(copy);
        swallow(copy, tile, lunge);
      }
    }
  }
  for (const marble of plan.marbles) {
    const tile = stage.tiles[marble.tile];
    const cell = cells[marble.tile];
    const first = marble.stops[0];
    const last = marble.stops[marble.stops.length - 1];
    if (!tile || !cell || !first || !last) continue;
    taken.add(cell);
    // The tile shrinks to nothing as the marble it turns into pops up in its place.
    const copy = tileCopy(cell, tile);
    layer.append(copy);
    animate(
      copy,
      [
        { transform: 'rotate(0deg) scale(1)', opacity: 1 },
        { transform: 'rotate(160deg) scale(0.3)', opacity: 0 },
      ],
      first.at - 180,
      200,
    );
    const mouse = plan.variant === 'kitties';
    const ballHeight = mouse ? marble.size * (26 / 44) * 2 : marble.size;
    const ballWidth = mouse ? marble.size * 2 : marble.size;
    const ball = fixedBox(mouse ? 'scene-actor clockwork-mouse' : 'scene-actor hippo-marble', 0, 0, ballWidth, ballHeight);
    ball.style.left = '0px';
    ball.style.top = '0px';
    ball.dataset.color = String(marble.color);
    if (mouse) ball.innerHTML = clockworkMouseSvg(marble.color);
    layer.append(ball);
    const span = last.at + GULP_MS - first.at;
    // A mouse turns to face where it is scurrying to, a quarter of the way in.
    let facing = 0;
    const place = (stop: Marble['stops'][number], scale: number) =>
      `translate(${(stop.x - ballWidth / 2).toFixed(1)}px, ${(stop.y - ballHeight / 2).toFixed(1)}px) rotate(${facing.toFixed(0)}deg) scale(${scale})`;
    const frames = marble.stops.map((stop, index): Keyframe => {
      const next = marble.stops[index + 1];
      if (mouse && next) facing = heading(stop, next);
      return { offset: clamp((stop.at - first.at) / span, 0, 1), transform: place(stop, 1), easing: mouse ? 'linear' : 'ease-in-out' };
    });
    // Eaten: it goes with the same movement that brought it. As a step of its own it came seconds late (see vanishAt).
    animate(ball, [...frames, { offset: 1, transform: place(last, 0) }], first.at, span);
    animate(ball, [{ opacity: 0 }, { opacity: 1 }], first.at - 120, 140);
  }
  for (const hippo of plan.hippos) playHippo(layer, hippo, plan.duration);
  return taken;
}
