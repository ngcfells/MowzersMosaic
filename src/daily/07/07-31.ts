/** World Ranger Day: torches cross in the dark, and what they light slips back into the trees; a ranger on a tower sees one smoke, runs, pours, and the forest gives a slow nod. */
import { IN, OUT, SOFT, cover, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

type Spot = readonly [number, number];
const HAT = '<path d="M4 11 C10 6 40 6 46 11 C40 15 10 15 4 11 Z" fill="#a8844c" stroke="#3c2c10" stroke-width="1.800" stroke-linejoin="round"/><path d="M14 10 C14 -2 20 -4 25 0 C30 -4 36 -2 36 10 C30 12 20 12 14 10 Z" fill="#bc9860" stroke="#3c2c10" stroke-width="1.800" stroke-linejoin="round"/><path d="M14 8 C20 11 30 11 36 8" fill="none" stroke="#5c3c14" stroke-width="2.600"/>';
const BADGE = '<path d="M13 33 C20 38 30 38 37 33 L36 38 C30 42 20 42 14 38 Z" fill="#4c7c3c" stroke="#1c3414" stroke-width="1.600" stroke-linejoin="round"/><path d="M25 42 l3.500 2 v4 l-3.500 3 l-3.500 -3 v-4 Z" fill="#ffd84c" stroke="#6c4c04" stroke-width="1.300" stroke-linejoin="round"/>';
const ranger = (mood: 'calm' | 'happy' | 'scared', left: Spot, right: Spot, thing = '') => catSitSvg(0, mood, 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${BADGE}${HAT}${catHold(catCoat(0), thing, [[-1, left], [1, right]])}</svg>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, bottom, width, height } = b.box;
    const [falls, sweeps, ends] = [150, 900, 4800];
    const eyes = ['#ffe05c', '#b8f07c', '#ff9c5c'];
    // Two lights from below, each with its own idea of where to look.
    const beams = [{ x: left + width * 0.080, color: '#fff4c0', from: 34, to: -38, phase: 0 }, { x: right - width * 0.080, color: '#e4f4ff', from: -38, to: 34, phase: 1 }];
    const foot = bottom + height * 0.060;
    const turns = 3;
    const angleAt = (beam: (typeof beams)[number], time: number) => { const part = Math.max(0, Math.min(1, (time - sweeps) / (ends - sweeps))); return (beam.from + beam.to) / 2 + ((beam.from - beam.to) / 2) * Math.cos(part * Math.PI * turns); };
    for (const tile of b.tiles) {
      const own = b.random();
      const at = falls + own * 450;
      const wood = cover(tile, `inset:-1px;background:${own < 0.500 ? '#14281c' : '#182e20'}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M${(8 + own * 20).toFixed(0)} 4 l9 15 h-5 l8 15 h-24 l8 -15 h-5 Z" fill="#244430"/></svg>`);
      track(wood, [[at, { o: 0 }], [at + 280, { o: 1 }]]);
      // When does a light first find this one? Then it is gone, a moment after, with hardly a sound.
      let found = ends;
      for (let time = sweeps; time < ends && found === ends; time += 40) for (const beam of beams) { const angle = (Math.atan2(tile.x - beam.x, foot - tile.y) * 180) / Math.PI; if (Math.abs(angle - angleAt(beam, time)) < 6 && time > sweeps + 500 + own * 1500) found = time; }
      if (own < 0.180) {
        const look = cover(tile, 'inset:0', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="13" cy="20" r="5" fill="${eyes[Math.floor(own * 100) % 3]!}"/><circle cx="27" cy="20" r="5" fill="${eyes[Math.floor(own * 100) % 3]!}"/><path d="M13 16 V24 M27 16 V24" stroke="#14281c" stroke-width="2.400"/></svg>`);
        const wakes = 700 + own * 2500;
        track(look, [[wakes, { sy: 0 }], [wakes + 120, { sy: 1 }], ...(found - 80 > wakes + 700 ? [[wakes + 500, { sy: 1 }] as Key, [wakes + 560, { sy: 0 }] as Key, [wakes + 640, { sy: 1 }] as Key] : []), [Math.max(wakes + 660, found + 20), { sy: 1 }], [Math.max(wakes + 760, found + 120), { sy: 0 }]]);
      }
      const side = tile.x < b.mid.x ? -1 : 1;
      track(tile.el, [[found, { x: 0, y: 0, s: 1, o: 1 }, OUT], [found + 130, { y: -b.size * 0.160, s: 1.040 }, IN], [found + 560, { x: side * b.size * (1 + own * 1.500), y: b.size * 0.700, s: 0.500, o: 0 }]]);
    }
    const long = height * 1.250;
    for (const beam of beams) {
      const cone = b.prop(`<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="d0731-${beam.phase}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${beam.color}" stop-opacity="0.900"/><stop offset="1" stop-color="${beam.color}" stop-opacity="0"/></linearGradient></defs><path d="M48 200 H52 L100 0 H0 Z" fill="url(#d0731-${beam.phase})"/></svg>`, beam.x, foot - long / 2, long * 0.230, long);
      cone.style.zIndex = '5';
      cone.style.transformOrigin = '50% 100%';
      const torch = b.prop(svg('0 0 30 60', '<path d="M4 4 H26 L21 20 H9 Z" fill="#dce4ec" stroke="#24282c" stroke-width="2.600" stroke-linejoin="round"/><path d="M9 20 H21 V57 H9 Z" fill="#4c7c3c" stroke="#24282c" stroke-width="2.600" stroke-linejoin="round"/><circle cx="15" cy="30" r="2.800" fill="#e8504c"/>'), beam.x, foot, Math.max(20, width * 0.075), Math.max(40, width * 0.150));
      torch.style.zIndex = '6';
      torch.style.transformOrigin = '50% 20%';
      const swing = range(25, (one): Key => { const time = sweeps + (one / 24) * (ends - sweeps); return [time, { r: angleAt(beam, time) }]; });
      track(cone, [[sweeps - 260, { o: 0, r: beam.from }], [sweeps - 200, { o: 1 }], [sweeps - 140, { o: 0.200 }], [sweeps - 80, { o: 1 }], ...swing, [ends + 200, { o: 1 }], [ends + 260, { o: 0 }]]);
      track(torch, [[sweeps - 600, { y: height * 0.400, r: beam.from }, OUT], [sweeps - 300, { y: 0 }], ...swing, [ends + 300, {}, IN], [5550, { y: height * 0.500 }]]);
    }
    b.say('tok', sweeps - 260, sweeps - 200);
    b.say('spook', 1300);
    b.say('scuttle', 2000, 2900, 3800);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f4b87c, #fce8c0 70%)');
    const span = Math.min(w, h * 1.600);
    p.prop(hills('#6c9c74', '#94b890'), mid, w, h * 0.400);
    const [sees, runs, pours, out, nods] = [1200, 2500, 5000, 6300, 7300];
    const towerX = mid - span * (phone ? 0.260 : 0.330);
    const fireX = mid + span * (phone ? 0.270 : 0.280);
    // The forest: old, and on the whole well disposed.
    const pine = (tint: string, face = false) => svg('0 0 80 140', `<path d="M34 110 H46 V138 H34 Z" fill="#6c4828" stroke="#2c1c0c" stroke-width="3"/><path d="M40 3 L62 40 H53 L70 76 H59 L78 114 H2 L21 76 H10 L27 40 H18 Z" fill="${tint}" stroke="#14341c" stroke-width="3" stroke-linejoin="round"/>${face ? '<path d="M27 84 q5 -5 10 0 M44 84 q5 -5 10 0 M34 95 Q40 101 47 95" fill="none" stroke="#0c2414" stroke-width="3.200" stroke-linecap="round"/>' : ''}`);
    const trees = phone ? 8 : 16;
    for (const one of range(trees, (index) => index)) {
      const x = ((one + 0.500) / trees) * w;
      const near = one % 2;
      if (near && (Math.abs(x - fireX) < h * 0.100 || Math.abs(x - towerX) < h * 0.140)) continue;
      const tall = h * (near ? 0.400 : 0.330) * (0.900 + ((one * 0.618) % 1) * 0.200);
      const tree = p.prop(pine(['#3c7c48', '#4c9054', '#2c6c40'][one % 3]!, near === 1), x, tall * 0.571, tall, p.floor - h * (near ? 0.120 : 0.230));
      tree.style.zIndex = near ? '3' : '2';
      // They do it all together, from the crown: once; and the oldest once more.
      const at = nods + Math.abs(x - fireX) * 0.500;
      const way = x < fireX ? 1 : -1;
      track(tree, [...range(4, (step): Key => [step * 1700, { r: step % 2 ? 0.900 : -0.900 }, SOFT]), [Math.min(at, 9200) - 30, { r: 0, sy: 1 }, SOFT], [Math.min(at, 9200) + 480, { r: way * 11, sy: 0.930 }, SOFT], [Math.min(9950, at + 1100), { r: 0, sy: 1 }]]);
    }
    p.prop('', mid, w, h * 0.130).style.cssText += ';background:linear-gradient(#7cac5c, #5c8c44);z-index:4';
    const deck = p.floor - h * 0.455;
    p.prop(svg('0 0 120 170', '<path d="M30 60 L12 168 M90 60 L108 168" stroke="#3c2410" stroke-width="10" stroke-linecap="round"/><path d="M30 60 L12 168 M90 60 L108 168" stroke="#a87448" stroke-width="5.500" stroke-linecap="round"/><path d="M27 82 L98 116 M93 82 L22 116 M22 116 L104 150 M98 116 L16 150" stroke="#7c5430" stroke-width="4"/><path d="M8 52 H112 V62 H8 Z" fill="#a87448" stroke="#3c2410" stroke-width="3" stroke-linejoin="round"/>'), towerX, h * 0.388, h * 0.550, p.floor - h * 0.090 + h * 0.010).style.zIndex = '4';
    const roof = p.prop(svg('0 0 140 40', '<path d="M4 34 L70 4 L136 34 Z" fill="#8c4434" stroke="#3c1410" stroke-width="3" stroke-linejoin="round"/>'), towerX, h * 0.420, h * 0.120, deck - h * 0.280);
    roof.style.zIndex = '7';
    for (const side of [-1, 1]) { const beam = p.prop('', towerX + side * h * 0.150, h * 0.018, h * 0.300, deck + h * 0.010); beam.style.cssText += ';background:#a87448;z-index:4;box-shadow:0 0 0 2px #3c2410'; }
    const rail = p.prop(svg('0 0 120 30', '<path d="M4 4 H116 M4 4 V28 M34 4 V28 M62 4 V28 M90 4 V28 M116 4 V28" stroke="#3c2410" stroke-width="7" stroke-linecap="round"/><path d="M4 4 H116 M4 4 V28 M34 4 V28 M62 4 V28 M90 4 V28 M116 4 V28" stroke="#a87448" stroke-width="3.400" stroke-linecap="round"/>'), towerX, h * 0.340, h * 0.085, deck + h * 0.010);
    rail.style.zIndex = '7';
    const tall = h * 0.260;
    const pose = (art: string, x: number, foot: number, from: number, to: number, keys: readonly Key[], order = '6') => { const cat = p.prop(art, x, tall * 0.780, tall, foot); cat.style.zIndex = order; track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); };
    const glasses = '<path d="M12 15 H23 V25 H12 Z M27 15 H38 V25 H27 Z" fill="#34383c" stroke="#101418" stroke-width="1.800" stroke-linejoin="round"/><path d="M23 19 H27" stroke="#101418" stroke-width="3"/><circle cx="17.500" cy="20" r="3" fill="#a8d8f0"/><circle cx="32.500" cy="20" r="3" fill="#a8d8f0"/>';
    pose(ranger('calm', [10, 23], [40, 23], glasses), towerX, deck, 0, sees + 500, [[200, { r: -5 }, SOFT], [800, { r: 5 }, SOFT], [sees, { r: 8 }, OUT], [sees + 120, { r: 8, x: h * 0.020 }, SOFT], [sees + 400, { r: 9 }]]);
    pose(ranger('scared', [2, 40], [52, 22]), towerX, deck, sees + 500, runs, [[sees + 502, { y: 0 }, OUT], [sees + 640, { y: -h * 0.030 }, IN], [sees + 780, { y: 0 }], [runs - 100, { y: 0 }]]);
    // The smoke: one, thin, and it does not belong.
    const fire = p.prop(`<svg viewBox="0 0 80 80" aria-hidden="true" overflow="visible"><path d="M8 72 L72 60 M10 60 L70 74" stroke="#2c1c0c" stroke-width="11" stroke-linecap="round"/><path d="M8 72 L72 60 M10 60 L70 74" stroke="#8c5c34" stroke-width="6" stroke-linecap="round"/><g class="flame" style="transform-origin:40px 64px"><path d="M40 6 C52 24 66 34 60 52 C56 66 24 66 20 52 C16 38 30 36 40 6 Z" fill="#ff8c2c" stroke="#8c2c0c" stroke-width="3" stroke-linejoin="round"/><path d="M40 32 C48 42 52 48 48 55 C44 62 34 62 32 54 C30 46 36 44 40 32 Z" fill="#ffe05c"/></g></svg>`, fireX, h * 0.130, h * 0.130, p.floor - h * 0.070);
    fire.style.zIndex = '5';
    fire.querySelector('.flame')!.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(0.900, 1.120)' }, { transform: 'scale(1.060, 0.920)' }, { transform: 'scale(1, 1)' }], { duration: 420, iterations: Infinity });
    track(fire, [[400, { s: 0 }, SOFT], [2000, { s: 0.600 }, SOFT], [pours, { s: 1.050 }], [out - 700, { s: 1.050 }, IN], [out - 200, { s: 0, o: 1 }], [out - 190, { o: 0 }]]);
    for (const one of range(16, (index) => index)) { const at = 600 + one * 360; if (at > out) continue; const puff = p.prop(svg('0 0 40 40', `<circle cx="20" cy="20" r="18" fill="${at > pours + 500 ? '#f4f4f4' : '#8c8488'}" opacity="0.750"/>`), fireX, h * 0.080, h * 0.080, p.floor - h * 0.170); puff.style.zIndex = '4'; track(puff, [[at, { s: 0.300, o: 0 }], [at + 60, { o: 0.900 }], [at + 2100, { y: -h * 0.520, x: h * 0.050 + (one % 2 ? 6 : -6), s: 1.700, o: 0 }]]); }
    // Down the ladder, bucket, path; the hat stays on through all of it.
    const bucket = '<path d="M41 40 C41 28 61 28 61 40" fill="none" stroke="#34383c" stroke-width="2"/><path d="M39 40 H63 L59 59 H43 Z" fill="#9cb0c0" stroke="#24303c" stroke-width="2" stroke-linejoin="round"/><ellipse cx="51" cy="40" rx="12" ry="3" fill="#4cb0e8" stroke="#24303c" stroke-width="1.600"/>';
    const ground = p.floor - h * 0.040;
    const goal = fireX - h * (phone ? 0.230 : 0.260);
    pose(ranger('calm', [4, 44], [51, 31], bucket), goal, ground, runs, pours, [[runs + 1, { x: towerX - goal, y: deck - ground }, IN], [runs + 420, { x: towerX - goal + h * 0.020, y: 0 }, OUT], [runs + 520, { sy: 0.860 }, SOFT], [runs + 650, { sy: 1 }], ...range(9, (step): Key => [runs + 750 + step * 190, { x: (towerX - goal + h * 0.020) * (1 - (step + 1) / 9), y: step % 2 ? 0 : -h * 0.030, r: step % 2 ? 6 : -4 }, SOFT]), [pours - 40, { x: 0, y: 0, r: 0 }]], '8');
    const tipped = '<g transform="rotate(100 51 32) translate(4 -14)"><path d="M39 40 H63 L59 59 H43 Z" fill="#9cb0c0" stroke="#24303c" stroke-width="2" stroke-linejoin="round"/><ellipse cx="51" cy="40" rx="12" ry="3" fill="#4cb0e8" stroke="#24303c" stroke-width="1.600"/></g>';
    pose(ranger('calm', [44, 26], [53, 20], tipped), goal, ground, pours, out, [[pours + 2, { r: 0 }, SOFT], [pours + 300, { r: 7 }, SOFT], [out - 200, { r: 5 }]], '8');
    for (const one of range(26, (index) => index)) { const at = pours + 150 + one * 28; const bit = p.prop('<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1 C13 9 18 12 18 17 C18 22 14 25 10 25 C6 25 2 22 2 17 C2 12 7 9 10 1 Z" fill="#4cb0e8" stroke="#145c8c" stroke-width="1.600"/></svg>', goal + h * 0.170, h * 0.034, h * 0.044, ground - h * 0.150); bit.style.zIndex = '9'; track(bit, [[at - 1, { o: 0 }], [at, { o: 1, x: 0, y: 0 }, IN], [at + 380, { x: fireX - goal - h * 0.170 + (((one * 0.755) % 1) - 0.500) * h * 0.080, y: h * 0.110 }], [at + 420, { o: 0 }]]); }
    pose(ranger('happy', [8, 46], [38, 3]), goal, ground, out, 99999, [[out + 2, { r: 0 }, SOFT], [out + 300, { r: -4 }, SOFT], [out + 700, { r: 0 }], [nods + 700, { r: 0 }, SOFT], [nods + 1150, { r: 9 }, SOFT], [nods + 1700, { r: 0 }]], '8');
    // Where it was: ash, and by and by one green thing.
    const sprout = p.prop(svg('0 0 40 40', '<path d="M6 38 C12 32 28 32 34 38 Z" fill="#4c443c"/><path d="M20 34 V16 M20 22 C10 22 8 14 8 10 C16 10 20 14 20 22 C20 14 26 8 33 8 C33 16 28 21 20 21" fill="#7cd05c" stroke="#1c5c1c" stroke-width="2.400" stroke-linejoin="round"/>'), fireX, h * 0.080, h * 0.080, p.floor - h * 0.070);
    sprout.style.zIndex = '6';
    track(sprout, [[nods + 900, { s: 0 }, OUT], [nods + 1300, { s: 1.150 }, SOFT], [nods + 1500, { s: 1 }]]);
    p.voice('meow5', sees + 550);
    p.say('thud', runs + 420);
    p.say('scuttle', runs + 800, runs + 1600);
    p.say('splash', pours + 400, pours + 900);
    p.say('gust', nods + 100);
    p.say('cheep', nods + 600, nods + 1500);
    p.voice('purr', nods + 1200);
  }],
  show: { calm: true, shapes: ['leaf', 'dot', 'star'], colors: ['#3c7c48', '#94b890', '#ffd84c', '#4cb0e8'] },
};
export default day;
