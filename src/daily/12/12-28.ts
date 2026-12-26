/** Card Playing Day: the tiles are fanned like cards and turn up behind a cat's ear; the court steps off its cards to play. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, sway } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const card = (sign: string, suit: string, color: string): string =>
  svg('0 0 70 100', `<rect x="1.5" y="1.5" width="67" height="97" rx="8" fill="#fffdf6" stroke="#8b7a5e" stroke-width="2"/><rect x="9" y="12" width="52" height="76" rx="4" fill="none" stroke="${color}" stroke-width="1.2"/><g fill="${color}" font-family="Georgia, serif" font-weight="700" font-size="15" text-anchor="middle"><text x="14" y="22" stroke="#fffdf6" stroke-width="5" paint-order="stroke">${sign}</text><text x="56" y="89" stroke="#fffdf6" stroke-width="5" paint-order="stroke">${sign}</text></g><path d="${suit}" fill="${color}" transform="translate(8 26) scale(0.5)"/>`);
const HEART = 'M12 22 C4 16 1 12 1 7.6 C1 4 3.6 2 6.4 2 C9 2 11 3.6 12 6 C13 3.6 15 2 17.6 2 C20.4 2 23 4 23 7.6 C23 12 20 16 12 22 Z';
const SPADE = 'M12 1 C5 8 1 11 1 15.4 C1 20 7 21 10.4 17.4 L8 23 H16 L13.6 17.4 C17 21 23 20 23 15.4 C23 11 19 8 12 1 Z';
const DIAMOND = 'M12 0 L22 12 L12 24 L2 12 Z';
const CROWN = '<path d="M14 9 L11 -3 L19 3 L25 -6 L31 3 L39 -3 L36 9 Z" fill="#f4c542" stroke="#8a6412" stroke-width="1.4" stroke-linejoin="round"/><circle cx="25" cy="4" r="1.8" fill="#d8374a"/>';
const CAP = '<path d="M12 10 C12 -2 38 -2 38 10 Z" fill="#c8372d" stroke="#6b1a14" stroke-width="1.4"/><path d="M36 4 C44 0 46 -8 43 -12 C40 -6 36 -3 33 0 Z" fill="#f4c542" stroke="#8a6412"/>';

const day: DayScene = {
  reload: [5000, (b) => {
    const pivot = { x: b.mid.x, y: b.box.bottom + b.box.height * 0.05 };
    const long = Math.min(b.box.height * 0.62, b.box.width * 0.53);
    const cards = 13;
    const cat = Math.min(150, b.box.width * 0.4);
    const ear = { x: b.mid.x + cat * 0.2, y: b.box.bottom - cat * 0.9 };
    for (const [index, tile] of b.tiles.entries()) {
      const place = index % cards;
      const turn = -62 + (124 * place) / (cards - 1);
      const far = long * (0.36 + 0.64 * (Math.floor(index / cards) / (b.tiles.length / cards)));
      const rad = (turn * Math.PI) / 180;
      const [x, y] = [pivot.x + Math.sin(rad) * far - tile.x, pivot.y - Math.cos(rad) * far - tile.y];
      const picked = place === 8 ? 1.16 : 1;
      track(tile.el, [
        [200 + index * 3, {}, SOFT],
        [900 + index * 3, { x: pivot.x - tile.x, y: pivot.y - long * 0.7 - tile.y }, SOFT],
        [1800 + place * 30, { x, y, r: turn }],
        [2400, {}, OUT],
        [2650, { x: pivot.x + Math.sin(rad) * far * picked - tile.x, y: pivot.y - Math.cos(rad) * far * picked - tile.y }],
        [3000 + (cards - place) * 45, {}, IN],
        [3500 + (cards - place) * 45, { x: ear.x - tile.x, y: ear.y - tile.y, s: 0.15 }],
        [3520 + (cards - place) * 45, { o: 0 }],
      ]);
    }
    const sitter = b.prop(catSitSvg(4, 'calm'), b.mid.x, b.box.bottom - cat / 2, cat * 0.78, cat);
    track(sitter, [[700, { y: cat * 1.2, o: 0 }], [800, { o: 1 }, OUT], [1200, { y: 0 }], [4150, {}], [4300, { r: -7 }], [4450, { r: 6 }], [4600, { r: 0 }]]);
    b.say('swish', 300, 1100, 1700);
    b.say('tok', 2500);
    b.say('whoosh', 3200);
    b.voice('trill', 4200);
  }],
  win: [7800, (p) => {
    p.sky('radial-gradient(circle at 50% 100%, #2f7a4f, #123b28)');
    const tall = Math.min(p.room * 0.86, p.width * 0.42);
    const wide = tall * 0.7;
    const step = Math.min(p.width * 0.31, wide * 1.5);
    const court = [{ sign: 'J', suit: SPADE, color: '#24252b', paint: 2, hat: CAP }, { sign: 'Q', suit: HEART, color: '#c8372d', paint: 5, hat: CROWN }, { sign: 'K', suit: DIAMOND, color: '#c8372d', paint: 0, hat: CROWN }];
    const seats: { x: number; y: number }[] = [];
    for (const [index, { sign, suit, color, paint, hat }] of court.entries()) {
      const x = p.width / 2 + (index - 1) * step;
      const back = p.prop(card(sign, suit, color), x, wide, tall, p.floor - p.room * 0.1);
      track(back, [[200 + index * 160, { y: -p.floor, r: -30 }, OUT], [900 + index * 160, { y: 0, r: (index - 1) * 5 }]]);
      const high = tall * 0.62;
      const figure = p.cat(paint, x, high, p.floor, hat);
      const at = 2300 + index * 420;
      // It is flat on its card, and then it is not.
      track(figure, [[900, { y: -tall * 0.24, s: 0.82, sx: 0.96, o: 0 }], [1200, { o: 1 }], [at - 250, {}], [at, { sy: 0.86 }, OUT], [at + 260, { y: -tall * 0.42, sx: 1, sy: 1.08, s: 0.95 }, IN], [at + 560, { y: 0, s: 1, sy: 0.9 }], [at + 700, { sy: 1 }]]);
      seats.push({ x, y: p.floor - high * 0.3 });
      p.say('thud', at + 540);
    }
    // They deal, and the small cards fly from one to the next.
    range(12, (index) => {
      const [from, to] = [seats[index % 3]!, seats[(index + 1) % 3]!];
      const size = tall * 0.16;
      const small = p.prop(card('', index % 2 ? HEART : SPADE, index % 2 ? '#c8372d' : '#24252b'), from.x, size * 0.7, size, from.y);
      const at = 3900 + index * 260;
      track(small, [[at, { o: 0 }], [at + 30, { o: 1 }], [at + 260, { x: (to.x - from.x) / 2, y: -tall * 0.3, r: 200 }], [at + 520, { x: to.x - from.x, y: 0, r: 400 }], [at + 560, { o: 0 }]]);
      if (index % 2 === 0) p.say('swish', at);
    });
    const twelve = p.prop(svg('0 0 40 40', '<circle cx="20" cy="20" r="18" fill="#fff8e2" stroke="#8a6412" stroke-width="3"/><path d="M20 20 V6 M20 20 V10" stroke="#24252b" stroke-width="2.6" stroke-linecap="round"/><g fill="#8a6412"><circle cx="20" cy="5" r="1.4"/><circle cx="35" cy="20" r="1.4"/><circle cx="20" cy="35" r="1.4"/><circle cx="5" cy="20" r="1.4"/></g>'), p.width - tall * 0.24, tall * 0.3, tall * 0.3, p.floor - p.room * 0.7);
    sway(twelve, 1500, 900, 5, 220);
    p.say('tok', 1500, 1750, 2000);
    p.voice('meow', 5200);
  }],
  show: { shapes: ['heart', 'star', 'paper'], colors: ['#ffffff', '#e5404f', '#f4c542', '#24252b'] },
};
export default day;
