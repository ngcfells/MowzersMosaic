/** Cat Day in Russia: a nest of dolls closes over the board, ring by ring; icicles drip on a windowsill, and every drop wakes a cat. */
import { IN, OUT, SOFT, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const DOLLS = [['#d9342c', '#ffd45c', 0], ['#2f7ab5', '#ffe3a0', 1], ['#3f9a5c', '#ffd0dc', 4], ['#8f4ab8', '#ffe27a', 5]] as const;
/** A nesting doll with a cat's face, 100 x 160; a half of it is cut out by the box it is in. */
const doll = (index: number): string => {
  const [coat, trim, paint] = DOLLS[index % DOLLS.length]!;
  return svg('0 0 100 160', `<path d="M50 4 C78 4 84 28 80 48 C78 60 94 78 94 108 C94 136 80 156 50 156 C20 156 6 136 6 108 C6 78 22 60 20 48 C16 28 22 4 50 4 Z" fill="${coat}" stroke="#3a1c24" stroke-width="3"/><path d="M50 14 C70 14 74 28 72 42 C70 58 62 64 50 64 C38 64 30 58 28 42 C26 28 30 14 50 14 Z" fill="${trim}" stroke="#3a1c24" stroke-width="2"/>${catFace(50, 41, 15, catCoat(paint), 'happy')}<path d="M8 100 C30 88 70 88 92 100 L94 112 C70 100 30 100 6 112 Z" fill="${trim}"/><g fill="${trim}"><circle cx="50" cy="126" r="5"/><circle cx="50" cy="114" r="5.5"/><circle cx="50" cy="138" r="5.5"/><circle cx="38" cy="126" r="5.5"/><circle cx="62" cy="126" r="5.5"/></g><circle cx="50" cy="126" r="4" fill="#fff"/><path d="M44 68 L50 74 L56 68 L56 82 L50 76 L44 82 Z" fill="${trim}" stroke="#3a1c24" stroke-width="1.6" stroke-linejoin="round"/>`);
};
/** The upper or the lower half of a doll: the seam is at 94 of 160. */
const half = (index: number, upper: boolean, tall: number): string => `<div style="position:absolute;inset:0;overflow:hidden"><div style="position:absolute;left:0;width:100%;height:${tall}px;${upper ? 'top:0' : 'bottom:0'}">${doll(index)}</div></div>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    // The biggest first: it closes over the outermost ring, and the next one stands inside it.
    const steps = 4;
    const size = (index: number) => height * (0.92 - index * 0.2);
    const each = 850;
    for (const tile of b.tiles) {
      const ring = Math.min(steps - 1, Math.floor((1 - Math.hypot(tile.dx / (width / 2), tile.dy / (height / 2)) / 1.42) * steps * 1.15));
      const at = 420 + Math.max(0, ring) * each + b.random() * 100;
      track(tile.el, [[at, { s: 1 }, SOFT], [at + 520, { x: -tile.dx * 0.75, y: -tile.dy * 0.75 + height * 0.08, s: 0.3, r: tile.dx > 0 ? 200 : -200 }], [at + 540, { o: 0 }]]);
    }
    const last = 420 + steps * each;
    for (const index of range(steps, (one) => one)) {
      const tall = size(index);
      const wide = Math.min(tall * 0.625, width * (1 - index * 0.2));
      const own = wide / 0.625;
      const seam = own * 0.59;
      const at = 300 + index * each;
      // In between, it hops once and is gone into the next: small ones are put in front.
      const upper = b.prop(half(index, true, own), b.mid.x, b.mid.y - own / 2 + seam / 2, wide, seam);
      const lower = b.prop(half(index, false, own), b.mid.x, b.mid.y + own / 2 - (own - seam) / 2, wide, own - seam);
      const gone = at + 900;
      const ends: Key[] = index < steps - 1 ? [[gone + 100, { s: 1 }, IN], [gone + 380, { s: 0.8, o: 0 }]] : [[last + 150, {}, SOFT], ...range(4, (beat): Key => [last + 300 + beat * 120, { r: beat % 2 ? 5 : -5 }, SOFT]), [last + 800, { r: 0 }, IN], [last + 1350, { y: -b.view.height }]];
      track(upper, [[at, { y: -b.view.height, o: 1 }, OUT], [at + 330, { y: -own * 0.18 }, IN], [at + 640, { y: 0 }], ...ends]);
      track(lower, [[at, { y: b.view.height, o: 1 }, OUT], [at + 330, { y: own * 0.12 }, IN], [at + 640, { y: 0 }], ...ends]);
      b.say('tok', at + 640);
    }
    b.say('rattle', last + 320);
    b.voice('meow3', last + 500);
    b.say('whoosh', last + 850);
  }],
  win: [9400, (p) => {
    p.sky('linear-gradient(#5c7a94, #8fa9ba)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const warm = p.sky('linear-gradient(#ffd98a, #ffe9c4)', 6200, 1400);
    warm.style.zIndex = '0';
    // A window that fills most of the page, with the winter behind it.
    const wide = Math.min(w * 0.96, h * 1.3);
    const sill = p.floor - h * 0.26;
    const high = h * 0.66;
    const glass = p.prop('', mid, wide, high, sill);
    glass.style.cssText += ';background:linear-gradient(#cfe0ec, #f4f8fb);overflow:hidden';
    glass.innerHTML = '<svg viewBox="0 0 200 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M0 100 V70 C50 58 90 74 130 66 C160 60 180 66 200 62 V100 Z" fill="#ffffff"/><path d="M30 68 V34 M30 48 L20 38 M30 44 L40 34 M160 64 V28 M160 46 L148 34 M160 40 L172 30" stroke="#6b5a50" stroke-width="2" fill="none"/></svg>';
    const spring = p.prop('<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><rect width="200" height="100" fill="#a9dcf7"/><circle cx="100" cy="28" r="12" fill="#ffe27a"/><path d="M0 100 V70 C50 58 90 74 130 66 C160 60 180 66 200 62 V100 Z" fill="#8fcf6b"/><path d="M30 68 V34 M30 48 L20 38 M30 44 L40 34 M160 64 V28 M160 46 L148 34 M160 40 L172 30" stroke="#6b5a50" stroke-width="2" fill="none"/><g fill="#6fbf4a"><circle cx="20" cy="36" r="6"/><circle cx="31" cy="32" r="7"/><circle cx="41" cy="33" r="6"/><circle cx="148" cy="32" r="6"/><circle cx="160" cy="27" r="7"/><circle cx="172" cy="29" r="6"/></g></svg>', mid, wide, high, sill);
    track(spring, [[6200, { o: 0 }], [7300, { o: 1 }]]);
    const frame = p.prop('', mid, wide, high, sill);
    frame.style.cssText += ';box-sizing:border-box;border:10px solid #fffaf0;box-shadow:0 0 0 2px #8a7a66, inset 0 0 0 2px #8a7a66';
    for (const side of [-1, 1]) {
      // Two wings, that open when everybody is up.
      const wing = p.prop('<div style="position:absolute;inset:0;box-sizing:border-box;border:7px solid #fffaf0;box-shadow:0 0 0 1.5px #8a7a66, inset 0 0 0 1.5px #8a7a66;background:#ffffff33"></div>', mid + side * wide * 0.235, wide * 0.46, high * 0.94, sill - high * 0.02);
      wing.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%';
      track(wing, [[6300, { ry: 0 }, SOFT], [7200, { ry: side * -78 }]]);
    }
    p.prop('', mid, wide * 1.04, h * 0.045, sill + h * 0.04).style.cssText += ';background:#fffaf0;border:2px solid #8a7a66;box-sizing:border-box;border-radius:4px';
    const count = w > h * 1.3 ? 6 : 4;
    const each = (wide * 0.94) / count;
    const size = Math.min(each * 0.98, h * 0.34);
    const top = sill - high + 8;
    const first = 1300;
    const beat = 4400 / count;
    for (const index of range(count, (one) => one)) {
      const x = mid + (index - (count - 1) / 2) * each;
      const paint = [0, 2, 4, 1, 5, 3][index]!;
      const at = first + index * beat;
      const long = h * (0.16 + (index % 2) * 0.05);
      const ice = p.prop('<svg viewBox="0 0 30 80" preserveAspectRatio="none" aria-hidden="true"><path d="M1 0 H29 C27 20 20 40 15 78 C10 40 3 20 1 0 Z" fill="#d9f0fb" stroke="#7aa9c4" stroke-width="2" stroke-linejoin="round"/><path d="M9 6 C10 24 13 36 14 50" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>', x, Math.min(each * 0.24, 26), long, top + long);
      ice.style.transformOrigin = '50% 0';
      track(ice, [[at - 500, { sy: 1 }], [at, { sy: 0.9 }], [6000, {}, IN], [6900, { sy: 0 }]]);
      const paws = sill + h * 0.03;
      const nose = paws - size * 0.42;
      const drop = p.prop('<svg viewBox="0 0 10 14" aria-hidden="true"><path d="M5 1 C8 6 9 8 9 10 C9 12.5 7 13.5 5 13.5 C3 13.5 1 12.5 1 10 C1 8 2 6 5 1 Z" fill="#5cb4ec" stroke="#2a6a94" stroke-width="0.8"/></svg>', x, 13, 18, top + long + 12);
      track(drop, [[at - 700, { s: 0 }, SOFT], [at - 300, { s: 1 }, IN], [at, { y: nose - top - long }], [at + 10, { o: 0 }]]);
      const asleep = p.prop(curledCat(paint), x, size, size * 0.5, paws);
      track(asleep, [...range(2, (one): Key => [400 + one * 400, { sy: one ? 1.04 : 1 }, SOFT]), [at, { sy: 0.9, y: 0 }], [at + 70, { sy: 1.15 }], [at + 71, { o: 0 }]]);
      const up = p.cat(paint, x, size * 0.98, paws, '', 'happy');
      track(up, [[at + 70, { o: 0, sy: 0.6 }], [at + 71, { o: 1 }, OUT], [at + 260, { sy: 1.12, y: -size * 0.08 }, IN], [at + 420, { sy: 1, y: 0 }], ...range(6, (one): Key => [7300 + index * 40 + one * 260, { r: one % 2 ? 5 : -5 }, SOFT])]);
      p.say('drum-low', at);
      p.say('bubble', at);
      p.voice((['meow1', 'kitten1', 'meow3', 'trill1', 'meow2', 'kitten2'] as const)[index]!, at + 120, 1, 0.4);
    }
    range(14, (index) => {
      const petal = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 C17 6 17 14 10 19 C3 14 3 6 10 1 Z" fill="#ffb4cc"/></svg>', mid + (p.random() - 0.5) * wide * 0.5, 12, 12, sill - high * (0.3 + p.random() * 0.4));
      const at = 7000 + index * 70;
      track(petal, [[at, { s: 0, o: 0 }], [at + 20, { o: 1 }, OUT], [at + 1900, { s: 1.4, x: (p.random() - 0.5) * w, y: h * (0.3 + p.random() * 0.3), r: 500 }]]);
    });
    p.say('servo', 6350);
    p.say('gust', 6800);
    p.say('cheep', 7200, 7500, 7900);
  }],
  show: { shapes: ['petal', 'flower', 'drop'], colors: ['#ffb4cc', '#8fcf6b', '#5cb4ec', '#ffe27a'] },
};
export default day;
