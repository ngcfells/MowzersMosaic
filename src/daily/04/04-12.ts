/** Human Space Flight Day: a countdown runs along the top row, engines light, and the board leaves the ground; a capsule circles a blue world once, and its lone rider sees the sun rise twice. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catFace } from '../../ui/pets';

const FLAME = '<svg viewBox="0 0 40 90" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0 H34 C42 30 28 52 20 90 C12 52 -2 30 6 0 Z" fill="#ff8a2c"/><path d="M11 0 H29 C34 22 25 40 20 62 C15 40 6 22 11 0 Z" fill="#ffe08a"/></svg>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height, bottom } = b.box;
    // The first row that the name of the day does not cover.
    const free = b.tiles.find(({ y }) => y - b.size / 2 > 160)?.row ?? b.rows - 1;
    const first = b.tiles.filter(({ row }) => row === free);
    // Ten lamps at most: they go out one by one.
    const lamps = Math.min(10, first.length);
    const start = 500;
    const beat = Math.min(230, 2000 / lamps);
    for (const index of range(lamps, (one) => one)) {
      const tile = first[Math.floor((index / lamps) * first.length)]!;
      const at = start + index * beat;
      const lamp = cover(tile, 'inset:4%;border-radius:18%;background:#ff4a3c;box-shadow:0 0 12px #ff6a4c;display:grid;place-items:center;color:#fff;font:800 ' + (b.size * 0.52).toFixed(0) + 'px system-ui, sans-serif', String(lamps - index));
      track(lamp, [[at, { o: 0, s: 0.7 }], [at + 40, { o: 1, s: 1.08 }], [at + beat, { s: 1 }], [at + beat + 260, { o: 0 }]]);
    }
    const lit = start + lamps * beat;
    const up = lit + 700;
    const away = b.box.top + height + b.size * 5;
    for (const tile of b.tiles) {
      const keys: Key[] = [[lit, { x: 0, y: 0 }], ...range(10, (one): Key => [lit + 70 + one * 63, { x: (b.random() - 0.5) * 5, y: (b.random() - 0.5) * 4 }]), [up, { x: 0, y: 0 }, IN]];
      // It rises as one, slow at first; the last rows hang a little behind.
      const lag = (tile.row / b.rows) * 60;
      keys.push([up + 700 + lag, { y: -height * 0.1, x: 1.500 }, 'cubic-bezier(0.5, 0, 0.9, 0.6)'], [up + 1900 + lag, { y: -away, x: 0 }]);
      track(tile.el, keys);
    }
    const engines = Math.max(3, Math.min(6, Math.round(b.cols / 3)));
    const wide = (width / engines) * 0.6;
    for (const index of range(engines, (one) => one)) {
      const x = left + ((index + 0.5) / engines) * width;
      const bell = b.prop(svg('0 0 40 24', '<path d="M12 0 H28 L38 24 H2 Z" fill="#6a7484" stroke="#2c3440" stroke-width="2.400" stroke-linejoin="round"/><path d="M8 12 H32" stroke="#2c3440" stroke-width="2"/>'), x, bottom + wide * 0.26, wide, wide * 0.6, true);
      track(bell, [[350, { s: 0 }, OUT], [600, { s: 1 }], [up, { y: 0 }, IN], [up + 760, { y: -height * 0.1 }, 'cubic-bezier(0.5, 0, 0.9, 0.6)'], [up + 1960, { y: -away }]]);
      const fire = b.prop(FLAME, x, bottom + wide * 0.5 + height * 0.18, wide * 0.8, height * 0.36, true);
      fire.style.transformOrigin = '50% 0';
      track(fire, [[lit + index * 60, { sy: 0, o: 0 }], [lit + index * 60 + 10, { o: 1 }, OUT], [lit + 200 + index * 60, { sy: 0.7 }], ...range(4, (one): Key => [lit + 480 + index * 10 + one * 50, { sy: one % 2 ? 0.8 : 0.5 }]), [up, { y: 0, sy: 1 }, IN], [up + 760, { y: -height * 0.1, sy: 1.3 }, 'cubic-bezier(0.5, 0, 0.9, 0.6)'], [up + 1960, { y: -away, sy: 1.9 }]]);
    }
    for (const index of range(18, (one) => one)) {
      const side = index % 2 ? 1 : -1;
      const puff = b.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#eef0f4"/><circle cx="14" cy="14" r="8" fill="#fff"/></svg>', b.mid.x + side * width * 0.12 * (index % 4), bottom + b.size * 0.8, width * 0.17);
      puff.style.zIndex = '4';
      const at = lit + 80 + index * 85;
      track(puff, [[at, { s: 0.2, o: 0 }], [at + 40, { o: 0.95 }, OUT], [at + 900, { x: side * width * (0.15 + (index % 5) * 0.1), y: -b.size * (index % 3) * 0.5, s: 1.5 }], [at + 1600, { s: 2, o: 0 }]]);
    }
    b.say('tok', ...range(lamps, (one) => start + one * beat));
    b.say('burner', lit);
    b.say('rumble', lit + 300, up + 300);
    b.say('whoosh', up + 700);
  }],
  win: [9900, (p) => {
    p.sky('radial-gradient(circle at 50% 60%, #141c48, #04061a 75%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    for (const index of range(46, (one) => one)) {
      const star = p.prop('', w * ((index * 0.618) % 1), 2 + (index % 3), 2 + (index % 3), p.floor - h * (0.02 + 0.98 * ((index * 0.377) % 1)));
      star.style.cssText += `;background:#fff;border-radius:50%;opacity:${0.4 + (index % 4) * 0.18}`;
    }
    const R = Math.min(w * 0.3, h * 0.28);
    const cy = p.floor - h * 0.43;
    const orbit = Math.min(w * 0.45, R * 1.62);
    const around = (deg: number, r: number) => { const a = (deg * Math.PI) / 180; return { x: Math.sin(a) * r, y: -Math.cos(a) * r }; };
    // The sun stays where it is, far behind, low at the left.
    const sun = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffb03c" opacity="0.180"/><circle cx="50" cy="50" r="34" fill="#ffc85c" opacity="0.350"/><circle cx="50" cy="50" r="22" fill="#fff3c0"/></svg>', mid - w * 0.34, R * 1.1, R * 1.1, cy + R * 1.500);
    sun.style.transformOrigin = '50% 50%';
    track(sun, range(8, (one): Key => [one * 1400, { s: one % 2 ? 1.1 : 1 }, SOFT]));
    const world = p.prop('<svg viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="g0412"><circle cx="100" cy="100" r="96"/></clipPath></defs><circle cx="100" cy="100" r="104" fill="#8ad0ff" opacity="0.300"/><circle cx="100" cy="100" r="96" fill="#2f86d0"/><g clip-path="url(#g0412)"><g class="lands" fill="#5cb85c" stroke="#3a8a44" stroke-width="2" stroke-linejoin="round"><path d="M20 40 C40 20 80 30 84 50 C90 66 70 70 66 86 C62 100 44 96 36 80 C28 68 10 56 20 40 Z M56 110 C74 104 88 118 82 136 C78 154 66 172 58 160 C50 146 44 118 56 110 Z M120 36 C150 22 190 34 196 56 C200 76 176 78 164 88 C150 98 130 84 124 70 C118 58 108 44 120 36 Z M132 100 C150 94 168 108 160 128 C152 146 140 152 132 136 C126 122 120 106 132 100 Z"/><path d="M270 40 C290 20 330 30 334 50 C340 66 320 70 316 86 C312 100 294 96 286 80 C278 68 260 56 270 40 Z M306 110 C324 104 338 118 332 136 C328 154 316 172 308 160 C300 146 294 118 306 110 Z"/></g><g class="clouds" fill="#fff" opacity="0.850"><path d="M10 74 q14 -12 28 0 q12 -8 20 4 q-24 10 -48 -4 Z M110 120 q18 -12 32 2 q14 -8 20 4 q-26 12 -52 -6 Z M70 30 q12 -9 24 0 q10 -6 16 3 q-20 8 -40 -3 Z M230 90 q14 -12 28 0 q12 -8 20 4 q-24 10 -48 -4 Z"/></g><path d="M100 4 A96 96 0 0 1 100 196 C150 160 150 40 100 4 Z" fill="#04081e" opacity="0.550" transform="rotate(-36 100 100)"/></g></svg>', mid, R * 2.080, R * 2.080, cy + R * 1.040);
    world.querySelector('.lands')!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-90px)' }], { duration: 9900, fill: 'both' });
    world.querySelector('.clouds')!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-130px)' }], { duration: 9900, fill: 'both' });
    // A round capsule with one round window.
    const size = R * 0.62;
    const capsule = p.prop(svg('0 0 80 80', '<path d="M56 24 L78 10 M58 34 L80 34 M56 46 L76 60" stroke="#8a94a4" stroke-width="2" stroke-linecap="round"/><path d="M52 24 L66 28 V44 L52 50 Z" fill="#8a94a4" stroke="#3a4454" stroke-width="2.200" stroke-linejoin="round"/><circle cx="34" cy="36" r="26" fill="#d8dee6" stroke="#3a4454" stroke-width="2.600"/><path d="M14 20 A26 26 0 0 0 26 61" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.900"/><circle cx="34" cy="36" r="14" fill="#1c2850" stroke="#3a4454" stroke-width="3"/>' + catFace(34, 38, 9, catCoat(MOWZER), 'happy') + '<path d="M23 28 A14 14 0 0 1 32 23" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>'), mid, size, size, cy + size / 2);
    capsule.style.transformOrigin = '43% 45%';
    // Once round. It sets out over the lit side, and sees the sun come up at the start and again at the end.
    const [from, to] = [600, 7600];
    const turn = (part: number) => -80 + part * 360;
    const path = (part: number): Key => [from + part * (to - from), { ...around(turn(part), orbit), r: turn(part) * 0.12 }];
    track(capsule, [[200, { ...around(-80, orbit * 1.700), o: 0, s: 0.6 }], [240, { o: 1 }, OUT], [from, { ...around(-80, orbit), s: 1, r: turn(0) * 0.12 }], ...range(48, (one) => path((one + 1) / 48)), [8100, {}, SOFT], [8600, { r: turn(1) * 0.12 + 12 }, SOFT], [9200, { r: turn(1) * 0.12 }]]);
    const trail = p.prop(`<svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="98" fill="none" stroke="#bfe0ff" stroke-width="1.200" stroke-dasharray="2 5" transform="rotate(-170)"/></svg>`, mid, orbit * 2.040, orbit * 2.040, cy + orbit * 1.020);
    trail.style.transformOrigin = '50% 50%';
    trail.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: from, duration: 3600, fill: 'both' });
    // What it sees, large, both times: a thin blue edge, and gold over it.
    const view = Math.min(w * 0.34, h * 0.24);
    for (const [index, at] of [[0, 1100], [1, 7300]] as const) {
      const pane = p.prop(`<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="v${index}0412"><circle cx="50" cy="50" r="45"/></clipPath></defs><circle cx="50" cy="50" r="49" fill="#d8dee6" stroke="#3a4454" stroke-width="2"/><g clip-path="url(#v${index}0412)"><path d="M0 0 H100 V100 H0 Z" fill="#0a1030"/><path class="glow" d="M-10 74 C30 52 70 52 110 74 V40 C70 20 30 20 -10 40 Z" fill="#ff9a4c" opacity="0.500"/><circle class="sun" cx="50" cy="58" r="13" fill="#fff0b0"/><path d="M-10 78 C30 56 70 56 110 78 V110 H-10 Z" fill="#14306a"/><path d="M-10 78 C30 56 70 56 110 78" fill="none" stroke="#7ad0ff" stroke-width="3"/></g><circle cx="50" cy="50" r="45" fill="none" stroke="#3a4454" stroke-width="3"/></svg>`, w * (index ? 0.8 : 0.2), view, view, p.floor - h * (index ? 0.02 : 0.68));
      track(pane, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 260, { s: 1.080 }], [at + 360, { s: 1 }], ...(index ? [] : [[at + 2300, {}, IN] as Key, [at + 2600, { s: 0, o: 0 }] as Key])]);
      pane.querySelector('.sun')!.animate([{ transform: 'translateY(24px)' }, { transform: 'translateY(-12px)' }], { delay: at + 300, duration: 1700, fill: 'both', easing: 'ease-out' });
      pane.querySelector('.glow')!.animate([{ opacity: 0 }, { opacity: 0.7 }], { delay: at + 300, duration: 1500, fill: 'both' });
      p.say('jingle', at + 700);
    }
    p.say('hum', 600);
    p.say('beam', 4200);
    p.voice('trill1', 2100);
    p.voice('meow1', 8300);
  }],
  show: { shapes: ['star', 'dot', 'spark'], colors: ['#7ad0ff', '#fff0b0', '#ff9a4c', '#ffffff'] },
};
export default day;
