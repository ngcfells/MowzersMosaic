/** Sakura Cat Day: petal-shaped pieces come out of the tile corners and only petals are left to blow away; street cats step under a lamp one after another, and somebody has set out a bowl for each. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const PETAL = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 29 C4 22 2 9 10 2 L15 7 L20 2 C28 9 26 22 15 29 Z" fill="#f8b4cc" stroke="#c9607e" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 26 V15" stroke="#e087a4" stroke-width="1.6" stroke-linecap="round"/></svg>';
const WHOLE = 'polygon(0 0, 100% 0, 100% 0, 100% 0, 100% 100%, 0 100%)';
const NICKED = 'polygon(0 0, 44% 0, 66% 34%, 100% 56%, 100% 100%, 0 100%)';

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height } = b.box;
    for (const tile of b.tiles) {
      const at = 550 + ((tile.row + tile.col) / (b.rows + b.cols)) * 1300 + b.random() * 350;
      for (const square of tile.el.querySelectorAll<HTMLElement>('.is-in-block')) {
        square.animate([{ clipPath: WHOLE }, { clipPath: NICKED }], { delay: at, duration: 90, fill: 'both' });
        track(square, [[2500 + b.random() * 700, { o: 1 }], [3250 + b.random() * 200, { o: 0 }]]);
      }
      const petal = cover(tile, 'inset:-8% -8% 48% 48%', PETAL);
      const wind = 3150 + (1 - tile.x / b.view.width) * 500 + b.random() * 350;
      const fall = b.size * (0.6 + b.random() * 0.8);
      track(petal, [[at, { s: 0, r: 45 }, OUT], [at + 160, { s: 1.25, x: b.size * 0.22, y: -b.size * 0.22 }, SOFT], [at + 380, { s: 1.1, x: b.size * 0.1, y: -b.size * 0.05 }], [2500, { r: 45 }, SOFT], [wind, { x: b.size * (b.random() - 0.5) * 0.8, y: fall, r: 90 + b.random() * 160 }, IN], [wind + 550, { x: width * 0.42, y: fall - height * (0.1 + b.random() * 0.12), r: 420 }, SOFT], [wind + 1250, { x: b.view.width, y: fall + height * (b.random() - 0.6) * 0.4, r: 800 }]]);
    }
    b.say('shutter', 700, 1050, 1400);
    b.say('pop', 850, 1250, 1700);
    b.say('gust', 3150, 3900);
    b.voice('meow1', 2600);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#141a3a, #3a3460 70%, #4a4068)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const street = h * 0.26;
    // A wall with tiles on top, and a cherry tree that leans over it.
    p.prop('', mid, w, h * 0.3, p.floor - street + 2).style.cssText += ';background:linear-gradient(#5c5674, #4a4562)';
    p.prop('', mid, w, h * 0.035, p.floor - street - h * 0.29).style.cssText += ';background:repeating-linear-gradient(90deg, #2c2a40 0 16px, #3f3c58 16px 20px);border-radius:4px';
    p.prop('', mid, w, street).style.background = 'linear-gradient(#38344c, #26233a)';
    const tree = Math.min(h * 0.62, w * 0.9);
    const cherry = p.prop(svg('0 0 120 100', '<path d="M6 100 C10 70 6 50 20 36 C40 22 70 30 104 40 M20 38 C30 18 44 12 60 10 M50 27 C62 40 76 46 88 60" fill="none" stroke="#2c1f2c" stroke-width="5" stroke-linecap="round"/><g fill="#e8a0bc"><circle cx="24" cy="24" r="13"/><circle cx="44" cy="16" r="15"/><circle cx="66" cy="16" r="14"/><circle cx="62" cy="32" r="12"/><circle cx="86" cy="34" r="13"/><circle cx="106" cy="42" r="10"/><circle cx="88" cy="58" r="9"/></g><g fill="#ffd9e6"><circle cx="20" cy="20" r="4"/><circle cx="42" cy="10" r="5"/><circle cx="68" cy="12" r="4"/><circle cx="84" cy="30" r="5"/><circle cx="104" cy="40" r="4"/><circle cx="60" cy="30" r="4"/><circle cx="88" cy="56" r="3.4"/></g>'), tree * 0.52, tree * 1.1, tree * 0.92, p.floor - street - h * 0.02);
    track(cherry, range(7, (beat): Key => [beat * 1650, { r: beat % 2 ? 0.8 : -0.8 }, SOFT]));
    const lampX = w * (phone ? 0.8 : 0.66);
    const post = h * 0.72;
    const pool = Math.min(w * 1.25, h * 1.15);
    const cone = p.prop('<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M150 0 L30 92 C70 101 160 101 196 92 Z" fill="#ffe9a0" opacity="0.2"/></svg>', lampX - pool * 0.25, pool, post * 0.9 + h * 0.03, p.floor - h * 0.02);
    const light = p.prop('', lampX - pool * 0.18, pool * 0.86, h * 0.16, p.floor - h * 0.005);
    light.style.background = 'radial-gradient(closest-side, #ffe9a088, #ffe9a033 60%, transparent)';
    for (const one of [cone, light]) track(one, [[400, { o: 0 }], [440, { o: 1 }], [520, { o: 0.2 }], [600, { o: 1 }]]);
    p.prop(svg('0 0 40 160', '<path d="M34 160 V16 C34 4 14 4 12 12" fill="none" stroke="#1c1a2c" stroke-width="5" stroke-linecap="round"/><path d="M2 20 C4 8 20 8 22 20 Z" fill="#2c2a40" stroke="#1c1a2c" stroke-width="2"/><ellipse cx="12" cy="21" rx="7" ry="4" fill="#fff6cc"/><path d="M27 160 H40" stroke="#1c1a2c" stroke-width="6" stroke-linecap="round"/>'), lampX, post * 0.25, post, p.floor - h * 0.1);
    // Bowls, already there, in a row. The last is the smallest.
    const count = phone ? 4 : 5;
    const size = Math.min(h * 0.24, (w * 0.86) / count / 0.86);
    const step = size * (phone ? 0.8 : 0.92);
    const long = step * (count - 1);
    const firstX = Math.max(size * 0.45, Math.min(lampX - pool * 0.2 - long / 2, lampX - size * 0.55 - long));
    const coats = [1, 0, 5, 3, 4];
    const notch = (background: string) => `<path d="M10.4 -0.4 L15.4 6.6 L20 2 Z" fill="${background}"/>`;
    const enter = 1200;
    const each = 1150;
    for (const index of range(count, (one) => one)) {
      const last = index === count - 1;
      const tall = last ? size * 0.66 : size * (0.94 + (index % 2) * 0.08);
      const x = firstX + index * step;
      const foot = p.floor - h * (0.085 + (index % 2) * 0.012);
      const at = enter + (count - 1 - index) * each;
      // The smallest comes last of all, and thinks that there is none for it.
      const comes = last ? enter + (count - 1) * each + 350 : at - each;
      const from = w - x + size;
      const cat = p.prop(catSitSvg(coats[index]!, 'calm').replace(/<\/svg>$/, `${notch('#6b6484')}</svg>`), x, tall * 0.78, tall, foot);
      const steps = 7;
      const eats = comes + steps * 150 + 500;
      track(cat, [[comes, { x: from }], ...range(steps, (one): Key => [comes + (one + 1) * 150, { x: from * (1 - (one + 1) / steps), y: one % 2 ? 0 : -h * 0.014 }]), [comes + steps * 150 + 120, { r: last ? -7 : 0 }, SOFT], [eats, { r: last ? 6 : 0 }, SOFT], ...range(Math.max(2, Math.floor((9300 - eats) / 230)), (beat): Key => [eats + 100 + beat * 230, { r: 0, sy: beat % 2 ? 0.98 : 0.91 }, SOFT])]);
      const bowl = p.prop(svg('0 0 60 30', `<ellipse cx="30" cy="9" rx="24" ry="7" fill="#8a5a3c"/><path d="M4 8 H56 C54 24 44 28 30 28 C16 28 6 24 4 8 Z" fill="${['#7ab0d8', '#f3e3c0', '#e0848a', '#8ac09a', '#f0c45c'][index]}" stroke="#2c2434" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 9 C16 0 24 4 30 1 C38 4 46 1 48 9 Z" fill="#b5784a" stroke="#5c3414" stroke-width="1.6"/><path d="M30 24 C24 20 24 14 28 13 L30 15 L32 13 C36 14 36 20 30 24 Z" fill="#fff0f5"/>`), x, tall * 0.52, tall * 0.26, foot + h * 0.03);
      if (last) track(bowl, [[comes + steps * 150 + 250, { x: size * 0.5, o: 1 }, OUT], [eats - 60, { x: 0 }]]);
      p.say('snow', comes + 200);
      p.say('chomp', eats + 200, eats + 700);
    }
    // Whoever set them out is behind the wall, and only a hand with the last bowl was seen.
    const drift = phone ? 12 : 20;
    for (const index of range(drift, (one) => one)) {
      const petal = p.prop(PETAL, 0, h * 0.026, h * 0.026, p.floor - h * 0.9);
      const at = 300 + ((index * 733) % 7000);
      const x = w * ((index * 0.618) % 0.9);
      track(petal, [[at, { x, y: 0, o: 0 }], [at + 200, { o: 1 }], ...range(4, (one): Key => [at + 200 + (one + 1) * 600, { x: x + w * 0.05 * (one + 1) + (one % 2 ? 12 : -12), y: h * 0.21 * (one + 1), r: (one + 1) * 110 }, SOFT]), [at + 2900, { o: 0 }]]);
    }
    p.say('candle', 420);
    p.voice('meow1', 1500);
    p.voice('kitten2', enter + (count - 1) * each + 1500);
    p.voice('purr', 8200);
  }],
  show: { shapes: ['petal', 'paw', 'heart'], colors: ['#f8b4cc', '#ffd9e6', '#ffe9a0', '#e8a0bc'] },
};
export default day;
