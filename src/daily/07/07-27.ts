/** Walk on Stilts Day: the tiles rise on long legs, take three proud steps, and go over like trees; a small cat on stilts looks into upstairs windows, and is handed something at each. */
import { IN, OUT, SOFT, range, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHeadSvg, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [rises, stands, falls] = [350, 1300, 3500];
    const walkers = Math.max(2, Math.min(4, Math.round(b.cols / 4)));
    const wide = width / walkers;
    const long = height * 0.300;
    for (const one of range(walkers, (index) => index)) {
      const cx = left + (one + 0.500) * wide;
      const from = rises + one * 130;
      const goes = falls + (walkers - 1 - one) * 260;
      const step = 420;
      // The whole of a walker, as it is at any moment: how high, how far along, how far over.
      const steps: { at: number; x: number; lift: number; r: number; ease?: string }[] = [
        { at: from, x: 0, lift: 0, r: 0, ease: OUT }, { at: stands - 150 + one * 130, x: 0, lift: 1.080, r: 0, ease: SOFT }, { at: stands + one * 130, x: 0, lift: 1, r: 0, ease: SOFT },
        ...range(3, (each) => [
          { at: stands + 180 + one * 130 + each * step, x: (each + 0.500) * wide * 0.120, lift: 1.040, r: each % 2 ? -5 : 5, ease: SOFT },
          { at: stands + 180 + one * 130 + each * step + step / 2, x: (each + 1) * wide * 0.120, lift: 1, r: 0, ease: SOFT },
        ]).flat(),
        { at: goes - 200, x: 3 * wide * 0.120, lift: 1, r: -2.500, ease: SOFT },
      ];
      const pivot = { x: cx, y: bottom };
      const place = (x: number, y: number, now: { x: number; lift: number; r: number }) => { const a = (now.r * Math.PI) / 180; const [ox, oy] = [x - pivot.x, y - now.lift * long - pivot.y]; return { x: pivot.x + now.x + ox * Math.cos(a) - oy * Math.sin(a) - x, y: pivot.y + ox * Math.sin(a) + oy * Math.cos(a) - y, r: now.r }; };
      // Timber. It is slow to begin with, and then it is not.
      const topple = range(9, (index): (typeof steps)[number] => { const part = index / 8; return { at: goes + part * 900, x: 3 * wide * 0.120, lift: 1, r: -2.500 + 96 * part ** 2.400 }; });
      const all = [...steps, ...topple];
      for (const tile of b.tiles) {
        if (Math.min(walkers - 1, Math.floor((tile.x - left) / wide)) !== one) continue;
        const end = place(tile.x, tile.y, topple.at(-1)!);
        track(tile.el, [...all.map((now): Key => { const spot = place(tile.x, tile.y, now); return now.ease ? [now.at, spot, now.ease] : [now.at, spot]; }), [goes + 990, { ...end, y: end.y - b.size * 0.400 }, IN], [Math.min(5560, goes + 1500), { ...end, y: end.y + b.view.height * 0.500 }]]);
      }
      for (const side of [-1, 1]) {
        const x = cx + side * wide * 0.260;
        const thick = Math.max(9, wide * 0.110);
        const leg = b.prop(`<svg viewBox="0 0 20 200" preserveAspectRatio="none" aria-hidden="true"><path d="M3 1 H17 V199 H3 Z" fill="${['#e8a44c', '#e86c5c', '#5ca8c8', '#8cbc54'][one]!}" stroke="#4c2c10" stroke-width="2.600" vector-effect="non-scaling-stroke"/><path d="M3 24 H17 M3 48 H17 M3 72 H17 M3 96 H17 M3 120 H17 M3 144 H17 M3 168 H17" stroke="#fff4dc" stroke-width="5"/></svg>`, x, bottom - long / 2, thick, long);
        leg.style.zIndex = '2';
        const mine = (now: { at: number; x: number; lift: number; r: number }, index: number): Key => {
          const a = (now.r * Math.PI) / 180;
          const middle = { x: x - pivot.x, y: -long * now.lift + long / 2 };
          // The one that is in the air is a little shorter, for as long as that lasts.
          const up = index > 2 && index < 9 && index % 2 === 1 && (Math.floor((index - 3) / 2) % 2 ? side < 0 : side > 0) ? long * 0.120 : 0;
          return [now.at, { x: pivot.x + now.x + middle.x * Math.cos(a) - (middle.y - up) * Math.sin(a) - x, y: pivot.y + middle.x * Math.sin(a) + (middle.y - up) * Math.cos(a) - (bottom - long / 2), r: now.r, o: 1 }, index < steps.length - 1 ? SOFT : 'linear'];
        };
        const keys = all.map(mine);
        const [, start] = keys[0]!;
        const last = keys.at(-1)![1];
        track(leg, [[0, { ...start, o: 0 }], [from - 1, { o: 0 }], ...keys, [goes + 990, { y: (last.y ?? 0) - b.size * 0.400 }, IN], [Math.min(5560, goes + 1500), { y: (last.y ?? 0) + b.view.height * 0.500 }]]);
      }
      b.say('squeak', from + 100);
      b.say('boom', goes + 900);
    }
    b.say('stamp', ...range(3, (one) => stands + 180 + 210 + one * 420));
    b.say('drum-low', ...range(3, (one) => stands + 180 + one * 420));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4dcf0, #fcf0d0)');
    p.prop('', mid, w, h * 0.090).style.background = 'linear-gradient(#b8b0a4, #989084)';
    const L = '#3c2c24';
    const each = h * 0.560;
    const walls = ['#f0c080', '#e89c8c', '#a8ccb8', '#c8b4dc', '#f4dc98', '#9cc0e0', '#f0b0a8'];
    const count = 7;
    // Stop at a window; take what is offered; say thank you; go on.
    const stops = [1, 2, 3, 4];
    const [starts, beat] = [300, 1900];
    const walk = 950;
    const street = p.prop('', mid, count * each, h * 0.860, p.floor - h * 0.060);
    street.style.zIndex = '2';
    street.innerHTML = range(count, (one) => `<div style="position:absolute;left:${((one / count) * 100).toFixed(3)}%;bottom:0;width:${(100 / count).toFixed(3)}%;height:100%"><svg viewBox="0 0 100 154" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:visible"><path d="M4 ${one % 2 ? 40 : 34} H96 V154 H4 Z" fill="${walls[one]!}" stroke="${L}" stroke-width="2"/><path d="${one % 2 ? 'M0 40 L20 16 H80 L100 40 Z' : 'M0 34 L50 6 L100 34 Z'}" fill="${one % 2 ? '#b85c48' : '#5c6c8c'}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><path d="M30 58 H70 V94 H30 Z" fill="#34405c" stroke="${L}" stroke-width="2"/><path d="M14 116 H34 V136 H14 Z M66 116 H86 V136 H66 Z" fill="#c4e4f0" stroke="${L}" stroke-width="2"/><path d="M24 116 V136 M14 126 H34 M76 116 V136 M66 126 H86" stroke="${L}" stroke-width="1.400"/><path d="M42 120 H58 V154 H42 Z" fill="#8c5434" stroke="${L}" stroke-width="2"/><circle cx="54" cy="138" r="1.500" fill="#ffd84c"/><path d="M18 58 H30 V94 H18 Z M70 58 H82 V94 H70 Z" fill="${one % 2 ? '#4c8c7c' : '#c86c4c'}" stroke="${L}" stroke-width="2"/><path d="M20 64 H28 M20 70 H28 M20 76 H28 M20 82 H28 M20 88 H28 M72 64 H80 M72 70 H80 M72 76 H80 M72 82 H80 M72 88 H80" stroke="${L}" stroke-width="1" opacity="0.500"/></svg></div>`).join('');
    const where = (stop: number) => -(stop - (count - 1) / 2) * each;
    track(street, [[starts, { x: where(0) }, SOFT], ...stops.flatMap((stop, index): Key[] => { const at = starts + index * beat; return [[at, { x: where(stop - 1) }, SOFT], [at + walk, { x: where(stop) }]]; }), [starts + 4 * beat + 200, { x: where(4) }, SOFT], [9950, { x: where(5) }]]);
    const windowY = p.floor - h * 0.060 - h * 0.860 * (60 / 154);
    const gifts = [
      '<g transform="translate(-6 -44)"><path d="M14 46 L10 22 M14 46 V18 M14 46 L20 22" stroke="#3c8c3c" stroke-width="3"/><circle cx="9" cy="18" r="6" fill="#ff7c9c" stroke="#4c1c2c" stroke-width="1.600"/><circle cx="20" cy="18" r="6" fill="#ffd84c" stroke="#4c1c2c" stroke-width="1.600"/><circle cx="14" cy="11" r="6" fill="#fff" stroke="#4c1c2c" stroke-width="1.600"/></g>',
      '<path d="M-16 -4 C-14 -20 14 -20 16 -4 Z M-18 -4 H18 V1 H-18 Z" fill="#e8b45c" stroke="#5c3410" stroke-width="2" stroke-linejoin="round"/><path d="M-9 -20 q-4 -6 0 -10 M0 -21 q-4 -6 0 -11 M9 -20 q-4 -6 0 -10" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/>',
      '<path d="M-22 0 C-20 -6 20 -6 22 0 Z" fill="#4c5cb4" stroke="#141c4c" stroke-width="2" stroke-linejoin="round"/><path d="M-13 -3 V-20 C-13 -25 13 -25 13 -20 V-3 Z" fill="#4c5cb4" stroke="#141c4c" stroke-width="2" stroke-linejoin="round"/><path d="M-13 -8 H13" stroke="#ffd84c" stroke-width="4"/>',
      '<path d="M-14 0 C-18 -14 -8 -22 2 -20 C12 -18 16 -10 12 0 Z" fill="#fff" stroke="#4c4c54" stroke-width="2"/><path d="M-10 -16 L-13 -28 L-3 -21 Z M4 -20 L11 -29 L12 -15 Z" fill="#fff" stroke="#4c4c54" stroke-width="2" stroke-linejoin="round"/><path d="M-9 -11 q2.500 3 5 0 M3 -11 q2.500 3 5 0 M-3 -6 h4" fill="none" stroke="#17120f" stroke-width="1.800" stroke-linecap="round"/>',
    ];
    // In every window somebody, who has never before had a caller at this height.
    const tall = h * 0.270;
    const unit = tall / 64;
    const catFoot = p.floor - h * 0.350;
    const catX = mid + h * (phone ? 0.060 : 0.080);
    for (const index of stops.keys()) {
      const at = starts + index * beat + walk;
      const size = h * 0.180;
      const neighbor = p.prop(catHeadSvg([1, 5, 3, 4][index]!, 'happy'), mid - h * 0.030, size, size * 0.867, windowY);
      neighbor.style.zIndex = '3';
      track(neighbor, [[at - 200, { o: 0, sy: 0 }], [at - 199, { o: 1 }, OUT], [at, { sy: 1 }, SOFT], ...range(2, (one): Key => [at + 250 + one * 250, { r: one % 2 ? 5 : -5 }, SOFT]), [at + 720, { r: 0 }, IN], [at + 900, { sy: 0 }], [at + 901, { o: 0 }]]);
    }
    const coat = catCoat(MOWZER);
    // All of it goes on the head. There is nowhere else; the paws are busy.
    const piles = [0, 8, 30, 56];
    const order = [1, 3, 2, 0];
    const wobble: Key[] = [[starts, { x: 0, r: 0 }, SOFT], ...stops.flatMap((_, index): Key[] => { const at = starts + index * beat; return [...range(4, (one): Key => [at + 120 + one * 220, { r: (one % 2 ? 1 : -1) * (4 + index * 1.500), y: one % 2 ? 0 : -h * 0.014 }, SOFT]), [at + walk + 60, { r: 0, y: 0 }]]; }), [starts + 4 * beat + 200, { r: 0, y: 0 }, SOFT], ...range(5, (one): Key => [starts + 4 * beat + 450 + one * 330, { r: (one % 2 ? 1 : -1) * 7, y: one % 2 ? 0 : -h * 0.014 }, SOFT])];
    const group = (art: string, order2: string) => { const one = p.prop(`<svg viewBox="0 0 50 64" aria-hidden="true" overflow="visible">${art}</svg>`, catX, 50 * unit, tall, catFoot); one.style.zIndex = order2; one.style.transformOrigin = `50% ${(tall + p.floor - h * 0.030 - catFoot).toFixed(1)}px`; track(one, wobble); return one; };
    const stiltLong = (p.floor - h * 0.030 - catFoot) / unit;
    for (const side of [-1, 1]) {
      const stilt = group(`<path d="M${25 + side * 20} 12 V${(63 + stiltLong).toFixed(1)}" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M${25 + side * 20} 12 V${(63 + stiltLong).toFixed(1)}" stroke="#e8b05c" stroke-width="3.400" stroke-linecap="round"/><path d="M${25 + side * 8} 63 H${25 + side * 21}" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M${25 + side * 8} 63 H${25 + side * 21}" stroke="#e8604c" stroke-width="4" stroke-linecap="round"/>`, side < 0 ? '4' : '7');
      stilt.firstElementChild!.animate(stops.flatMap((_, index) => { const base = (index * beat) / (starts + 4 * beat); return range(5, (one) => ({ transform: `translateY(${(one % 2 === (side > 0 ? 1 : 0) && one < 4 ? -h * 0.024 : 0).toFixed(1)}px)`, offset: Math.min(1, base + (one * 220) / (starts + 4 * beat)) })); }), { delay: starts, duration: starts + 4 * beat, fill: 'both' });
    }
    group(`${catSitSvg(MOWZER, 'happy', 'up', { front: 'none' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}${catHold(coat, '', [[-1, [5, 27]], [1, [45, 27]]])}`, '6');
    for (const [index, gift] of order.entries()) {
      const at = starts + index * beat + walk;
      const size = 1.150;
      const pile = p.prop(`<svg viewBox="0 0 50 64" aria-hidden="true" overflow="visible"><g class="gift"><g transform="translate(25 ${8 - piles[index]! * 0.720}) scale(${size * 0.900})">${gifts[gift]!}</g></g></svg>`, catX, 50 * unit, tall, catFoot);
      pile.style.zIndex = String(8 + index);
      pile.style.transformOrigin = `50% ${(tall + p.floor - h * 0.030 - catFoot).toFixed(1)}px`;
      track(pile, wobble);
      const from = { x: (mid - h * 0.030 - catX) / unit, y: (windowY - h * 0.060 - (catFoot - tall)) / unit - 8 + piles[index]! * 0.720 };
      pile.querySelector<SVGElement>('.gift')!.animate([{ opacity: 0, transform: `translate(${from.x.toFixed(1)}px, ${from.y.toFixed(1)}px)`, easing: OUT }, { opacity: 1, transform: `translate(${from.x.toFixed(1)}px, ${from.y.toFixed(1)}px)`, offset: 0.010, easing: OUT }, { opacity: 1, transform: `translate(${(from.x * 0.400).toFixed(1)}px, -26px)`, offset: 0.600, easing: IN }, { opacity: 1, transform: 'none' }], { delay: at + 200, duration: 480, fill: 'both' });
      p.say('pop', at + 660);
      p.voice((['meow1', 'trill1', 'meow2', 'trill2'] as const)[index]!, at, 1, 0.500);
    }
    p.say('tok', ...stops.flatMap((_, index) => range(4, (one) => starts + index * beat + 120 + one * 220)), ...range(5, (one) => starts + 4 * beat + 450 + one * 330));
    p.voice('kitten1', starts + 4 * beat + 300, 0.950);
  }],
  show: { shapes: ['flower', 'dot', 'star'], colors: ['#e8b05c', '#e8604c', '#5ca8c8', '#ffd84c'] },
};
export default day;
