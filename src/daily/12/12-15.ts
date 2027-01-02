/** National Cat Herders Day: a cat with a whistle and a clipboard lines up the tiles, and each time it looks there are fewer; one herder, forty cats and one gate, and they all go in when it stops trying. */
import { IN, OUT, SOFT, cover, hills, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c3040';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const COATS = [0, 1, 2, 3, 4, 5, 6];
const WHISTLE = `<path d="M17 34 C20 39 30 39 33 34" fill="none" stroke="${L}" stroke-width="1.500"/><path d="M22 38 H31 V41 H28 C28 47 20 47 20 42 Z" fill="#fcc43c" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/>`;
const CAP = `<path d="M12 14 C12 3 38 3 38 14 Z" fill="#4c84c4" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M11 14 C20 10 34 11 46 16 C36 19 20 18 11 14 Z" fill="#3c6ca4" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/>`;
const BOARD = `<g transform="translate(34 28) rotate(8)"><path d="M0 0 H16 V21 H0 Z" fill="#b4844c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M2 3 H14 V19 H2 Z" fill="#fff" stroke="${L}" stroke-width="0.900"/><path d="M4 7 h8 M4 10.500 h8 M4 14 h5" stroke="${L}" stroke-width="1.200"/><path d="M5 -1.500 H11 V2 H5 Z" fill="#a4acb8" stroke="${L}" stroke-width="1"/></g>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom, top } = b.box;
    const [turns, looks] = [80, [1000, 1900, 2800, 3700]];
    const hs = Math.min(width * 0.460, height * 0.440);
    // It looks at the board, it looks at the list. While it is looking at the list, somebody has gone.
    const field = { h: height - hs * 0.500 };
    const order = [...b.tiles].map((tile) => ({ tile, own: b.random() })).sort((one, two) => one.own - two.own);
    const groups = looks.length;
    const alive = (index: number) => Math.min(groups - 1, Math.floor((index / order.length) * groups));
    const slots = looks.map((_at, look) => { const left = order.filter((_one, index) => alive(index) >= look).length; const cols = Math.max(1, Math.min(b.cols, Math.ceil(Math.sqrt((left * width) / field.h)))); return { left, cols, rows: Math.ceil(left / cols) }; });
    for (const [index, { tile, own }] of order.entries()) {
      const head = cover(tile, 'inset:-9%', catSitSvg(COATS[(tile.row * 3 + tile.col * 2) % 7]!, (index % 3 ? 'calm' : 'happy')).replace('<svg ', '<svg style="display:block;width:100%;height:100%" '));
      const at = turns + own * 450;
      track(head, [[at, { o: 0, s: 0.400 }], [at + 30, { o: 1 }, OUT], [at + 200, { s: 1.150 }, SOFT], [at + 310, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 60, duration: 140, fill: 'forwards' });
      const mine = alive(index);
      const keys: Key[] = [[at + 310, { x: 0, y: 0, r: 0 }]];
      for (const look of range(mine + 1, (one) => one)) {
        const { cols, rows } = slots[look]!;
        const rank = order.length - 1 - index;
        const [col, row] = [rank % cols, Math.floor(rank / cols)];
        const pitch = Math.min(width / cols, field.h / rows, b.size * 1.700);
        const goal = { x: b.mid.x + (col - (cols - 1) / 2) * pitch - tile.x, y: top + field.h / 2 + (row - (rows - 1) / 2) * pitch - tile.y, s: Math.min(1.500, (pitch / b.size) * 0.920) };
        const go = looks[look]! - 330 + own * 60;
        keys.push([go, {}, SOFT], [go + 270, { ...goal, r: 0 }]);
      }
      const gone = looks[mine]! + 300 + own * 180;
      const way = own * 97 % 1 < 0.500 ? -1 : 1;
      keys.push([gone, {}, OUT], [gone + 90, { r: way * -12 }, IN], [gone + 420, { x: way * (b.view.width * 0.600 + width * 0.500) - tile.dx * 0.200, r: way * 40 }]);
      track(tile.el, keys);
      tile.el.style.zIndex = '4';
    }
    const chief = (mood: 'calm' | 'scared', extra = '') => { const el = b.prop(catSitSvg(3, mood, mood === 'scared' ? 'flat' : 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${CAP}${WHISTLE}${catHold(catCoat(3), BOARD, [[1, [36, 44]]] as never)}${extra}</svg>`), b.mid.x, Math.min(b.view.height - hs * 0.500, bottom - hs * 0.180), hs * 0.780, hs); el.style.zIndex = '9'; return el; };
    const [works, lost] = [chief('calm'), chief('scared')];
    track(works, [[300, { y: b.view.height * 0.600, o: 1 }, OUT], [620, { y: 0 }], ...looks.flatMap((at): Key[] => [[at, { r: -7, y: 0 }, SOFT], [at + 180, { r: -7 }, SOFT], [at + 330, { r: 9 }, SOFT], [at + 560, { r: 9 }]]), [4420, { r: 0, o: 1 }], [4421, { o: 0 }]]);
    track(lost, [[4420, { o: 0, y: 0 }], [4421, { o: 1 }, OUT], [4540, { y: -hs * 0.160 }, IN], [4660, { y: 0 }], [4900, { x: 0, r: 0 }, IN], [5450, { x: b.view.width, r: 14 }]]);
    b.say('twang', ...looks.map((at) => at - 330));
    b.say('stamp', ...looks.map((at) => at + 330));
    b.voice('trill1', looks[0]! + 350, 1, 0.400);
    b.voice('snicker', looks[2]! + 350, 1, 0.450);
    b.voice('meow3', 4440, 0.900, 0.500);
    b.say('scuttle', 5000);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#84c4f0, #e4f4fc 70%)');
    const [blows, runs, drops, enters, shuts] = [500, 1100, 4300, 5300, 8700];
    p.prop(hills('#94cc74', '#7cbc64'), mid, w * 1.020, h * 0.480).style.zIndex = '1';
    const gate = { x: phone ? w * 0.800 : mid + h * 0.660, y: p.floor - h * 0.200 };
    const gw = h * 0.260;
    const barn = p.prop(svg('0 0 200 170', `<path d="M14 72 L52 20 H148 L186 72 V168 H14 Z" fill="#c4544c" ${S}/><path d="M4 76 L48 10 H152 L196 76" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M4 76 L48 10 H152 L196 76" fill="none" stroke="${L}" stroke-width="2.500" stroke-linejoin="round"/><path d="M60 88 H140 V168 H60 Z" fill="#5c2c30" ${S}/><path d="M84 34 H116 V60 H84 Z" fill="#fce49c" ${S}/>`), gate.x, h * 0.480, h * 0.408, gate.y);
    barn.style.zIndex = '2';
    const many = phone ? 6 : 16;
    for (const one of range(many, (index) => index)) { const x = gate.x + (one - many + 0.500) * h * 0.110 - gw * 0.550; if (x < -h * 0.100) continue; const rail = p.prop(svg('0 0 60 60', `<path d="M0 18 H60 V27 H0 Z M0 38 H60 V47 H0 Z" fill="#fff" ${S}/><path d="M22 8 L30 2 L38 8 V58 H22 Z" fill="#fff" ${S}/>`), x, h * 0.112, h * 0.112, gate.y + h * 0.060); rail.style.zIndex = '3'; }
    const post = p.prop(svg('0 0 20 80', `<path d="M3 10 L10 2 L17 10 V78 H3 Z" fill="#fff" ${S}/>`), gate.x + gw * 0.560, h * 0.036, h * 0.144, gate.y + h * 0.060);
    post.style.zIndex = '4';
    const leaf = p.prop(svg('0 0 100 60', `<path d="M4 6 H96 V56 H4 Z M4 31 H96 M6 54 L94 8" fill="none" stroke="${L}" stroke-width="10" stroke-linejoin="round"/><path d="M4 6 H96 V56 H4 Z M4 31 H96 M6 54 L94 8" fill="none" stroke="#fcc43c" stroke-width="5" stroke-linejoin="round"/>`), gate.x, gw, gw * 0.600, gate.y + h * 0.060);
    leaf.style.zIndex = '4';
    leaf.style.transformOrigin = '0 100%';
    track(leaf, [[0, { sx: -0.500 }], [shuts, { sx: -0.500 }, IN], [shuts + 260, { sx: 1 }, OUT], [shuts + 340, { r: 1.500 }, SOFT], [shuts + 460, { r: 0 }]]);
    const size = h * (phone ? 0.360 : 0.440);
    const hx = phone ? w * 0.260 : mid - h * 0.220;
    const ground = p.floor - h * 0.020;
    const herd = (mood: 'calm' | 'happy' | 'scared', arms: [number, [number, number]][], thing = '', extra = '') => { const el = p.prop(catSitSvg(MOWZER, mood, mood === 'scared' ? 'flat' : 'up', arms.length === 2 ? { front: 'none' } : arms.length ? { front: arms[0]![0] > 0 ? 'left' : 'right' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${CAP}${WHISTLE}${arms.length ? catHold(catCoat(MOWZER), thing, arms as never) : ''}${extra}</svg>`), hx, size * 0.780, size, ground); el.style.zIndex = '7'; return el; };
    const MUG = `<path d="M22 32 H34 V43 H22 Z M34 34 C40 34 40 41 34 41" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>`;
    const [points, waves, quits] = [herd('calm', [[1, [50, 22]]]), herd('scared', [[-1, [2, 14]], [1, [48, 14]]]), herd('happy', [[1, [34, 40]]], MUG)];
    track(points, [[0, { o: 1, r: 0 }], [blows, { r: -8 }, OUT], [blows + 120, { r: 6 }, SOFT], [blows + 500, { r: 0 }], [runs + 500, { o: 1 }], [runs + 501, { o: 0 }]]);
    track(waves, [[runs + 500, { o: 0 }], [runs + 501, { o: 1 }], ...range(15, (one): Key => [runs + 600 + one * 170, { r: one % 2 ? 9 : -9, y: one % 2 ? 0 : -h * 0.020 }, SOFT]), [drops, { r: 0, y: 0, o: 1 }], [drops + 1, { o: 0 }]]);
    track(quits, [[drops, { o: 0, sy: 1 }], [drops + 1, { o: 1 }, OUT], [drops + 200, { sy: 0.920 }, SOFT], [drops + 600, { sy: 1 }], ...range(8, (one): Key => [drops + 900 + one * 550, { r: one % 2 ? 2 : -2 }, SOFT])]);
    // Forty of them. Nobody has ever counted, because nobody has ever been able to finish.
    const cats = 40;
    const cs = h * (phone ? 0.110 : 0.150);
    for (const one of range(cats, (index) => index)) {
      const el = p.prop(sideSvg(COATS[one % 7]!), 0, cs, cs * 0.600, gate.y + h * (0.090 + ((one * 0.570) % 1) * 0.120));
      const row = (one * 0.570) % 1;
      el.style.zIndex = String(5 + (row > 0.700 ? 3 : 0));
      const lane = (time: number) => { const turn = one * 2.400 + time * 0.0016 * (one % 2 ? 1 : -1); return w * (0.420 + 0.480 * Math.sin(turn) * (0.500 + ((one * 0.755) % 1) * 0.500)); };
      const keys: Key[] = [];
      let last = lane(0);
      let face = one % 2 ? 1 : -1;
      const beats = 13;
      const settle = enters - 500 + ((one * 0.618) % 1) * 300;
      for (const beat of range(beats, (index) => index)) { const time = runs + ((settle - runs) * beat) / (beats - 1); const x = lane(beat * 330); if (Math.abs(x - last) > 1) { const next = x > last ? 1 : -1; if (next !== face) { keys.push([time - (settle - runs) / (beats - 1) + 1, { sx: next }]); face = next; } } keys.push([time, { x, y: beat % 2 ? -h * 0.025 : 0, sx: face }, 'linear']); last = x; }
      const go = enters + (one / cats) * 2500;
      const from = last;
      const long = 750;
      keys.push([Math.max(settle + 20, go), { x: from, y: 0, sx: from < gate.x ? 1 : -1 }, 'linear'], ...range(4, (step): Key => [Math.max(settle + 20, go) + (long * (step + 1)) / 5, { x: from + ((gate.x - from) * (step + 1)) / 5, y: step % 2 ? 0 : -h * 0.018 }, 'linear']), [Math.max(settle + 20, go) + long, { x: gate.x, y: -h * (0.090 + row * 0.120), s: 0.550 }], [Math.max(settle + 20, go) + long + 60, { o: 0 }]);
      track(el, [[0, { x: lane(0), y: 0, sx: one % 2 ? 1 : -1 }], ...keys.filter(([time]) => time > 0)]);
    }
    p.say('twang', blows);
    p.voice('trill2', runs + 200, 1, 0.450);
    p.say('scuttle', runs + 100, runs + 1100, runs + 2100, enters + 200, enters + 1400);
    p.voice('meow3', runs + 900, 0.850, 0.500);
    p.voice('snicker', runs + 2000, 1, 0.450);
    p.say('pluck', drops + 200);
    p.voice('purr', drops + 900, 0.900, 0.500);
    p.say('clank', shuts + 260);
    p.voice('meow1', shuts + 500, 1, 0.450);
  }],
  show: { shapes: ['paw', 'star', 'heart'], colors: ['#fcc43c', '#4c84c4', '#c4544c', '#94cc74'] },
};
export default day;
