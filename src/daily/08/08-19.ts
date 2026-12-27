/** World Photography Day: under a red lamp prints are pegged on a line, and the picture has already left them; an album turns: the same cat, the same chair, younger, smaller, and the first chair is a hand. */
import { IN, OUT, SOFT, range, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [darkens, hangs, develops, leaves] = [150, 800, 2500, 4500];
    const [cols, rows] = [3, Math.max(3, Math.min(5, Math.round((height / width) * 2.600)))];
    const [wide, tall] = [width / cols, height / rows];
    const room = b.prop('', b.mid.x, b.mid.y, width, height, true);
    room.style.cssText += ';background:radial-gradient(circle at 50% 0, #d8302c, #4c0c14 75%);z-index:1';
    track(room, [[darkens, { o: 0 }], [darkens + 400, { o: 1 }], [leaves + 300, { o: 1 }], [5400, { o: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      tile.el.animate([{ filter: 'none' }, { filter: 'brightness(0.700) sepia(1) hue-rotate(-50deg) saturate(3)' }], { delay: darkens, duration: 400, fill: 'both' });
      // Nine and more to a sheet: they lie down in the bath under it, and what comes up is paper.
      const [col, row] = [Math.min(cols - 1, Math.floor((tile.x - left) / wide)), Math.min(rows - 1, Math.floor((tile.y - top) / tall))];
      const [cx, cy] = [left + (col + 0.500) * wide, top + (row + 0.560) * tall];
      const at = hangs + (row * cols + col) * 110 + own * 60;
      track(tile.el, [[at, { x: 0, y: 0, s: 1 }, SOFT], [at + 300, { x: (cx - tile.x) * 0.350, y: (cy - tile.y) * 0.350, s: 0.700 }], [at + 420, { o: 0 }]]);
    }
    for (const row of range(rows, (index) => index)) {
      const y = top + (row + 0.140) * tall;
      const line = b.prop('<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 Q50 9 100 2" fill="none" stroke="#1c0408" stroke-width="2.400" vector-effect="non-scaling-stroke"/></svg>', b.mid.x, y, width, tall * 0.100);
      line.style.zIndex = '4';
      track(line, [[hangs - 300, { sx: 0 }, OUT], [hangs + 100 + row * 60, { sx: 1 }], [leaves + 700, { o: 1 }], [leaves + 900, { o: 0 }]]);
      for (const col of range(cols, (index) => index)) {
        const x = left + (col + 0.500) * wide;
        const at = hangs + (row * cols + col) * 110 + 250;
        const kind = (row * cols + col) % 4;
        // A chair; a rug; a sill; a box. Somebody was on each of them just now.
        const scene = ['<path d="M24 78 V44 M56 78 V56 M24 56 H56 M24 22 V56 M24 26 H36" stroke="#6c2020" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M36 56 V36" stroke="#6c2020" stroke-width="3"/>', '<ellipse cx="40" cy="66" rx="30" ry="9" fill="#a84c44" stroke="#6c2020" stroke-width="3"/><path d="M10 40 H70" stroke="#c88078" stroke-width="2"/>', '<path d="M18 14 H62 V56 H18 Z M40 14 V56 M12 60 H68" fill="none" stroke="#6c2020" stroke-width="4"/>', '<path d="M16 44 H64 V76 H16 Z M16 44 L8 34 M64 44 L72 34" fill="#d89c84" stroke="#6c2020" stroke-width="3.600" stroke-linejoin="round"/>'][kind]!;
        const spot = [[40, 50, 0.420], [40, 64, 0.460], [40, 58, 0.400], [40, 50, 0.420]][kind]!;
        const print = b.prop(`<svg viewBox="0 0 80 100" preserveAspectRatio="none" aria-hidden="true"><path d="M1 4 H79 V99 H1 Z" fill="#ffd8cc" stroke="#4c0c14" stroke-width="2"/><path d="M7 10 H73 V84 H7 Z" fill="#f4b4a4"/><g class="scene">${scene}</g><path d="M34 0 H46 V13 H34 Z" fill="#e8a45c" stroke="#4c0c14" stroke-width="2"/></svg>`, x, y + tall * 0.440, wide * 0.820, tall * 0.820);
        print.style.zIndex = '3';
        print.style.transformOrigin = '50% 4%';
        print.querySelector('.scene')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: develops + (row + col) * 90, duration: 700, fill: 'both' });
        const off = leaves + 200 + ((row * 2 + col * 5) % 7) * 70;
        track(print, [[at, { y: height * 0.500, o: 0, r: 0 }], [at + 1, { o: 1 }, OUT], [at + 330, { y: 0 }, SOFT], [at + 480, { r: 6 }, SOFT], [at + 700, { r: -4 }, SOFT], [at + 950, { r: 0 }], [off, { r: 0, y: 0 }, IN], [Math.min(5560, off + 700), { y: b.view.height, r: col * 20 - 20 }]]);
        // It shows for as long as a blink. Then there is only what it sat on.
        const cat = b.prop(catSitSvg(2, 'calm'), x + ((spot[0]! - 40) / 80) * wide * 0.820, y + tall * (0.030 + 0.820 * (spot[1]! / 100)) - tall * spot[2]! * 0.500, tall * spot[2]! * 0.780, tall * spot[2]!);
        cat.style.zIndex = '5';
        const seen = develops + 200 + (row + col) * 90;
        const goes = Math.max(seen + 520, 3500 + ((row * 5 + col * 2) % 6) * 130);
        const way = col === 0 ? -1 : col === cols - 1 ? 1 : row % 2 ? 1 : -1;
        track(cat, [[seen, { o: 0 }], [seen + 500, { o: 1 }], [goes, { x: 0, y: 0 }, OUT], [goes + 170, { x: way * wide * 0.250, y: -tall * 0.180, r: way * 10 }, IN], [goes + 420, { x: way * wide * 0.550, y: tall * 0.250, r: 0 }, OUT], [goes + 600, { x: way * wide * 1.100, y: tall * 0.100 }, IN], [goes + 1000, { x: way * (width * 0.700 + b.view.width * 0.300), y: tall * 0.260 }]]);
      }
    }
    b.say('hum', darkens);
    b.say('tok', ...range(cols * rows, (one) => hangs + one * 110 + 560));
    b.voice('trill1', 3500);
    b.say('scuttle', 3800, 4200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 50% 50%, #b8845c, #6c4430)');
    const L = '#3c2418';
    // Photographs stuck in by the corners, one to a page; we go from the back of the book to the front.
    const wide = Math.min(w * 0.940, h * 0.860);
    const tall = h * 0.780;
    const foot = p.floor - h * 0.040;
    p.prop('', mid + wide * 0.010, wide * 1.050, tall * 1.050, foot + h * 0.020).style.cssText += `;background:#7c2c34;border:3px solid ${L};border-radius:10px;box-sizing:border-box`;
    const pages = [
      { at: 0, cat: 1, size: 0.760, x: 0, tone: '#e0d4bc', mood: 'happy' as const, extra: '<path d="M13 32 C20 38 30 38 37 32 L38 37 C30 42 20 42 12 37 Z" fill="#c8443c" stroke="#4c1010" stroke-width="1.500"/><path d="M16 27 l-3 1 M34 27 l3 1 M20 31 h1 M29 31 h1" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' },
      { at: 2100, cat: 1, size: 0.740, x: 0, tone: '#d4e0d0', mood: 'calm' as const, extra: '<circle cx="25" cy="38" r="3.600" fill="#ffd84c" stroke="#5c3c04" stroke-width="1.400"/><path d="M14 33 C20 37 30 37 36 33" fill="none" stroke="#3c7cc8" stroke-width="3" stroke-linecap="round"/>' },
      { at: 3900, cat: 1, size: 0.560, x: 0.050, tone: '#e4d0d8', mood: 'happy' as const, extra: '' },
      { at: 5600, cat: 1, size: 0.380, x: 0.020, tone: '#d0dce8', mood: 'scared' as const, extra: '' },
      { at: 7200, cat: 1, size: 0.240, x: 0, tone: '#f0e0c0', mood: 'happy' as const, extra: '' },
    ];
    const chair = `<path d="M30 126 V196 M150 126 V196" stroke="${L}" stroke-width="14" stroke-linecap="round"/><path d="M30 126 V196 M150 126 V196" stroke="#a86c40" stroke-width="8" stroke-linecap="round"/><path d="M22 122 V26 C22 -4 158 -4 158 26 V122 Z" fill="#4c8c84" stroke="${L}" stroke-width="5"/><path d="M50 40 h1 M90 34 h1 M130 40 h1 M70 66 h1 M110 66 h1" stroke="#2c5c54" stroke-width="7" stroke-linecap="round"/><path d="M8 100 C8 84 32 84 34 100 V146 H8 Z M146 100 C148 84 172 84 172 100 V146 H146 Z" fill="#5ca49c" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><path d="M28 108 H152 V146 H28 Z" fill="#6cb8b0" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
    for (const [index, { at, cat, size, x, tone, mood, extra }] of pages.entries()) {
      const page = p.prop('', mid, wide, tall, foot);
      page.style.cssText += `;background:#f4ead4;border:2px solid ${L};box-sizing:border-box;z-index:${10 - index > 8 ? 8 : 8 - index};transform-origin:0 50%;overflow:hidden`;
      const last = index === pages.length - 1;
      const next = pages[index + 1]?.at;
      const ph = tall * 0.840;
      const catTall = ph * 0.760 * size;
      // The seat is always at the same height. It was the cat that was not.
      const seat = last ? 0.700 : 0.730;
      page.innerHTML = `<div style="position:absolute;left:7%;top:6%;width:86%;height:84%;background:${tone};border:4px solid #fff;outline:1px solid #a89470;box-sizing:border-box;overflow:hidden"><svg viewBox="0 0 180 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style="position:absolute;left:4%;bottom:0;width:92%;height:78%">${last ? `<path d="M-60 210 C-20 150 20 128 56 130 C96 124 150 122 178 138 C190 146 186 160 172 160 L132 160 C164 162 170 178 154 182 C126 192 60 214 20 230 Z" fill="#e8b48c" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><path d="M124 160 H96" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M-70 240 L-70 180 L0 150 L26 200 Z" fill="#5c74a8" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>` : chair}</svg><div class="cat" style="position:absolute;left:${(50 + x * 100).toFixed(1)}%;top:${(((seat * ph - catTall) / ph) * 100).toFixed(2)}%;width:${(catTall * 0.780).toFixed(1)}px;height:${catTall.toFixed(1)}px;margin-left:${(-catTall * 0.390).toFixed(1)}px">${catSitSvg(cat, mood).replace('<svg ', '<svg overflow="visible" style="display:block;width:100%;height:100%" ').replace(/<\/svg>$/, `${extra}</svg>`)}</div></div>${[[4, 4, 0], [89, 4, 90], [89, 86, 180], [4, 86, 270]].map(([cx, cy, r]) => `<svg viewBox="0 0 20 20" style="position:absolute;left:${cx}%;top:${cy}%;width:${(wide * 0.065).toFixed(0)}px;height:${(wide * 0.065).toFixed(0)}px;transform:rotate(${r}deg)" aria-hidden="true"><path d="M1 1 H18 L1 18 Z" fill="#7c5c44"/></svg>`).join('')}<div style="position:absolute;left:36%;bottom:3.500%;width:28%;height:2px;background:#a89470"></div>`;
      if (next !== undefined) { track(page, [[next, { sx: 1 }, IN], [next + 320, { sx: 0.010 }], [next + 330, { o: 0 }]]); p.say('swish', next + 40); }
      const who = page.querySelector<HTMLElement>('.cat')!;
      who.style.transformOrigin = '50% 100%';
      const from = at + 450;
      if (last) track(who, [[from, { r: 0, sy: 1 }, SOFT], ...range(5, (one): Key => [from + 350 + one * 380, { r: one % 2 ? 7 : -7, sy: one % 2 ? 1 : 1.060 }, SOFT])]);
      else track(who, [[from, { r: 0, sy: 1 }, SOFT], [from + 400, { r: index % 2 ? -5 : 5 }, SOFT], [from + 800, { r: 0, sy: 1.030 }, SOFT], [from + 1100, { sy: 1 }]]);
      // Click: each of them was a moment once.
      const flash = document.createElement('div');
      flash.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:0';
      page.append(flash);
      flash.animate([{ opacity: 0.950 }, { opacity: 0 }], { delay: Math.max(150, at + 330), duration: 420, easing: 'ease-out' });
      p.say('shutter', Math.max(150, at + 330));
    }
    p.voice('meow4', 900, 0.850);
    p.voice('meow2', 2900, 0.950);
    p.voice('kitten2', 4700, 1);
    p.voice('kitten1', 6300, 1.150);
    p.voice('kitten1', 8100, 1.400, 0.400);
    p.voice('purr', 8700, 1.300);
    if (phone) p.say('tok', 100);
  }],
  show: { calm: true, shapes: ['paper', 'heart', 'star'], colors: ['#f4ead4', '#4c8c84', '#c8443c', '#ffd84c'] },
};
export default day;
