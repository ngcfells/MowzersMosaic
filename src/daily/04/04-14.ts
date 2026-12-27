/** Dolphin Day: the board becomes a wave with dolphins bowing in it, and it breaks and is gone; dolphins swim through hoops of bubbles that they blow themselves, each through the last one's. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** A dolphin that swims to the right, 120 x 60; its nose is at 118, 30. */
const DOLPHIN = (back: string, line: string) =>
  svg('0 0 120 60', `<g class="fluke"><path d="M22 32 C12 26 6 16 0 14 C2 24 4 30 6 33 C4 38 0 44 -2 52 C6 50 14 42 24 38 Z" fill="${back}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/></g><path d="M50 14 C52 6 58 0 64 0 C62 8 64 14 70 18 Z" fill="${back}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/><path d="M18 35 C32 16 60 10 82 15 C94 17 100 22 104 26 L117 28 C120 30 118 33 114 33 L104 34 C94 44 60 48 40 42 C32 40 24 38 18 35 Z" fill="${back}" stroke="${line}" stroke-width="2.200" stroke-linejoin="round"/><path d="M103 34 C94 43 62 47 42 42 C56 38 76 40 88 34 C94 31 100 33 103 34 Z" fill="#eef6fa"/><path d="M70 40 C68 50 62 56 56 58 C56 50 58 44 62 39 Z" fill="${back}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/><circle cx="94" cy="26" r="2.200" fill="#12202c"/><circle cx="94.700" cy="25.300" r="0.700" fill="#fff"/><path d="M116 31 C108 31 104 32 100 30" fill="none" stroke="${line}" stroke-width="1.500" stroke-linecap="round"/>`);

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, width, height } = b.box;
    const BLUE = ['#8fd8ee', '#5cb8dc', '#3a98c8', '#2a78b0'];
    // A swell runs through it from left to right, higher each time, and then the whole of it goes over.
    const high = Math.min(height * 0.16, b.size * 2.4);
    const swell = (x: number, t: number) => Math.sin(((x - left) / width) * Math.PI * 2 - t);
    const [start, crest] = [700, 3700];
    const ticks = 14;
    for (const tile of b.tiles) {
      const sea = cover(tile, `background:${BLUE[Math.min(3, Math.floor((tile.row / b.rows) * 4))]};opacity:0`);
      const shown = 450 + ((tile.x - left) / width) * 600;
      sea.animate([{ opacity: 0 }, { opacity: 0.88 }], { delay: shown, duration: 400, fill: 'both' });
      const deep = 1 - (tile.row / b.rows) * 0.65;
      const keys: Key[] = range(ticks + 1, (one): Key => {
        const part = one / ticks;
        const now = swell(tile.x, part * Math.PI * 5);
        return [start + part * (crest - start), { y: -now * high * deep * Math.min(1, part * 2.4), r: Math.cos(((tile.x - left) / width) * Math.PI * 2 - part * Math.PI * 5) * -9 * deep * Math.min(1, part * 2.4) }, 'linear'];
      });
      // It breaks: the top rows go first and farthest, over and down.
      const lag = (tile.row / b.rows) * 330 + (1 - (tile.x - left) / width) * 260;
      const throwX = b.view.width * (0.5 + (1 - tile.row / b.rows) * 0.5);
      track(tile.el, [...keys, [crest + lag + 20, {}, OUT], [crest + lag + 420, { x: throwX * 0.42, y: -high * (1.7 - tile.row / b.rows), r: 50 }, IN], [crest + lag + 1050, { x: throwX + (b.random() - 0.5) * 60, y: b.view.height - tile.y + b.size, r: 190 }]]);
    }
    const size = Math.min(width * 0.36, height * 0.4, 190);
    for (const index of range(3, (one) => one)) {
      const one = b.prop(DOLPHIN(index === 1 ? '#7a98b4' : '#5c7c9c', '#24384c'), left + width * (0.2 + index * 0.26), b.mid.y + height * 0.14, size, size * 0.5);
      const at = 1100 + index * 760;
      // Up out of it and in again, nose first.
      track(one, [[at, { x: -size * 0.5, y: height * 0.36, r: -55, o: 0 }], [at + 30, { o: 1 }, OUT], [at + 450, { x: 0, y: -height * 0.2, r: -4 }, IN], [at + 900, { x: size * 0.5, y: height * 0.36, r: 58 }], [at + 930, { o: 0 }]]);
      for (const drop of range(7, (count) => count)) {
        const bead = b.prop('', left + width * (0.2 + index * 0.26) + size * (drop < 4 ? -0.5 : 0.5), b.mid.y + height * 0.36, size * 0.05);
        bead.style.cssText += ';background:#e6f8ff;border-radius:50%';
        const when = drop < 4 ? at : at + 860;
        track(bead, [[when, { o: 0 }], [when + 10, { o: 1 }, OUT], [when + 260, { x: ((drop % 4) - 1.500) * size * 0.14, y: -size * 0.32 }, IN], [when + 560, { x: ((drop % 4) - 1.500) * size * 0.22, y: size * 0.1 }], [when + 570, { o: 0 }]]);
      }
      b.say('splash', at, at + 860);
    }
    b.say('stamp', 3700);
    b.say('rumble', 3900);
    b.say('swish', 4500);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#5cc4e0, #1f78b0 45%, #0e3a6c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // Light from above, sand and weed below.
    for (const index of range(5, (one) => one)) {
      const ray = p.prop('<svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path d="M14 0 H26 L40 100 H0 Z" fill="#e6faff" opacity="0.140"/></svg>', w * (0.1 + index * 0.21), w * 0.16, h * 0.96, p.floor);
      ray.style.transformOrigin = '50% 0';
      track(ray, range(6, (one): Key => [one * 1900, { r: (one + index) % 2 ? 4 : -4 }, SOFT]));
    }
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V26 C60 10 120 30 190 20 C260 10 320 32 400 16 V60 Z" fill="#c8b888"/></svg>', mid, w, h * 0.13);
    for (const index of range(phone ? 5 : 9, (one) => one)) {
      const weed = p.prop(svg('0 0 20 60', '<path d="M10 60 C2 48 18 40 10 28 C2 16 16 10 10 0" fill="none" stroke="#2c8a6c" stroke-width="4" stroke-linecap="round"/>'), w * ((index * 0.618 + 0.05) % 1), h * 0.05, h * (0.1 + (index % 3) * 0.04), p.floor - h * 0.04);
      track(weed, range(7, (one): Key => [one * 1500, { r: (one + index) % 2 ? 9 : -9 }, SOFT]));
    }
    // Four of them. The first blows a ring; the next swims through it, and blows its own.
    const size = Math.min(w * (phone ? 0.4 : 0.26), h * 0.44);
    const tall = size * 0.5;
    const ringSize = size * 0.78;
    const coats = [['#6a8cac', '#22384e'], ['#8aa8bc', '#30485a'], ['#5a7a9a', '#1c3044'], ['#a0b8c8', '#3c5464']] as const;
    // Where each ring is made, to and fro down the page and up again.
    const rings = [{ x: w * 0.7, y: 0.66 }, { x: w * 0.3, y: 0.5 }, { x: w * 0.7, y: 0.34 }].map(({ x, y }) => ({ x, foot: p.floor - h * y }));
    const beat = 1900;
    const RING = (half: 'back' | 'front') => {
      const beads = range(20, (one) => { const a = (one / 20) * Math.PI * 2; const [x, y] = [20 + Math.cos(a) * 15, 50 + Math.sin(a) * 44]; const near = Math.cos(a) < 0.01; return (half === 'front') === near ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4.200 + (one % 3)}" fill="#dff6ff" fill-opacity="0.750" stroke="#fff" stroke-width="1.200"/><circle cx="${(x - 1.300).toFixed(1)}" cy="${(y - 1.500).toFixed(1)}" r="1.300" fill="#fff"/>` : ''; }).join('');
      return svg('0 0 40 100', beads);
    };
    const made = rings.map((_, index) => 1700 + index * beat);
    const life = (index: number): Key[] => { const at = made[index]!; return [[at - 1, { s: 0.1, o: 0 }], [at, { o: 1 }, OUT], [at + 700, { s: 0.9 }, SOFT], [at + beat - 100, { s: 1 }], [at + beat + 350, { s: 1.080 }, OUT], [at + beat + 900, { s: 1.400, o: 0 }]]; };
    for (const [index, { x, foot }] of rings.entries()) { const back = p.prop(RING('back'), x, ringSize * 0.4, ringSize, foot + ringSize / 2); back.style.transformOrigin = '50% 50%'; track(back, life(index)); }
    // 0 blows ring 0; 1 goes through ring 0 and blows ring 1, and so on. The last one only goes through.
    for (const [index, [back, line]] of coats.entries()) {
      const face = index % 2 ? -1 : 1;
      const through = index ? rings[index - 1]! : null;
      const own = rings[index] ?? null;
      const body = p.prop(`<div class="way" style="width:100%;height:100%;transform:scaleX(${face})">${DOLPHIN(back, line)}</div>`, 0, size, tall, p.floor);
      body.style.transformOrigin = '50% 50%';
      body.querySelector('.fluke')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.55)' }, { transform: 'scaleY(1)' }], { duration: 420, iterations: 26 });
      const at = (x: number, foot: number) => ({ x, y: foot - p.floor + tall / 2 });
      const off = face > 0 ? -size : w + size;
      const keys: Key[] = [];
      if (index === 0) {
        const nose = own!.x - size * 0.72;
        keys.push([500, { ...at(off, own!.foot + h * 0.08), r: -5 }, SOFT], [1500, { ...at(nose, own!.foot), r: 0 }], [1700, { r: -5 }, SOFT], [2000, { r: 0 }], [3300, { ...at(nose - w * 0.02, own!.foot + h * 0.01) }, SOFT], [4300, { ...at(w * 0.24, p.floor - h * 0.17), r: 8 }, SOFT], [6500, { ...at(w * 0.3, p.floor - h * 0.15), r: 0 }]);
      } else {
        const pass = made[index - 1]! + beat - 250;
        const comes = pass - 850;
        // It dives in from the side where the ring is, for it swims the other way.
        keys.push([comes, { ...at(off, through!.foot - h * 0.03), r: 0 }, SOFT], [pass + 60, { ...at(through!.x, through!.foot) }]);
        if (own) keys.push([pass + 250, { ...at(through!.x - (through!.x - own.x) * 0.24 , through!.foot + (own.foot - through!.foot) * 0.25), r: face * 14 }, SOFT], [made[index]! - 0 + 10, { ...at(own.x - face * size * 0.72, own.foot), r: 0 }], [made[index]! + 220, { r: -face * 5 }, SOFT], [made[index]! + 500, { r: 0 }], [made[index]! + 1500, {}, SOFT], [made[index]! + 2300, { ...at(w * (index === 1 ? 0.72 : 0.42), p.floor - h * (index === 1 ? 0.24 : 0.88)), r: face * 5 }, SOFT]);
        else keys.push([pass + 900, { ...at(w * 0.5, p.floor - h * 0.6), r: 10 }, SOFT], [pass + 1700, { ...at(w * 0.34, p.floor - h * 0.5), r: 0 }]);
      }
      const sorted = [...keys].sort((one, two) => one[0] - two[0]);
      track(body, [[sorted[0]![0] - 10, { ...sorted[0]![1], o: 0 }], [sorted[0]![0], { o: 1 }, sorted[0]![2]], ...sorted.slice(1), [9600, {}]]);
    }
    for (const [index, { x, foot }] of rings.entries()) { const near = p.prop(RING('front'), x, ringSize * 0.4, ringSize, foot + ringSize / 2); near.style.transformOrigin = '50% 50%'; track(near, life(index)); }
    p.say('bubble', ...made, ...made.map((at) => at + 350));
    p.say('swish', ...made.map((at) => at + beat - 250));
    p.voice('chitter', 1300, 1.600, 0.35);
    p.voice('chitter', 4600, 1.800, 0.35);
    p.voice('chitter', 8300, 1.700, 0.4);
  }],
  show: { shapes: ['bubble', 'drop', 'fish'], colors: ['#dff6ff', '#5cc4e0', '#a0b8c8', '#ffffff'] },
};
export default day;
