/** Eiffel Tower Day: rivets pop and the tiles are hoisted as girders; the tower goes up beam by beam from four feet, and its lights begin at the top. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const IRON = '#a8744a';
const DARK = '#4a2c18';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width } = b.box;
    const beams = Math.min(b.rows, 8);
    const share = b.rows / beams;
    const lifts = (index: number) => 1500 + index * 400;
    const up = b.view.height * 1.1;
    for (const index of range(beams, (one) => one)) {
      const rows = b.tiles.filter((tile) => Math.min(beams - 1, Math.floor(tile.row / share)) === index);
      const middle = (Math.min(...rows.map(({ y }) => y)) + Math.max(...rows.map(({ y }) => y))) / 2;
      const deep = Math.max(...rows.map(({ y }) => y)) - Math.min(...rows.map(({ y }) => y)) + b.size;
      const at = lifts(index);
      const tilt = index % 2 ? 4 : -4;
      const hoist: Key[] = [[at, { y: 0, r: 0 }, OUT], [at + 130, { y: 5, r: tilt }, SOFT], [at + 300, { y: -8, r: -tilt * 0.6 }, IN], [at + 1000, { y: -up, r: tilt * 0.5 }]];
      for (const tile of rows) {
        const lattice = cover(tile, `inset:0 -1px;background:#d9a274;box-shadow:inset 0 3px 0 ${DARK}, inset 0 -3px 0 ${DARK}`, `<svg viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 L40 35 M0 35 L40 5" stroke="${DARK}" stroke-width="8"/><path d="M0 5 L40 35 M0 35 L40 5" stroke="${IRON}" stroke-width="5"/><circle cx="20" cy="20" r="3.6" fill="${DARK}"/></svg>`);
        const seen = 300 + ((tile.x - left) / width) * 500 + index * 30;
        track(lattice, [[seen, { o: 0 }], [seen + 200, { o: 1 }]]);
        // All tiles of a beam turn about its middle, where the hook is.
        tile.el.style.transformOrigin = `${(b.mid.x - tile.x + tile.size / 2).toFixed(1)}px ${(middle - tile.y + tile.size / 2).toFixed(1)}px`;
        track(tile.el, hoist);
      }
      const long = middle - deep / 2 + 60;
      const hook = b.prop(`<svg viewBox="0 0 40 ${Math.round((40 * long) / 30)}" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0 V${Math.round((40 * long) / 30) - 34}" stroke="#2c2a30" stroke-width="3.4"/><path d="M20 ${Math.round((40 * long) / 30) - 36} V${Math.round((40 * long) / 30) - 20} C34 ${Math.round((40 * long) / 30) - 18} 30 ${Math.round((40 * long) / 30) - 2} 18 ${Math.round((40 * long) / 30) - 2} C10 ${Math.round((40 * long) / 30) - 3} 8 ${Math.round((40 * long) / 30) - 9} 9 ${Math.round((40 * long) / 30) - 14}" fill="none" stroke="#f0b43a" stroke-width="7" stroke-linecap="round"/></svg>`, b.mid.x, middle - deep / 2 + 10 - long / 2, 30, long);
      hook.style.zIndex = '4';
      track(hook, [[at - 420, { y: -long - 40 }, OUT], [at - 60, { y: 0 }], [at, {}, OUT], [at + 130, { y: 5 }, SOFT], [at + 300, { y: -8 }, IN], [at + 1000, { y: -up }]]);
      for (const side of [-1, 1]) {
        const rivet = b.prop('', b.mid.x + side * (width / 2 - 9), middle, 15);
        rivet.style.cssText += `;border-radius:50%;background:radial-gradient(circle at 35% 30%, #ffe0b0, #c98a4a 50%, ${DARK});z-index:4`;
        const pops = at - 180 + (side > 0 ? 70 : 0);
        track(rivet, [[700 + index * 40, { s: 0 }, OUT], [860 + index * 40, { s: 1 }], [pops, { x: 0, y: 0 }, OUT], [pops + 220, { x: side * 34, y: -46, r: side * 200 }, IN], [pops + 800, { x: side * 70, y: b.view.height - middle + 40, r: side * 700 }]]);
      }
      b.say('pop', at - 180);
      b.say('clank', at);
    }
    b.say('servo', 1800, 3000, 4200);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('linear-gradient(#8ac4e8, #f6e3c4)');
    const dusk = 5900;
    p.sky('linear-gradient(#141a40, #4a3a6b 70%, #a8607a)', dusk, 1300);
    const roofs = Math.max(6, Math.round(w / 90));
    p.prop(`<svg viewBox="0 0 ${roofs * 40} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 ${range(roofs, (index) => `V${30 - ((index * 7) % 4) * 5} L${index * 40 + 6} ${18 - ((index * 7) % 4) * 4} H${index * 40 + 34} L${index * 40 + 40} ${30 - ((index * 7) % 4) * 5}`).join(' ')} V60 Z" fill="#7a7a94"/>${range(roofs, (index) => `<path d="M${index * 40 + 10} 34 h6 v8 h-6 Z M${index * 40 + 24} 34 h6 v8 h-6 Z" fill="#ffe9a0" opacity="0.8"/>`).join('')}</svg>`, mid, w, h * 0.2, p.floor - h * 0.1);
    p.prop('', mid, w, h * 0.14).style.background = 'linear-gradient(#7cb05c, #568a3c)';
    const foot = p.floor - h * 0.06;
    const tall = Math.min(h * 0.86, w * 1.5);
    // Half its width at a height from 0 to 1: the curve that everybody knows.
    const half = (part: number) => 3 + 47 * (1 - part) ** 3.1;
    const Y = (part: number) => 200 - part * 188;
    const girder = (d: string, wide = 3.2) => `<path d="${d}" fill="none" stroke="${DARK}" stroke-width="${wide + 1.6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${IRON}" stroke-width="${wide}" stroke-linecap="round"/>`;
    const levels = [0, 0.1, 0.2, 0.31, 0.42, 0.53, 0.64, 0.75, 0.86, 0.95];
    const parts: string[] = [];
    for (const [index, low] of levels.slice(0, -1).entries()) {
      const high = levels[index + 1]!;
      const [a, c] = [half(low), half(high)];
      const thick = 3.6 - index * 0.25;
      if (index < 3) {
        // Four feet: two of them are seen on either side, each with its own lattice.
        const inner = (part: number) => half(part) * (0.52 + part * 0.6);
        const [i, j] = [index === 2 ? inner(low) : inner(low), index === 2 ? 0 : inner(high)];
        for (const side of [-1, 1]) {
          parts.push(girder(`M${50 + side * a} ${Y(low)} L${50 + side * c} ${Y(high)}`, thick));
          if (index < 2) parts.push(girder(`M${50 + side * i} ${Y(low)} L${50 + side * j} ${Y(high)}`, thick * 0.8), girder(`M${50 + side * a} ${Y(low)} L${50 + side * j} ${Y(high)} M${50 + side * i} ${Y(low)} L${50 + side * c} ${Y(high)}`, 1.6));
        }
        if (index === 1) parts.push(girder(`M${50 - half(0.02) * 0.56} ${Y(0.04)} C${50 - 18} ${Y(0.17)} ${50 + 18} ${Y(0.17)} ${50 + half(0.02) * 0.56} ${Y(0.04)}`, 2.4), girder(`M${50 - c - 3} ${Y(high)} H${50 + c + 3}`, 6));
        if (index === 2) parts.push(girder(`M${50 - a} ${Y(low)} L${50 + c} ${Y(high)} M${50 + a} ${Y(low)} L${50 - c} ${Y(high)}`, 1.8));
      } else {
        parts.push(girder(`M${50 - a} ${Y(low)} L${50 - c} ${Y(high)} M${50 + a} ${Y(low)} L${50 + c} ${Y(high)}`, thick), girder(`M${50 - a} ${Y(low)} L${50 + c} ${Y(high)} M${50 + a} ${Y(low)} L${50 - c} ${Y(high)}`, 1.6));
        if (index === 3) parts.push(girder(`M${50 - c - 2.4} ${Y(high)} H${50 + c + 2.4}`, 5));
      }
    }
    parts.push(`<path d="M44 ${Y(0.95)} H56 L54 ${Y(0.98)} H46 Z" fill="${IRON}" stroke="${DARK}" stroke-width="1.6"/>`, girder(`M50 ${Y(0.98)} V${Y(1.06)}`, 1.8));
    const tower = p.prop(svg('0 0 100 200', parts.map((part) => `<g class="beam">${part}</g>`).join('')), mid, tall / 2, tall, foot);
    const beams = [...tower.querySelectorAll<SVGElement>('.beam')];
    const [from, until] = [700, 5500];
    for (const [index, beam] of beams.entries()) {
      const at = from + (index / beams.length) * (until - from);
      const side = index % 2 ? 1 : -1;
      track(beam, [[at, { x: side * 26, y: -46, r: side * 9, o: 0 }], [at + 60, { o: 1 }, OUT], [at + 300, { x: 0, y: 0, r: 0 }]]);
      if (index % 3 === 0) p.say('clank', at + 290);
    }
    // Top first, then down, and the last at the feet.
    const lamps: { x: number; y: number; part: number }[] = [];
    for (const step of range(22, (one) => one)) {
      const part = 1 - step / 22;
      for (const side of [-1, 1]) lamps.push({ x: 50 + side * half(part * 0.95), y: Y(part * 0.95), part });
      if (step % 2 && part > 0.3) lamps.push({ x: 50, y: Y(part * 0.95), part });
    }
    const lit = 6500;
    const unit = tall / 200;
    for (const [index, lamp] of lamps.entries()) {
      const one = p.prop('', mid + (lamp.x - 50) * unit, 6, 6, foot - (200 - lamp.y) * unit + 3);
      one.style.cssText += ';border-radius:50%;background:#fff6c0;box-shadow:0 0 9px 3px #ffd86a;transform-origin:50% 50%';
      const at = lit + (1 - lamp.part) * 1500;
      track(one, [[at, { s: 0 }, OUT], [at + 160, { s: 1.6 }], [at + 280, { s: 1 }], ...range(5, (beat): Key => [8300 + beat * 260 + (index % 4) * 60, { s: (beat + index) % 2 ? 0.4 : 1.5 }])]);
    }
    const beacon = p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M100 20 L200 2 V38 Z M100 20 L0 2 V38 Z" fill="#fff6c0" opacity="0.42"/></svg>', mid, Math.max(w, h) * 1.5, h * 0.16, foot - (200 - Y(0.98)) * unit + h * 0.08);
    beacon.style.transformOrigin = '50% 50%';
    track(beacon, [[lit, { o: 0, r: -24, sx: 0.2 }], [lit + 250, { o: 1, sx: 1 }, SOFT], [9800, { r: 24 }]]);
    // The one who has planned it all, and the one who has brought the bread.
    const size = Math.min(h * 0.25, w * 0.25);
    const gap = Math.min(w * 0.38, tall * 0.42);
    const chief = p.prop(catSitSvg(1, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `<path d="M13 9 V-10 H37 V9 Z" fill="#2c2a30" stroke="#0e0d12" stroke-width="1.6"/><path d="M6 9 H44" stroke="#0e0d12" stroke-width="4" stroke-linecap="round"/>${catHold(catCoat(1), '<path d="M12 42 H38 V60 H12 Z" fill="#e6f0fa" stroke="#3f78c8" stroke-width="1.6"/><path d="M25 45 C24 52 21 56 17 58 M25 45 C26 52 29 56 33 58 M21 54 H29" fill="none" stroke="#3f78c8" stroke-width="1.8" stroke-linecap="round"/>', [[-1, [12, 50]], [1, [38, 50]]])}</svg>`), mid - gap, size * 0.78, size, p.floor - h * 0.015);
    const baker = p.prop(catSitSvg(0, 'happy', 'up', { front: 'left' }).replace(/<\/svg>$/, `<path d="M9 9 C5 0 22 -7 36 -2 C46 0 45 8 39 10 C30 6 18 5 9 9 Z" fill="#c23a4a" stroke="#5c1420" stroke-width="1.6"/><path d="M27 -4 V-8" stroke="#5c1420" stroke-width="2.4" stroke-linecap="round"/>${catHold(catCoat(0), '<path d="M34 60 L47 20 C49 15 55 17 53 22 L41 62 Z" fill="#e0a458" stroke="#7a4a14" stroke-width="1.8" stroke-linejoin="round"/><path d="M40 50 l4 2 M43 41 l4 2 M46 32 l4 2" stroke="#7a4a14" stroke-width="1.6"/>', [[1, [42.500, 45]]])}</svg>`), mid + gap, size * 0.78, size, p.floor - h * 0.015);
    track(chief, [[500, { r: 0 }, SOFT], ...range(8, (one): Key => [900 + one * 580, { r: one % 2 ? 6 : -4 }, SOFT]), [5700, { r: 0 }, SOFT], [lit - 100, { r: 9 }, SOFT], [8200, { r: 0 }, OUT], ...range(6, (one): Key => [8350 + one * 210, { y: one % 2 ? 0 : -h * 0.03 }, SOFT])]);
    track(baker, [[1200, { x: w * 0.5 }], ...range(6, (one): Key => [1350 + one * 150, { x: w * 0.5 * (1 - (one + 1) / 6), y: one % 2 ? 0 : -h * 0.018 }]), [lit - 100, { r: 0 }, SOFT], [lit + 200, { r: -9 }, SOFT], [8200, { r: 0 }, OUT], ...range(6, (one): Key => [8300 + one * 210, { y: one % 2 ? 0 : -h * 0.03 }, SOFT])]);
    p.say('servo', 900, 2700, 4500);
    p.say('stamp', until + 250);
    p.say('candle', lit);
    p.say('jingle', lit + 300, 8300);
    p.voice('trill1', 5800);
    p.voice('meow1', 8500);
  }],
  show: { shapes: ['spark', 'star', 'paper'], colors: ['#ffd86a', '#3f78c8', '#ffffff', '#e0405c'], fire: true },
};
export default day;
