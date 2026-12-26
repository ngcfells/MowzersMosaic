/** Opera Day: one high note is held until every tile has rung and burst like glass; a voice draws a ribbon in the air, and roses come down. */
import { IN, OUT, SOFT, cover, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';
import { animate } from '../../ui/scenes';

const MOUTH = (open: boolean): string => open ? '<path d="M18 25 C18 21 32 21 32 25 C32 35 18 35 18 25 Z" fill="#5c1c24" stroke="#2b1010" stroke-width="1.2"/><path d="M20.5 30 C23 27.5 27 27.5 29.5 30 C27.5 33 22.5 33 20.5 30 Z" fill="#e8788a"/>' : '';
const GOWN = '<path d="M14 33 C6 44 2 56 3 63 H47 C48 56 44 44 36 33 C30 38 20 38 14 33 Z" fill="#7a2f8c" stroke="#3a1246" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 33 C20 40 30 40 36 33" fill="none" stroke="#ffe27a" stroke-width="2.6"/><path d="M12 48 C20 54 30 54 38 48 M8 57 C20 63 30 63 42 57" fill="none" stroke="#c58ad4" stroke-width="1.6"/>';
const ROSE = svg('0 0 24 50', '<path d="M12 20 C13 32 11 40 12 50 M12 34 C18 30 21 32 21 36 C17 38 13 37 12 34" fill="none" stroke="#3f7a3c" stroke-width="2.6" stroke-linecap="round"/><path d="M3 10 C2 0 22 0 21 10 C21 18 16 22 12 22 C8 22 3 18 3 10 Z" fill="#d9263a" stroke="#6b0f1c" stroke-width="1.8"/><path d="M8 9 C9 4 16 5 15 10 C14 14 9 13 10 10" fill="none" stroke="#6b0f1c" stroke-width="1.6" stroke-linecap="round"/>');

const day: DayScene = {
  reload: [5200, (b) => {
    const from = { x: b.mid.x, y: b.box.bottom };
    const far = Math.max(...b.tiles.map((tile) => Math.hypot(tile.x - from.x, tile.y - from.y)));
    const note = 900;
    for (const tile of b.tiles) {
      const glass = cover(tile, 'background:linear-gradient(135deg, #f2fcffee, #a9dcec99 45%, #d9f4fbcc);box-shadow:inset 0 0 0 1px #ffffff', '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M5 12 L12 5 M6 20 L20 6" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/></svg>');
      const cool = 100 + b.random() * 400;
      track(glass, [[cool, { o: 0 }], [cool + 300, { o: 0.9 }]]);
      const part = Math.hypot(tile.x - from.x, tile.y - from.y) / far;
      const burst = 2000 + part * 2000 + (b.random() - 0.5) * 300;
      const keys: Key[] = [];
      for (let time = note + part * 500; time < burst - 45; time += 45) keys.push([time, { x: (keys.length % 2 ? 1 : -1) * Math.min(2.6, 0.3 + ((time - note) / (burst - note)) * 2.4) }]);
      track(tile.el, [...keys, [burst, { x: 0, s: 1.12 }], [burst + 25, { o: 0 }]]);
      // Three pieces of each.
      range(3, (piece) => {
        const shard = b.prop('', tile.x, tile.y, b.size * 0.6, b.size * 0.6);
        shard.style.cssText += `;background:linear-gradient(135deg, #ffffff, #9fd4e6);clip-path:polygon(${['0 0, 100% 20%, 40% 100%', '20% 0, 100% 60%, 0 90%', '50% 0, 100% 100%, 0 70%'][piece]})`;
        const angle = b.random() * Math.PI * 2;
        const out = b.size * (0.8 + b.random() * 1.4);
        track(shard, [[burst, { o: 0 }], [burst + 10, { o: 1 }, OUT], [burst + 170, { x: Math.cos(angle) * out, y: Math.sin(angle) * out - b.size * 0.4, r: angle * 60 }, IN], [burst + 850, { x: Math.cos(angle) * out * 1.7, y: b.box.height * 0.6 + out, r: angle * 200, o: 0 }]]);
      });
    }
    // The singer stands below the board; the note goes over it in rings.
    const size = Math.min(b.box.width * 0.44, 150);
    const singer = b.prop(headSvg(5).replace('</svg>', '</svg>'), b.mid.x, b.box.bottom - size * 0.2, size, size * 0.87);
    const mouth = document.createElement('div');
    mouth.style.cssText = 'position:absolute;left:36%;top:58%;width:28%;height:34%;border-radius:45%;background:radial-gradient(circle at 50% 75%, #e8788a 0 34%, #5c1c24 36%);box-shadow:0 0 0 2px #2b1010';
    singer.append(mouth);
    track(singer, [[200, { y: size * 1.6, o: 0 }], [220, { o: 1 }, OUT], [700, { y: 0 }], [note, {}, OUT], [note + 200, { r: -8, sy: 1.06 }], ...range(14, (beat): Key => [note + 300 + beat * 220, { r: beat % 2 ? -9 : -6 }, SOFT]), [4200, { r: 0, sy: 1 }], [4500, {}, IN], [4900, { y: size * 1.8 }]]);
    track(mouth, [[note - 60, { s: 0 }, OUT], [note + 120, { s: 1 }], ...range(20, (beat): Key => [note + 200 + beat * 140, { sy: beat % 2 ? 1.1 : 0.92 }]), [4150, {}], [4250, { s: 0 }]]);
    range(9, (index) => {
      const ring = b.prop(svg('0 0 100 100', '<circle cx="50" cy="50" r="48" fill="none" stroke="#ffcf4a" stroke-width="1.4"/>'), from.x, from.y - size * 0.1, b.box.height * 2.2);
      const at = note + index * 340;
      track(ring, [[at, { s: 0.05, o: 0.9 }], [at + 1300, { s: 1, o: 0 }]]);
    });
    b.voice('meow5', note, 1.3, 0.6);
    b.say('theremin', note + 100);
    b.say('jingle', 2100, 2500, 2900, 3300, 3700);
    b.say('crackle', 2300, 3100, 3800);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#3a1420, #6b2432)');
    const high = Math.min(p.room * 0.52, p.width * 0.4);
    const mid = p.width / 2;
    const stage = p.floor - p.room * 0.09;
    p.prop('', mid, p.width, p.room * 0.12).style.background = 'linear-gradient(#c98f52, #8a5a30)';
    const beam = p.prop('', mid, high * 1.9, p.room * 1.02, stage + p.room * 0.03);
    beam.style.background = 'linear-gradient(#fff2b044, #fff2b01c)';
    beam.style.clipPath = 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)';
    // Boxes to both sides, each with its audience.
    const boxes: { x: number; y: number }[] = [];
    const boxWide = Math.min(p.width * 0.27, p.room * 0.4);
    const rows = 3;
    for (const side of [-1, 1]) {
      range(rows, (row) => {
        const x = mid + side * (p.width / 2 - boxWide * 0.5);
        const foot = p.floor - p.room * (0.1 + row * 0.29);
        boxes.push({ x, y: foot - boxWide * 0.4 });
        const niche = p.prop('', x, boxWide, boxWide * 0.86, foot);
        niche.style.cssText += ';border-radius:44% 44% 0 0;background:radial-gradient(circle at 50% 80%, #8c3a3a, #3f1018)';
        for (const seat of [-1, 1]) {
          const head = boxWide * 0.4;
          const fan = p.prop(headSvg(row * 2 + (seat > 0 ? 1 : 0) + (side > 0 ? 3 : 0)), x + seat * boxWide * 0.23, head, head * 0.87, foot - boxWide * 0.2);
          track(fan, [...range(10, (beat): Key => [800 + beat * 480, { r: (beat % 2 ? 5 : -5) * seat }, SOFT]), ...range(9, (beat): Key => [5650 + beat * 190, { y: beat % 2 ? -head * 0.16 : 0 }, SOFT])]);
        }
        p.prop(svg('0 0 100 34', '<path d="M0 4 H100 V20 C88 34 70 26 50 32 C30 26 12 34 0 20 Z" fill="#a5303f" stroke="#e0b04a" stroke-width="3" stroke-linejoin="round"/><path d="M14 8 q11 14 22 0 M39 8 q11 14 22 0 M64 8 q11 14 22 0" fill="none" stroke="#e0b04a" stroke-width="2.6"/>'), x, boxWide * 1.04, boxWide * 0.34, foot + boxWide * 0.04);
      });
    }
    const singer = p.prop(catSitSvg(5, 'calm').replace(/<\/svg>$/, `${GOWN}</svg>`), mid, high * (50 / 64), high, stage);
    const singing = p.prop(catSitSvg(5, 'happy').replace(/<\/svg>$/, `${GOWN}${MOUTH(true)}</svg>`), mid, high * (50 / 64), high, stage);
    const [sing, end] = [1200, 5400];
    track(singer, [[100, { y: high * 1.3 }, OUT], [700, { y: 0 }], [sing, { sy: 1.06 }], [sing + 10, { o: 0 }], [end, { o: 1 }, SOFT], [end + 400, { sy: 0.84, r: 10 }], [end + 1000, {}, SOFT], [end + 1400, { sy: 1, r: 0 }]]);
    track(singing, [[sing - 1, { o: 0 }], [sing, { o: 1 }], ...range(16, (beat): Key => [sing + 200 + beat * 245, { sy: beat % 2 ? 1.05 : 1, r: beat % 2 ? 3 : -3 }, SOFT]), [end, { sy: 1, r: 0 }], [end + 1, { o: 0 }]]);
    // What it sings, as a line: up, a trill, down and up again, to every box in the house.
    const [w, h] = [p.width - boxWide * 1.7, p.room * 0.6];
    const wide = Math.max(w, p.width * 0.52);
    const song = 'M100 98 C96 70 40 92 24 66 C10 40 40 30 48 48 C56 66 28 70 30 44 C32 18 66 16 78 34 q5 -16 10 0 t10 0 t10 0 t10 0 C140 60 182 66 178 36 C174 12 146 20 152 38 C160 56 190 40 184 10'
      .replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${((x / 200) * wide).toFixed(1)} ${((y / 100) * h).toFixed(1)}`);
    const line = p.prop(`<svg viewBox="0 0 ${wide} ${h}" aria-hidden="true">${[['#8c5a14', 11], ['#ffd45c', 7], ['#fff6cc', 2]].map(([color, thick]) => `<path class="song" pathLength="1" stroke-dasharray="1 2" d="${song}" fill="none" stroke="${color}" stroke-width="${thick}" stroke-linecap="round"/>`).join('')}</svg>`, mid, wide, h, stage - high * 0.62);
    for (const path of line.querySelectorAll('.song')) animate(path, [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], sing + 50, 3700, 'linear');
    track(line, [[sing, { y: 0 }], [end, {}, OUT], [end + 700, { y: -p.room * 0.1, o: 0 }]]);
    range(18, (index) => {
      const place = boxes[index % boxes.length]!;
      const tall = high * 0.24;
      const to = mid + (((index * 5) % 11) / 10 - 0.5) * Math.min(p.width * 0.62, high * 2.2);
      const rose = p.prop(ROSE, to, tall * 0.48, tall, p.floor - p.room * (0.02 + (index % 3) * 0.018));
      rose.style.transformOrigin = '50% 50%';
      const at = 5700 + index * 95;
      const land = p.floor - tall;
      track(rose, [[at, { x: place.x - to, y: place.y - land, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 420, { x: (place.x - to) * 0.45, y: place.y - land - p.room * 0.14, r: 260 }, IN], [at + 900, { x: 0, y: 0, r: 450 + (index % 5) * 9 - 18 }]]);
    });
    p.voice('meow4', sing, 0.9, 0.6);
    p.voice('trill1', sing + 1500, 1, 0.6);
    p.voice('meow5', sing + 2500, 1.2, 0.6);
    p.say('fiddle', 600, 2300, 4000);
    p.say('swish', 5800, 6300, 6800);
  }],
  show: { shapes: ['petal', 'heart', 'star'], colors: ['#d9263a', '#ffd45c', '#7a2f8c', '#ffffff'] },
};
export default day;
