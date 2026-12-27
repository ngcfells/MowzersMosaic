/** St. Gertrude's Day: mice run home along the seams of a stone floor with a tile each while a cat looks on; a stained-glass window fills in pane by pane: a woman, a staff and a great many cats. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catSitSvg } from '../../ui/pets';

const MOUSE = '<svg viewBox="0 0 44 24" aria-hidden="true"><path d="M8 18 C-2 18 0 8 -10 10" fill="none" stroke="#d99a9a" stroke-width="2.4" stroke-linecap="round"/><path d="M4 20 C4 8 18 4 28 8 C36 10 42 15 43 19 C40 22 10 23 4 20 Z" fill="#a8a29a" stroke="#4a443e" stroke-width="1.8" stroke-linejoin="round"/><circle cx="27" cy="7" r="5" fill="#e8b4b4" stroke="#4a443e" stroke-width="1.6"/><circle cx="35" cy="13" r="1.6" fill="#1c1814"/><circle cx="43" cy="18" r="1.8" fill="#d9788a"/></svg>';

const LEAD = '#241f2c';
/** The panes, in the order in which the light comes to them; 200 x 300. */
function panes(): string[] {
  const glass = (d: string, fill: string) => `<path d="${d}" fill="${fill}" stroke="${LEAD}" stroke-width="3" stroke-linejoin="round"/>`;
  const cat = (x: number, y: number, r: number, paint: number, tint: string) => `<g><circle cx="${x}" cy="${y}" r="${r * 1.75}" fill="${tint}" stroke="${LEAD}" stroke-width="3"/>${catFace(x, y + r * 0.2, r, catCoat(paint), 'calm')}</g>`;
  const sky = ['#2f5caa', '#3f78c8', '#2f6bb8', '#4a8ad4', '#3a68b4', '#5c9ae0'];
  const rays = range(6, (index) => {
    const x = (part: number) => 6 + part * 31.4;
    const roof = (part: number) => 100 - Math.sin((part / 6) * Math.PI) * 94;
    return glass(`M${x(index)} 180 V${roof(index).toFixed(1)} L${x(index + 1)} ${roof(index + 1).toFixed(1)} V180 Z`, sky[index]!);
  });
  const floor = range(4, (index) => glass(`M${6 + index * 47} 180 H${53 + index * 47} V294 H${6 + index * 47} Z`, ['#3f8a5c', '#5caa5c', '#4a9a6b', '#6bb45c'][index]!));
  return [
    ...floor,
    ...rays,
    `<circle cx="100" cy="82" r="33" fill="#ffd45c" stroke="${LEAD}" stroke-width="3"/>`,
    // A dark habit, a white veil, a kind face.
    glass('M100 116 C70 118 60 150 56 200 L46 290 H154 L144 200 C140 150 130 118 100 116 Z', '#4a4470'),
    glass('M88 128 L100 292 L112 128 C106 122 94 122 88 128 Z', '#f0ead8'),
    glass('M100 52 C76 52 74 84 78 118 C88 128 112 128 122 118 C126 84 124 52 100 52 Z', '#fffaf0'),
    `<path d="M100 64 C88 64 85 76 87 86 C89 98 95 104 100 104 C105 104 111 98 113 86 C115 76 112 64 100 64 Z" fill="#f3cda8" stroke="${LEAD}" stroke-width="2.4"/><path d="M91 82 q3 2.4 6 0 M103 82 q3 2.4 6 0 M100 84 V90 M96 95 q4 3 8 0" fill="none" stroke="#5c3a2c" stroke-width="1.8" stroke-linecap="round"/>`,
    // Her staff.
    `<path d="M146 292 V84 C146 66 172 66 172 84 C172 97 156 97 156 86" fill="none" stroke="${LEAD}" stroke-width="11" stroke-linecap="round"/><path d="M146 292 V84 C146 66 172 66 172 84 C172 97 156 97 156 86" fill="none" stroke="#f0b43a" stroke-width="6" stroke-linecap="round"/>`,
    glass('M118 142 C132 150 142 156 152 158 L150 172 C136 172 122 164 112 156 Z', '#5c5488'),
    `<circle cx="148" cy="165" r="7" fill="#f3cda8" stroke="${LEAD}" stroke-width="2.4"/>`,
    cat(28, 206, 10, 0, '#e8707a'),
    cat(178, 208, 10, 3, '#f0a04a'),
    cat(28, 246, 10, 1, '#f0c44a'),
    cat(178, 248, 10, 5, '#d97ab0'),
    cat(30, 140, 10, 4, '#8a5cc0'),
    cat(58, 276, 11, 2, '#f3dc8a'),
    cat(100, 274, 11, 6, '#e8848a'),
    cat(142, 276, 11, 0, '#8ac8e8'),
    // And one in her arm.
    `<g><circle cx="74" cy="164" r="19" fill="#e0485c" stroke="${LEAD}" stroke-width="3"/>${catFace(74, 166, 12, catCoat(5), 'happy')}</g>`,
  ];
}

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, bottom, width, height } = b.box;
    const slab = b.size * 2;
    const floor = b.prop('', b.mid.x, b.mid.y, width, height, true);
    floor.style.cssText += `;border-radius:6px;background:repeating-linear-gradient(90deg, #5c5850 0 3px, transparent 3px ${slab}px), repeating-linear-gradient(#5c5850 0 3px, transparent 3px ${slab}px), #a8a294`;
    track(floor, [[300, { o: 0 }], [800, { o: 1 }], [4900, {}, SOFT], [5400, { o: 0 }]]);
    const hole = b.size * 1.5;
    const holes = [left + hole * 0.8, right - hole * 0.8];
    for (const x of holes) {
      const door = b.prop(svg('0 0 40 40', '<path d="M2 40 V20 C2 -4 38 -4 38 20 V40 Z" fill="#2c1c14" stroke="#8a6a44" stroke-width="3"/>'), x, bottom - hole * 0.4, hole);
      track(door, [[500, { s: 0 }, OUT], [800, { s: 1 }], [4900, {}, SOFT], [5300, { s: 0 }]]);
    }
    for (const tile of b.tiles) {
      // Along the row to the nearer hole's seam, then straight down.
      const side = tile.dx < 0 ? 0 : 1;
      const goal = holes[side]!;
      const [dx, dy] = [goal - tile.x, bottom - hole * 0.3 - tile.y];
      const left2right = dx > 0 ? 1 : -1;
      const start = 1000 + ((bottom - tile.y) / height) * 1400 + (Math.abs(dx) / width) * 500 + b.random() * 200;
      const pace = 3.1 - b.random() * 0.5;
      const walk = Math.max(60, Math.abs(dx) * pace);
      const down = Math.max(80, dy * pace * 0.62);
      const mouse = cover(tile, `inset:52% auto auto ${left2right > 0 ? 62 : -67}%;width:105%;height:58%`, left2right > 0 ? MOUSE : MOUSE.replace('<svg ', '<svg style="transform:scaleX(-1)" '));
      track(mouse, [[start - 260, { o: 0, x: b.size * 0.6 * left2right }], [start - 180, { o: 1 }, OUT], [start - 20, { x: 0 }]]);
      track(tile.el, [[start - 120, { x: 0, y: 0, s: 1, r: 0 }], [start, { s: 0.6 }], [start + walk, { x: dx }], [start + walk + 50, { r: 90 * left2right }], [start + walk + 50 + down, { y: dy, s: 0.5 }], [start + walk + 130 + down, { o: 0 }]]);
    }
    const tall = Math.min(width * 0.36, height * 0.3);
    const cat = b.prop(catSitSvg(1, 'calm'), b.mid.x, bottom - tall * 0.52, tall * 0.78, tall);
    cat.style.zIndex = '4';
    cat.style.transformOrigin = '50% 100%';
    // It looks, and lets them pass: this is a holiday.
    track(cat, [[500, { y: tall * 0.4, o: 0 }, OUT], [850, { y: 0, o: 1 }], ...range(6, (beat): Key => [1300 + beat * 560, { r: beat % 2 ? 8 : -8 }, SOFT]), [4800, { r: 0 }, IN], [5400, { y: b.view.height * 0.5 }]]);
    b.say('scuttle', 1100, 1700, 2300, 2900, 3500);
    b.say('squeak', 1500, 3100);
    b.voice('trill1', 4300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#4a4650, #2c2932)');
    const [w, h] = [p.width, p.room];
    const tall = Math.min(h * 0.86, w * 1.2);
    const wide = (tall * 200) / 300;
    const foot = p.floor - h * 0.13;
    const mid = w / 2;
    const brick = Math.max(26, h * 0.07);
    p.prop('', mid, w, h, foot).style.cssText += `;background:repeating-linear-gradient(#00000030 0 2px, transparent 2px ${brick}px), repeating-linear-gradient(90deg, #00000022 0 2px, transparent 2px ${brick * 1.7}px)`;
    p.prop('', mid, w, h * 0.13).style.background = 'linear-gradient(#6b6470, #4a4550)';
    // Morning, on the other side of the wall.
    const glow = p.prop('', mid, wide * 2.1, tall * 1.4, foot + tall * 0.2);
    glow.style.background = 'radial-gradient(closest-side, #ffe9a066, transparent)';
    track(glow, [[900, { o: 0 }], [6600, { o: 1 }]]);
    const arch = 'M3 297 V100 C6 60 50 14 100 2 C150 14 194 60 197 100 V297 Z';
    p.prop(svg('0 0 200 300', `<path d="${arch}" fill="#8a8490" stroke="#8a8490" stroke-width="22" stroke-linejoin="round"/><path d="${arch}" fill="#38343f"/>`), mid, wide, tall, foot);
    const parts = panes();
    const from = 900;
    const gap = 5200 / parts.length;
    const frame = p.prop(svg('0 0 200 300', `<clipPath id="gertrude"><path d="${arch}"/></clipPath><g clip-path="url(#gertrude)">${parts.map((part) => `<g class="pane">${part}</g>`).join('')}</g><path d="${arch}" fill="none" stroke="${LEAD}" stroke-width="6" stroke-linejoin="round"/>`), mid, wide, tall, foot);
    for (const [index, pane] of [...frame.querySelectorAll('.pane')].entries()) {
      const at = from + index * gap;
      track(pane, [[at, { o: 0 }], [at + 420, { o: 1 }]]);
    }
    // Its colors come down on the floor, and somebody has found the warm place.
    const lit = from + 5200 + 200;
    const beam = p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0 H70 L98 100 H2 Z" fill="#fff0b0" opacity="0.2"/></svg>', mid, wide * 1.5, tall * 0.5 + h * 0.12, p.floor);
    track(beam, [[lit, { o: 0 }], [lit + 900, { o: 1 }]]);
    for (const [index, tint] of ['#e0485c', '#ffd45c', '#5c9ae0', '#6bb45c', '#8a5cc0'].entries()) {
      const spot = p.prop('', mid + (index - 2) * wide * 0.26, wide * 0.34, h * 0.075, p.floor - h * 0.015 - (index % 2) * h * 0.02);
      spot.style.cssText += `;border-radius:50%;background:radial-gradient(closest-side, ${tint}cc, transparent)`;
      track(spot, [[lit + index * 90, { o: 0, s: 0.6 }, OUT], [lit + 700 + index * 90, { o: 1, s: 1 }]]);
    }
    const size = Math.min(h * 0.17, w * 0.2);
    const cat = p.cat(1, mid + wide * 0.18, size, p.floor - h * 0.02);
    const far = w / 2 + size;
    track(cat, [[lit + 100, { x: far }], ...range(6, (step): Key => [lit + 260 + step * 160, { x: far * (1 - (step + 1) / 6), y: step % 2 ? 0 : -h * 0.02 }]), [lit + 1300, { sy: 1 }, SOFT], [lit + 1700, { sy: 0.95 }, SOFT], [lit + 2200, { sy: 1.02 }, SOFT], [lit + 2700, { sy: 0.97 }]]);
    p.say('candle', from);
    p.say('jingle', from + 1200, from + 2900, lit);
    p.voice('meow1', lit + 1100, 1, 0.35);
    p.voice('purr', lit + 1700);
  }],
  show: { calm: true, shapes: ['spark', 'paw'], colors: ['#ffd45c', '#e8707a', '#5c9ae0', '#6bb45c'] },
};
export default day;
