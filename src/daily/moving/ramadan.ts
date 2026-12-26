/** The first day of Ramadan: dusk goes down over the board until only the evening star is left; dates and water wait by a window for sunset. */
import { OUT, SOFT, cover, svg, track, type DayScene, type Key } from '../season-kit-daily';

const STAR = svg('0 0 100 100', '<path d="M50 2 C53 38 62 47 98 50 C62 53 53 62 50 98 C47 62 38 53 2 50 C38 47 47 38 50 2 Z" fill="#fff6d0"/><circle cx="50" cy="50" r="9" fill="#ffffff"/>');

const day: DayScene = {
  reload: [5400, (b) => {
    const shades = ['#f3c98a', '#e09a78', '#b06a80', '#6b4a7c', '#2f2f5c', '#161c3c'];
    const [first, each] = [250, 480];
    const night = first + shades.length * each + 300;
    // A shade at a time, each from the top down, and the next before it has quite arrived.
    for (const tile of b.tiles) {
      const deep = (tile.row / b.rows) * 620;
      for (const [index, shade] of shades.entries()) {
        const at = first + index * each + deep;
        track(cover(tile, `inset:-1.5px;background:${shade}`), [[at, { o: 0 }, SOFT], [at + 560, { o: 1 }]]);
      }
      const away = Math.hypot(tile.dx, tile.dy) / Math.hypot(b.box.width / 2, b.box.height / 2);
      const at = night + 450 + (1 - away) * 700;
      track(tile.el, [[at, { o: 1 }, SOFT], [at + 600, { o: 0 }]]);
    }
    const size = Math.min(b.box.width * 0.42, 150);
    const glow = b.prop('', b.mid.x, b.mid.y - b.box.height * 0.1, size * 2.4);
    glow.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #fff3c080, transparent 64%)';
    track(glow, [[night - 500, { s: 0, o: 0 }, SOFT], [night + 500, { s: 1, o: 1 }], [4800, {}, SOFT], [5300, { o: 0 }]]);
    const star = b.prop(STAR, b.mid.x, b.mid.y - b.box.height * 0.1, size);
    // On a page that is light by day the star is drawn in gold.
    star.style.filter = 'drop-shadow(0 0 5px #e0a83a)';
    track(star, [[night - 500, { s: 0, r: -30 }, OUT], [night + 200, { s: 1, r: 0 }], [night + 800, {}, SOFT], [night + 1200, { s: 0.86 }, SOFT], [night + 1550, { s: 1 }], [5000, {}, SOFT], [5380, { s: 0.3, o: 0 }]]);
    b.say('gust', 300, 1700);
    b.say('beam', night - 400);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#8a5f48, #6b4636)');
    const mid = p.width / 2;
    const high = p.room * 0.86;
    const wide = Math.min(p.width * 0.84, high * 0.92);
    const sill = p.floor - p.room * 0.2;
    // The window: a pointed arch, and behind it an evening that turns to gold and then to night.
    const arch = 'M4 100 V46 C4 24 34 14 50 2 C66 14 96 24 96 46 V100 Z';
    const view = p.prop('', mid, wide, high * 0.84, sill + 2);
    const layer = (inner: string) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%">${inner}</svg>`;
    const skies = [['#9cc4dc', '#f6e0b4'], ['#f0a24a', '#ffe08a'], ['#3a3a6b', '#d9825c']] as const;
    view.innerHTML = skies.map(([from, to], index) => `<div class="hour" style="position:absolute;inset:0">${layer(`<defs><linearGradient id="ramadan-${index}" x2="0" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><path d="${arch}" fill="url(#ramadan-${index})"/>`)}</div>`).join('');
    const hours = [...view.querySelectorAll('.hour')];
    track(hours[1]!, [[900, { o: 0 }, SOFT], [3000, { o: 1 }]]);
    track(hours[2]!, [[4300, { o: 0 }, SOFT], [6400, { o: 1 }]]);
    const clip = document.createElement('div');
    clip.style.cssText = 'position:absolute;inset:0;overflow:hidden';
    clip.innerHTML = '<div class="sun" style="position:absolute;left:38%;top:44%;width:24%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle, #fff3c0, #ffc94a)"></div>' + layer('<path d="M4 101 V80 H16 V74 C16 68 30 68 30 74 V84 H40 V62 L43 54 L46 62 V84 H56 V70 C56 58 80 58 80 70 V84 H88 V76 H96 V101 Z" fill="#6b4a5c"/>');
    view.append(clip);
    track(clip.querySelector('.sun')!, [[300, { y: -high * 0.06 }, SOFT], [4300, { y: high * 0.42 }]]);
    const star = p.prop(STAR, mid + wide * 0.2, wide * 0.09, wide * 0.09, sill - high * 0.55);
    star.style.transformOrigin = '50% 50%';
    track(star, [[5500, { s: 0 }, OUT], [6100, { s: 1 }], [6900, { s: 0.8 }, SOFT], [7600, { s: 1 }]]);
    const frame = p.prop('', mid, wide * 1.06, high * 0.88, sill + 3);
    frame.innerHTML = layer(`<path d="${arch}" fill="none" stroke="#d9b07a" stroke-width="5" vector-effect="non-scaling-stroke"/><path d="${arch}" fill="none" stroke="#f0d3a0" stroke-width="2" vector-effect="non-scaling-stroke"/>`);
    // The last sun of the day comes in over the table.
    const table = p.prop('', mid, p.width, p.room * 0.215);
    table.style.background = 'linear-gradient(#b98252, #8a5a36)';
    const ray = p.prop('', mid, p.width, p.room * 0.215);
    ray.style.background = 'linear-gradient(#ffd97ab0, #ffb84a50)';
    track(ray, [[900, { o: 0 }, SOFT], [3000, { o: 1 }], [4300, {}, SOFT], [6400, { o: 0.25 }]]);
    const plate = Math.min(p.width * 0.4, p.room * 0.5);
    const foot = p.floor - p.room * 0.07;
    const date = (x: number, y: number, turn: number) => `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse rx="11" ry="6.2" fill="#7a3a1c" stroke="#3a180a" stroke-width="1.8"/><path d="M-6 -2 C-2 -4 3 -4 6 -2" fill="none" stroke="#c98052" stroke-width="1.8" stroke-linecap="round"/></g>`;
    p.prop(svg('0 0 120 50', `<ellipse cx="60" cy="38" rx="58" ry="11" fill="#f4efe2" stroke="#5a7a94" stroke-width="2.2"/><ellipse cx="60" cy="36" rx="42" ry="7" fill="none" stroke="#5a94b8" stroke-width="2" stroke-dasharray="5 4"/>${[[30, 32, -8], [52, 34, 6], [74, 33, -5], [92, 31, 12], [42, 23, 10], [63, 24, -6], [82, 22, 8], [54, 14, 4], [72, 13, -10]].map(([x, y, turn]) => date(x!, y!, turn!)).join('')}`), mid - plate * 0.28, plate, plate * 0.42, foot);
    const glass = p.prop(svg('0 0 40 70', '<path d="M4 4 H36 L32 64 C32 68 8 68 8 64 Z" fill="#e8f6fb88" stroke="#7a9aa8" stroke-width="2.2" stroke-linejoin="round"/><path d="M5.5 20 H34.5 L31.5 62 C30 66 10 66 8.5 62 Z" fill="#a9dcecb0"/><ellipse cx="20" cy="20" rx="14.5" ry="2.6" fill="#e2f6fc"/><path d="M11 28 L13 56" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>'), mid + plate * 0.48, plate * 0.26, plate * 0.46, foot);
    track(glass, [[0, { y: 0 }], [7600, {}]]);
    // When the sun has gone, hands reach out: first for a date.
    const thick = plate * 0.27;
    const long = Math.max(p.width * 0.66, plate * 1.3);
    const span = Math.round((long / thick) * 50);
    const hand = (skin: string, line: string, sleeve: string) => svg(`0 0 ${span} 50`, `<path d="M96 8 H${span + 10} V46 H96 Z" fill="${sleeve}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/><path d="M104 14 C84 12 66 12 50 16 C36 14 18 16 6 24 C2 28 6 32 12 30 C20 28 28 27 34 28 C24 30 14 34 10 38 C10 43 16 43 22 41 C34 38 44 42 56 42 C72 44 88 42 104 41 Z" fill="${skin}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 28 C42 27 48 29 52 32" fill="none" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`);
    const arms = [{ side: 1, skin: '#c98f66', line: '#5c3418', sleeve: '#4c7a72', x: mid - plate * 0.08, y: foot - plate * 0.16, at: 4700 }, { side: -1, skin: '#8a5a3c', line: '#3a2010', sleeve: '#a5583c', x: mid - plate * 0.52, y: foot - plate * 0.14, at: 5300 }, { side: 1, skin: '#e8b890', line: '#7a4a2c', sleeve: '#e8dcc0', x: mid - plate * 0.02, y: foot + p.room * 0.02, at: 5900 }];
    for (const { side, skin, line, sleeve, x, y, at } of arms) {
      const one = p.prop(hand(skin, line, sleeve), x + (side * long) / 2, long, thick, y + thick * 0.5);
      if (side < 0) one.firstElementChild!.setAttribute('style', 'transform:scaleX(-1)');
      track(one, [[at - 10, { x: side * p.width, o: 0 }], [at, { o: 1 }, SOFT], [at + 900, { x: 0 }], [at + 1500, {}, SOFT], [at + 1500 + 600, { x: side * long * 0.06, y: -3 }]] as Key[]);
    }
    p.say('gust', 500);
    p.say('jingle', 4400, 6100);
  }],
  show: { calm: true, shapes: ['spark', 'star'], colors: ['#ffe39a', '#fff7dc', '#ffd06b'] },
};
export default day;
