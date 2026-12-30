/** Presidents' Day: a cherry tree is chopped, honestly, and the tiles roll down as cherries; cats on ropes carve a mountain, and one nose is tickled. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catFace, catSitSvg } from '../../ui/pets';

const CHERRY = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 10 C14 5 17 2 22 0" fill="none" stroke="#5a7a2c" stroke-width="2.4" stroke-linecap="round"/><circle cx="15" cy="18" r="11" fill="#d0243c" stroke="#6b0c1c" stroke-width="1.8"/><path d="M9 15 C10 12 12 11 14 11" fill="none" stroke="#ff9aa6" stroke-width="2.6" stroke-linecap="round"/></svg>';
const STONE = { fur: '#b4b8bc', line: '#5a6168', mark: '#949aa0' };

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height, bottom } = b.box;
    const view = b.view;
    const chops = [900, 1350, 1800];
    const falls = 2250;
    const trunk = Math.min(width * 0.16, 56);
    // The tiles are its crown: green behind them, red on them. The trunk stands under it, before the board's lower edge.
    const crown = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M100 4 C130 -2 150 12 158 26 C186 26 200 52 190 76 C206 100 196 132 172 140 C164 168 130 176 104 164 C76 178 42 168 34 142 C8 134 -4 104 10 78 C0 50 16 26 44 26 C54 8 78 -2 100 4 Z" fill="#6fa84a" stroke="#345a1c" stroke-width="3"/></svg>`, b.mid.x, b.mid.y - height * 0.04, width * 1.06, height * 0.96, true);
    const stem = b.prop('<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0 H40 L44 170 L58 200 H2 L16 170 Z" fill="#8a5a34" stroke="#3a2210" stroke-width="4"/></svg>', b.mid.x, bottom - height * 0.1, trunk, height * 0.4, true);
    b.layer.prepend(stem);
    for (const el of [crown, stem]) el.style.transformOrigin = el === crown ? '50% 118%' : '50% 100%';
    const shake: Key[] = chops.flatMap((at): Key[] => [[at, { r: 0 }], [at + 60, { r: 3 }], [at + 130, { r: -2 }], [at + 220, { r: 0 }]]);
    track(crown, [[150, { s: 0, o: 0 }], [160, { o: 1 }, OUT], [600, { s: 1 }], ...shake, [falls, {}, IN], [falls + 1000, { r: 84 }], [falls + 1100, { o: 1 }], [falls + 1500, { o: 0 }]]);
    track(stem, [[150, { sy: 0 }, OUT], [500, { sy: 1 }], ...shake, [falls, {}, IN], [falls + 1000, { r: 84 }], [falls + 1500, { o: 0 }]]);
    for (const tile of b.tiles) {
      const ripe = 250 + b.random() * 500;
      const cherry = cover(tile, 'inset:-3%', CHERRY);
      track(cherry, [[ripe, { s: 0 }, OUT], [ripe + 220, { s: 1.15 }], [ripe + 320, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[ripe + 60, { o: 1 }], [ripe + 260, { o: 0 }]]);
      const drop = bottom - tile.y - b.size * 0.4;
      // Shaken off, the lower ones first; then all of them roll down the hill to the right.
      const loose = falls - 250 + (1 - tile.row / b.rows) * 200 + b.random() * 700;
      const fall = 220 + Math.sqrt(Math.max(0, drop)) * 17;
      const roll = view.width / 2 - tile.dx + b.size * 2;
      track(tile.el, [...chops.flatMap((at): Key[] => [[at, { x: 0, y: 0 }], [at + 70, { x: (b.random() - 0.5) * 8, y: 4 }], [at + 170, { x: 0, y: 0 }]]), [loose, {}, IN], [loose + fall, { x: b.size * 0.4, y: drop, r: 60 }, OUT], [loose + fall + 110, { x: b.size * 0.9, y: drop - b.size * 0.7, r: 130 }, IN], [loose + fall + 220, { x: b.size * 1.4, y: drop, r: 200 }, IN], [loose + fall + 1050, { x: roll, y: drop + (view.height - bottom) * 0.3, r: 200 + roll }]]);
    }
    const size = Math.min(width * 0.4, 150);
    const axe = b.prop(svg('0 0 100 100', '<path d="M44 96 L58 14" stroke="#4a2c12" stroke-width="11" stroke-linecap="round"/><path d="M44 96 L58 14" stroke="#c98f52" stroke-width="6.6" stroke-linecap="round"/><path d="M50 14 L66 17 L62 38 L47 35 Z" fill="#8a949c" stroke="#33383c" stroke-width="3" stroke-linejoin="round"/><path d="M48 14 C38 8 24 8 14 14 C20 24 22 32 18 42 C28 42 40 40 46 35 Z" fill="#dfe6ea" stroke="#33383c" stroke-width="3" stroke-linejoin="round"/>'), b.mid.x + trunk * 0.4 + size * 0.42, bottom - height * 0.14, size);
    axe.style.transformOrigin = '44% 96%';
    held(b, axe, 0, [0.45, 0.9], -30, [[400, { x: view.width, r: 40 }, OUT], [750, { x: 0, r: 40 }], ...chops.flatMap((at): Key[] => [[at - 120, { r: 48 }, IN], [at, { r: -16 }], [at + 70, { r: -16 }, SOFT], [at + 250, { r: 40 }]]), [falls + 150, {}, IN], [falls + 700, { x: view.width }]]);
    b.say('tok', ...chops);
    b.say('crackle', falls);
    b.say('thud', falls + 1000);
    b.say('hop', falls + 700, falls + 1000, falls + 1300, falls + 1700);
  }],
  win: [9000, (p) => {
    p.sky('linear-gradient(#7cb8e6, #dcedf6)');
    const [w, h] = [p.width, p.room];
    const count = w > h * 1.25 ? 4 : 3;
    const r = Math.min((w / count) * 0.4, h * 0.21);
    const step = Math.min(w / count, r * 2.7);
    const mid = w / 2;
    const top = p.floor - h * 0.86;
    // The rock, with room at both sides, and trees at its foot.
    const rock = (color: string, lift: number) => `<path d="M0 ${h} V${h * 0.42} L${w * 0.08} ${h * 0.3 - lift} L${w * 0.2} ${h * 0.17 - lift} L${w * 0.34} ${h * 0.1 - lift} L${w * 0.5} ${h * 0.13 - lift} L${w * 0.68} ${h * 0.08 - lift} L${w * 0.82} ${h * 0.18 - lift} L${w * 0.94} ${h * 0.33 - lift} L${w} ${h * 0.4} V${h} Z" fill="${color}"/>`;
    p.prop(`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${rock('#8d949a', h * 0.02)}${rock('#a3a9ae', 0)}<path d="M${w * 0.2} ${h * 0.2} L${w * 0.16} ${h * 0.6} M${w * 0.5} ${h * 0.15} L${w * 0.48} ${h * 0.24} M${w * 0.84} ${h * 0.24} L${w * 0.88} ${h * 0.7}" stroke="#7d848a" stroke-width="4" fill="none"/></svg>`, mid, w, h);
    const faces = range(count, (index) => ({ x: mid + (index - (count - 1) / 2) * step, y: top + h * 0.33 + (index % 2 ? h * 0.05 : 0) }));
    const carve = (index: number) => 1200 + index * 240;
    const ms = 2300;
    const itchy = 1;
    const tickle = 4700;
    const sneeze = 5900;
    for (const [index, { x, y }] of faces.entries()) {
      const box = r * 3;
      const draw = (mood: 'calm' | 'scared' | 'happy') => svg('0 0 60 60', `<path d="M10 60 C12 48 20 44 30 44 C40 44 48 48 50 60 Z" fill="#a9adb1" stroke="${STONE.line}" stroke-width="1.6"/>${catFace(30, 30, 18, STONE, mood)}`);
      const face = p.prop(draw('calm'), x, box, box, y + box / 2);
      // Out of the rock from above, as the chisels come down.
      face.animate([{ clipPath: 'inset(0 -10% 100% -10%)' }, { clipPath: 'inset(0 -10% 0 -10%)' }], { delay: carve(index), duration: ms, fill: 'both' });
      if (index === itchy) {
        const eyes = p.prop(draw('scared'), x, box, box, y + box / 2);
        track(face, [[tickle + 500, { o: 1 }], [tickle + 501, { o: 0 }], [sneeze + 900, {}], [sneeze + 901, { o: 1 }]]);
        track(eyes, [[tickle + 499, { o: 0 }], [tickle + 500, { o: 1 }, SOFT], [tickle + 800, { r: -4 }, SOFT], [sneeze - 200, { r: -9, sy: 1.06 }, IN], [sneeze, { r: 8, sy: 0.9 }, OUT], [sneeze + 300, { r: 0, sy: 1 }], [sneeze + 900, {}], [sneeze + 901, { o: 0 }]]);
      }
      const size = r * 1.05;
      const down = y + box * 0.72;
      const line = p.prop('', x, 3, h * 1.3, down - size * 0.8);
      line.style.background = '#6b4a2c';
      const extra = '<path d="M12 10 C12 0 38 0 38 10 Z" fill="#ffcf4a" stroke="#6b4a10" stroke-width="1.8"/><path d="M8 10 H42" stroke="#6b4a10" stroke-width="2.6" stroke-linecap="round"/>';
      const cat = p.prop(catSitSvg([0, 3, 1, 5][index]!, 'happy').replace(/<\/svg>$/, `${extra}</svg>`), x, size * (50 / 64), size, down);
      const from = carve(index);
      const ride: Key[] = [[from - 500, { y: -h * 0.95 }, OUT], [from, { y: -box * 1.1 }], ...range(12, (beat): Key => [from + ((beat + 1) / 12) * ms, { y: -box * 1.1 * (1 - (beat + 1) / 12), x: beat % 2 ? r * 0.3 : -r * 0.3 }, SOFT])];
      const blown = index === itchy;
      const after: Key[] = blown
        ? [[tickle - 300, { x: 0, y: 0 }, SOFT], [tickle, { x: r * 0.1, y: -box * 0.02 }], [sneeze, {}, OUT], [sneeze + 500, { x: r * 0.8, y: h * 0.16, s: 1.7, r: 30 }, SOFT], [sneeze + 1200, { x: 0, y: 0, s: 1, r: -10 }, SOFT], [sneeze + 1700, { r: 5 }, SOFT], [sneeze + 2100, { r: 0 }]]
        : [[tickle - 300, { x: 0, y: 0 }], [sneeze, {}, OUT], [sneeze + 300, { x: (index < itchy ? -1 : 1) * r * 0.5, r: (index < itchy ? 1 : -1) * 12 }, SOFT], [sneeze + 1000, { x: 0, r: 0 }]];
      track(cat, [...ride, ...after]);
      track(line, [...ride, ...after].map(([at, pose, easing]): Key => [at, { ...(pose.x === undefined ? {} : { x: pose.x }), ...(pose.y === undefined ? {} : { y: Math.min(0, pose.y) }) }, easing]));
      range(6, (index2) => {
        const chip = p.prop('', x + (index2 - 2.5) * r * 0.3, r * 0.16, r * 0.13, y);
        chip.style.cssText += ';background:#c4c8cc;border-radius:3px';
        const at = from + index2 * 380;
        track(chip, [[at, { o: 0 }], [at + 10, { o: 1 }, IN], [at + 700, { y: h * 0.6, r: 300 }], [at + 710, { o: 0 }]]);
      });
    }
    // The feather was only for the dust.
    const { x, y } = faces[itchy]!;
    const feather = p.prop(svg('0 0 40 60', '<path d="M20 60 C20 40 18 26 24 4 C38 14 36 38 21 46 C8 40 8 18 24 4" fill="#ffffff" stroke="#5a6168" stroke-width="2.2" stroke-linejoin="round"/>'), x + r * 0.12, r * 0.6, r * 1.3, y + r * 1.45);
    track(feather, [[tickle - 200, { o: 0 }], [tickle, { o: 1 }], ...range(7, (beat): Key => [tickle + 100 + beat * 130, { r: beat % 2 ? 24 : -24 }, SOFT]), [sneeze, { r: 0 }, OUT], [sneeze + 1400, { x: w * 0.3, y: -h * 0.4, r: 400 }], [sneeze + 1900, { o: 0 }]]);
    range(9, (index) => {
      const puff = p.prop('', x, r * 0.8, r * 0.8, y + r * 0.9);
      puff.style.cssText += ';transform-origin:50% 50%;border-radius:50%;background:#ffffffb0';
      const angle = (index / 9) * Math.PI * 2;
      track(puff, [[sneeze, { s: 0.2, o: 0 }], [sneeze + 10, { o: 1 }, OUT], [sneeze + 700, { x: Math.cos(angle) * r * 2.4, y: Math.sin(angle) * r * 1.6, s: 1.3, o: 0 }]]);
    });
    const pines = Math.max(6, Math.round(w / 48));
    p.prop(`<svg viewBox="0 0 ${pines * 40} 60" preserveAspectRatio="none" aria-hidden="true">${range(pines, (index) => `<path d="M${index * 40 + 20} ${index % 2 ? 2 : 14} L${index * 40 + 42} 60 H${index * 40 - 2} Z" fill="${index % 2 ? '#2f6b4a' : '#3f8058'}"/>`).join('')}</svg>`, mid, w * 1.04, h * 0.15);
    p.say('clank', ...range(9, (index) => 1300 + index * 330));
    p.say('squeak', tickle + 100, tickle + 500);
    p.say('gust', sneeze - 400);
    p.say('zap', sneeze);
    p.say('boom', sneeze + 20);
    p.voice('meow3', sneeze + 500);
  }],
  show: { shapes: ['star', 'leaf', 'flower'], colors: ['#d0243c', '#ffffff', '#3a6ab8', '#b4b8bc'] },
};
export default day;
