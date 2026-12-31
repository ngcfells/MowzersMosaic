/** Almond Day: a long nutcracker closes on row after row, and there is nothing in any shell; a cat paints a bare branch into flower. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const HALF = (side: 1 | -1): string => `<svg viewBox="0 0 30 30" aria-hidden="true"${side > 0 ? ' style="transform:scaleX(-1)"' : ''}><path d="M15 1 C6 7 3 14 5 21 C7 27 12 29 15 29 Z" fill="#c98f4e" stroke="#6b4218" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 13 h1 M8 19 h1 M12 9 h1 M12 23 h1 M12 16 h1" stroke="#8a5a28" stroke-width="2" stroke-linecap="round"/></svg>`;
const LEVER = (flip: boolean): string => `<svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"${flip ? ' style="transform:scaleY(-1)"' : ''}><path d="M4 26 C20 8 60 22 100 24 H220 C250 24 280 10 298 4 L298 14 C280 22 250 30 220 30 H12 Z" fill="#c4ced4" stroke="#4b565c" stroke-width="2.6"/><path d="M110 24 v6 M124 24 v6 M138 24 v6 M152 24 v6 M166 24 v6 M180 24 v6 M194 24 v6" stroke="#4b565c" stroke-width="2.4"/></svg>`;
const FLOWER = svg('0 0 40 40', `${range(5, (index) => `<path d="M20 20 C10 14 12 2 20 1 C28 2 30 14 20 20 Z" transform="rotate(${index * 72} 20 20)" fill="#ffe6ee" stroke="#e08aa6" stroke-width="1.4"/>`).join('')}<circle cx="20" cy="20" r="4.6" fill="#d9486e"/><path d="M20 20 l5 -7 M20 20 l-6 -5 M20 20 l7 4 M20 20 l-4 7" stroke="#ffd45c" stroke-width="1.6" stroke-linecap="round"/>`);

/** The painter: a pink mane goes with the pink tip of its tail (owner, 2026-12-31). The mane lies behind the face, the forelock before it. */
const PINK = 'fill="#ff8fb0" stroke="#a53a5c" stroke-width="1.8" stroke-linejoin="round"';
const STRAND = 'fill="none" stroke="#d9608a" stroke-width="1.3" stroke-linecap="round"';
const FACE = catFace(78, 22, 12, catCoat(3));
const PAINTER = sideSvg(3)
  .replace(FACE, `<path d="M77 6 C70 3 63 6 61 12 C57 12 54 16 55 20 C50 20 47 24 48 29 C45 31 44 34 45 37 C50 38 54 36 56 33 C59 37 64 37 67 34 C71 36 75 35 77 32 Z" ${PINK}/><path d="M66 10 C61 14 59 19 60 26 M61 18 C56 21 54 25 54 30 M66 22 C63 26 62 29 63 33" ${STRAND}/>${FACE}<path d="M73 9 C74 4 80 2 85 5 C83 6 83 8 84 10 C82 10 81 12 81 15 C79 13 78 13 76.5 15.5 C76 13 75 11 73 9 Z" ${PINK}/>`)
  .replace(/<\/svg>$/, `<path d="M4 -3 C2 5 8 12 14 11 C19 8 18 0 11 -8 C10 -3 6 -6 4 -3 Z" ${PINK}/><path d="M11 -3 C12 2 11 6 10 8 M7 -1 C6 3 7 6 8 7.5" ${STRAND}/></svg>`);

const day: DayScene = {
  reload: [5300, (b) => {
    const { left, top, width, height } = b.box;
    const bands = Math.min(6, b.rows);
    const band = height / bands;
    const snap = (index: number) => 1150 + index * 520;
    for (const tile of b.tiles) {
      const index = Math.min(bands - 1, Math.floor((tile.y - top) / band));
      const at = snap(index);
      const grow = 100 + b.random() * 450;
      const halves = [cover(tile, 'inset:3%', HALF(-1)), cover(tile, 'inset:3%', HALF(1))];
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[grow + 60, { o: 1 }], [grow + 260, { o: 0 }]]);
      for (const [half, el] of halves.entries()) {
        const side = half ? 1 : -1;
        el.style.transformOrigin = '50% 100%';
        // Open, and empty; and it has been a long row.
        track(el, [[grow, { s: 0 }, OUT], [grow + 260, { s: 1 }], [at, {}, OUT], [at + 130, { x: side * b.size * 0.22, r: side * 34 }, IN], [at + 750, { x: side * b.size * (0.6 + b.random()), y: height * 0.5 + b.random() * height * 0.3, r: side * 220, o: 0.9 }], [at + 860, { o: 0 }]]);
      }
      track(tile.el, [[at - 60, { sy: 1 }], [at, { sy: 0.86 }], [at + 90, { sy: 1 }]]);
    }
    const long = Math.min(width * 1.5, b.view.width * 1.5);
    const thick = Math.max(26, band * 0.4);
    for (const flip of [false, true]) {
      const lever = b.prop(LEVER(flip), left + long / 2 - 14, top, long, thick);
      lever.style.transformOrigin = '1% 50%';
      const side = flip ? 1 : -1;
      const y = (index: number) => band * (index + 0.5) + side * (band * 0.36 + thick * 0.3);
      track(lever, [[500, { x: -b.view.width, y: y(0), r: side * 13 }, OUT], [900, { x: 0 }], ...range(bands, (index): Key[] => [[snap(index) - 170, { y: y(index), r: side * 13 }, IN], [snap(index), { r: 0 }, OUT], [snap(index) + 150, { r: side * 13 }, SOFT]]).flat(), [snap(bands - 1) + 350, {}, IN], [snap(bands - 1) + 800, { x: -b.view.width - width }]]);
    }
    b.say('crackle', ...range(bands, snap));
    b.say('clank', 850);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#a9d6ee, #e6f4f6)');
    const [w, h] = [p.width, p.room];
    // The branch, over the whole page; the cat walks along the top of it.
    const at = (part: number) => ({ x: part * w, y: h * (0.62 - 0.12 * Math.sin(part * 2.6) + 0.02 * Math.sin(part * 14)) });
    const points = range(25, (index) => at(index / 24 * 1.08 - 0.04));
    const line = (off: number) => points.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${(y + off).toFixed(1)}`).join('');
    const every = Math.max(60, w / 9);
    const twigs = range(Math.floor(w / every) + 1, (index) => {
      const part = ((index + 0.4) * every) / w;
      const { x, y } = at(part);
      const down = index % 2 ? 1 : -1;
      const reach = h * (0.13 + (index % 3) * 0.05);
      return { x, y, part, tip: { x: x + every * 0.55, y: y + down * reach }, down };
    }).filter(({ part }) => part < 1);
    const thick = Math.max(11, h * 0.034);
    p.prop(`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${twigs.map(({ x, y, tip }) => `<path d="M${x} ${y} Q${x + every * 0.1} ${(y + tip.y) / 2} ${tip.x} ${tip.y}" fill="none" stroke="#5c4030" stroke-width="${thick * 0.45}" stroke-linecap="round"/>`).join('')}<path d="${line(0)}" fill="none" stroke="#4a3324" stroke-width="${thick}" stroke-linejoin="round" stroke-linecap="round"/><path d="${line(-thick * 0.2)}" fill="none" stroke="#7a5a44" stroke-width="${thick * 0.3}" stroke-linejoin="round"/></svg>`, w / 2, w, h);
    const [from, to] = [900, 5900];
    const time = (x: number) => from + (x / w + 0.12) / 1.3 * (to - from);
    const size = Math.max(26, Math.min(w * 0.1, h * 0.09));
    const flowers = twigs.flatMap(({ x, y, tip }, twig) => range(6, (index) => {
      const part = index / 5;
      return { x: x + (tip.x - x) * part + ((twig * 13 + index * 29) % 17) - 8, y: y + (tip.y - y) * part ** 1.2 + ((twig * 7 + index * 23) % 15) - 7 };
    })).concat(range(Math.round(w / 34), (index) => { const spot = at((index + 0.5) / Math.round(w / 34)); return { x: spot.x, y: spot.y + (index % 2 ? thick * 0.5 : thick * 0.2) }; }));
    for (const [index, { x, y }] of flowers.entries()) {
      const own = size * (0.75 + (index % 4) * 0.13);
      const flower = p.prop(FLOWER, x, own, own, p.floor - h + y + own / 2);
      flower.style.transformOrigin = '50% 50%';
      const opens = time(x) + 60 + (index % 5) * 60;
      track(flower, [[opens, { s: 0, r: -60 }, OUT], [opens + 260, { s: 1.2, r: (index * 47) % 360 }], [opens + 380, { s: 1 }], [6300 + (x / w) * 500, {}, SOFT], [6450 + (x / w) * 500, { s: 1.14 }, SOFT], [6650 + (x / w) * 500, { s: 1 }]]);
    }
    // The painter: the brush is the tip of its tail, and it is always the last to know.
    const wide = Math.min(w * 0.34, h * 0.42);
    const cat = p.prop(PAINTER, 0, wide, wide * 0.6, p.floor);
    const steps = 30;
    track(cat, range(steps + 1, (step): Key => {
      const part = (step / steps) * 1.36 - 0.16;
      const spot = at(Math.min(1.04, Math.max(-0.04, part)));
      const ahead = at(Math.min(1.04, Math.max(-0.04, part + 0.04)));
      return [from + (step / steps) * (to - from), { x: part * w, y: spot.y - h - thick * 0.34 - (step % 2 ? wide * 0.02 : 0), r: (Math.atan2(ahead.y - spot.y, 0.04 * w) * 180) / Math.PI }];
    }));
    range(14, (index) => {
      const petal = p.prop('', p.random() * w, 12, 9, p.floor - h * 0.5);
      petal.style.cssText += ';border-radius:60% 10% 60% 40%;background:#ffd3e0';
      const at0 = 4300 + index * 200;
      track(petal, [[at0, { o: 0 }], [at0 + 80, { o: 1 }, SOFT], [at0 + 900, { x: 30, y: h * 0.22, r: 160 }, SOFT], [at0 + 1700, { x: -8, y: h * 0.46, r: 300 }]]);
    });
    p.say('pop', ...range(12, (index) => 1300 + index * 370));
    p.say('fiddle', 1000, 2900, 4800);
    p.say('cheep', 6300, 6600);
    p.voice('trill1', 5200);
  }],
  show: { shapes: ['petal', 'flower', 'leaf'], colors: ['#ffe6ee', '#ff8fb0', '#d9486e', '#ffffff'] },
};
export default day;
