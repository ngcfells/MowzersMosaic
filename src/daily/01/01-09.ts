/** Static Electricity Day: a rubbed balloon draws the tiles to it; a cat shuffles over a rug until its fur stands out, and finds a doorknob. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const BALLOON = svg('0 0 100 130', '<path d="M50 104 C46 116 56 120 50 130" fill="none" stroke="#6b5636" stroke-width="2"/><path d="M50 2 C80 2 96 26 94 50 C92 76 68 98 50 102 C32 98 8 76 6 50 C4 26 20 2 50 2 Z" fill="#e5404f" stroke="#7d1a26" stroke-width="2.6"/><path d="M44 102 H56 L60 109 H40 Z" fill="#c22b3b" stroke="#7d1a26" stroke-width="2" stroke-linejoin="round"/><path d="M24 40 C26 24 36 16 46 14" fill="none" stroke="#ffc4ca" stroke-width="7" stroke-linecap="round"/>');
const BOLT = svg('0 0 60 30', '<path d="M0 16 L18 5 L16 13 L38 3 L33 12 L60 10 L36 24 L40 16 L18 27 L22 18 Z" fill="#fff3a0" stroke="#e0a02c" stroke-width="1.6" stroke-linejoin="round"/>');
const coat = catCoat(0);
/** All of a cat's fur, each hair as far from the next as it can get. */
const PUFF = `<path class="puff" style="transform-origin:25px 38px" d="M${range(56, (index) => {
  const turn = (index / 56) * Math.PI * 2;
  const far = index % 2 ? 20 : 33;
  return `${(25 + Math.sin(turn) * far).toFixed(1)} ${(36 - Math.cos(turn) * far * 1.05).toFixed(1)}`;
}).join('L')}Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.4" stroke-linejoin="round"/>`;

const day: DayScene = {
  reload: [5400, (b) => {
    const wide = Math.min(b.box.width * 0.56, b.box.height * 0.42);
    const spot = { x: b.mid.x, y: b.box.top + b.box.height * 0.4 };
    const rubs = range(7, (index) => 500 + index * 190);
    const lift = 4000;
    const up = -(spot.y + b.box.height);
    const balloon = b.prop(BALLOON, spot.x, spot.y + wide * 0.15, wide, wide * 1.3);
    track(balloon, [[0, { y: b.view.height * 0.7, s: 0.8 }, OUT], [450, { y: 0, s: 1 }], ...rubs.map((at, index) => [at, { x: index % 2 ? 9 : -9 }, SOFT] as const), [1850, { x: 0 }], [lift, {}, IN], [5300, { y: up }]]);
    const cat = Math.min(b.box.width * 0.46, 170);
    const rubber = b.prop(sideSvg(0), b.mid.x, b.box.bottom - cat * 0.3, cat, cat * 0.6);
    track(rubber, [[0, { x: -b.view.width * 0.7 }, OUT], [450, { x: 0 }], ...rubs.map((at, index) => [at, { x: index % 2 ? 26 : -26, y: index % 2 ? -5 : 0 }, SOFT] as const), [1850, { x: 0 }], [2600, {}, IN], [3300, { x: b.view.width * 0.8 }]]);
    // The nearest feel it first; each has its own place on the balloon.
    const order = [...b.tiles].sort((left, right) => Math.hypot(left.x - spot.x, left.y - spot.y) - Math.hypot(right.x - spot.x, right.y - spot.y));
    for (const [index, tile] of order.entries()) {
      const share = index / order.length;
      const turn = index * 2.39996;
      const far = Math.sqrt(share) * wide * 0.52;
      const [x, y] = [spot.x + Math.cos(turn) * far - tile.x, spot.y + Math.sin(turn) * far * 1.06 - tile.y];
      const at = 1900 + share * 1500;
      const tilt = (b.random() - 0.5) * 70;
      const small = Math.min(1, (wide * 0.17) / tile.size);
      track(tile.el, [[1500, {}], [1560, { r: 4 }], [1620, { r: -4 }], [1680, { r: 0 }], [at, {}, IN], [at + 330, { x, y, r: tilt, s: small }], [at + 390, { s: small * 1.18 }], [at + 460, { s: small }], [lift, {}, IN], [5300, { y: y + up }]]);
    }
    b.say('squeak', ...rubs.filter((_, index) => index % 2 === 0));
    b.say('crackle', 1700, 2300, 2900);
    b.say('tok', 2100, 2400, 2700, 3000, 3300);
  }],
  win: [7800, (p) => {
    p.sky('linear-gradient(#e8d3b4 0 78%, #9a6a41 78%)');
    const high = Math.min(p.room * 0.66, p.width * 0.36);
    const door = Math.min(p.width * 0.86, p.width / 2 + high * 1.7);
    const tall = p.room * 0.98;
    p.prop(svg('0 0 60 120', '<rect x="1" y="1" width="58" height="119" fill="#5f7d8a" stroke="#2d3e46" stroke-width="2.4"/><rect x="10" y="12" width="40" height="40" fill="#7396a4" stroke="#2d3e46" stroke-width="1.6"/><rect x="10" y="64" width="40" height="44" fill="#7396a4" stroke="#2d3e46" stroke-width="1.6"/>'), door, tall * 0.5, tall);
    const knob = p.prop('', door - tall * 0.2, high * 0.13, high * 0.13, p.floor - high * 0.52);
    knob.style.cssText += ';border-radius:50%;background:radial-gradient(circle at 35% 30%, #fff3c4, #e0a02c 60%, #8a5a14);transform-origin:50% 50%';
    const start = Math.max(high * 0.45, p.width * 0.14);
    const end = door - tall * 0.2 - high * 0.62;
    const rug = p.prop(svg('0 0 200 14', `<rect x="6" y="2" width="188" height="11" rx="3" fill="#a5344a" stroke="#5c1a28" stroke-width="1.6"/><g stroke="#f4c542" stroke-width="2">${range(17, (index) => `<path d="M${14 + index * 11} 4 l5 7"/>`).join('')}</g>`), (start + end) / 2, Math.max(80, end - start + high), high * 0.1);
    rug.style.opacity = '1';
    const cat = p.prop(catSitSvg(0, 'calm').replace(/^(<svg[^>]*>)/, `$1${PUFF}`), start, high * (50 / 64), high, p.floor - high * 0.05);
    const steps = 14;
    const [from, touch] = [500, 4300];
    const walk: Key[] = range(steps, (index) => [from + (index * (touch - from)) / steps, { x: ((end - start) * index) / steps, r: index % 2 ? 4 : -4 }, SOFT] as const);
    track(cat, [...walk, [touch, { x: end - start, r: 3 }], [touch + 500, { r: 6 }], [touch + 560, { x: end - start - high * 0.22, y: -high * 0.4, r: -14 }, IN], [touch + 860, { y: 0, r: 0 }], [touch + 950, { sy: 0.92 }], [touch + 1080, { sy: 1 }]]);
    track(cat.querySelector('.puff')!, [[from, { s: 0.4 }], [touch, { s: 1 }], [touch + 520, { s: 1.06 }], [touch + 580, { s: 1.45 }], [touch + 900, { s: 1.2 }], [6900, { s: 1.14 }]]);
    for (const [index, late] of [0, 90, 200].entries()) {
      const bolt = p.prop(BOLT, (end + high * 0.36 + door - tall * 0.2) / 2, high * 0.5, high * 0.26, p.floor - high * (0.42 + index * 0.06));
      bolt.style.transformOrigin = '50% 50%';
      track(bolt, [[touch + 480 + late, { o: 0, sy: index % 2 ? -1 : 1 }], [touch + 490 + late, { o: 1 }], [touch + 580 + late, { sx: 1.2 }], [touch + 590 + late, { o: 0 }]]);
    }
    p.say('scuttle', 700, 1500, 2300, 3100);
    p.say('crackle', 2800, 3700);
    p.say('zap', touch + 490);
    p.voice('cat', touch + 560, 1.15, 0.4);
  }],
  show: { shapes: ['spark', 'star'], colors: ['#fff3a0', '#7ad7ff', '#ffffff', '#ff9f43'], sounds: ['zap'] },
};
export default day;
