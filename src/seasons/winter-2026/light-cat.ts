/**
 * The strings of lights of the holiday win, and the sheet cat's visit to them (sheet-cat.ts has the cat itself).
 *
 * Two sagging strings of coloured bulbs light up along the top of the page (planLights). They hang far above the win
 * sheet, so when the cat comes, about one win in four, a loose end of the lower string comes down first: a strand of
 * bulbs that hangs over the sheet, within reach of a leap. The cat bats the bulb at the end of it, so that the strand
 * swings and every light on both strings flickers. A gentle cat leaves it at that, sits down pleased with itself and
 * purrs. A rough one pulls the strand down: the plug comes out with a pop, the strings go dark, and the cat walks off
 * through the fallen lights with a loop of them round its tail, still lit, trailing behind it off the sheet.
 *
 * The planners are pure (a view, the room on the sheet and a random source in, places and timings out) so they can be
 * tested. Bulbs and cat are sized to the screen, as the win effects are, and the cat stays on the win sheet.
 */
import { clamp, lerp } from '../../math';
import { ORNAMENT_COLORS } from './ornaments';
import { animate, fixedBox } from '../../ui/scenes';
import {
  APEX_TILT,
  END_MS,
  ENTER_AT,
  LEAP_SQUASH,
  catAct,
  catGround,
  catWalk,
  pawReach,
  pickCat,
  playSheetCat,
  type CatAudio,
  type CatMark,
  type CatPin,
  type CatPoint,
  type CatRoom,
  type CatTemper,
  type Facing,
  type Point,
  type SheetCatAct,
} from '../../ui/sheet-cat';
import type { Size } from '../../ui/sweep';

type Random = () => number;

/* ------------------------------------------------------------------ the strings */

/** How far down the view each string hangs at its ends, and how much further it sags between its hooks. */
export const LIGHT_ROWS = [0.04, 0.2] as const;
const LIGHT_SAG = 0.06;
const LIGHT_SPANS = 3;
export const BULB = { width: 16, height: 24 } as const;

export interface LightBulb {
  row: number;
  /** The middle of the bulb. */
  x: number;
  y: number;
  color: string;
  /** When it comes on, and when it starts to twinkle. */
  on: number;
  twinkleAt: number;
}

/** How far down the view a string hangs at a place across it. */
export function stringY(view: Size, row: number, x: number): number {
  const sag = Math.abs(Math.sin((x / view.width) * Math.PI * LIGHT_SPANS)) * view.height * LIGHT_SAG;
  return view.height * (LIGHT_ROWS[row] ?? 0) + sag;
}

/** Two sagging strings of bulbs, lit from one side to the other, the second string from the far side. */
export function planLights(view: Size): LightBulb[] {
  const lights: LightBulb[] = [];
  const bulbs = clamp(Math.round(view.width / 44), 8, 30);
  for (const row of LIGHT_ROWS.keys()) {
    for (let index = 0; index <= bulbs; index += 1) {
      const along = index / bulbs;
      const x = along * view.width;
      const on = 200 + (row === 0 ? along : 1 - along) * 1500;
      lights.push({
        row,
        x,
        y: stringY(view, row, x),
        color: ORNAMENT_COLORS[(index + row) % ORNAMENT_COLORS.length] ?? '#d23a3a',
        on,
        twinkleAt: on + (index % 3) * 260,
      });
    }
  }
  return lights;
}

/** Draws the lights: they come on one by one, twinkle, and go out before `duration`. Returns them, in order. */
export function drawLights(layer: HTMLElement, lights: readonly LightBulb[], duration: number): HTMLElement[] {
  return lights.map((light) => {
    const bulb = fixedBox('light-bulb', light.x, light.y, BULB.width, BULB.height);
    bulb.style.setProperty('--bulb', light.color);
    layer.append(bulb);
    animate(
      bulb,
      [
        { opacity: 0, scale: '0.4' },
        { opacity: 1, scale: '1.15', offset: 0.06 },
        { opacity: 1, scale: '1', offset: 0.92 },
        { opacity: 0, scale: '0.9' },
      ],
      light.on,
      duration - light.on - 100,
    );
    twinkle(bulb, light.twinkleAt);
    return bulb;
  });
}

function twinkle(bulb: HTMLElement, at: number): void {
  animate(
    bulb,
    [{ filter: 'brightness(1.25)' }, { filter: 'brightness(0.7)' }, { filter: 'brightness(1.25)' }],
    at,
    900,
    'ease-in-out',
    6,
  );
}

/* ------------------------------------------------------------------ the cat */

/** A batted strand swings for this long, and is still again. */
export const LIGHT_SWING_MS = 1700;
/** The lights flicker for this long at every bat. */
export const FLICKER_MS = 620;
/** The loose end takes this long to come down. */
export const STRAND_DROP_MS = 480;
/** About this far from bulb to bulb on the strand. */
const STRAND_GAP = 34;
/** How far a bat swings the strand, in degrees. */
const SWING: Record<CatTemper, number> = { gentle: 7, playful: 11, wild: 16 };
/** The last bat leaves this long to be pleased and to go; pulling the strand down needs longer, to carry it off. */
const ENDING_MS = 2400;
const CARRY_MS = 3300;
/** How fast it strolls off with the lights, against its own length, in px per ms. */
const STROLL = 0.0022;
/** The jump off the end of the sheet, and the lights trailing out of sight after it, are left this long. */
const CARRY_OFF_MS = 1900;
/** The middle of the cat's tail, from the middle of the ground under it: behind it, and up, against its length. */
const TAIL = { back: 0.42, up: 0.36 };
/** The fallen lights are worked out at steps of this many ms. */
const TRAIL_STEP = 40;
/** How fast things fall, in px per ms per ms. */
const GRAVITY = 0.002;
/** A loop round its tail takes this long to pull tight. */
const HOOK_MS = 160;

/** The loose end of the lower string: a strand of bulbs that hangs straight down over the sheet. */
export interface LightStrand {
  /** Where it hangs from: a place on the lower string. */
  x: number;
  top: number;
  /** From bulb to bulb; the first is this far below the top. */
  gap: number;
  /** One colour for each bulb, from the top down. */
  colors: string[];
  /** When it comes down. */
  dropAt: number;
  /** One swing there and back takes this long. */
  period: number;
}

export interface LightKnock {
  at: number;
  /** How far it swings the strand, in degrees; to the right is above 0. */
  swing: number;
}

/** The strand pulled down, and carried off round the cat's tail. */
export interface LightsCarried {
  /** When the strand comes away from the string, and the strings go dark. */
  freeAt: number;
  /** When the loop catches round the cat's tail. */
  hookAt: number;
  /** Where every bulb of the strand is from `freeAt` on, at steps of `step` ms: `trail[step][bulb]`. */
  step: number;
  trail: Point[][];
  /** When the last of it is out of sight. */
  goneAt: number;
}

export interface LightsCatPlan extends SheetCatAct {
  duration: number;
  strand: LightStrand;
  /** Each bat that leaves the strand swinging. */
  knocks: LightKnock[];
  /** When the lights flicker: at every bat. */
  flickers: number[];
  carried: LightsCarried | null;
}

/** How far the strand leans at a moment, in degrees: every bat sets it swinging, and the swing dies away. */
export function strandLean(strand: LightStrand, knocks: readonly LightKnock[], time: number): number {
  let lean = 0;
  for (const knock of knocks) {
    const since = time - knock.at;
    if (since <= 0 || since >= LIGHT_SWING_MS) continue;
    lean +=
      knock.swing *
      Math.exp(-since / 520) *
      Math.sin((since / strand.period) * Math.PI * 2) *
      (1 - since / LIGHT_SWING_MS);
  }
  return lean;
}

/** The middle of a bulb of the strand at a moment, once the strand is down. Bulbs count from the top. */
export function strandBulbAt(
  plan: { strand: LightStrand; knocks: readonly LightKnock[]; carried: LightsCarried | null },
  bulb: number,
  time: number,
): Point {
  const { strand, carried } = plan;
  if (carried && time >= carried.freeAt) {
    const last = carried.trail.length - 1;
    const step = clamp((time - carried.freeAt) / carried.step, 0, last);
    const from = carried.trail[Math.floor(step)]?.[bulb];
    const to = carried.trail[Math.min(last, Math.floor(step) + 1)]?.[bulb];
    if (from && to) {
      const along = step - Math.floor(step);
      return { x: lerp(from.x, to.x, along), y: lerp(from.y, to.y, along) };
    }
  }
  const lean = (strandLean(strand, plan.knocks, time) * Math.PI) / 180;
  const far = strand.gap * (bulb + 1);
  return { x: strand.x + Math.sin(lean) * far, y: strand.top + Math.cos(lean) * far };
}

/** The cat's place at a moment: between the two points of its path on either side of it, as the animation runs. */
function catAt(path: readonly CatPoint[], time: number): CatPoint {
  const after = path.findIndex((point) => point.at > time);
  // Past the end of its path it is where it ended.
  const next = after < 0 ? path.length - 1 : Math.max(1, after);
  const from = path[next - 1];
  const to = path[next] ?? from;
  if (!from || !to) return { at: time, x: 0, y: 0, facing: 1, squash: 1, tilt: 0, pose: 'side' };
  const along = to.at > from.at ? clamp((time - from.at) / (to.at - from.at), 0, 1) : 0;
  return { ...from, x: lerp(from.x, to.x, along), y: lerp(from.y, to.y, along) };
}

/**
 * The strand comes away at `freeAt`, knocked the way the cat faces, and falls to the sheet; the cat walks on through
 * it, and from the moment its tail is over the top bulb that bulb goes with the tail, and the rest are pulled along
 * behind, a bulb's gap apart, off the sheet and out of sight.
 */
function carryLights(
  strand: LightStrand,
  knocks: readonly LightKnock[],
  freeAt: number,
  way: Facing,
  act: SheetCatAct,
  room: CatRoom,
  duration: number,
): LightsCarried {
  const count = strand.colors.length;
  const lie = room.floor - BULB.height / 2;
  const last = act.path[act.path.length - 1];
  const before = [...act.path].reverse().find((point) => last && point.at < last.at);
  // Once the cat is out of sight its tail goes on the way it was going, so that the lights follow it out.
  const speed =
    last && before
      ? { x: (last.x - before.x) / (last.at - before.at), y: (last.y - before.y) / (last.at - before.at) }
      : { x: way * 0.5, y: 0 };
  const tailAt = (time: number): Point => {
    const cat = catAt(act.path, Math.min(time, act.exitAt));
    const after = Math.max(0, time - act.exitAt);
    return {
      x: cat.x - cat.facing * act.size * TAIL.back + speed.x * after,
      y: cat.y - act.size * TAIL.up + speed.y * after,
    };
  };

  const hanging = { strand, knocks, carried: null };
  let now = Array.from({ length: count }, (_, bulb) => strandBulbAt(hanging, bulb, freeAt));
  // The swat sends the lower end forward: the further down the strand, the harder.
  let was = now.map((point, bulb) => ({ x: point.x - way * 0.24 * ((bulb + 1) / count) * TRAIL_STEP, y: point.y }));
  const trail: Point[][] = [now.map((point) => ({ ...point }))];
  const seen = (point: Point) =>
    point.x > -BULB.width && point.x < room.view.width + BULB.width && point.y < room.view.height + BULB.height;
  /** Lower than it can lie: there is sheet under it, and it has reached it. */
  const onSheet = (point: Point) => point.x >= room.left && point.x <= room.right && point.y > lie;
  /** No further from the bulb before it than the string between them allows. */
  const follow = (point: Point, lead: Point): void => {
    const far = Math.hypot(point.x - lead.x, point.y - lead.y);
    if (far <= strand.gap) return;
    point.x += ((lead.x - point.x) * (far - strand.gap)) / far;
    point.y += ((lead.y - point.y) * (far - strand.gap)) / far;
  };
  const landed = (act.bats[act.bats.length - 1] ?? freeAt) + 200;
  let hookAt: number | null = null;
  let caught: Point = { x: 0, y: 0 };
  let goneAt = duration - 150;

  for (let time = freeAt + TRAIL_STEP; time <= duration - 150; time += TRAIL_STEP) {
    const tail = tailAt(time);
    const top = now[0];
    if (hookAt === null && top && time >= landed && ((tail.x - top.x) * way >= 0 || time >= act.exitAt - 400)) {
      hookAt = time;
      caught = { ...top };
    }
    const next = now.map((point, bulb) => {
      if (hookAt !== null && bulb === 0) {
        const pull = clamp((time - hookAt) / HOOK_MS, 0, 1);
        return { x: lerp(caught.x, tail.x, pull), y: lerp(caught.y, tail.y, pull) };
      }
      const old = was[bulb] ?? point;
      return { x: point.x + (point.x - old.x) * 0.9, y: point.y + (point.y - old.y) * 0.96 + GRAVITY * TRAIL_STEP ** 2 };
    });
    if (hookAt !== null) {
      // Pulled from the tail: each bulb follows the one before it, along the sheet while there is sheet under it.
      for (let bulb = 1; bulb < count; bulb += 1) {
        const lead = next[bulb - 1];
        const point = next[bulb];
        if (!lead || !point) continue;
        follow(point, lead);
        if (!onSheet(point)) continue;
        point.y = lie;
        const drop = lead.y - lie;
        if (Math.hypot(point.x - lead.x, drop) <= strand.gap) continue;
        const along = Math.sqrt(Math.max(0, strand.gap ** 2 - drop ** 2));
        point.x = lead.x - (lead.x >= point.x ? 1 : -1) * along;
        // Over the end of the sheet it drops after the others.
        if (point.x < room.left || point.x > room.right) follow(point, lead);
      }
    } else {
      for (let pass = 0; pass < 3; pass += 1) {
        // Falling free: two bulbs that the string holds back share the pull.
        for (let bulb = 1; bulb < count; bulb += 1) {
          const lead = next[bulb - 1];
          const point = next[bulb];
          if (!lead || !point) continue;
          const far = Math.hypot(point.x - lead.x, point.y - lead.y);
          if (far <= strand.gap) continue;
          const dx = ((lead.x - point.x) * (far - strand.gap)) / far / 2;
          const dy = ((lead.y - point.y) * (far - strand.gap)) / far / 2;
          point.x += dx;
          point.y += dy;
          lead.x -= dx;
          lead.y -= dy;
        }
        // They land on the sheet where there is sheet under them, and do not slide far on it.
        for (const [bulb, point] of next.entries()) {
          if (!onSheet(point)) continue;
          point.y = lie;
          const old = now[bulb];
          if (old) point.x = lerp(old.x, point.x, 0.5);
        }
      }
    }
    was = now;
    now = next;
    trail.push(next.map((point) => ({ ...point })));
    if (hookAt !== null && time > act.exitAt && !next.some(seen)) {
      goneAt = time;
      break;
    }
  }
  return { freeAt, hookAt: hookAt ?? freeAt, step: TRAIL_STEP, trail, goneAt };
}

/**
 * The cat at the lights. `duration` is how long the lights hang. Null when there is no room for it on the sheet, or
 * the strings hang so low already that no loose end could come down between them and the cat.
 */
export function planLightsCat(
  view: Size,
  room: CatRoom,
  random: Random,
  duration: number,
  pin?: CatPin | null,
): LightsCatPlan | null {
  const ground = catGround(room);
  if (!ground) return null;
  const who = pickCat(random, pin);
  const { temper } = who;
  const { size, lo, hi, step } = ground;
  const walk = catWalk(room, ground, who);
  const endBy = duration - END_MS;
  const radius = BULB.width / 2;
  const reach = pawReach(size, radius, APEX_TILT, LEAP_SQUASH);

  // The loose end comes down over the sheet, where the cat can get at it from either side if there is the room, and
  // stops a leap above it.
  const inset = step + reach.ahead + size * 0.1;
  const place = random();
  const x = lo + inset < hi - inset ? lerp(lo + inset, hi - inset, place) : (lo + hi) / 2;
  const top = stringY(view, 1, x);
  const low = room.floor - size * (0.5 + random() * 0.25) - reach.up;
  const length = low - top;
  const tint = Math.floor(random() * ORNAMENT_COLORS.length);
  const again = random() < 0.5;
  if (length < STRAND_GAP * 1.4) return null;
  const count = clamp(Math.round(length / STRAND_GAP), 2, 18);
  const enterAt = walk.enter(ENTER_AT[temper]);
  const strand: LightStrand = {
    x,
    top,
    gap: length / count,
    colors: Array.from(
      { length: count },
      (_, bulb) => ORNAMENT_COLORS[(tint + bulb) % ORNAMENT_COLORS.length] ?? '#d23a3a',
    ),
    dropAt: Math.max(250, enterAt - 200),
    // As a thing on a string swings: the longer, the slower.
    period: clamp(63.4 * Math.sqrt(length), 700, 1500),
  };

  // A gentle cat bats it once or twice, the others twice. A wild one that means it has the strand down at the first
  // swat; a playful one pulls it down with its second, by accident.
  const wanted = temper === 'gentle' && !again ? 1 : 2;
  const pullOn = who.rough ? (temper === 'wild' ? 0 : 1) : -1;
  const knocks: LightKnock[] = [];
  const flickers: number[] = [];
  let pulled: { at: number; way: Facing } | null = null;
  // The strand is down, and hangs still.
  let from = strand.dropAt + STRAND_DROP_MS + 200;
  for (let turn = 0; turn < wanted; turn += 1) {
    const mark: CatMark = { radius, at: () => ({ x, y: low }), from, to: duration - ENDING_MS };
    const next = walk.chance([mark], size * 1.2);
    if (!next) break;
    const pulls = turn === pullOn && next.at <= duration - CARRY_MS;
    const at = walk.bat(next.point, radius, next.at, next.way);
    // Glass bulbs chink against each other.
    walk.sounds.push({ at, sound: 'jingle' });
    flickers.push(at);
    if (pulls) {
      pulled = { at, way: next.way };
      break;
    }
    knocks.push({ at, swing: next.way * SWING[temper] * (0.85 + random() * 0.3) });
    from = at + LIGHT_SWING_MS;
  }
  if (flickers.length === 0) return null;

  const down = pulled as { at: number; way: Facing } | null;
  if (!down) {
    walk.leave(walk.settle(endBy), endBy);
    return { ...catAct(walk, enterAt, 'pleased'), duration, strand, knocks, flickers, carried: null };
  }
  // The plug comes out. A look at what it has done, and on it goes through the fallen lights to the end of the
  // sheet, at a stroll if there is the time for one, so that the lights can be seen to follow it.
  walk.sounds.push({ at: down.at + 40, sound: 'pop' });
  walk.now += 260;
  walk.put(walk.now, walk.here);
  walk.goTo(walk.end(down.way).inside, size * STROLL, clamp(endBy - walk.now - CARRY_OFF_MS, 500, 2400));
  walk.leave(down.way, endBy);
  const act = catAct(walk, enterAt, 'pleased');
  return {
    ...act,
    duration,
    strand,
    knocks,
    flickers,
    carried: carryLights(strand, knocks, down.at, down.way, act, room, duration),
  };
}

/** A stutter of the current: dim, bright, dim, and steady again. */
const FLICKER: Keyframe[] = [
  { opacity: 1, offset: 0 },
  { opacity: 0.2, offset: 0.08 },
  { opacity: 1, offset: 0.2 },
  { opacity: 0.35, offset: 0.34 },
  { opacity: 0.9, offset: 0.46 },
  { opacity: 0.15, offset: 0.6 },
  { opacity: 1, offset: 0.78 },
  { opacity: 1, offset: 1 },
];

/**
 * Plays the cat at lights that already hang (`bulbs`, in the order of `lights`). `late` is how long ago the lights
 * started: the cat is built once the win sheet is open, and everything of its own starts that much sooner, to keep
 * time with them.
 */
export function playLightsCat(
  layer: HTMLElement,
  bulbs: readonly HTMLElement[],
  lights: readonly LightBulb[],
  plan: LightsCatPlan,
  late = 0,
  audio?: CatAudio,
): void {
  const shift = Math.min(Math.max(0, late), plan.enterAt);
  const { strand, carried, duration } = plan;
  const off = duration - 100;
  const until = carried ? carried.goneAt : off;

  // The loose end: each bulb slides down from the string to its place, hangs, swings when the strand is batted, and
  // falls and is dragged away when the strand is pulled down.
  const moments = new Set<number>();
  for (let time = strand.dropAt; time < strand.dropAt + STRAND_DROP_MS; time += 40) moments.add(time);
  moments.add(strand.dropAt + STRAND_DROP_MS);
  for (const knock of plan.knocks) {
    for (let time = knock.at; time < knock.at + LIGHT_SWING_MS; time += 45) moments.add(Math.min(time, until));
    moments.add(Math.min(knock.at + LIGHT_SWING_MS, until));
  }
  if (carried) {
    moments.add(carried.freeAt - 1);
    for (let time = carried.freeAt; time < until; time += carried.step) moments.add(time);
  }
  moments.add(until);
  const times = [...moments].filter((time) => time >= strand.dropAt && time <= until).sort((a, b) => a - b);
  const span = Math.max(1, until - strand.dropAt);
  const hung: HTMLElement[] = [];
  for (const [index, color] of strand.colors.entries()) {
    const rest = { x: strand.x, y: strand.top + strand.gap * (index + 1) };
    const bulb = fixedBox('light-bulb light-strand', rest.x, rest.y, BULB.width, BULB.height);
    bulb.style.setProperty('--bulb', color);
    layer.append(bulb);
    hung.push(bulb);
    animate(
      bulb,
      times.map((time) => {
        // Down from the string: quickly, and slowing as the strand runs out.
        const fallen = clamp((time - strand.dropAt) / STRAND_DROP_MS, 0, 1);
        const down = 1 - (1 - fallen) ** 2;
        const at = fallen < 1 ? { x: rest.x, y: lerp(strand.top, rest.y, down) } : strandBulbAt(plan, index, time);
        return {
          offset: (time - strand.dropAt) / span,
          transform: `translate(${(at.x - rest.x).toFixed(1)}px, ${(at.y - rest.y).toFixed(1)}px)`,
        };
      }),
      strand.dropAt - shift,
      span,
    );
    // It comes on as it comes down, and goes out with the others, or when it has been carried out of sight.
    animate(
      bulb,
      [
        { opacity: 0, offset: 0 },
        { opacity: 1, offset: Math.min(0.5, 140 / span) },
        { opacity: 1, offset: carried ? 1 : Math.max(0.5, 1 - 500 / span) },
        { opacity: carried ? 1 : 0, offset: 1 },
      ],
      strand.dropAt - shift,
      span,
    );
    twinkle(bulb, strand.dropAt - shift + (index % 3) * 260);
    window.setTimeout(() => bulb.remove(), Math.max(0, until - shift) + 80);
  }

  // Every bat makes the current stutter, on the strings and on the strand.
  for (const at of plan.flickers) {
    for (const [index, bulb] of [...bulbs, ...hung].entries()) {
      animate(bulb, FLICKER, at - shift + (index % 4) * 22, FLICKER_MS, 'linear', 1, 'none');
    }
  }
  // The plug is out: the strings go dark, from where the strand hung outwards, and stay dark until they are taken down.
  if (carried) {
    const across = Math.max(1, ...lights.map((light) => light.x));
    for (const [index, bulb] of bulbs.entries()) {
      const light = lights[index];
      if (!light) continue;
      const at = carried.freeAt + FLICKER_MS * 0.6 + (Math.abs(light.x - strand.x) / across) * 320;
      const rest = Math.max(1, off - at);
      animate(
        bulb,
        [
          { opacity: 1, offset: 0 },
          { opacity: 0.14, offset: Math.min(0.4, 140 / rest) },
          { opacity: 0.14, offset: 0.92 },
          { opacity: 0, offset: 1 },
        ],
        at - shift,
        rest,
        'linear',
        1,
        'forwards',
      );
    }
  }
  playSheetCat(layer, plan, late, audio);
}
