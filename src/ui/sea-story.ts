/**
 * The stage and the parts box of the wins under the sea. Every holiday has a story of its own there (owner, 2026-12-27: "should not be
 * the same thing over and over just with different sprites"): water, painted animals and movements are shared, a story never is.
 *
 * Positions are pixels of the page: `x(share)` across, `y(share)` up from the sea floor. What stands is placed by its foot,
 * what swims by its middle. Everything moves with `go`, which is one `track`: moments from the start of the scene, in order.
 */
import type { SceneSound, SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import type { CelebrationContext } from './celebrations';
import { showMood, type Mood } from './moods';
import { SEA_FOLK, frighten, seaFolkElement, seaOverView, type SeaFolk } from './reef';
import { animate, fixedBox, showWords } from './scenes';
import { artWide, seaArt, seaGlow, standStill, type SeaArt } from './sea-art';
import { SEA_MS, WORDS_Y, openScene, roomUnder, type Random, type SeaProp } from './season-kit';
import type { Size } from './sweep';
import { track, type Key, type Pose } from './track';

export type Anchor = 'foot' | 'middle';

const CLOSED: Record<SeaFolk, Mood> = { grumpy: 'grumpy-closed', pearl: 'pearl-closed', snail: 'snail-content' };

/** One actor or thing of a story. */
export class Actor {
  /** What sways or hops by itself while `go` moves the box. */
  readonly body: HTMLElement;
  private readonly inner: HTMLElement;
  private looks: 1 | -1;

  constructor(readonly box: HTMLElement, readonly width: number, readonly height: number, body: HTMLElement, inner: HTMLElement, looks: 1 | -1, readonly folk?: SeaFolk) {
    this.body = body;
    this.inner = inner;
    this.looks = looks;
  }

  go(...keys: Key[]): this {
    track(this.box, keys);
    return this;
  }

  /** Along a curve: `where` gives its pose for each share of the way. */
  along(from: number, ms: number, where: (share: number) => Pose, steps = 24): this {
    return this.go(...Array.from({ length: steps + 1 }, (_, step): Key => [from + (ms * step) / steps, where(step / steps)]));
  }

  /** Which way it faces at first (1 is our right), and when it turns round. One call for each actor. */
  face(first: 1 | -1, ...turns: number[]): this {
    const frames = [{ at: 0, way: first }];
    let way = first;
    for (const at of turns) {
      frames.push({ at, way });
      way = -way as 1 | -1;
      frames.push({ at: at + 260, way });
    }
    // One frame alone would only be where it starts from, and it would turn back at once.
    if (!turns.length) frames.push({ at: 1, way });
    const end = frames.at(-1)!.at;
    animate(this.inner, frames.map(({ at, way: now }) => ({ offset: at / end, transform: `scaleX(${now * this.looks})` })), 0, end);
    return this;
  }

  /** It walks: a crab rocks from side to side, the snail cat stretches. */
  walk(from: number, ms: number): this {
    const step = this.folk === 'snail' ? 1100 : 460;
    const frames = this.folk === 'snail'
      ? [{ transform: 'none' }, { transform: 'scale(1.04, 0.97)' }, { transform: 'none' }]
      : [{ transform: 'none' }, { transform: 'translateY(-5%) rotate(-4deg)' }, { transform: 'none' }, { transform: 'translateY(-5%) rotate(4deg)' }, { transform: 'none' }];
    return this.does(frames, from, step, Math.max(1, Math.round(ms / step)));
  }

  /** It swims: a slow rise and fall with a little pitch. */
  swim(beat = 900, ms = SEA_MS + 1600): this {
    return this.does([{ transform: 'translateY(-3%) rotate(-2deg)' }, { transform: 'translateY(3%) rotate(2deg)' }, { transform: 'translateY(-3%) rotate(-2deg)' }], 0, beat, Math.ceil(ms / beat), 'ease-in-out');
  }

  /** Breathes in place, so that nobody is a still picture. */
  breathe(beat = 2400): this {
    return this.does([{ transform: 'none' }, { transform: 'scale(1.02, 0.98)' }, { transform: 'none' }], 0, beat, Math.ceil((SEA_MS + 1600) / beat), 'ease-in-out');
  }

  /** Hops for joy, `times` times. */
  hop(at: number, times = 3, high = 14, beat = 420): this {
    return this.does([{ transform: 'none', easing: 'ease-out' }, { transform: `translateY(${-high}%)`, easing: 'ease-in' }, { transform: 'none' }], at, beat, times);
  }

  /** A fright: eyes wide and mouth open. */
  fright(from: number, to: number): this {
    if (this.folk) frighten(this.box, this.folk, from, to);
    return this;
  }

  /** Another face for a while. */
  mood(mood: Mood, from: number, to: number): this {
    showMood(this.box, mood, from, to);
    return this;
  }

  /** Eyes closed, on the quiet days: the sea folk and the hermit crab can. */
  shutEyes(from: number, to: number): this {
    return this.mood(this.folk ? CLOSED[this.folk] : 'hermit-closed', from, to);
  }

  /** Leans back to look up, and stays so until `to`. */
  lookUp(at: number, to: number, lean = 9): this {
    const span = Math.max(600, to - at);
    const tilt = `rotate(${lean}deg)`;
    return this.does([{ transform: 'none' }, { transform: tilt, offset: 260 / span }, { transform: tilt, offset: 1 - 260 / span }, { transform: 'none' }], at, span, 1, 'ease-in-out');
  }

  /** One movement of the body, nothing before it and nothing left after it, so that several can follow each other. */
  does(frames: Keyframe[], at: number, ms: number, times = 1, easing = 'linear'): this {
    animate(this.body, frames, at, ms, easing, times, 'none');
    return this;
  }

  /** Something on it, in its box: a light, a crown. */
  wear(html: string, front = true): this {
    this.inner.insertAdjacentHTML(front ? 'beforeend' : 'afterbegin', html);
    return this;
  }
}

export class Sea {
  readonly cues: (SoundCue | VoiceCue)[] = [];
  readonly width: number;
  /** The height that a story has, under the words. */
  readonly room: number;
  /** A good width for one of the sea folk on this page. */
  readonly unit: number;

  constructor(readonly scene: HTMLElement, readonly view: Size, readonly floor: number, readonly random: Random) {
    this.width = view.width;
    this.room = roomUnder(floor);
    this.unit = clamp(Math.min(view.width * 0.27, this.room * 0.44), 60, 230);
  }

  x = (share: number): number => this.width * share;
  y = (share: number): number => this.floor - this.room * share;
  /** A size that is `share` of the room, but on a narrow page no wider than `most` of it. */
  size = (share: number, wide = 1, most = 0.34): number => Math.min(this.room * share, (this.width * most) / wide);

  say(sound: SceneSound, ...times: number[]): void {
    for (const at of times) this.cues.push({ at, sound });
  }

  /** Any drawing as an actor. Later ones are in front; `z` lifts one over all the others (the props are on 4). */
  add(html: string, width: number, height: number, anchor: Anchor = 'middle', z = 5): Actor {
    const box = fixedBox('season-prop sea-prop sea-actor', 0, anchor === 'foot' ? -height / 2 : 0, width, height);
    box.style.transformOrigin = anchor === 'foot' ? '50% 100%' : '50% 50%';
    box.style.zIndex = String(z);
    const [body, inner] = [document.createElement('div'), document.createElement('div')];
    for (const part of [body, inner]) part.style.cssText = `position:relative;width:100%;height:100%;transform-origin:${anchor === 'foot' ? '50% 100%' : '50% 50%'}`;
    inner.innerHTML = html;
    body.append(inner);
    box.append(body);
    this.scene.append(box);
    return new Actor(box, width, height, body, inner, 1);
  }

  /** A painted picture, `height` tall. */
  art(name: SeaArt, height: number, anchor: Anchor = 'middle', style = '', z = 5): Actor {
    return this.add(seaArt(name, style), height * artWide(name), height, anchor, z);
  }

  /** One of the pictures of the fish that swim in every sea, 1 to 6. All face our right. */
  fish(kind: number, long: number, z = 5): Actor {
    const wide = [280 / 113, 281 / 152, 279 / 154, 274 / 156, 268 / 207, 268 / 171][(kind - 1) % 6]!;
    return this.add(`<img src="sprites/fish-${((kind - 1) % 6) + 1}.webp" alt="" draggable="false" style="display:block;width:100%;height:100%">`, long, long / wide, 'middle', z);
  }

  /** One of the three sea folk, placed by its foot, with a hat if it has one for the day. */
  folk(folk: SeaFolk, scale = 1, z = 6, hat = ''): Actor {
    const width = this.unit * SEA_FOLK[folk].width * scale;
    const { looks } = SEA_FOLK[folk];
    const { element, body, height } = seaFolkElement({ folk, width, facing: looks, hat: Boolean(hat) });
    if (hat) element.querySelector<HTMLElement>('.reef-hat')!.innerHTML = hat;
    element.style.top = `${-height}px`;
    element.style.transformOrigin = '50% 100%';
    element.style.zIndex = String(z);
    this.scene.append(element);
    return new Actor(element, width, height, body, body.querySelector<HTMLElement>('.reef-face')!, looks, folk);
  }

  /** What only stands there: rocks, corals. */
  stand(...props: SeaProp[]): HTMLElement[] {
    return standStill(this.scene, this.view, this.floor, this.room, props);
  }

  /** Ground that is not flat: `height` gives its height (a share of the room) for each share of the width. Sharp edges need more `steps`. */
  land(height: (share: number) => number, fill: string, edge: string, z = 4, steps = 60): void {
    const tall = this.room;
    const line = Array.from({ length: steps + 1 }, (_, step) => `${((step / steps) * this.width).toFixed(1)} ${(tall * (1 - height(step / steps))).toFixed(1)}`).join(' L');
    const box = fixedBox('season-prop sea-prop', this.width / 2, this.floor - tall / 2, this.width, tall);
    box.style.zIndex = String(z);
    box.innerHTML = `<svg viewBox="0 0 ${this.width.toFixed(1)} ${tall.toFixed(1)}" aria-hidden="true"><path d="M${line} L${this.width} ${tall} L0 ${tall} Z" fill="${fill}"/><path d="M${line}" fill="none" stroke="${edge}" stroke-width="4" stroke-linecap="round"/></svg>`;
    this.scene.append(box);
    animate(box, [{ opacity: 0 }, { opacity: 1 }], 0, 500);
  }

  /** Night or murk over all that is behind it. */
  dark(color = '3 14 34', strength = 0.62, z = 4): HTMLElement {
    const box = fixedBox('season-prop', this.width / 2, this.floor / 2, this.width + 4, this.floor + 4);
    box.style.cssText += `;background:rgb(${color} / ${strength});z-index:${z}`;
    this.scene.append(box);
    return box;
  }

  /** A round light. It is unseen until it is told to `go`. */
  light(size: number, color = '255 226 140', strength = 0.6, z = 5): Actor {
    return this.add(seaGlow(color, 'inset:0', strength), size, size, 'middle', z);
  }

  /** A ring that opens in the water from a point: a beat, a call, a touch. */
  ring(x: number, y: number, at: number, size: number, color = '210 240 255', ms = 1300): void {
    this.add(`<i style="position:absolute;inset:0;border-radius:50%;border:4px solid rgb(${color} / 0.95)"></i>`, size, size, 'middle', 4)
      .go([at - 1, { x, y, s: 0.05, o: 0 }], [at, { o: 0.9 }, 'ease-out'], [at + ms, { s: 1, o: 0 }]);
  }

  /** A puff of sand or bubbles where something lands or digs. */
  puff(x: number, y: number, at: number, size = this.unit * 0.3, color = '#e9dcb4', count = 9): void {
    for (let index = 0; index < count; index += 1) {
      const angle = lerp(-Math.PI * 0.95, -Math.PI * 0.05, (index + this.random()) / count);
      const far = size * lerp(0.6, 1.4, this.random());
      const wide = size * lerp(0.16, 0.42, this.random());
      this.add(`<i style="position:absolute;inset:0;border-radius:50%;background:${color}"></i>`, wide, wide, 'middle', 7)
        .go([at - 1, { x, y, s: 0.4, o: 0 }], [at, { o: 0.9 }, 'ease-out'], [at + 800, { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far, s: 1.3, o: 0 }]);
    }
  }

  /** Dirt on something, `size` wide, that is rubbed off with foam from `from` on. At the end the place shines. */
  grime(x: number, y: number, size: number, from: number, ms: number): void {
    const spots = [[-0.3, 0.05, 0.4], [0.02, -0.16, 0.46], [0.3, 0.06, 0.36], [0.02, 0.17, 0.34], [-0.14, -0.05, 0.3]] as const;
    for (const [index, [across, down, wide]] of spots.entries()) {
      const gone = from + (ms * (index + 0.8)) / (spots.length + 0.6);
      const place = { x: x + across * size, y: y + down * size };
      this.add('<i style="position:absolute;inset:0;border-radius:58% 42% 50% 50%;background:radial-gradient(#4a3720 45%,#4a3720aa 65%,#4a372000)"></i>', wide * size, wide * size * 0.72, 'middle', 8)
        .go([Math.max(1, from - 900), { ...place, o: 0 }], [Math.max(2, from - 500), { o: 0.9 }], [gone - 160, {}], [gone, { o: 0 }]);
      this.add('<i style="position:absolute;inset:0;border-radius:50%;background:rgb(255 255 255 / 0.85);box-shadow:0 0 0 1.5px rgb(130 190 220 / 0.6)"></i>', size * 0.2, size * 0.2, 'middle', 8)
        .go([gone - 260, { ...place, s: 0.2, o: 0 }], [gone - 120, { s: 1, o: 1 }, 'ease-out'], [gone + 240, { y: place.y - size * 0.3, s: 1.3, o: 0 }]);
    }
    for (const [across, down, wide, wait] of [[0.05, -0.1, 0.8, 0], [-0.32, 0.12, 0.4, 130]] as const) {
      this.add('<svg viewBox="0 0 40 40" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M20 0 C21.500 14 26 18.500 40 20 C26 21.500 21.500 26 20 40 C18.500 26 14 21.500 0 20 C14 18.500 18.500 14 20 0 Z" fill="#fffbe0" stroke="#ffe27a" stroke-width="1.500"/></svg>', wide * size, wide * size, 'middle', 9)
        .go([from + ms + wait, { x: x + across * size, y: y + down * size, s: 0.1, r: -30, o: 1 }, 'ease-out'], [from + ms + wait + 220, { s: 1, r: 0 }], [from + ms + wait + 480, { s: 0.1, r: 30 }], [from + ms + wait + 500, { o: 0 }]);
    }
  }

  /**
   * The cleaner shrimp cannot help it (owner, 2026-12-31): wherever it shows up it cleans what is near it. It rubs with quick small strokes
   * at `x`, `y`, and squeaks at a job well done. Without `loud` in a holiday of a faith.
   */
  scrub(shrimp: Actor, x: number, y: number, size: number, from: number, ms: number, loud = true): void {
    shrimp.does([{ transform: 'none' }, { transform: 'translateX(5%) rotate(5deg)' }, { transform: 'translateX(-3%) rotate(1deg)' }, { transform: 'none' }], from, 190, Math.max(1, Math.round(ms / 190)));
    this.grime(x, y, size, from, ms);
    if (loud) this.say('squeak', from + ms);
  }

  /** Takes the weed and coral of the sea floor away between two shares of the width: a road, a stage. */
  clear(from: number, to: number): void {
    for (const plant of this.scene.querySelectorAll<HTMLElement>('.reef-weed, .reef-coral')) {
      const middle = (parseFloat(plant.style.left) + parseFloat(plant.style.width) / 2) / this.width;
      if (middle > from && middle < to) plant.remove();
    }
  }

  /** Bubbles that rise from a mouth or a shell. */
  bubbles(x: number, y: number, at: number, count = 5, size = 9): void {
    for (let index = 0; index < count; index += 1) {
      const from = at + index * 130;
      const wide = size * lerp(0.6, 1.4, this.random());
      this.add('<i style="position:absolute;inset:0;border-radius:50%;border:1.5px solid rgb(255 255 255 / 0.85);background:rgb(255 255 255 / 0.2)"></i>', wide, wide, 'middle', 7)
        .go([from - 1, { x, y, o: 0 }], [from, { o: 1 }, 'ease-in'], [from + 1300, { x: x + (this.random() - 0.5) * 40, y: y - this.room * 0.3, o: 0 }]);
    }
  }
}

export interface StoryLook {
  /** None for a holiday of a faith: who knows it sees it, and nobody else is greeted with it (owner, 2026-12-23). */
  greeting?: string;
  line?: string;
  /** The class of the words' colors. */
  words?: string;
  /** When the words come. */
  wordsAt?: number;
  /** How long the story takes. */
  ms?: number;
}

/** The sea fills the page down to the win sheet, and `tell` plays the holiday's story in it. */
export function playSeaStory(ctx: CelebrationContext, look: StoryLook, tell: (sea: Sea) => void, random: Random = Math.random): void {
  const { greeting, line = '', words, wordsAt = 2000, ms = SEA_MS } = look;
  openScene(ctx, 'is-under-sea', ms, (scene, view, floor) => {
    seaOverView(scene, { width: view.width, height: floor - 2 }, ms + 1400, random, false);
    const sea = new Sea(scene, view, floor, random);
    tell(sea);
    if (greeting) showWords(scene, WORDS_Y, greeting, line, wordsAt, ms - 300, words);
    sea.say('splash', 0);
    sea.say('bubble', 700, 4300);
    return sea.cues.sort((a, b) => a.at - b.at);
  });
}
