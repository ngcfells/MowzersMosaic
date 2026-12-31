/** What If Cats and Dogs Had Opposable Thumbs Day: a paw with a thumb unscrews the tiles like lids; a cat opens the fridge, a dog throws its own ball, and they text, with thumbs. */
import { IN, OUT, SOFT, armOn, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catFace, catSitSvg, dogCoat, dogFace, sitShoulder, type FaceCoat, type Spot } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';

/** An arm from below, its paw closed round something with a thumb: 60 wide and `long`. */
const thumb = (long: number): string => {
  const { fur, line, mark } = catCoat(0);
  return svg(`0 0 60 ${long}`, `<path d="M17 ${long} V44 C8 34 8 10 18 8 C20 2 28 2 30 7 C34 2 42 4 42 11 C48 12 48 22 46 32 C45 38 44 42 43 46 V${long} Z" fill="${fur}" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 9 V20 M30 8 V20 M42 12 V22" stroke="${line}" stroke-width="2" stroke-linecap="round"/><path d="${range(6, (index) => `M18.5 ${74 + index * 34} h8 M41.5 ${74 + index * 34} h-8`).join(' ')}" stroke="${mark}" stroke-width="5" stroke-linecap="round"/><path d="M17 40 C4 38 -2 26 2 18 C6 13 12 17 13 23 C14 28 18 30 22 30" fill="${fur}" stroke="${line}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`);
};
type HandDoes = 'open' | 'holds' | 'up';
/**
 * A paw that is a hand, about 13 wide, its wrist at `at`, three fingers up and the thumb on our left (`flip`: on our right).
 * It is open and shows its pads, `holds` a thing between the thumb and the fingers, or has its thumb `up` (owner, 2026-12-31).
 */
const hand = (coat: FaceCoat, does: HandDoes, at: Spot, turn = 0, flip = false, thing = ''): string => {
  const skin = coat.muzzle ?? coat.fur;
  const edge = `stroke="${coat.line}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`;
  const pad = 'fill="#e58f9c"';
  const palm = `<path d="M-4 1.4 C-6 -1.6 -6 -5 -5.6 -8 V-12 C-5.6 -15 -1.8 -15 -1.8 -12 V-9.6 V-13.4 C-1.8 -16.4 2 -16.4 2 -13.4 V-9.6 V-12 C2 -15 5.8 -15 5.8 -12 V-6 C6 -3 5.4 -0.6 4 1.4 Z" fill="${skin}" ${edge}/>`;
  const drawn = does === 'up'
    ? `<path d="M-4.6 -6 C-6.2 -10.4 -5.4 -14.5 -4.2 -18 C-3 -21 1.2 -20 0.8 -16.4 C0.6 -13.8 0.6 -11.6 1.6 -9.6 Z" fill="${skin}" ${edge}/><path d="M-5 -6 C-4.6 -10.2 -1 -10.4 2 -10.4 H4.4 C7.6 -10.4 7.6 -7 6 -6.8 C8 -6.4 8 -3.6 6.2 -3.4 C7.8 -2.8 7.4 0.2 5.4 0.4 C5 2 3.6 2.4 2 2.4 H-3 C-5.4 0.4 -5.6 -3 -5 -6 Z" fill="${skin}" ${edge}/><path d="M6 -6.8 H1.4 M6.2 -3.4 H1.4 M5.4 0.4 H1.8" fill="none" ${edge}/>`
    : does === 'open'
      ? `${palm}<path d="M-4.4 -0.4 C-8.4 -1 -12 -4.2 -11.8 -7.8 C-11.6 -10.6 -8.2 -10.6 -7.8 -8 C-7.4 -6.2 -6.6 -5.6 -5.4 -5.4" fill="${skin}" ${edge}/><ellipse cx="0.2" cy="-4.2" rx="3.2" ry="2.5" ${pad}/><g ${pad}><circle cx="-3.7" cy="-11.6" r="1.1"/><circle cx="0.1" cy="-13" r="1.1"/><circle cx="3.9" cy="-11.6" r="1.1"/><circle cx="-9.8" cy="-7.8" r="1.1"/></g>`
      : `${palm}${thing}<g class="thumb"><path d="M-4.6 0.4 C-9 -1 -9.4 -6.4 -6.2 -8.4 C-3.6 -9.8 0.4 -8.8 0.6 -6.6 C0.7 -4.4 -1.8 -4.2 -3.4 -4.4 C-4 -3.2 -3 -1.4 -1.4 -0.2 Z" fill="${skin}" ${edge}/><path d="M-1.6 -7.7 q1.3 0.3 1.2 1.5" fill="none" stroke="#e58f9c" stroke-width="1.1" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${at[0]} ${at[1]}) rotate(${turn}) scale(${flip ? -1 : 1} 1)">${drawn}</g>`;
};
/** What the raised arm does, one after the other: each is a whole arm with its hand, and one of them is there at a time. */
interface ArmState { name: string; does: HandDoes; at: Spot; turn: number; thing?: string }
/** A cat or a dog that sits, with one front leg on the ground. The other is an arm with a hand, so that it has four limbs and no more. */
const sitter = (coat: FaceCoat, dog: boolean, side: 1 | -1, arms: readonly ArmState[]): string => {
  const body = catSitSvg(coat, 'happy', 'up', { front: side < 0 ? 'right' : 'left', tail: !dog });
  const tail = `<g class="wag"><path d="M39 57 C47 56 51 48 48 40" fill="none" stroke="${coat.line}" stroke-width="6.4" stroke-linecap="round"/><path d="M39 57 C47 56 51 48 48 40" fill="none" stroke="${coat.fur}" stroke-width="4" stroke-linecap="round"/></g>`;
  const whole = dog ? body.replace(catFace(25, 20, 13, coat, 'happy'), dogFace(25, 20, 13, coat)).replace('<path', `${tail}<path`) : body;
  return whole.replace(/<\/svg>$/, `${arms.map(({ name, does, at, turn, thing }) => `<g class="${name}"><g class="moves">${catArm(coat, sitShoulder(side), at, { only: 'limb' })}${hand(coat, does, at, turn, side > 0, thing)}</g></g>`).join('')}</svg>`);
};
/** Shows each of the arms from its moment on, until the next one's. What turns is the `moves` inside it: two tracks on one element undo each other. */
const armsAt = (box: HTMLElement, moments: readonly [at: number, name: string][]): void => {
  for (const name of new Set(moments.map(([, each]) => each))) {
    const keys: Key[] = [[0, { o: 0 }]];
    for (const [at, each] of moments) keys.push([Math.max(1, at), {}], [Math.max(1, at) + 1, { o: each === name ? 1 : 0 }]);
    track(box.querySelector<SVGElement>(`.${name}`)!, keys);
  }
};
const FISH = '<path d="M4 15 C14 2 36 2 44 14 L57 4 V26 L44 16 C36 28 14 28 4 15 Z" fill="#7ab4d4" stroke="#24506b" stroke-width="2.4" stroke-linejoin="round"/><circle cx="14" cy="13" r="2" fill="#17120f"/>';
const BALL = '<circle cx="15" cy="15" r="13" fill="#d4e84a" stroke="#6b7a14" stroke-width="2"/><path d="M5 7 C12 12 12 20 6 25 M25 6 C18 12 18 19 25 24" fill="none" stroke="#ffffff" stroke-width="2.4"/>';
/** A phone in the hand, seen from the front: the fingers come round its far side, and the thumb writes. */
const phoneIn = ({ fur, muzzle, line }: FaceCoat): string => `<g><rect x="-6" y="-19" width="11.5" height="19" rx="2" fill="#24304a" stroke="#101626" stroke-width="1"/><rect x="-4.8" y="-17.2" width="9.1" height="14.2" rx="0.8" fill="#9fe0ff"/><path d="M-3.4 -15 h4.4 M-0.8 -12.4 h3.8" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/><g fill="${muzzle ?? fur}" stroke="${line}" stroke-width="1.2"><rect x="3.4" y="-12.2" width="4" height="3.2" rx="1.6"/><rect x="3.6" y="-8.8" width="4" height="3.2" rx="1.6"/><rect x="3.4" y="-5.4" width="4" height="3.2" rx="1.6"/></g></g>`;
const bubble = (inner: string, right: boolean): string => svg('0 0 100 56', `<path d="M12 3 H88 Q97 3 97 12 V34 Q97 43 88 43 H${right ? 84 : 34} L${right ? 90 : 10} 54 L${right ? 66 : 16} 43 H12 Q3 43 3 34 V12 Q3 3 12 3 Z" fill="${right ? '#5c9af0' : '#ffffff'}" stroke="#24304a" stroke-width="2.6" stroke-linejoin="round"/>${inner}`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, bottom } = b.box;
    const lids = ['#e0553a', '#f0b03a', '#4c9ad4', '#5cae5c'];
    // Four rounds: whatever is due turns with the paw that turns.
    const turns = [900, 1750, 2500, 3150, 3700];
    const spots = [[0.3, 0.3], [0.7, 0.46], [0.32, 0.64], [0.72, 0.78], [0.5, 0.12]].map(([x, y]) => ({ x: b.box.left + x! * width, y: b.box.top + y! * b.box.height }));
    const quick = (index: number) => 1 - index * 0.1;
    for (const tile of b.tiles) {
      const spot = spots.reduce((one, two, index) => (Math.hypot(two.x - tile.x, two.y - tile.y) < Math.hypot(spots[one]!.x - tile.x, spots[one]!.y - tile.y) ? index : one), 0);
      const own = turns[spot]!;
      const far = Math.hypot(spots[spot]!.x - tile.x, spots[spot]!.y - tile.y) / width;
      const pop = 150 + b.random() * 450;
      const lid = cover(tile, `inset:3%;border-radius:50%;background:${lids[(tile.row + tile.col * 3) % 4]};box-shadow:inset 0 0 0 ${(b.size * 0.08).toFixed(1)}px #ffffff66, 0 0 0 1.5px #3a2a24`, '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M9 15 H21" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></svg>');
      track(lid, [[pop, { s: 0 }, OUT], [pop + 260, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[pop + 40, { o: 1 }], [pop + 240, { o: 0 }]]);
      const step = 190 * quick(spot);
      const late = far * 260;
      track(tile.el, [[own + late, { r: 0 }, SOFT], [own + late + step, { r: -110 }], [own + late + step * 1.3, {}, SOFT], [own + late + step * 2.3, { r: -220, s: 1.08 }], [own + late + step * 2.6, {}, IN], [own + late + step * 2.6 + 520, { x: spots[spot]!.x - tile.x, y: b.view.height - tile.y + 60, r: -420, s: 0.6 }]]);
    }
    // As thick as every arm from off the page: the fur is 26 of its 60 wide.
    const thick = (armOn(b) * 60) / 26;
    const long = b.view.height * 1.2;
    const arm = b.prop(thumb(Math.round((long / thick) * 60)), b.mid.x, bottom + long / 2, thick, long);
    arm.style.zIndex = '6';
    arm.style.transformOrigin = `50% ${thick * 0.35}px`;
    const place = ({ x, y }: { x: number; y: number }) => ({ x: x - b.mid.x, y: y - bottom - thick * 0.35 });
    track(arm, [[550, { y: 0, x: place(spots[0]!).x }, OUT], ...spots.flatMap((spot, index): Key[] => {
      const at = turns[index]!;
      const step = 190 * quick(index);
      return [[at - 60, { ...place(spot), r: 14, s: 1 }], [at, { s: 0.92 }, SOFT], [at + step, { r: -22 }], [at + step * 1.3, { r: 14 }, SOFT], [at + step * 2.3, { r: -22 }], [at + step * 2.6, { r: 0, s: 1 }, SOFT]];
    }), [4900, { x: 0, y: b.view.height * 0.3 }]]);
    for (const at of turns) {
      b.say('squeak', at + 60, at + 330);
      b.say('pop', at + 520);
    }
    b.say('rattle', 4300);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#cfe9e3, #f3f0d9)');
    const [w, h] = [p.width, p.room];
    p.prop('', w / 2, w, h * 0.15).style.background = 'repeating-linear-gradient(90deg, #d9b58a 0 40px, #cfa878 40px 80px)';
    const foot = p.floor - h * 0.08;
    const phone = w < h * 1.2;
    const tall = Math.min(h * (phone ? 0.4 : 0.56), w * 0.9);
    const fridgeW = tall * 0.5;
    // Left: a fridge, and somebody who can.
    const fx = phone ? w * 0.23 : w * 0.25;
    p.prop(svg('0 0 60 120', '<path d="M4 2 H56 V116 H4 Z" fill="#dfeaf0" stroke="#3a4a58" stroke-width="2.6"/><path d="M8 8 H52 V110 H8 Z" fill="#fffbe6"/><path d="M8 34 H52 M8 60 H52 M8 86 H52" stroke="#a9bcc8" stroke-width="2.4"/><path d="M12 33 l4 -12 h10 l4 12 Z" fill="#f0c04a" stroke="#8a6414" stroke-width="1.4"/><path d="M36 33 v-13 h4 v-5 h5 v5 h4 v13 Z" fill="#ffffff" stroke="#5c7080" stroke-width="1.4"/><path d="M14 85 v-14 h14 v14 Z M34 85 v-10 h14 v10 Z" fill="#e0705c" stroke="#7a2418" stroke-width="1.4"/><path d="M10 116 v3 M50 116 v3" stroke="#3a4a58" stroke-width="5"/>'), fx, fridgeW, tall, foot - (phone ? h * 0 : 0));
    // The fish lies on its shelf behind the door, until it is taken.
    const shelf = { wide: fridgeW * 0.5, foot: foot - tall * 0.5 };
    const fish = p.prop(svg('0 0 60 30', FISH), fx - fridgeW * 0.04, shelf.wide, shelf.wide / 2, shelf.foot);
    const door = p.prop(svg('0 0 60 120', '<path d="M4 2 H56 V116 H4 Z" fill="#8fd0c4" stroke="#24504a" stroke-width="2.6"/><path d="M4 40 H56" stroke="#24504a" stroke-width="2.4"/><path d="M48 22 V34 M48 48 V66" stroke="#24504a" stroke-width="4.6" stroke-linecap="round"/><path d="M14 14 l6 6 M20 14 l-6 6" stroke="#fff" stroke-width="2.4"/>'), fx, fridgeW, tall, foot);
    door.style.transformOrigin = '7% 50%';
    track(door, [[1420, { ry: 0 }, SOFT], [1760, { ry: -24 }], [2250, { ry: -105 }]]);
    const catTall = tall * 0.62;
    const unit = catTall / 64;
    const catFoot = foot + h * 0.03;
    const catX = fx + fridgeW * (phone ? 0.72 : 0.8);
    /** A place on the page, in the cat's own measure. */
    const onCat = (x: number, y: number): Spot => [25 + (x - catX) / unit, 64 - (catFoot - y) / unit];
    // By the big handle: the thumb this side of it, the fingers behind it.
    const [hx, hy] = onCat(fx + fridgeW * 0.3, foot - tall * 0.52);
    const ginger = catCoat(0);
    const cat = p.prop(sitter(ginger, false, -1, [
      { name: 'grips', does: 'holds', at: [hx + 6, hy + 5], turn: -62 },
      { name: 'waits', does: 'open', at: [5.5, 28], turn: -14 },
      { name: 'eats', does: 'holds', at: [5.5, 28], turn: -14, thing: `<g class="snack"><g transform="translate(0.5 -9) rotate(68) scale(0.42) translate(-30 -15)">${FISH}</g></g>` },
      { name: 'writes', does: 'holds', at: [5, 36], turn: -8, thing: phoneIn(ginger) },
      { name: 'likes', does: 'up', at: [4.5, 29], turn: -8 },
    ]), catX, catTall * SITTING, catTall, catFoot);
    armsAt(cat, [[0, 'waits'], [1250, 'grips'], [1760, 'waits'], [2800, 'eats'], [3700, 'waits'], [4900, 'writes'], [7550, 'likes']]);
    track(cat, [[300, { x: w * 0.4 - catX - w * 0.8 }, OUT], [900, { x: 0 }], [1400, {}, SOFT], [1750, { r: 5 }, SOFT], [2050, { r: 0 }], [3250, {}, SOFT], [3400, { r: -4 }, SOFT], [3700, { r: 0 }], [7550, {}, SOFT], ...range(6, (beat): Key => [7700 + beat * 180, { y: beat % 2 ? 0 : -catTall * 0.05 }, SOFT])]);
    // Up to the mouth with it.
    track(cat.querySelector<SVGElement>('.snack')!, [[3150, {}, SOFT], [3400, { x: 9, y: 2, r: 12 }, IN], [3620, { x: 17, y: 5, s: 0.1 }]]);
    const [gx, gy] = [catX + (5.5 - 25) * unit - unit * 2, catFoot - (64 - 28) * unit - unit * 9];
    const lift = gy - (shelf.foot - shelf.wide / 4);
    const over = gx - fx + fridgeW * 0.04;
    track(fish, [[2350, {}, OUT], [2570, { x: over * 0.5, y: lift - h * 0.05, r: 20 }, IN], [2800, { x: over, y: lift, r: 54, s: (25.2 * unit) / shelf.wide }], [2801, { o: 0 }]]);
    // Right: a dog, which sits up too, and a ball, and nobody else needed.
    const brown = dogCoat(0);
    const dogX = w * (phone ? 0.74 : 0.72);
    const dogFoot = catFoot;
    const inHand: Spot = [45, 27];
    const dog = p.prop(sitter(brown, true, 1, [
      { name: 'ready', does: 'holds', at: inHand, turn: 16, thing: `<g transform="translate(0 -10) scale(0.46) translate(-15 -15)">${BALL}</g>` },
      { name: 'free', does: 'open', at: inHand, turn: 16 },
      { name: 'writes', does: 'holds', at: [45, 36], turn: 8, thing: phoneIn(brown) },
      { name: 'likes', does: 'up', at: [45.5, 29], turn: 8 },
    ]), dogX, catTall * SITTING, catTall, dogFoot);
    const throws = [2300, 3700];
    const back = 780;
    armsAt(dog, [[0, 'ready'], ...throws.flatMap((at): [number, string][] => [[at, 'free'], [at + back, 'ready']]), [4620, 'free'], [4900, 'writes'], [7550, 'likes']]);
    track(dog, [[400, { x: w * 0.6 }, OUT], [1000, { x: 0 }], [7550, {}, SOFT], ...range(6, (beat): Key => [7750 + beat * 180, { y: beat % 2 ? 0 : -catTall * 0.05 }, SOFT])]);
    // It draws its arm back, and throws.
    for (const name of ['ready', 'free']) {
      const arm = dog.querySelector<SVGElement>(`.${name} .moves`)!;
      arm.style.transformOrigin = '33.6px 34.6px';
      track(arm, throws.flatMap((at): Key[] => [[at - 380, { r: 0 }, SOFT], [at - 140, { r: -34 }, IN], [at, { r: 6 }, OUT], [at + 120, { r: 26 }, SOFT], [at + 520, { r: 0 }], [at + back, { r: 0 }, OUT], [at + back + 80, { r: 9 }, SOFT], [at + back + 220, { r: 0 }]]));
    }
    const wag = dog.querySelector<SVGElement>('.wag')!;
    wag.style.transformOrigin = '39px 57px';
    track(wag, range(56, (beat): Key => [1000 + beat * 150, { r: beat % 2 ? 9 : -7 }, SOFT]));
    const ballSize = 13.8 * unit;
    const ballAt = { x: dogX + (45 - 25 + Math.sin(0.28) * 10) * unit, y: dogFoot - (64 - 27 + Math.cos(0.28) * 10) * unit };
    const ball = p.prop(svg('0 0 30 30', BALL), ballAt.x, ballSize, ballSize, ballAt.y + ballSize / 2);
    const wall = w - ballSize * 0.5 - ballAt.x;
    const floorAt = catFoot - ballSize / 2 - ballAt.y;
    track(ball, [[1, { o: 0 }], ...throws.flatMap((at): Key[] => [[at, { x: 0, y: 0, r: 0 }], [at + 1, { o: 1 }, OUT], [at + 200, { x: wall * 0.55, y: -h * 0.16, r: 200 }, IN], [at + 380, { x: wall, y: -h * 0.1, r: 400 }, OUT], [at + 580, { x: wall * 0.5, y: -h * 0.17, r: 200 }, IN], [at + back, { x: 0, y: 0, r: 0 }], [at + back + 1, { o: 0 }]]), [4620, {}], [4621, { o: 1 }, IN], [4840, { y: floorAt, x: unit * 3 }, OUT], [4980, { y: floorAt - h * 0.05, x: unit * 7 }, IN], [5120, { y: floorAt, x: unit * 10, r: 120 }]]);
    p.say('pop', ...throws);
    p.say('hop', ...throws.map((at) => at + 380), 4840);
    p.say('thud', ...throws.map((at) => at + back));
    // And both of them have a phone, and write on it with a thumb.
    for (const [box, late] of [[cat, 0], [dog, 700]] as const) {
      const writes = box.querySelector<SVGElement>('.writes .thumb')!;
      track(writes, range(22, (beat): Key => [5000 + late * 0.5 + beat * 90, { x: beat % 4 === 1 ? 2.4 : beat % 4 === 3 ? 0.6 : 0, y: beat % 4 === 3 ? -3.4 : beat % 2 ? -1 : 0.8 }, SOFT]));
      const likes = box.querySelector<SVGElement>('.likes .moves')!;
      likes.style.transformOrigin = box === cat ? '16.4px 34.6px' : '33.6px 34.6px';
      track(likes, [[7551, { r: box === cat ? -30 : 30 }, OUT], [7800, { r: 0 }], ...range(4, (beat): Key => [8000 + beat * 200, { r: beat % 2 ? 0 : box === cat ? 7 : -7 }, SOFT])]);
    }
    const talk: readonly [number, boolean, string][] = [
      [5500, false, '<path d="M22 24 C32 12 50 12 58 23 L70 14 V34 L58 25 C50 35 32 35 22 24 Z" fill="#7ab4d4" stroke="#24506b" stroke-width="2.4" stroke-linejoin="round"/><circle cx="33" cy="21" r="2" fill="#17120f"/><path d="M80 14 V25 M80 32 v1" stroke="#24304a" stroke-width="4" stroke-linecap="round"/>'],
      [6300, true, '<circle cx="36" cy="23" r="13" fill="#d4e84a" stroke="#6b7a14" stroke-width="2.4"/><path d="M27 14 C33 19 33 28 28 33 M46 14 C40 19 40 28 45 32" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M62 14 V25 M62 32 v1 M74 14 V25 M74 32 v1" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>'],
      [7200, false, '<path d="M30 34 V20 H38 C38 14 40 9 44 9 C49 9 48 15 47 19 H58 C63 19 63 24 60 25 C63 27 61 31 58 31 C59 34 57 36 54 36 H38 Z M22 20 H29 V36 H22 Z" fill="#f0b03a" stroke="#7a5414" stroke-width="2.4" stroke-linejoin="round"/>'],
    ];
    const says = Math.min(w * 0.28, h * 0.34);
    for (const [index, [at, right, inner]] of talk.entries()) {
      const one = p.prop(bubble(inner, right), right ? dogX : catX, says, says * 0.56, foot - catTall * 1.03);
      one.style.transformOrigin = right ? '80% 100%' : '15% 100%';
      track(one, [[at, { s: 0 }, OUT], [at + 200, { s: 1.08 }, SOFT], [at + 300, { s: 1 }], ...(index === 0 ? [[7000, {}, SOFT], [7150, { o: 0 }]] as Key[] : [])]);
      p.say('pop', at);
      p.say('rattle', at - 350);
    }
    p.say('servo', 1550);
    p.voice('meow3', 2200);
    p.say('chomp', 3600);
  }],
  show: { shapes: ['paw', 'fish', 'bone'], colors: ['#f0b03a', '#5c9af0', '#d4e84a', '#8fd0c4'] },
};
export default day;
