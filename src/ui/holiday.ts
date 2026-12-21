/**
 * Holiday effects, drawn with the Web Animations API like the other scenes (scenes.ts):
 *
 * - Holiday sleigh (new puzzle): Santa's sleigh and a team of reindeer fly across the board
 *   and back while snow falls. Presents drop from the sleigh; each one lands on a tile and
 *   knocks it, and the tile beside it, off the board.
 * - Holiday win effect: snow falls while the sleigh flies across the sky and back, leaving
 *   a trail of sparkles.
 *
 * Sleigh variants: across and back, two sleighs crossing over the board, or a flight through a
 * blizzard with a trail of sparkles. Win variants: the sleigh, falling ornaments, or a string
 * of lights that comes on along the top of the page.
 *
 * The planner is pure (tile centres and a random source in, timings out) so it can be tested.
 * Reduced motion never gets here: the app skips the shuffle and the win effects.
 */
import type { SoundCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import type { Size } from './sweep';
import type { ShuffleVariant, WinVariant } from './variants';
import { scaleOf, animate, fixedBox, tileCopy, type SceneStage } from './scenes';

type Random = () => number;

const clampTo = clamp;

/** The drawing is 300 x 90 and faces right; the sack sits at x 22. */
const SLEIGH_ASPECT = 90 / 300;
const SACK_AT = 22 / 300;

export const SLEIGH_MS = 3900;
const PASS_MS = 1750;
const SECOND_PASS_AT = 1900;
const CROSSING_PASS_MS = 2900;
const CROSSING_SECOND_AT = 600;
export const PRESENT_FALL_MS = 560;
/** A present keeps a little of the sleigh's speed as it falls. */
const CARRY = 0.35;

export interface SleighPass {
  side: 'left' | 'right';
  /** Width of the whole team, sleigh and reindeer; the height is SLEIGH_ASPECT of it. */
  width: number;
  /** Height of the sleigh's centre at the ends of the pass; it swoops lower in the middle. */
  y: number;
  swoop: number;
  enterAt: number;
  exitAt: number;
  fromX: number;
  toX: number;
}

export interface PresentDrop {
  pass: number;
  /** When it leaves the sack, and when it lands on its tile. */
  at: number;
  landAt: number;
  from: { x: number; y: number };
  /** The tile it lands on, then the one beside it that it knocks away too (or -1). */
  tile: number;
  neighbour: number;
  color: number;
}

export type SleighVariant = ShuffleVariant<'sleigh'>;

export interface SleighScenePlan {
  variant: SleighVariant;
  duration: number;
  passes: SleighPass[];
  drops: PresentDrop[];
}

/** Where the centre of the sleigh team is at a moment of its pass. */
export function sleighPoint(pass: SleighPass, time: number): { x: number; y: number } {
  const progress = clampTo((time - pass.enterAt) / (pass.exitAt - pass.enterAt), 0, 1);
  return {
    x: lerp(pass.fromX, pass.toX, progress),
    y: pass.y + Math.sin(progress * Math.PI) * pass.swoop,
  };
}

/** Where the presents come from: the sack at the back of the sleigh. */
export function sackPoint(pass: SleighPass, time: number): { x: number; y: number } {
  const centre = sleighPoint(pass, time);
  const face = pass.side === 'left' ? 1 : -1;
  return {
    x: centre.x - face * (0.5 - SACK_AT) * pass.width,
    y: centre.y + pass.width * SLEIGH_ASPECT * 0.05,
  };
}

function passAcross(
  side: 'left' | 'right',
  width: number,
  y: number,
  swoop: number,
  enterAt: number,
  duration: number,
  view: Size,
): SleighPass {
  const off = width * 0.55;
  const fromX = side === 'left' ? -off : view.width + off;
  const toX = side === 'left' ? view.width + off : -off;
  return { side, width, y, swoop, enterAt, exitAt: enterAt + duration, fromX, toX };
}

export function planSleighScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: SleighVariant = 'there-and-back',
): SleighScenePlan {
  const { table, tiles, view } = stage;
  const width = table.right - table.left;
  const height = table.bottom - table.top;
  // Two sleighs that cross are smaller and slower, so both can be followed.
  const crossing = variant === 'crossing';
  const scale = scaleOf(stage);
  const teamWidth = Math.min(
    view.width * 0.9,
    clampTo(width * (crossing ? 0.5 : 0.62) * scale, (crossing ? 160 : 190) * scale, 420 * scale),
  );
  const passMs = crossing ? CROSSING_PASS_MS : PASS_MS;
  const first: 'left' | 'right' = random() < 0.5 ? 'left' : 'right';
  const passes = [
    passAcross(first, teamWidth, table.top + height * 0.08, height * 0.08, 0, passMs, view),
    passAcross(
      first === 'left' ? 'right' : 'left',
      teamWidth,
      table.top + height * 0.42,
      height * 0.1,
      crossing ? CROSSING_SECOND_AT : SECOND_PASS_AT,
      passMs,
      view,
    ),
  ];
  // Each pass drops on the band of the board below the lowest point of its swoop.
  const below = (pass: SleighPass) => pass.y + pass.swoop + teamWidth * SLEIGH_ASPECT * 0.4;
  const bands = [
    [below(passes[0]!), table.top + height * 0.55],
    [Math.max(below(passes[1]!), table.top + height * 0.55), table.bottom],
  ] as const;
  const slots = clampTo(Math.round(width / 85 / scale), 3, 7);
  const taken = new Set<number>();
  const drops: PresentDrop[] = [];

  for (const [passIndex, pass] of passes.entries()) {
    const [bandTop, bandBottom] = bands[passIndex] ?? bands[0];
    const speed = (pass.toX - pass.fromX) / (pass.exitAt - pass.enterAt);
    for (let slot = 0; slot < slots; slot += 1) {
      const left = table.left + (width * slot) / slots;
      const right = table.left + (width * (slot + 1)) / slots;
      const choices = tiles
        .map((tile, index) => ({ tile, index }))
        .filter(
          ({ tile, index }) =>
            !taken.has(index) &&
            tile.x >= left &&
            tile.x < right &&
            tile.y >= bandTop &&
            tile.y <= bandBottom,
        );
      const pick = choices[Math.floor(random() * choices.length)];
      if (!pick) continue;
      // Leave the sack early enough to land on the tile, carried along a little.
      const sackOffset = sackPoint(pass, pass.enterAt).x - pass.fromX;
      const releaseX = pick.tile.x - speed * PRESENT_FALL_MS * CARRY;
      const at = Math.round(pass.enterAt + (releaseX - pass.fromX - sackOffset) / speed);
      const landAt = at + PRESENT_FALL_MS;
      if (at < pass.enterAt || at > pass.exitAt || landAt > SLEIGH_MS - 450) continue;
      taken.add(pick.index);
      let neighbour = -1;
      let nearest = Infinity;
      for (const [index, tile] of tiles.entries()) {
        if (taken.has(index)) continue;
        const distance = Math.hypot(tile.x - pick.tile.x, tile.y - pick.tile.y);
        if (distance < nearest && distance < pick.tile.size * 1.6) {
          nearest = distance;
          neighbour = index;
        }
      }
      if (neighbour >= 0) taken.add(neighbour);
      drops.push({
        pass: passIndex,
        at,
        landAt,
        from: sackPoint(pass, at),
        tile: pick.index,
        neighbour,
        color: drops.length % 4,
      });
    }
  }
  return { variant, duration: SLEIGH_MS, passes, drops };
}

/* ------------------------------------------------------------------ drawing */

function reindeer(dx: number, dy: number): string {
  return (
    `<g class="reindeer" transform="translate(${dx} ${dy})">` +
    '<g class="reindeer-legs">' +
    '<path d="M31 44 L41 51"/><path d="M28 45 L36 55"/>' +
    '<path d="M12 44 L2 49"/><path d="M14 45 L6 55"/></g>' +
    '<circle class="reindeer-tail" cx="5" cy="36" r="2.4"/>' +
    '<ellipse class="reindeer-coat" cx="20" cy="39" rx="16" ry="8"/>' +
    '<path class="reindeer-coat" d="M30 37 L39 25 L44 28 L37 42 Z"/>' +
    '<ellipse class="reindeer-coat" cx="44" cy="24" rx="6.5" ry="4.6"/>' +
    '<circle class="reindeer-nose" cx="50.2" cy="24.6" r="1.8"/>' +
    '<circle class="reindeer-eye" cx="44.5" cy="22.4" r="0.9"/>' +
    '<path class="reindeer-antler" d="M42 20 L39 11 M39.6 14 L35 10.5 M40.6 16.4 L44 11 M45 20 L46 12 M45.6 15 L49 11.5"/>' +
    '<path class="reindeer-collar" d="M34 33 L40 37"/>' +
    '<circle class="reindeer-bell" cx="37.6" cy="38.2" r="1.9"/>' +
    '</g>'
  );
}

/** Santa in his sleigh with a sack of presents, pulled by three reindeer. Faces right. */
export const SLEIGH_SVG =
  '<svg viewBox="0 0 300 90" aria-hidden="true" focusable="false">' +
  '<path class="sleigh-reins" d="M70 44 C110 52 150 34 196 40 S250 36 268 32" fill="none"/>' +
  reindeer(100, 6) +
  reindeer(160, 2) +
  reindeer(220, -2) +
  '<path class="sleigh-sack" d="M8 48 C4 30 14 16 24 18 C34 16 40 30 36 48 Z"/>' +
  '<rect class="sleigh-gift is-green" x="12" y="14" width="10" height="9" rx="1"/>' +
  '<rect class="sleigh-gift is-gold" x="22" y="11" width="9" height="11" rx="1"/>' +
  '<path class="santa-coat" d="M38 52 C36 38 41 30 50 30 C59 30 63 38 61 52 Z"/>' +
  '<rect class="santa-belt" x="38" y="42" width="23" height="4"/>' +
  '<circle class="santa-face" cx="51" cy="24" r="6.5"/>' +
  '<path class="santa-beard" d="M44.5 25 C45 35 57.5 35 57.5 25 C54 29 48 29 44.5 25 Z"/>' +
  '<path class="santa-coat" d="M44 20 L58 20 L41 9 Z"/>' +
  '<rect class="santa-trim" x="43" y="18.5" width="16" height="3.4" rx="1.7"/>' +
  '<circle class="santa-trim" cx="40.5" cy="9" r="2.8"/>' +
  '<circle class="santa-eye" cx="53.5" cy="23" r="0.9"/>' +
  '<path class="santa-arm" d="M56 36 C64 38 68 42 72 44" fill="none"/>' +
  '<path class="sleigh-body" d="M4 46 L72 46 C82 46 84 56 76 62 L16 64 C7 64 4 56 4 46 Z"/>' +
  '<path class="sleigh-trim" d="M8 52 L74 52" fill="none"/>' +
  '<path class="sleigh-runner" d="M22 64 L22 72 M62 63 L62 72 M2 72 L76 72 C88 72 92 64 86 58" fill="none"/>' +
  '</svg>';

const PRESENT_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  '<rect class="present-box" x="2" y="7" width="20" height="15" rx="1.5"/>' +
  '<rect class="present-lid" x="1" y="5" width="22" height="5" rx="1.2"/>' +
  '<path class="present-ribbon" d="M12 5 L12 22 M1 7.5 L23 7.5"/>' +
  '<path class="present-bow" d="M12 5 C8 0 4 3 8 5 Z M12 5 C16 0 20 3 16 5 Z"/>' +
  '</svg>';

const PRESENT_COLORS = ['is-red', 'is-green', 'is-blue', 'is-gold'] as const;

/** One sleigh team element, flipped to face left when it flies that way. */
function sleighElement(pass: SleighPass): { element: HTMLElement; frame: HTMLElement } {
  const element = document.createElement('div');
  element.className = 'sleigh';
  element.style.width = `${pass.width.toFixed(1)}px`;
  element.style.height = `${(pass.width * SLEIGH_ASPECT).toFixed(1)}px`;
  const frame = document.createElement('div');
  frame.className = 'sleigh-frame';
  if (pass.side === 'right') frame.classList.add('is-facing-left');
  frame.innerHTML = SLEIGH_SVG;
  element.append(frame);
  return { element, frame };
}

function flyPass(layer: HTMLElement, pass: SleighPass, sparkle: boolean): void {
  const { element, frame } = sleighElement(pass);
  layer.append(element);
  const height = pass.width * SLEIGH_ASPECT;
  const steps = 8;
  const frames: Keyframe[] = [];
  for (let step = 0; step <= steps; step += 1) {
    const time = lerp(pass.enterAt, pass.exitAt, step / steps);
    const point = sleighPoint(pass, time);
    // Nose up on the way in and out of the swoop.
    const climb = Math.cos((step / steps) * Math.PI) * (pass.side === 'left' ? 5 : -5);
    frames.push({
      offset: step / steps,
      transform: `translate(${(point.x - pass.width / 2).toFixed(1)}px, ${(point.y - height / 2).toFixed(1)}px) rotate(${climb.toFixed(1)}deg)`,
    });
  }
  animate(element, frames, pass.enterAt, pass.exitAt - pass.enterAt);
  // The reindeer gallop: the whole team bobs, each one a beat behind the one in front.
  animate(
    frame,
    [{ translate: '0 0' }, { translate: '0 -3px', offset: 0.5 }, { translate: '0 0' }],
    pass.enterAt,
    300,
    'ease-in-out',
    Math.ceil((pass.exitAt - pass.enterAt) / 300),
  );
  for (const [index, deer] of Array.from(frame.querySelectorAll('.reindeer-legs')).entries()) {
    animate(
      deer,
      [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.7)', offset: 0.5 }, { transform: 'scaleX(1)' }],
      pass.enterAt + index * 70,
      300,
      'ease-in-out',
      Math.ceil((pass.exitAt - pass.enterAt) / 300),
    );
  }
  if (!sparkle) return;
  // A trail of twinkles behind the sleigh.
  for (let time = pass.enterAt + 120; time < pass.exitAt - 80; time += 110) {
    const point = sackPoint(pass, time);
    const star = fixedBox('sleigh-sparkle', point.x, point.y, 12, 12);
    layer.append(star);
    animate(
      star,
      [
        { opacity: 0, transform: 'scale(0.3) rotate(0deg)' },
        { opacity: 1, transform: 'scale(1) rotate(45deg)', offset: 0.2 },
        { opacity: 0, transform: 'translateY(26px) scale(0.4) rotate(120deg)' },
      ],
      time,
      1100,
      'ease-out',
    );
  }
}

/**
 * Snow over the whole view. Some flakes are already falling when it starts; all of them
 * have faded out by `duration`.
 */
export function addSnow(
  layer: HTMLElement,
  view: Size,
  duration: number,
  count: number,
  random: Random = Math.random,
  /** How hard the wind blows: 1 is a gentle sway. */
  wind = 1,
): void {
  for (let index = 0; index < count; index += 1) {
    const size = 3 + random() * 6;
    const x = ((index + random()) / count) * view.width;
    const startY = -20 + (random() * 1.1 - 0.4) * view.height;
    const fall = view.height * (0.45 + random() * 0.4) * (duration / 4000);
    const sway = (10 + random() * 26) * wind;
    const flake = fixedBox('snowflake', x, Math.max(-20, startY), size, size);
    if (size > 7) flake.classList.add('is-big');
    layer.append(flake);
    animate(
      flake,
      [
        { opacity: 0, transform: 'translate(0, 0)' },
        { opacity: 0.95, transform: `translate(${sway.toFixed(1)}px, ${(fall * 0.15).toFixed(1)}px)`, offset: 0.12 },
        { opacity: 0.95, transform: `translate(${(-sway).toFixed(1)}px, ${(fall * 0.55).toFixed(1)}px)`, offset: 0.55 },
        { opacity: 0.9, transform: `translate(${(sway * 0.6).toFixed(1)}px, ${(fall * 0.85).toFixed(1)}px)`, offset: 0.85 },
        { opacity: 0, transform: `translate(0, ${fall.toFixed(1)}px)` },
      ],
      random() * 300,
      duration - 300,
      'linear',
    );
  }
}

/** Plays the sleigh scene. Returns the cells the presents knocked away, which the caller hides. */
export function playSleighScene(
  layer: HTMLElement,
  plan: SleighScenePlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  const blizzard = plan.variant === 'blizzard';
  const flakes = clampTo(Math.round(stage.view.width / 14), 26, 60);
  addSnow(layer, stage.view, plan.duration, flakes * (blizzard ? 3 : 1), Math.random, blizzard ? 3 : 1);
  for (const pass of plan.passes) flyPass(layer, pass, blizzard);

  for (const drop of plan.drops) {
    const tile = stage.tiles[drop.tile];
    if (!tile) continue;
    const size = clampTo(tile.size * 0.8, 18 * scaleOf(stage), 40 * scaleOf(stage));
    const present = fixedBox(
      `present ${PRESENT_COLORS[drop.color] ?? 'is-red'}`,
      0,
      0,
      size,
      size,
    );
    present.style.left = '0px';
    present.style.top = '0px';
    present.innerHTML = PRESENT_SVG;
    layer.append(present);
    const place = (x: number, y: number, extra: string) =>
      `translate(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px) ${extra}`;
    const spin = (drop.tile % 2 === 0 ? 1 : -1) * (160 + (drop.tile % 5) * 30);
    animate(
      present,
      [
        { opacity: 0, transform: place(drop.from.x, drop.from.y, 'rotate(0deg) scale(0.5)') },
        {
          opacity: 1,
          transform: place(lerp(drop.from.x, tile.x, 0.3), lerp(drop.from.y, tile.y, 0.15), `rotate(${(spin * 0.3).toFixed(0)}deg) scale(0.9)`),
          offset: 0.25,
        },
        { opacity: 1, transform: place(tile.x, tile.y, `rotate(${spin}deg) scale(1)`), offset: 0.62 },
        // Lands with a squash, bounces once and is gone in a puff of snow.
        { opacity: 1, transform: place(tile.x, tile.y, `rotate(${spin}deg) scale(1.2, 0.8)`), offset: 0.7 },
        { opacity: 1, transform: place(tile.x, tile.y - size * 0.8, `rotate(${spin + 20}deg) scale(1)`), offset: 0.84 },
        { opacity: 0, transform: place(tile.x, tile.y - size * 0.2, `rotate(${spin + 30}deg) scale(0.6)`) },
      ],
      drop.at,
      PRESENT_FALL_MS / 0.62,
      'linear',
    );

    // A puff of snow where it lands.
    for (let bit = 0; bit < 6; bit += 1) {
      const angle = (bit / 6) * Math.PI * 2 + drop.tile;
      const reach = size * (0.9 + (bit % 3) * 0.3);
      const puff = fixedBox('snow-puff', tile.x, tile.y, 7, 7);
      layer.append(puff);
      animate(
        puff,
        [
          { opacity: 0, transform: 'translate(0, 0) scale(0.4)' },
          { opacity: 1, transform: 'translate(0, 0) scale(1)', offset: 0.1 },
          {
            opacity: 0,
            transform: `translate(${(Math.cos(angle) * reach).toFixed(1)}px, ${(Math.sin(angle) * reach - size * 0.3).toFixed(1)}px) scale(0.6)`,
          },
        ],
        drop.landAt,
        520,
        'ease-out',
      );
    }

    // The tile it lands on and its neighbour tumble off the board.
    for (const [order, index] of [drop.tile, drop.neighbour].entries()) {
      const spot = stage.tiles[index];
      const cell = cells[index];
      if (!spot || !cell) continue;
      taken.add(cell);
      const copy = tileCopy(cell, spot);
      layer.append(copy);
      const away = Math.sign(spot.x - tile.x) || (drop.tile % 2 === 0 ? 1 : -1);
      const dx = away * spot.size * (0.7 + ((index * 31) % 10) / 8);
      const fall = Math.max(spot.size * 2, stage.table.bottom - spot.y + spot.size);
      const turn = away * (140 + ((index * 53) % 180));
      animate(
        copy,
        [
          { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1 },
          {
            offset: 0.3,
            transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(-spot.size * 1.1).toFixed(1)}px) rotate(${(turn * 0.3).toFixed(0)}deg) scale(1.05)`,
            opacity: 1,
          },
          { transform: `translate(${dx.toFixed(1)}px, ${fall.toFixed(1)}px) rotate(${turn}deg) scale(0.6)`, opacity: 0 },
        ],
        drop.landAt + order * 70,
        880,
        'cubic-bezier(0.3, 0, 0.7, 1)',
      );
    }
  }
  return taken;
}

/** The sleigh scene's sounds: each present whooshes down and lands with a thud. */
export function sleighSoundCues(plan: SleighScenePlan): SoundCue[] {
  const cues: SoundCue[] = [];
  for (const drop of plan.drops) {
    cues.push({ at: drop.at, sound: 'swish' });
    cues.push({ at: drop.landAt, sound: 'thud' });
  }
  return cues.sort((a, b) => a.at - b.at);
}

const ORNAMENT_COLORS = ['#d23a3a', '#2e8b57', '#e9b23d', '#3b6fd1', '#b04a9a'] as const;

/** Glass ornaments come down on their threads, swing, and are drawn up again. */
function dropOrnaments(layer: HTMLElement, view: Size, random: Random): void {
  const count = clampTo(Math.round(view.width / 90), 5, 13);
  for (let index = 0; index < count; index += 1) {
    const size = clampTo(view.width / 16, 30, 58) * (0.75 + random() * 0.5);
    const thread = view.height * (0.12 + random() * 0.34);
    const x = ((index + 0.5) / count) * view.width;
    const hang = fixedBox('ornament', x, (thread + size) / 2, size, thread + size);
    hang.style.setProperty('--ornament', ORNAMENT_COLORS[index % ORNAMENT_COLORS.length] ?? '#d23a3a');
    hang.innerHTML = '<span class="ornament-thread"></span><span class="ornament-ball"></span>';
    layer.append(hang);
    const up = `0 ${(-(thread + size) * 1.15).toFixed(1)}px`;
    const start = 200 + random() * 1100;
    animate(
      hang,
      [
        { translate: up, easing: 'cubic-bezier(0.3, 1.4, 0.5, 1)' },
        { translate: '0 0', offset: 0.2 },
        { translate: '0 0', offset: 0.84, easing: 'ease-in' },
        { translate: up },
      ],
      start,
      HOLIDAY_WIN_MS - start - 200,
    );
    const swing = 4 + random() * 6;
    animate(
      hang,
      [{ rotate: `${-swing}deg` }, { rotate: `${swing}deg` }, { rotate: `${-swing}deg` }],
      0,
      1900 + random() * 900,
      'ease-in-out',
      4,
    );
  }
}

/** Two sagging strings of coloured bulbs light up one by one, twinkle, and go out. */
function hangLights(layer: HTMLElement, view: Size): void {
  for (const [row, top] of [0.04, 0.2].entries()) {
    const bulbs = clampTo(Math.round(view.width / 44), 8, 30);
    for (let index = 0; index <= bulbs; index += 1) {
      const along = index / bulbs;
      const spans = 3;
      const sag = Math.abs(Math.sin(along * Math.PI * spans)) * view.height * 0.06;
      const y = view.height * top + sag;
      const bulb = fixedBox('light-bulb', along * view.width, y, 16, 24);
      const color = ORNAMENT_COLORS[(index + row) % ORNAMENT_COLORS.length] ?? '#d23a3a';
      bulb.style.setProperty('--bulb', color);
      layer.append(bulb);
      // Lit from one side to the other, the second string from the far side.
      const on = 200 + (row === 0 ? along : 1 - along) * 1500;
      animate(
        bulb,
        [
          { opacity: 0, scale: '0.4' },
          { opacity: 1, scale: '1.15', offset: 0.06 },
          { opacity: 1, scale: '1', offset: 0.92 },
          { opacity: 0, scale: '0.9' },
        ],
        on,
        HOLIDAY_WIN_MS - on - 100,
      );
      animate(
        bulb,
        [{ filter: 'brightness(1.25)' }, { filter: 'brightness(0.7)' }, { filter: 'brightness(1.25)' }],
        on + (index % 3) * 260,
        900,
        'ease-in-out',
        6,
      );
    }
  }
}

/** How long the holiday win effect runs. */
export const HOLIDAY_WIN_MS = 7600;

/** The win effect: snow, and the sleigh flying across the sky and back with a sparkle trail. */
export function playHolidayWin(
  layer: HTMLElement,
  view: Size,
  random: Random = Math.random,
  variant: WinVariant<'holiday'> = 'there-and-back',
): void {
  addSnow(layer, view, HOLIDAY_WIN_MS, clampTo(Math.round(view.width / 11), 34, 90), random);
  if (variant === 'ornaments') {
    dropOrnaments(layer, view, random);
    return;
  }
  if (variant === 'lights') {
    hangLights(layer, view);
    return;
  }
  const width = clampTo(view.width * 0.42, 190, 380);
  const first: 'left' | 'right' = random() < 0.5 ? 'left' : 'right';
  flyPass(layer, passAcross(first, width, view.height * 0.14, view.height * 0.06, 300, 2900, view), true);
  flyPass(
    layer,
    passAcross(
      first === 'left' ? 'right' : 'left',
      width * 0.8,
      view.height * 0.27,
      -view.height * 0.05,
      3700,
      2900,
      view,
    ),
    true,
  );
}
