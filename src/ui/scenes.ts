/**
 * Two new-puzzle scenes drawn on the shuffle layer with the Web Animations API:
 *
 * - Flying saucers: two saucers sweep in from opposite sides, hover back and forth over
 *   the board and beam tiles up. Now and then (about one time in ten) a cow goes up too.
 * - Mechs: two walkers stomp in from the sides and trade laser and missile fire, blasting
 *   tiles off the board, until a smokescreen covers it. The smoke thins out over the new
 *   board once it is in place (fadeSmokeScreen).
 *
 * The planners are pure (they take the tile centres and a random source) so the timing
 * can be tested; the play functions only turn a plan into elements and animations.
 * Reduced motion never gets here: the app skips the shuffle altogether.
 */
import type { Box, Size } from './sweep';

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
}

type Random = () => number;

const clampTo = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------------------------------------------------------------- saucers */

export const UFO_MS = 3700;
export const COW_CHANCE = 0.1;
const UFO_ENTER = 400;
const UFO_MOVE = 300;
const UFO_DWELL = 640;
const UFO_COW_DWELL = 1100;
const UFO_SECOND_LEAD = 180;
export const UFO_LIFT_MS = 420;
const UFO_LIFT_GAP = 80;
const UFO_LIFTS_PER_STOP = 3;

export interface UfoLift {
  tile: number;
  at: number;
}

export interface UfoStop {
  x: number;
  start: number;
  end: number;
  lifts: UfoLift[];
  cow: boolean;
}

export interface UfoPlan {
  side: 'left' | 'right';
  /** Width of the saucer; its height is a little under half that. */
  size: number;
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
}

export function planUfoScene(stage: SceneStage, random: Random = Math.random): UfoScenePlan {
  const { table, tiles } = stage;
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  const size = clampTo(width * 0.26, 70, 150);
  const cow = random() < COW_CHANCE;
  const firstSide: 'left' | 'right' = random() < 0.5 ? 'left' : 'right';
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

  const ufos = lanes.map((lane, laneIndex): UfoPlan => {
    const y = table.top + height * lane.top;
    const beamTo = table.top + height * lane.bottom;
    const beamHalf = size * 0.3;
    const stops: UfoStop[] = [];
    let clock = lane.lead + UFO_ENTER;
    for (const [stopIndex, along] of lane.stops.entries()) {
      if (stopIndex > 0) clock += UFO_MOVE;
      // Measured from the side it came in on, so it drifts across and back a little.
      const fraction = lane.side === 'left' ? along : 1 - along;
      const x = table.left + width * fraction;
      const withCow = cow && laneIndex === 0 && stopIndex === lane.stops.length - 1;
      const dwell = withCow ? UFO_COW_DWELL : UFO_DWELL;
      const start = clock;
      const end = clock + dwell;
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
      const want = withCow ? 2 : UFO_LIFTS_PER_STOP;
      while (lifts.length < want && under.length > 0) {
        const [pick] = under.splice(Math.floor(random() * under.length), 1);
        if (!pick) break;
        taken.add(pick.index);
        lifts.push({ tile: pick.index, at: start + 40 + lifts.length * UFO_LIFT_GAP });
      }
      stops.push({ x, start, end, lifts, cow: withCow });
      clock = end;
    }
    return {
      side: lane.side,
      size,
      y,
      beamTo,
      beamHalf,
      enterAt: lane.lead,
      exitAt: clock + UFO_ENTER,
      stops,
    };
  });

  const last = Math.max(...ufos.map((ufo) => ufo.exitAt));
  return { duration: Math.max(UFO_MS, last + 200), ufos, cow };
}

/** When the cow disappears into its saucer (ms from the start), or null with no cow. */
export function cowArrival(plan: UfoScenePlan): number | null {
  for (const ufo of plan.ufos) {
    for (const stop of ufo.stops) {
      // Matches the cow's animation in playUfoScene: it starts 60 ms in and ends 20 ms early.
      if (stop.cow) return stop.end - 20;
    }
  }
  return null;
}

/** How long the moo lasts: it starts as the cow leaves the ground and ends as it goes in. */
export const MOO_MS = 900;

const UFO_SVG =
  '<svg viewBox="0 0 120 56" aria-hidden="true" focusable="false">' +
  '<ellipse class="ufo-glow" cx="60" cy="44" rx="34" ry="8"/>' +
  '<path class="ufo-dome" d="M36 26 C38 8 82 8 84 26 Z"/>' +
  '<path class="ufo-shine" d="M46 20 C48 13 58 11 63 12" fill="none"/>' +
  '<ellipse class="ufo-hull" cx="60" cy="31" rx="56" ry="13"/>' +
  '<ellipse class="ufo-band" cx="60" cy="29" rx="56" ry="5"/>' +
  '<circle class="ufo-light" cx="22" cy="33" r="3.4"/>' +
  '<circle class="ufo-light" cx="41" cy="37" r="3.4"/>' +
  '<circle class="ufo-light" cx="60" cy="38.5" r="3.4"/>' +
  '<circle class="ufo-light" cx="79" cy="37" r="3.4"/>' +
  '<circle class="ufo-light" cx="98" cy="33" r="3.4"/>' +
  '</svg>';

const COW_SVG =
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

function fixedBox(className: string, x: number, y: number, width: number, height: number): HTMLElement {
  const element = document.createElement('div');
  element.className = className;
  element.style.left = `${(x - width / 2).toFixed(1)}px`;
  element.style.top = `${(y - height / 2).toFixed(1)}px`;
  element.style.width = `${width.toFixed(1)}px`;
  element.style.height = `${height.toFixed(1)}px`;
  return element;
}

/** A copy of a tile that can fly about while the real one is hidden. */
function tileCopy(cell: HTMLElement, tile: SceneTile): HTMLElement {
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

/** Keeps an element out of sight until its moment comes. */
function appearAt(element: Element, time: number): void {
  animate(element, [{ visibility: 'hidden' }, { visibility: 'visible' }], time, 1);
}

function animate(
  element: Element,
  frames: Keyframe[],
  delay: number,
  duration: number,
  easing = 'linear',
  iterations = 1,
): void {
  if (typeof element.animate !== 'function') return;
  element.animate(frames, {
    delay: Math.max(0, delay),
    duration: Math.max(1, duration),
    easing,
    fill: 'both',
    iterations,
  });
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
    frames.push(pose(stop.x, ufo.y, 0, at(stop.end)));
    previousX = stop.x;
    previousEnd = stop.end;
  }
  const lean = toX > previousX ? 12 : -12;
  frames.push(pose(lerp(previousX, toX, 0.4), ufo.y - ufo.size * 0.15, lean, at(previousEnd + 150)));
  frames.push(pose(toX, ufo.y - ufo.size * 0.4, lean, 1));
  return frames;
}

/** Plays the saucer scene. Returns the cells it took, which the caller hides. */
export function playUfoScene(
  layer: HTMLElement,
  plan: UfoScenePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const ufo of plan.ufos) {
    const height = ufo.size * 0.47;
    for (const stop of ufo.stops) {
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

      if (stop.cow) {
        const cowWidth = clampTo(ufo.size * 0.62, 46, 96);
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
          stop.start + 60,
          stop.end - stop.start - 80,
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
    body.innerHTML = UFO_SVG;
    saucer.append(body);
    layer.append(saucer);
    animate(saucer, ufoFrames(ufo, stage.view), ufo.enterAt, ufo.exitAt - ufo.enterAt);
    animate(
      body,
      [{ transform: 'translateY(-2px)' }, { transform: 'translateY(3px)' }],
      0,
      320,
      'ease-in-out',
      Math.ceil(ufo.exitAt / 320) + 1,
    );
  }
  return taken;
}

/* ------------------------------------------------------------------ mechs */

export const MECH_MS = 3900;
export const MECH_WALK_MS = 760;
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

export interface MechScenePlan {
  duration: number;
  mechs: [MechPlan, MechPlan];
  shots: MechShot[];
}

function mechAt(side: 'left' | 'right', table: Box, groundShare: number): MechPlan {
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  const tall = clampTo(Math.min(height * 0.44, width * 0.4), 84, 210);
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

export function planMechScene(stage: SceneStage, random: Random = Math.random): MechScenePlan {
  const { table, tiles } = stage;
  const height = table.bottom - table.top;
  const leftFirst = random() < 0.5;
  const mechs: [MechPlan, MechPlan] = [
    mechAt('left', table, leftFirst ? 0.72 : 0.6),
    mechAt('right', table, leftFirst ? 0.6 : 0.72),
  ];
  const count = clampTo(Math.round(tiles.length * 0.35), 10, 22);
  const destroyed = new Set<number>();
  const shots: MechShot[] = [];
  const spacing = (MECH_FIRE_TO - MECH_FIRE_FROM) / Math.max(1, count - 1);
  for (let index = 0; index < count; index += 1) {
    const from = ((index + (leftFirst ? 0 : 1)) % 2) as 0 | 1;
    const shooter = mechs[from];
    const other = mechs[from === 0 ? 1 : 0];
    const kind: MechShot['kind'] = random() < 0.55 ? 'laser' : 'missile';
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
  return { duration: MECH_MS, mechs, shots };
}

function mechSvg(): string {
  return (
    '<svg viewBox="0 0 100 110" aria-hidden="true" focusable="false">' +
    '<g class="mech-leg mech-leg-back"><path d="M34 60 L30 82 L38 84 L42 62 Z"/>' +
    '<path d="M30 82 L36 104 L44 104 L38 84 Z"/><rect x="26" y="102" width="24" height="6" rx="2"/></g>' +
    '<rect class="mech-part" x="20" y="10" width="30" height="16" rx="3"/>' +
    '<g class="mech-dark"><circle cx="27" cy="18" r="2.6"/><circle cx="35" cy="18" r="2.6"/><circle cx="43" cy="18" r="2.6"/></g>' +
    '<path class="mech-body" d="M24 26 L70 24 L80 36 L76 62 L30 64 L20 46 Z"/>' +
    '<path class="mech-glass" d="M62 30 L74 34 L72 44 L60 42 Z"/>' +
    '<path class="mech-trim" d="M28 50 L72 48" fill="none"/>' +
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
    const body = document.createElement('div');
    body.className = 'mech-frame';
    if (mech.side === 'right') body.classList.add('is-facing-left');
    body.innerHTML = mechSvg();
    element.append(body);
    layer.append(element);
    bodies.push(body);

    const left = mech.x - mech.width / 2;
    const top = mech.ground - mech.height;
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
    for (const [legIndex, leg] of Array.from(body.querySelectorAll('.mech-leg')).entries()) {
      const swing = legIndex === 0 ? 14 : -14;
      animate(
        leg,
        [{ rotate: `${swing}deg` }, { rotate: `${-swing}deg` }, { rotate: `${swing}deg` }],
        index * 90,
        (MECH_WALK_MS / steps) * 2,
        'ease-in-out',
        steps / 2,
      );
    }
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
      const from = shooter.muzzle;
      const length = Math.hypot(shot.target.x - from.x, shot.target.y - from.y);
      const angle = (Math.atan2(shot.target.y - from.y, shot.target.x - from.x) * 180) / Math.PI;
      const beam = document.createElement('div');
      beam.className = `mech-laser ${color}`;
      beam.style.left = `${from.x.toFixed(1)}px`;
      beam.style.top = `${(from.y - 2).toFixed(1)}px`;
      beam.style.width = `${length.toFixed(1)}px`;
      layer.append(beam);
      animate(
        beam,
        [
          { opacity: 0, transform: `rotate(${angle.toFixed(1)}deg) scaleX(0)` },
          { opacity: 1, transform: `rotate(${angle.toFixed(1)}deg) scaleX(1)`, offset: 0.3 },
          { opacity: 0.8, transform: `rotate(${angle.toFixed(1)}deg) scaleX(1)`, offset: 0.7 },
          { opacity: 0, transform: `rotate(${angle.toFixed(1)}deg) scaleX(1)` },
        ],
        shot.at,
        240,
      );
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
      animate(missile, [{ visibility: 'visible' }, { visibility: 'hidden' }], shot.hitAt, 1);
    }

    // The blast where it lands.
    const blastSize = clampTo((stage.tiles[0]?.size ?? 40) * 2.2, 50, 130);
    const blast = fixedBox('mech-blast', shot.target.x, shot.target.y, blastSize, blastSize);
    layer.append(blast);
    animate(
      blast,
      [
        { opacity: 0, transform: 'scale(0.15)' },
        { opacity: 1, transform: 'scale(0.8)', offset: 0.25 },
        { opacity: 0, transform: 'scale(1.5)' },
      ],
      shot.hitAt,
      460,
      'ease-out',
    );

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

    const copy = tileCopy(cell, tile);
    layer.append(copy);
    const away = Math.sign(tile.x - shooter.x) || 1;
    const dx = away * tile.size * (0.8 + ((shot.tile * 31) % 10) / 6);
    const fall = Math.max(tile.size * 2, table.bottom - tile.y + tile.size);
    const spin = away * (160 + ((shot.tile * 53) % 200));
    animate(
      copy,
      [
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
        {
          offset: 0.3,
          transform: `translate(${(dx * 0.55).toFixed(1)}px, ${(-tile.size * 1.2).toFixed(1)}px) rotate(${(spin * 0.35).toFixed(0)}deg) scale(1.05)`,
          opacity: 1,
        },
        {
          transform: `translate(${dx.toFixed(1)}px, ${fall.toFixed(1)}px) rotate(${spin}deg) scale(0.6)`,
          opacity: 0,
        },
      ],
      shot.hitAt,
      900,
      'cubic-bezier(0.3, 0, 0.7, 1)',
    );
    // A few chips of the tile go every which way.
    for (let chip = 0; chip < 4; chip += 1) {
      const angle = ((shot.tile * 97 + chip * 91) % 360) * (Math.PI / 180);
      const reach = tile.size * (0.8 + chip * 0.3);
      const piece = fixedBox('mech-chip', tile.x, tile.y, tile.size * 0.22, tile.size * 0.22);
      layer.append(piece);
      appearAt(piece, shot.hitAt);
      animate(
        piece,
        [
          { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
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
