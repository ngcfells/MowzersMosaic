/** Work Like a Dog Day: mail, sheep, sled, sofa: a dog fetches the tiles for four jobs in one minute; a clock runs, a dog does everything, and the cat turns the sign to closed. */
import { IN, OUT, SOFT, cover, curledCat, dogSide, range, svg, track, walk, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg, dogCoat, dogFace } from '../../ui/pets';
import { tailRoot } from '../../ui/tabby-marks';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const [turns, runs] = [100, 900];
    const each = 1060;
    // Four strips of the board, four trades.
    const looks = [
      { back: '#f4e8d0', art: '<path d="M4 8 H36 V32 H4 Z" fill="#fffaf0" stroke="#8c6c44" stroke-width="2"/><path d="M4 8 L20 22 L36 8" fill="none" stroke="#8c6c44" stroke-width="2"/><circle cx="20" cy="25" r="3" fill="#d8443c"/>' },
      { back: '#8ccc64', art: '<path d="M9 27 C2 25 4 15 11 16 C12 8 22 8 23 13 C30 9 35 17 31 21 C35 28 27 32 23 29 C18 33 11 32 9 27 Z" fill="#fff" stroke="#4c4c54" stroke-width="2"/><ellipse cx="32" cy="18" rx="4" ry="5" fill="#4c4c54"/><path d="M14 31 V36 M24 31 V36" stroke="#4c4c54" stroke-width="2.600" stroke-linecap="round"/>' },
      { back: '#d4ecf8', art: '<path d="M4 6 H36 V34 H4 Z" fill="#f4fcff" stroke="#8cbcd8" stroke-width="2"/><path d="M9 12 h8 M9 12 v7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' },
      { back: '#c86c74', art: '<path d="M5 5 H35 V35 H5 Z" fill="#dc8088" stroke="#6c2430" stroke-width="2"/><circle cx="20" cy="20" r="2.800" fill="#6c2430"/><path d="M10 10 L17 17 M30 10 L23 17 M10 30 L17 23 M30 30 L23 23" stroke="#b05460" stroke-width="2.600" stroke-linecap="round"/>' },
    ];
    const strip = (row: number) => Math.min(3, Math.floor((row / b.rows) * 4));
    const yOf = (job: number) => top + ((job + 0.500) / 4) * height;
    const tall = Math.max(44, Math.min(height * 0.210, 92));
    const long = (tall * 100) / 60;
    const gear = [
      '<path d="M66 3 H92 V8 H66 Z" fill="#2c4c94" stroke="#141c3c" stroke-width="1.600"/><path d="M69 3 C69 -5 87 -5 87 3 Z" fill="#2c4c94" stroke="#141c3c" stroke-width="1.600"/><path d="M28 26 H52 V44 H28 Z" fill="#a87448" stroke="#3c2410" stroke-width="2"/><path d="M28 26 L40 36 L52 26" fill="none" stroke="#3c2410" stroke-width="2"/>',
      '<path d="M68 33 h16 l-3 7 h-10 Z" fill="#d8443c" stroke="#4c1010" stroke-width="1.800" stroke-linejoin="round"/>',
      '<path d="M50 22 L58 42 M64 24 C58 30 58 38 62 42 M56 32 H-30" fill="none" stroke="#d8443c" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M66 6 C70 -4 88 -4 92 6 Z" fill="#ffc83c" stroke="#6c4c04" stroke-width="1.800"/><path d="M62 6 H95" stroke="#6c4c04" stroke-width="3" stroke-linecap="round"/>',
    ];
    for (const tile of b.tiles) {
      const own = b.random();
      const job = strip(tile.row);
      const face = cover(tile, `inset:-1px;background:${looks[job]!.back}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%">${looks[job]!.art}</svg>`);
      track(face, [[turns + own * 300 + job * 60, { o: 0 }], [turns + own * 300 + job * 60 + 220, { o: 1 }]]);
      const way = job % 2 ? -1 : 1;
      const part = way > 0 ? (tile.x - left) / width : (right - tile.x) / width;
      const begin = runs + job * each;
      const met = begin + 200 + part * 460;
      const out = way * (b.view.width * 0.600 + width);
      if (job === 0) track(tile.el, [[met, { x: 0, y: 0 }, OUT], [met + 160, { y: -b.size * (1 + own * 1.500), r: own * 200 - 100, s: 0.700 }, IN], [met + 380, { x: way * width * 0.120, y: yOf(0) - tile.y, s: 0.150 }], [met + 390, { o: 0 }]]);
      else if (job === 1) track(tile.el, [[met - 60, { y: 0 }, OUT], ...range(7, (hop): Key => [met + 40 + hop * 120, { x: out * ((hop + 1) / 7), y: hop % 2 ? 0 : -b.size * (0.500 + own * 0.400), r: hop % 2 ? 6 : -6 }, SOFT])]);
      // The snow goes on a heap on the sled, and the heap goes.
      else if (job === 2) { const [hx, hy] = [((own * 7.550) % 1) - 0.500, own]; track(tile.el, [[met, { x: 0, y: 0 }, OUT], [met + 180, { x: way * long * 0.200, y: -b.size * 0.800, s: 0.750 }, SOFT], [met + 330, { x: way * width * (0.900 - part) - tile.dx * 0.100 + hx * long * 0.500, y: yOf(2) - tile.y - hy * tall * 0.350, r: own * 40 - 20 }, IN], [begin + 1350, { x: out * 1.200 }]]); }
      else track(tile.el, [[met, { y: 0 }, OUT], [met + 100, { y: -b.size * 0.450 }, SOFT], [met + 200, { y: -b.size * 0.300, x: way * b.size * 0.300 }, IN], [Math.min(5560, met + 1050), { x: out, y: -b.size * 0.300 }]]);
    }
    for (const [job, extra] of gear.entries()) {
      const way = job % 2 ? -1 : 1;
      const begin = runs + job * each;
      const dog = b.prop(dogSide(0).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${extra}</svg>`), b.mid.x, yOf(job), long, tall);
      dog.style.zIndex = '7';
      const far = width / 2 + b.view.width * 0.300 + long;
      track(dog, [[begin - 100, { x: -way * far, sx: way }], ...range(10, (step): Key => [begin + step * 110, { x: -way * far + ((way * far * 2) / 9) * step, y: step % 2 ? 0 : -tall * 0.160, r: way * (step % 2 ? 5 : -5) }, SOFT]), [begin + 1000, { o: 1 }], [begin + 1010, { o: 0 }]]);
      walk(dog, begin, 990, 5);
      b.say('scuttle', begin + 200, begin + 500);
    }
    b.say('rattle', runs + 300);
    b.voice('goat', runs + each + 300, 1.100, 0.400);
    b.say('skate', runs + 2 * each + 300);
    b.say('stomp', runs + 3 * each + 300, runs + 3 * each + 600);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f8e0b8, #f0cc98)');
    const L = '#3c2418';
    const S = `stroke="${L}" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round"`;
    p.prop('', mid, w, h * 0.130).style.background = 'repeating-linear-gradient(90deg, #0001 0 2px, transparent 2px 60px), #b07c50';
    const span = Math.min(w * 0.960, h * 1.250);
    const closes = 7000;
    // The clock, in no doubt at all.
    const clock = p.prop(svg('0 0 100 100', `<circle cx="50" cy="50" r="45" fill="#fffaf0" stroke="${L}" stroke-width="6"/>${range(12, (one) => `<path d="M50 11 V${one % 3 ? 16 : 21}" stroke="${L}" stroke-width="4" stroke-linecap="round" transform="rotate(${one * 30} 50 50)"/>`).join('')}<path class="hour" d="M50 54 V30" stroke="${L}" stroke-width="6" stroke-linecap="round" style="transform-origin:50px 50px"/><path class="minute" d="M50 56 V18" stroke="#d8443c" stroke-width="4" stroke-linecap="round" style="transform-origin:50px 50px"/><circle cx="50" cy="50" r="4" fill="${L}"/>`), mid - span * (phone ? 0.280 : 0.240), h * 0.200, h * 0.200, p.floor - h * 0.620);
    clock.querySelector('.hour')!.animate([{ transform: 'rotate(270deg)' }, { transform: 'rotate(510deg)' }], { duration: closes - 300, fill: 'both' });
    clock.querySelector('.minute')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(2880deg)' }], { duration: closes - 300, fill: 'both' });
    // The door, the sign, the street behind the glass.
    const doorX = mid + span * 0.330;
    p.prop(svg('0 0 100 190', `<path d="M4 4 H96 V188 H4 Z" fill="#3c8478" ${S}/><path class="day" d="M16 18 H84 V104 H16 Z" fill="#a8dcf4" ${S}/><path d="M16 120 H84 V174 H16 Z" fill="#2c6c60" ${S}/><circle cx="86" cy="112" r="4.600" fill="#ffd84c" stroke="${L}" stroke-width="2"/>`), doorX, h * 0.320, h * 0.608, p.floor - h * 0.110).querySelector('.day')!.animate([{ fill: '#a8dcf4' }, { fill: '#a8dcf4', offset: 0.550 }, { fill: '#f4a85c', offset: 0.850 }, { fill: '#34407c' }], { duration: closes + 400, fill: 'both' });
    const sign = p.prop(`<div style="position:relative;width:100%;height:100%"><svg viewBox="0 0 80 50" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M20 14 L40 2 L60 14" fill="none" stroke="${L}" stroke-width="2.600"/><path class="plate" d="M4 13 H76 V47 H4 Z" fill="#7cd06c" ${S}/><text class="open" x="40" y="36" text-anchor="middle" font-size="18" font-weight="900" font-family="system-ui, sans-serif" fill="#143c14">OPEN</text><text class="closed" x="40" y="36" text-anchor="middle" font-size="16.500" font-weight="900" font-family="system-ui, sans-serif" fill="#fff" opacity="0">CLOSED</text></svg></div>`, doorX, h * 0.205, h * 0.128, p.floor - h * 0.430);
    sign.style.zIndex = '3';
    sign.style.transformOrigin = '50% 10%';
    track(sign, [[0, { r: 0 }], [closes, { sx: 1 }, IN], [closes + 170, { sx: 0.020 }, OUT], [closes + 340, { sx: 1, r: 0 }, SOFT], [closes + 500, { r: 9 }, SOFT], [closes + 700, { r: -6 }, SOFT], [closes + 900, { r: 0 }]]);
    const flip = (part: string, frames: Keyframe[]) => sign.querySelector(part)!.animate(frames, { delay: closes + 170, duration: 1, fill: 'both' });
    flip('.plate', [{ fill: '#7cd06c' }, { fill: '#d8443c' }]);
    flip('.open', [{ opacity: 1 }, { opacity: 0 }]);
    flip('.closed', [{ opacity: 0 }, { opacity: 1 }]);
    // The counter, and on it the management.
    const counterX = mid - span * 0.260;
    const counterTop = p.floor - h * 0.330;
    p.prop(`<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 8 H96 V59 H4 Z" fill="#c88c5c" stroke="${L}" stroke-width="2.800" vector-effect="non-scaling-stroke"/><path d="M0 1 H100 V11 H0 Z" fill="#e8b484" stroke="${L}" stroke-width="2.800" vector-effect="non-scaling-stroke"/><path d="M14 20 H46 V50 H14 Z M54 20 H86 V50 H54 Z" fill="none" stroke="${L}" stroke-width="2" vector-effect="non-scaling-stroke" opacity="0.500"/></svg>`, counterX, span * 0.420, h * 0.270, p.floor - h * 0.060).style.zIndex = '4';
    const boss = p.prop(curledCat(1), counterX, h * 0.260, h * 0.130, counterTop + 2);
    boss.style.zIndex = '4';
    track(boss, [...range(12, (one): Key => [one * 520, { sy: one % 2 ? 1.050 : 0.980 }, SOFT]), [closes - 700, { sy: 1 }], [closes - 699, { o: 0 }]]);
    // One dog. He is wherever you look.
    const tall = h * 0.240;
    const long = (tall * 100) / 60;
    const jobs: { extra: string; from: number; x: number; y: number; way: 1 | -1; sound: 'jingle' | 'swish' | 'stamp' | 'clank' | 'squeak' | 'tok' }[] = [
      { extra: '<path d="M92 30 L106 56" stroke="#8c6440" stroke-width="4" stroke-linecap="round"/><path d="M98 50 L116 58 L104 64 L96 58 Z" fill="#fff" stroke="#3c2418" stroke-width="1.800"/>', from: 300, x: 0.050, y: 0.030, way: 1, sound: 'swish' },
      { extra: '<path d="M84 -12 H112 V6 H84 Z" fill="#e8b45c" stroke="#3c2418" stroke-width="2"/><path d="M80 6 H116 V26 H80 Z" fill="#c8905c" stroke="#3c2418" stroke-width="2"/><path d="M94 -12 V6 M96 6 V26" stroke="#f4e0b0" stroke-width="4"/>', from: 1400, x: -0.120, y: 0.030, way: -1, sound: 'stamp' },
      { extra: '<path d="M89 26 C96 20 104 26 102 34 L96 40 L88 34 Z" fill="#5cc4e8" stroke="#143c54" stroke-width="2"/><path d="M106 20 l8 -5 M108 28 h9 M106 36 l7 5" stroke="#5cc4e8" stroke-width="2.600" stroke-linecap="round"/>', from: 2500, x: 0.130, y: 0.030, way: 1, sound: 'squeak' },
      { extra: '<path d="M90 27 h24 c0 10 -24 10 -24 0 Z" fill="#fff" stroke="#3c2418" stroke-width="2"/><path d="M96 20 q-4 -6 0 -11 M106 20 q-4 -6 0 -11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', from: 3600, x: -0.050, y: 0.030, way: -1, sound: 'clank' },
      { extra: '<path d="M88 24 C100 14 112 20 110 30 C108 38 94 38 88 30 Z" fill="#fff4d8" stroke="#3c2418" stroke-width="2"/><path d="M94 27 h10" stroke="#3c2418" stroke-width="1.600"/>', from: 4700, x: 0.080, y: 0.030, way: 1, sound: 'jingle' },
    ];
    const last = 5800;
    const wrap = (extra: string) => dogSide(0).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${extra}</svg>`);
    for (const { extra, from, x, y, way, sound } of jobs) {
      const dog = p.prop(wrap(extra), mid + span * x, long, tall, p.floor - h * y);
      dog.style.zIndex = '6';
      const far = span * 0.500 + long + (w - span) / 2;
      track(dog, [[from, { x: -way * far, sx: way, o: 0 }], [from + 1, { o: 1 }], ...range(4, (step): Key => [from + (step + 1) * 80, { x: -way * far * (1 - (step + 1) / 4), y: step % 2 ? 0 : -tall * 0.120, r: way * (step % 2 ? 5 : -5) }, SOFT]), ...range(4, (step): Key => [from + 420 + step * 90, { x: step % 2 ? 0 : way * h * 0.020, r: step % 2 ? way * -3 : way * 4 }, SOFT]), [from + 760, { x: 0, r: 0 }, IN], [from + 1090, { x: way * far, y: -tall * 0.060 }], [from + 1099, { o: 0 }]]);
      walk(dog, from, 320, 2);
      walk(dog, from + 760, 330, 2);
      p.say(sound, from + 440, from + 620);
    }
    // And that is the day. All of him sits down at once.
    const spentX = mid + span * (phone ? 0.060 : 0.050);
    const spent = p.prop(wrap(''), spentX, long, tall, p.floor - h * 0.030);
    spent.style.zIndex = '6';
    track(spent, [[last, { x: -span * 0.500 - long - (w - span) / 2, o: 0 }], [last + 1, { o: 1 }], ...range(6, (step): Key => [last + (step + 1) * 170, { x: -(span * 0.500 + long + (w - span) / 2) * (1 - (step + 1) / 6), y: step % 2 ? 0 : -tall * 0.050, r: step % 2 ? 3 : -3 }, SOFT]), [closes + 200, { r: 0, sy: 1 }, SOFT], [closes + 500, { sy: 0.940 }], [closes + 501, { o: 0 }]]);
    const coatOf = dogCoat(0);
    const edge = `stroke="${coatOf.line}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"`;
    const flat = p.prop(svg('0 0 120 50', `<path d="M12 40 C0 38 -2 28 4 24" fill="none" stroke="${coatOf.line}" stroke-width="7" stroke-linecap="round"/><path d="M12 40 C0 38 -2 28 4 24" fill="none" stroke="${coatOf.fur}" stroke-width="4" stroke-linecap="round"/><path d="M10 47 C6 28 28 22 52 24 C74 25 88 30 88 47 Z" fill="${coatOf.fur}" ${edge}/>${tailRoot('M12 40 C0 38 -2 28 4 24', 4, coatOf.fur, 24)}<path d="M18 48 C18 40 42 40 42 48 Z M78 48 C78 41 114 41 114 48 Z" fill="${coatOf.fur}" ${edge}/>${dogFace(92, 32, 13, coatOf)}`).replace('<svg ', '<svg overflow="visible" '), spentX, long * 1.200, long * 0.500, p.floor - h * 0.030);
    flat.style.zIndex = '6';
    p.say('thud', closes + 620);
    track(flat, [[closes + 500, { o: 0 }], [closes + 501, { o: 1, sy: 1.300 }, IN], [closes + 640, { sy: 0.880 }, SOFT], [closes + 800, { sy: 1 }, SOFT], ...range(4, (one): Key => [closes + 1200 + one * 380, { sy: one % 2 ? 1 : 1.050 }, SOFT])]);
    // It has been a hard day for the cat also.
    const bossTall = h * 0.300;
    const coat = catCoat(1);
    const clerk = p.prop(catSitSvg(1, 'calm', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, '', [[1, [47, 20]]])}</svg>`), doorX - h * 0.170, bossTall * 0.780, bossTall, p.floor - h * 0.060);
    clerk.style.zIndex = '5';
    const from = counterX - (doorX - h * 0.170);
    track(clerk, [[closes - 701, { o: 0, x: from, y: counterTop - (p.floor - h * 0.060) }], [closes - 700, { o: 1, sy: 0.500 }, OUT], [closes - 520, { sy: 1.050 }, OUT], [closes - 330, { x: from * 0.500, y: counterTop - (p.floor - h * 0.060) - h * 0.080, sy: 1 }, IN], [closes - 90, { x: 0, y: 0 }, SOFT], [closes, { r: 6 }, OUT], [closes + 180, { r: -5 }, SOFT], [closes + 450, { r: 0 }], [9300, { r: 0 }, SOFT], [9650, { r: -5 }]]);
    p.say('tok', ...range(12, (one) => 250 + one * 500));
    p.say('jingle', closes + 100);
    p.voice('meow4', closes - 600, 0.900);
    p.voice('purr', closes + 1500);
  }],
  show: { shapes: ['bone', 'paw', 'star'], colors: ['#c88c50', '#d8443c', '#5cc4e8', '#ffd84c'] },
};
export default day;
