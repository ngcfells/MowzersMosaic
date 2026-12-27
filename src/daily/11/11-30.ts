/** Mason Jar Day: lids pop on, and the tiles are put up for the winter on a shelf, labeled; the jars in a cellar hold a season each, and a kitten opens spring. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c3440';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const JAR = 'M26 24 H74 C88 32 92 40 92 54 V122 C92 132 86 137 76 137 H24 C14 137 8 132 8 122 V54 C8 40 12 32 26 24 Z';
const LID = `<path d="M22 4 H78 V26 H22 Z" fill="#c4ccd4" ${S}/><path d="M22 11 H78" stroke="${L}" stroke-width="2.400"/><path d="M32 13 V25 M42 13 V25 M52 13 V25 M62 13 V25 M71 13 V25" stroke="#8c94a4" stroke-width="2.400"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [comes, fills, lids, labels, away] = [80, 1000, 3100, 3700, 4700];
    const cols = width > height * 0.900 ? 4 : 3;
    const lines = Math.max(2, Math.min(4, Math.round((height / width) * cols * 0.720)));
    const [pw, ph] = [width / cols, height / lines];
    const jw = Math.min(pw * 0.900, (ph * 0.860) / 1.400);
    const jh = jw * 1.400;
    const jars = range(cols * lines, (one) => ({ x: left + pw * ((one % cols) + 0.500), foot: top + ph * (Math.floor(one / cols) + 1) - ph * 0.060, line: Math.floor(one / cols), col: one % cols }));
    for (const line of range(lines, (index) => index)) {
      const plank = b.prop('', b.mid.x, top + ph * (line + 1) - ph * 0.030, width * 1.040, Math.max(8, ph * 0.070));
      plank.style.cssText += `;background:linear-gradient(#c89464, #a87448);border:3px solid ${L};border-radius:4px;box-sizing:border-box;z-index:2`;
      track(plank, [[comes + line * 90, { sx: 0, o: 1 }, OUT], [comes + 320 + line * 90, { sx: 1 }], [away, { y: 0 }, IN], [away + 650, { y: b.view.height }]]);
    }
    for (const [one, { x, foot, line, col }] of jars.entries()) {
      const at = comes + 300 + one * 45;
      const shut = lids + (line * cols + col) * 45;
      for (const part of ['back', 'front'] as const) {
        const jar = b.prop(svg('0 0 100 140', part === 'back' ? `<path d="${JAR}" fill="#d4ecf4" fill-opacity="0.550"/>` : `<path d="${JAR}" fill="none" ${S}/><path d="M22 20 H78" stroke="#a4c4d4" stroke-width="5" stroke-linecap="round"/><path d="M19 60 C19 48 23 43 29 39" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`), x, foot - jh / 2, jw, jh);
        jar.style.zIndex = part === 'back' ? '3' : '6';
        track(jar, [[at, { s: 0, o: 1 }, OUT], [at + 220, { s: 1.080 }, SOFT], [at + 340, { s: 1 }], [shut, { sy: 1, y: 0 }, OUT], [shut + 60, { sy: 0.960, y: jh * 0.020 }, SOFT], [shut + 200, { sy: 1, y: 0 }], [away, { y: 0 }, IN], [away + 650, { y: b.view.height }]]);
      }
      const lid = b.prop(svg('0 0 100 30', LID), x, foot - jh + jw * 0.150, jw, jw * 0.300);
      lid.style.zIndex = '7';
      track(lid, [[shut - 260, { o: 0, y: -jh * 0.900, r: 0 }], [shut - 250, { o: 1 }, IN], [shut, { y: 0 }, OUT], [shut + 90, { y: -jh * 0.040, sx: 0.900 }, SOFT], [shut + 180, { y: 0, sx: 1 }], [away, { y: 0 }, IN], [away + 650, { y: b.view.height }]]);
      const note = b.prop(svg('0 0 60 44', `<path d="M3 3 H57 V41 H3 Z" fill="#fffaf0" ${S}/>${one % 3 === 0 ? '<path d="M30 34 C18 26 18 16 24 15 C27 15 29 17 30 19 C31 17 33 15 36 15 C42 16 42 26 30 34 Z" fill="#e8747c"/>' : one % 3 === 1 ? '<path d="M14 16 H46 M14 24 H40 M14 32 H44" stroke="#8c94a4" stroke-width="4" stroke-linecap="round"/>' : `<path d="M22 14 h16 v16 h-16 Z" fill="#7c6c5c" ${S}/>`}`), x, foot - jh * 0.340, jw * 0.560, jw * 0.410);
      note.style.zIndex = '8';
      const stick = labels + (line + col) * 90;
      track(note, [[stick, { o: 0, s: 1.700, r: -20 }], [stick + 20, { o: 1 }, IN], [stick + 160, { s: 1, r: ((one * 7) % 9) - 4 }], [away, { y: 0 }, IN], [away + 650, { y: b.view.height }]]);
    }
    // Each jar gets the squares that were nearest. A dozen or so fit, if one is patient with the corners.
    const taken = jars.map(() => 0);
    const each = b.tiles.length / jars.length;
    const across = Math.max(2, Math.round(Math.sqrt(each * 0.900)));
    const small = (jw * 0.680) / across;
    const order = [...b.tiles].sort((one, two) => two.y - one.y);
    for (const tile of order) {
      const own = b.random();
      const col = Math.min(cols - 1, Math.floor((tile.x - left) / pw));
      const line = Math.min(lines - 1, Math.floor((tile.y - top) / ph));
      const which = line * cols + col;
      const jar = jars[which]!;
      const place = taken[which]!;
      taken[which] = place + 1;
      const x = jar.x + ((place % across) - (across - 1) / 2) * small;
      const y = jar.foot - jh * 0.060 - small * (Math.floor(place / across) + 0.500) * Math.min(1, (jh * 0.700) / (small * Math.ceil(each / across)));
      const go = fills + (place / each) * 1500 + own * 60;
      const mouth = jar.foot - jh * 1.050;
      track(tile.el, [[go, { x: 0, y: 0, s: 1, r: 0 }, OUT], [go + 230, { x: jar.x - tile.x, y: mouth - tile.y, s: (small / b.size) * 0.940, r: (own - 0.500) * 90 }, IN], [go + 470, { x: x - tile.x, y: y - tile.y, r: (own - 0.500) * 14 }, OUT], [go + 540, { y: y - tile.y - small * 0.200 }, IN], [go + 610, { y: y - tile.y }], [away, { y: y - tile.y }, IN], [away + 650, { y: y - tile.y + b.view.height }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('stamp', comes + 200, labels + 160, labels + 400);
    b.say('tok', ...range(9, (one) => fills + 470 + one * 170));
    b.say('pop', ...range(Math.min(9, jars.length), (one) => lids + one * 45));
    b.say('whoosh', away + 150);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#4c4454, #6c5c64 85%)');
    const [comes, reaches, turns, opens, blooms] = [400, 2000, 2700, 3900, 4100];
    p.prop('', mid, w * 1.020, p.floor * 1.010).style.cssText += ';background:repeating-linear-gradient(#5c5260 0 38px, #4c4452 38px 42px);z-index:0;opacity:0.550';
    // Down here it is always the same time of day, and four times of the year.
    const shelf = p.floor - h * 0.470;
    const board = p.prop('', mid, phone ? w * 0.980 : h * 1.700, h * 0.040, shelf - h * 0.040);
    board.style.cssText += `;background:linear-gradient(#b48458, #94683f);border:4px solid ${L};border-radius:5px;box-sizing:border-box;z-index:2`;
    const js = h * (phone ? 0.180 : 0.270);
    const gap = phone ? w * 0.245 : h * 0.400;
    const scenes = [
      `<path d="M0 0 H100 V140 H0 Z" fill="#f8d49c"/><path d="M0 104 C30 94 70 112 100 100 V140 H0 Z" fill="#c4844c"/><path d="M50 106 V70" stroke="${L}" stroke-width="6"/><path d="M50 40 C28 40 24 62 34 72 C44 80 58 80 66 72 C76 62 72 40 50 40 Z" fill="#dc6c34" ${S}/><path d="M24 96 l6 -4 M70 98 l7 -3 M40 118 l7 -2" stroke="#e8a43c" stroke-width="6" stroke-linecap="round"/>`,
      `<path d="M0 0 H100 V140 H0 Z" fill="#b4d4f0"/><path d="M0 100 C30 88 70 106 100 96 V140 H0 Z" fill="#fff"/><path d="M50 48 L68 76 H60 L74 102 H26 L40 76 H32 Z" fill="#4c8c74" ${S}/><circle cx="24" cy="56" r="3" fill="#fff"/><circle cx="78" cy="66" r="3" fill="#fff"/><circle cx="74" cy="46" r="3" fill="#fff"/><circle cx="32" cy="42" r="3" fill="#fff"/>`,
      `<path d="M0 0 H100 V140 H0 Z" fill="#d4f0e0"/><path d="M0 102 C30 90 70 110 100 98 V140 H0 Z" fill="#8cc46c"/>${[[34, 84, '#f48cac'], [54, 72, '#fcd44c'], [70, 88, '#a48ce4']].map(([x, y, tone]) => `<path d="M${x} 112 V${y}" stroke="#4c8c4c" stroke-width="4"/><circle cx="${x}" cy="${y}" r="9" fill="${tone}" ${S}/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('')}`,
      `<path d="M0 0 H100 V140 H0 Z" fill="#8cd4f4"/><circle cx="64" cy="56" r="13" fill="#fcd44c" ${S}/><path d="M0 92 H100 V140 H0 Z" fill="#3c9cc4"/><path d="M0 112 C30 102 70 116 100 106 V140 H0 Z" fill="#fce0a4"/><path d="M30 92 L30 70 L46 92 Z" fill="#fff" ${S}/><path d="M24 94 H48 L43 101 H29 Z" fill="#e8747c" ${S}/>`,
    ];
    const springAt = 2;
    const xs = range(4, (one) => mid + (one - 1.500) * gap);
    const FULL = (inner: string, id: string, lid: boolean) => svg('0 0 100 140', `<defs><clipPath id="d1130-${id}"><path d="${JAR}"/></clipPath></defs><g clip-path="url(#d1130-${id})">${inner}</g><path d="${JAR}" fill="none" ${S}/><path d="M19 60 C19 48 23 43 29 39" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${lid ? LID : ''}`);
    for (const [one, inner] of scenes.entries()) { if (one === springAt) continue; const jar = p.prop(FULL(inner, `s${one}`, true), xs[one]!, js, js * 1.400, shelf - 3); jar.style.zIndex = '3'; const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff4d455, #fff4d400 68%)"></div>', xs[one]!, js * 1.900, js * 1.900, shelf + js * 0.250); glow.style.zIndex = '1'; }
    // The third one is the one that is asked for, every year, about now.
    const tall = h * (phone ? 0.330 : 0.390);
    const ground = p.floor - h * 0.040;
    p.prop('', mid, w * 1.020, h * 0.130).style.cssText += `;background:linear-gradient(#7c6c70, #645860);border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const kx = phone ? w * 0.440 : mid - h * 0.060;
    const land = { x: kx + tall * 0.500, y: ground - h * 0.004 };
    const jar = p.prop(FULL(scenes[springAt]!, 'spring', false), xs[springAt]!, js, js * 1.400, shelf - 3);
    jar.style.zIndex = '7';
    const lid = p.prop(svg('0 0 100 30', LID), xs[springAt]!, js, js * 0.300, shelf - 3 - js * 1.110);
    lid.style.zIndex = '8';
    const move = { x: land.x - xs[springAt]!, y: land.y - shelf + 3 };
    const carry: Key[] = [[0, { x: 0, y: 0 }], ...range(4, (one): Key => [reaches - 400 + one * 90, { x: one % 2 ? 2 : -2 }]), [reaches, { x: 0, y: 0 }, IN], [reaches + 420, { ...move }], [reaches + 500, { ...move, sy: 0.940 }, SOFT], [reaches + 620, { sy: 1 }]];
    track(jar, [...carry, ...range(8, (one): Key => [turns + one * 130, { r: one % 2 ? 2 : -2 }]), [opens, { r: 0 }]]);
    track(lid, [...carry.map(([at, pose, ease]): Key => [at, { ...pose, ...(pose.sy ? { sy: 1, y: move.y + (pose.sy < 1 ? js * 0.070 : 0) } : {}) }, ease as never]), ...range(8, (one): Key => [turns + one * 130, { sx: one % 2 ? 0.920 : 1, r: one % 2 ? 2 : -2, y: move.y }]), [opens, { sx: 1, r: 0, y: move.y }, OUT], [opens + 450, { x: move.x + h * 0.140, y: move.y - h * 0.330, r: 260 }, IN], [opens + 1000, { x: move.x + h * 0.300, y: move.y + js * 1.080, r: 540 }]]);
    const coat = catCoat(5);
    const make = (mood: 'calm' | 'happy', arm: [number, number] | null) => { const el = p.prop(catSitSvg(5, mood, 'up', arm ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${arm ? catHold(coat, '', [[1, arm]] as never) : ''}</svg>`), kx, tall * 0.780, tall, ground); el.style.zIndex = '6'; return el; };
    const [looks, stretches, twists, glad] = [make('calm', null), make('calm', [46, 8]), make('calm', [47, 27]), make('happy', null)];
    track(looks, [[comes, { x: -kx - tall, o: 1 }], ...range(6, (one): Key => [comes + (one + 1) * 170, { x: (-kx - tall) * (1 - (one + 1) / 6), y: one % 2 ? 0 : -h * 0.018 }, SOFT]), [reaches - 500, { x: 0, y: 0, o: 1 }], [reaches - 499, { o: 0 }]]);
    track(stretches, [[reaches - 500, { o: 0 }], [reaches - 499, { o: 1 }, OUT], [reaches - 330, { y: -h * 0.090, sy: 1.050 }, IN], [reaches - 160, { y: 0, sy: 0.940 }, OUT], [reaches, { y: -h * 0.140, sy: 1.060 }, IN], [reaches + 240, { y: 0, sy: 1 }], [reaches + 420, { o: 1 }], [reaches + 421, { o: 0 }]]);
    track(twists, [[reaches + 420, { o: 0 }], [reaches + 421, { o: 1 }], ...range(8, (one): Key => [turns + one * 130, { r: one % 2 ? 3 : -2 }, SOFT]), [opens, { r: 0 }], [opens + 150, { r: -5, o: 1 }], [opens + 151, { o: 0 }]]);
    track(glad, [[opens + 150, { o: 0, r: -5 }], [opens + 151, { o: 1 }, SOFT], ...range(10, (one): Key => [opens + 500 + one * 500, { r: one % 2 ? 4 : -4 }, SOFT])]);
    // Light first; then a smell of earth; then, by the look of it, all of it at once.
    const beam = p.prop(`<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fffce0 0, #d8f4c4cc 40%, #d8f4c400 70%)"></div>`, land.x, h * 1.700, h * 1.700, land.y - js * 1.300 + h * 0.850);
    beam.style.zIndex = '4';
    beam.style.transformOrigin = '50% 50%';
    track(beam, [[opens, { o: 0, s: 0.100 }], [opens + 200, { o: 1 }, OUT], [blooms + 1500, { s: 1.150 }, SOFT], [10000, { s: 1.250 }]]);
    const tones = ['#f48cac', '#fcd44c', '#a48ce4', '#fff', '#f8a46c'];
    const count = phone ? 9 : 19;
    for (const one of range(count, (index) => index)) {
      const x = w * ((one + 0.500) / count);
      const size = h * (0.110 + ((one * 0.618) % 1) * 0.080);
      const flower = p.prop(svg('0 0 60 100', `<path d="M30 98 C34 70 26 56 30 34" fill="none" stroke="#4c8c4c" stroke-width="6" stroke-linecap="round"/><path d="M30 78 C14 74 10 62 12 58 C24 58 30 66 30 78 Z M31 70 C46 66 50 54 48 50 C36 50 31 58 31 70 Z" fill="#6cb45c" ${S}/>${range(6, (petal) => `<ellipse cx="30" cy="16" rx="8" ry="12" fill="${tones[one % 5]!}" ${S} transform="rotate(${petal * 60} 30 28)"/>`).join('')}<circle cx="30" cy="28" r="7" fill="${one % 5 === 1 ? '#f0943c' : '#fcc43c'}" ${S}/>`), x, size * 0.600, size, p.floor - h * (0.010 + ((one * 0.755) % 1) * 0.060));
      flower.style.zIndex = Math.abs(x - kx) < tall * 0.450 || Math.abs(x - land.x) < js * 0.700 ? '5' : '8';
      const at = blooms + 200 + (Math.abs(x - land.x) / w) * 1700;
      track(flower, [[at, { s: 0, o: 1 }, OUT], [at + 350, { s: 1.200 }, SOFT], [at + 550, { s: 1 }], ...range(5, (beat): Key => [at + 900 + beat * 600, { r: (beat + one) % 2 ? 5 : -5 }, SOFT])]);
    }
    const grass = p.prop(`<svg viewBox="0 0 400 40" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 40 V20 ${range(40, (one) => `L${one * 10 + 4} ${one % 2 ? 2 : 9} L${one * 10 + 10} 20`).join(' ')} V40 Z" fill="#8cc46c"/></svg>`, mid, w * 1.020, h * 0.110);
    grass.style.zIndex = '5';
    track(grass, [[blooms + 100, { sy: 0, o: 1 }, OUT], [blooms + 900, { sy: 1 }]]);
    for (const one of range(phone ? 5 : 9, (index) => index)) {
      const fly = p.prop(`<svg viewBox="0 0 60 50" overflow="visible" aria-hidden="true"><g class="wings"><path d="M30 26 C20 2 2 4 6 20 C8 30 20 30 30 26 Z M30 26 C16 28 8 40 16 46 C24 48 30 38 30 26 Z M30 26 C40 2 58 4 54 20 C52 30 40 30 30 26 Z M30 26 C44 28 52 40 44 46 C36 48 30 38 30 26 Z" fill="${tones[(one * 2) % 5]!}" ${S}/></g><path d="M30 16 V40" stroke="${L}" stroke-width="5" stroke-linecap="round"/></svg>`, land.x, h * 0.075, h * 0.063, land.y - js * 1.300);
      fly.style.zIndex = '9';
      const at = opens + 150 + one * 150;
      const goal = { x: w * ((one * 0.755 + 0.120) % 1) - land.x, y: -h * (0.100 + ((one * 0.570) % 1) * 0.400) };
      track(fly, [[at, { o: 0, s: 0.300 }], [at + 40, { o: 1 }, OUT], [at + 900, { x: goal.x * 0.400, y: goal.y * 0.800 - h * 0.060, s: 1, r: one % 2 ? 16 : -16 }, SOFT], [at + 2000, { x: goal.x, y: goal.y, r: one % 2 ? -12 : 12 }, SOFT], [at + 3300, { x: goal.x + h * 0.060, y: goal.y - h * 0.050, r: one % 2 ? 12 : -12 }, SOFT], [at + 4400, { x: goal.x, y: goal.y, r: 0 }]]);
      const wings = fly.querySelector<SVGElement>('.wings')!;
      wings.style.transformOrigin = '30px 26px';
      wings.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.350)' }], { delay: at, duration: 170, iterations: 30, direction: 'alternate', easing: 'ease-in-out' });
    }
    p.say('hum', 100);
    p.say('hop', reaches - 420, reaches - 100);
    p.say('tok', reaches + 430);
    p.say('squeak', turns + 100, turns + 450, turns + 800);
    p.say('pop', opens);
    p.say('beam', opens + 100);
    p.say('cheep', blooms + 900, blooms + 1300, blooms + 2600);
    p.say('coin', opens + 1000);
    p.voice('purr', blooms + 1600, 1.100, 0.550);
  }],
  show: { shapes: ['flower', 'petal', 'leaf'], colors: ['#f48cac', '#fcd44c', '#a48ce4', '#8cc46c'] },
};
export default day;
