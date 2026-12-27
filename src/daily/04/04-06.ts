/** Siamese Cat Day: a cat talks and talks, and the tiles back away from it and out of the door; a pale kitten steps into the cool evening, and its ears, paws and tail go dark like dusk. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const DARK = '#4a3228';
const EYES = '<ellipse cx="20.600" cy="19.400" rx="2.300" ry="2.700" fill="#6ec4f4"/><ellipse cx="29.400" cy="19.400" rx="2.300" ry="2.700" fill="#6ec4f4"/><ellipse cx="20.600" cy="19.400" rx="0.900" ry="2.200" fill="#17120f"/><ellipse cx="29.400" cy="19.400" rx="0.900" ry="2.200" fill="#17120f"/><path d="M23.700 22.900 H26.300 L25 24.400 Z" fill="#2c1a14"/>';
/** The points: ears, mask, feet and the tail, over a cream cat that sits. */
const POINTS = `<path d="M43 59 C50 57 50 46 44 42" fill="none" stroke="${DARK}" stroke-width="4.600" stroke-linecap="round"/><path d="M13 17.400 L14.900 3.800 L22.700 9.300 Z M37 17.400 L35.100 3.800 L27.300 9.300 Z" fill="${DARK}" stroke="${DARK}" stroke-width="1.400" stroke-linejoin="round"/><path d="M15.700 13 L16.300 7.200 L19.800 10 Z M34.300 13 L33.700 7.200 L30.200 10 Z" fill="#8a5a50"/><path d="M25 12 C31 12 34.500 16 34 21 C33.500 27 29.500 30.500 25 30.500 C20.500 30.500 16.500 27 16 21 C15.500 16 19 12 25 12 Z" fill="${DARK}" opacity="0.9"/><g fill="${DARK}"><ellipse cx="11.600" cy="61" rx="4.600" ry="2.700"/><ellipse cx="38.400" cy="61" rx="4.600" ry="2.700"/><path d="M17 52 C16.500 58 16 62 20.500 62 C25 62 24.500 58 24 52 Z M26 52 C25.500 58 25 62 29.500 62 C34 62 33.500 58 33 52 Z"/></g>${EYES}`;
const siamese = (mouth = '') => catSitSvg(4, 'calm').replace(/<\/svg>$/, `${POINTS}${mouth}</svg>`);
const TALK = '<ellipse cx="25" cy="27" rx="2.800" ry="2.600" fill="#c04a54" stroke="#1c100c" stroke-width="0.800"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height, right, bottom } = b.box;
    const tall = Math.min(height * 0.42, width * 0.42);
    const words = [900, 1450, 1900, 2300, 2650, 2950, 3250];
    // A door in the right side. Who can, goes.
    const door = Math.min(height * 0.5, 260);
    const doorX = right - door * 0.2;
    const way = b.prop('<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true"><path d="M3 100 V6 H57 V100 Z" fill="#fff2b8" stroke="#6b4014" stroke-width="5"/></svg>', doorX, bottom - door / 2, door * 0.55, door, true);
    const leaf = b.prop('<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true"><path d="M3 100 V6 H57 V100 Z" fill="#b5784a" stroke="#6b4014" stroke-width="3"/><path d="M12 16 H48 V44 H12 Z M12 54 H48 V90 H12 Z" fill="none" stroke="#6b4014" stroke-width="2"/><circle cx="10" cy="52" r="3.400" fill="#ffd45c"/></svg>', doorX, bottom - door / 2, door * 0.55, door);
    leaf.style.transformOrigin = '100% 50%';
    leaf.style.zIndex = '4';
    way.style.zIndex = '3';
    track(way, [[2200, { o: 0 }], [2240, { o: 1 }], [5000, {}], [5300, { o: 0 }]]);
    track(leaf, [[2200, { ry: 0, o: 0 }], [2240, { o: 1 }, SOFT], [2700, { ry: 105 }], [4600, {}, IN], [4950, { ry: 0 }], [5100, {}], [5300, { o: 0 }]]);
    const mouthAt = { x: left + tall * 0.4, y: top + tall * 0.5 };
    const farthest = Math.hypot(width, height);
    const last = 3300;
    for (const tile of b.tiles) {
      const [dx, dy] = [tile.x - mouthAt.x, tile.y - mouthAt.y];
      const far = Math.max(1, Math.hypot(dx, dy));
      // With every word they are a little farther off, and closer together.
      const limit = { x: right - b.size * 0.4, y: bottom - b.size * 0.4 };
      const keys: Key[] = [[words[0]!, { x: 0, y: 0 }]];
      for (const [index, at] of words.entries()) {
        const part = (index + 1) / words.length;
        const push = part * 0.62;
        const heard = at + (far / farthest) * 260;
        keys.push([heard, {}, OUT], [heard + 130, { x: (limit.x - tile.x) * push + (b.random() - 0.5) * 3, y: (limit.y - tile.y) * push * 0.72, r: (b.random() - 0.5) * 16 * part, s: 1 - part * 0.2 }]);
      }
      const go = last + 260 + (far / farthest) * -200 + (1 - tile.x / right) * 900 + b.random() * 150;
      const start = Math.max(go, keys.at(-1)![0] + 20);
      track(tile.el, [...keys, [start, {}, IN], [start + 330, { x: doorX - tile.x, y: bottom - door * 0.32 - tile.y, s: 0.4, r: 20 }], [start + 420, { o: 0 }]]);
    }
    const cat = b.prop(siamese(), left + tall * 0.4, top + tall * 0.5, tall * 0.78, tall);
    const talks = b.prop(siamese(TALK), left + tall * 0.4, top + tall * 0.5, tall * 0.78, tall);
    for (const one of [cat, talks]) { one.style.zIndex = '4'; one.style.transformOrigin = '50% 100%'; }
    const on: Key[] = [[0, { o: 0 }]];
    const off: Key[] = [[300, { y: -tall * 1.6, o: 1 }, OUT], [650, { y: 0 }]];
    const more = [...words, 3600, 3900, 4200];
    for (const at of more) {
      off.push([at - 1, { o: 1 }], [at, { o: 0 }], [at + 200, { o: 0 }], [at + 201, { o: 1 }]);
      on.push([at - 1, { o: 0 }], [at, { o: 1, s: 1.04, r: 3 }], [at + 200, { s: 1, r: 0 }], [at + 201, { o: 0 }]);
    }
    // Then nobody is left. One more word, to the door.
    track(cat, [...off, [4900, {}, IN], [5350, { y: -tall * 1.8 }]]);
    track(talks, on);
    for (const at of words) {
      const wave = b.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#6ec4f4" stroke-linecap="round"><path d="M50 8 A42 42 0 0 1 92 50 M50 22 A28 28 0 0 1 78 50" stroke-width="5" transform="rotate(45 50 50)"/></g></svg>', mouthAt.x, mouthAt.y, tall);
      wave.style.zIndex = '4';
      track(wave, [[at, { s: 0.3, o: 0 }], [at + 20, { o: 0.95 }, OUT], [at + 480, { s: 3, o: 0 }]]);
    }
    for (const [index, at] of more.entries()) b.voice(index % 3 === 2 ? 'meow5' : index % 2 ? 'meow3' : 'meow4', at, 1.15 + (index % 4) * 0.08, 0.42);
    b.say('scuttle', 3300, 3800);
    b.say('stomp', 4920);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f0a878, #f8d8a8 60%, #d8c890)');
    p.sky('linear-gradient(#5a4a80, #c87a88 70%, #7a6a70)', 2400, 1800);
    p.sky('linear-gradient(#131a40, #2f3f70 65%, #37506a)', 5000, 2000);
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    const moon = p.prop(svg('0 0 60 60', '<circle cx="30" cy="30" r="26" fill="#fff6d0"/><g fill="#e8dcae"><circle cx="22" cy="24" r="5"/><circle cx="38" cy="36" r="6"/><circle cx="36" cy="18" r="3"/></g>'), w * (phone ? 0.76 : 0.6), h * 0.13, h * 0.13, p.floor - h * 0.7);
    track(moon, [[4800, { y: h * 0.4, o: 0 }], [5000, { o: 1 }, OUT], [8200, { y: 0 }]]);
    for (const index of range(16, (one) => one)) {
      const star = p.prop('', w * (0.3 + 0.68 * ((index * 0.618) % 1)), 3, 3, p.floor - h * (0.62 + 0.34 * ((index * 0.37) % 1)));
      star.style.cssText += ';background:#fff;border-radius:50%';
      track(star, [[5700 + index * 90, { o: 0 }], [6000 + index * 90, { o: 0.9 }]]);
    }
    // A garden wall, and the house with its warm door.
    const lawn = p.prop('', w / 2, w, h * 0.2);
    lawn.style.background = 'linear-gradient(#7a9a5c, #4d7040)';
    const wallTop = h * 0.36;
    const wall = p.prop('', w * 0.68, w * 0.7, wallTop - h * 0.16, p.floor - h * 0.17);
    wall.style.cssText += ';background:repeating-linear-gradient(90deg, #0002 0 2px, transparent 2px 34px), repeating-linear-gradient(#0002 0 2px, #b0786066 2px 15px), #a87260;border-top:6px solid #d0a088;box-sizing:border-box';
    // It gets dark on the garden, not on the lit door.
    const night = p.prop('', w / 2, w, wallTop + 2);
    night.style.background = '#18204a88';
    track(night, [[5000, { o: 0 }], [7000, { o: 1 }]]);
    const houseWide = Math.max(Math.min(w * 0.36, h * 0.6), h * 0.36);
    p.prop('', houseWide * 0.4, houseWide * 0.84, h * 0.82, p.floor - h * 0.07).style.background = 'linear-gradient(90deg, #d8b890, #c09a70)';
    const doorTall = h * 0.5;
    const glow = p.prop('<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true"><path d="M3 100 V6 H57 V100 Z" fill="#ffdf8a" stroke="#6b4014" stroke-width="4"/><path d="M36 60 h16 v26 h-16 Z" fill="#8a4a30"/><path d="M39 86 C36 76 42 74 42 66 C48 70 52 78 49 86 Z" fill="#ff8a3c"/></svg>', houseWide * 0.46, doorTall * 0.52, doorTall, p.floor - h * 0.07);
    glow.style.filter = 'drop-shadow(0 0 16px #ffc860)';
    const size = Math.min(h * 0.34, w * 0.34);
    const x0 = houseWide * 0.46;
    const x1 = w * (phone ? 0.6 : 0.5);
    const foot = p.floor - h * 0.05;
    const pale = p.prop(catSitSvg(4, 'calm').replace(/<\/svg>$/, `${EYES}</svg>`), x0, size * 0.78, size, foot);
    // One point after another gets cold: the ears first, then the feet, the tail and the face.
    const cold = p.prop(siamese(), x0, size * 0.78, size, foot);
    const steps = (start: number, from: number, to: number, count: number): Key[] => range(count, (one): Key => [start + (one + 1) * 170, { x: from + ((to - from) * (one + 1)) / count, y: one % 2 ? 0 : -h * 0.022 }]);
    const way = x1 - x0;
    const walk: Key[] = [[500, { x: 0 }], [900, {}], ...steps(900, 0, way * 0.45, 5), [2500, {}], ...steps(2500, way * 0.45, way, 6), [3700, {}]];
    const shiver: Key[] = range(12, (one): Key => [3900 + one * 60, { r: one % 2 ? 1.8 : -1.8 }]);
    const looks: Key[] = [[4700, { r: 0 }], [6900, {}, SOFT], [7150, { r: -9 }, SOFT], [7600, { r: 9 }, SOFT], [8000, { r: 0 }]];
    track(pale, [...walk, ...shiver, ...looks]);
    track(cold, [...walk, ...shiver, ...looks]);
    cold.animate([{ clipPath: 'inset(-10% -20% 100% -20%)' }, { clipPath: 'inset(-10% -20% 62% -20%)', offset: 0.35 }, { clipPath: 'inset(-10% -20% 60% -20%)', offset: 0.55 }, { clipPath: 'inset(-10% -20% -5% -20%)' }], { delay: 4400, duration: 2200, fill: 'both', easing: 'ease-in-out' });
    // On the wall they have been waiting to say so.
    const count = phone ? 2 : 4;
    const small = size * 0.62;
    for (const index of range(count, (one) => one)) {
      const x = w * (phone ? 0.66 + index * 0.2 : 0.56 + index * 0.11);
      const at = 7500 + index * 170;
      const top = p.floor - wallTop + 3;
      const mate = p.prop(siamese(index % 2 ? TALK : ''), x, small * 0.78, small, top);
      mate.style.clipPath = 'inset(-30% -30% 0 -30%)';
      track(mate, [[at, { y: small, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 260, { y: -small * 0.08 }, SOFT], [at + 380, { y: 0 }], ...range(4, (one): Key => [at + 600 + one * 260, { r: one % 2 ? 5 : -5 }, SOFT])]);
      p.voice(index % 2 ? 'meow4' : 'meow5', at + 350, 1.15 + index * 0.07, 0.4);
    }
    p.say('tok', 1000, 1350, 2600, 2950);
    p.say('gust', 3700);
    p.voice('kitten1', 4600);
    p.voice('trill1', 9000);
  }],
  show: { shapes: ['paw', 'star', 'heart'], colors: ['#6ec4f4', '#f3e3c8', '#4a3228', '#fff6d0'] },
};
export default day;
