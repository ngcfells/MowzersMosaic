/** Opposite Day: black is white, the board turns inside out and falls up; the show starts with its end and runs backward. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, armTurns, catArm, catBentArm, catCoat, catSitSvg, elbowOf, sitShoulder } from '../../ui/pets';
import { animate } from '../../ui/scenes';
import { SITTING } from '../../ui/season-kit';

const CURTAIN = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V97 Q95 100 90 97 T80 97 T70 97 T60 97 T50 97 T40 97 T30 97 T20 97 T10 97 T0 97 Z" fill="#a52c34"/><g fill="#7c1c26">' + range(5, (index) => `<path d="M${index * 20 + 12} 0 h7 v97 h-7 Z"/>`).join('') + '</g></svg>';
const sign = (over: string, under: string): string => svg('0 0 120 50', `<rect x="2" y="2" width="116" height="46" rx="5" fill="#fff6dc" stroke="#7a4a1c" stroke-width="3"/><text x="60" y="${under ? 22 : 33}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${under ? 15 : 23}" fill="#5c2222">${over}</text>${under ? `<text x="60" y="39" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="15" fill="#5c2222">${under}</text>` : ''}`);

const day: DayScene = {
  reload: [5000, (b) => {
    const flip = (tile: { col: number; row: number }) => 1500 + (tile.col + tile.row) * 24;
    for (const tile of b.tiles) {
      const at = flip(tile);
      const up = 3000 + tile.row * 55 + b.random() * 160;
      track(tile.el, [[at, { ry: 0 }, IN], [at + 160, { ry: 90 }, OUT], [at + 320, { ry: 180 }], [up, {}, IN], [up + 800, { y: -(tile.y + b.size * 2), r: (b.random() - 0.5) * 200 }]]);
    }
    // What is white shows black through this, and black white: it goes up over the board like a blind.
    const turned = b.prop('', b.mid.x, b.mid.y, b.box.width + 8, b.box.height + 8);
    turned.style.cssText += ';background:#ffffff;mix-blend-mode:difference;transform-origin:50% 100%';
    track(turned, [[500, { sy: 0 }, SOFT], [1300, { sy: 1 }], [4100, {}, SOFT], [4650, { sy: 0 }]]);
    const arrow = b.prop(svg('0 0 60 90', '<path d="M30 4 L56 38 H40 V86 H20 V38 H4 Z" fill="#ffd433" stroke="#5c4410" stroke-width="4" stroke-linejoin="round"/>'), b.mid.x, b.mid.y, Math.min(b.box.width * 0.34, 110), Math.min(b.box.width * 0.51, 165));
    track(arrow, [[2350, { s: 0, r: 180 }, OUT], [2600, { s: 1 }], [2720, {}, SOFT], [2980, { r: 0 }], [3300, {}, IN], [3900, { y: -b.view.height }]]);
    b.say('swish', 550);
    b.say('shutter', 1600, 1800, 2000);
    b.say('pop', 2380);
    b.say('whoosh', 3050, 3400);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#2b1c3a, #56345c)');
    p.prop('', p.width / 2, p.width, p.room * 0.14).style.background = 'linear-gradient(#b07a48, #7a4f2c)';
    const light = p.prop('', p.width / 2, Math.min(p.width * 0.9, p.room * 1.3), p.room * 1.05, p.floor - p.room * 0.02);
    light.style.background = 'linear-gradient(#fff2b055, #fff2b022)';
    light.style.clipPath = 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)';
    const high = Math.min(p.room * 0.46, p.width * 0.36);
    const foot = p.floor - p.room * 0.06;
    const x = p.width * 0.42;
    // Last things first: the bow.
    const cat = p.cat(MOWZER, x, high, foot);
    const [begins, done] = [2080, 5080];
    track(cat, [[600, { r: 0 }, SOFT], [950, { r: 22, sy: 0.92 }], [1450, {}, SOFT], [1800, { r: 0, sy: 1 }], [begins, { o: 1 }], [begins + 1, { o: 0 }], [done, { o: 0 }], [done + 1, { o: 1 }]]);
    const board = Math.min(p.width * 0.36, p.room * 0.5);
    const end = p.prop(sign('THE END', ''), p.width * 0.5, board, board * 0.42, p.floor - p.room * 0.62);
    track(end, [[200, { y: 0 }], [1900, {}, SOFT], [2350, { y: -p.room }]]);
    // Three balls come back out of the air into its paws, and it juggles them: a paw throws every second beat from close
    // by, and catches farther out, a beat after the other one. In the units of the drawing of the cat, 64 high.
    const unit = high / 64;
    const [first, beat, throws] = [2650, 260, 9];
    const turnOf = (hand: number, time: number) => Math.PI * ((time - first) / beat - hand);
    const pawAt = (hand: number, time: number): [number, number] => {
      const up = Math.min(1, Math.max(0, Math.min((time - begins) / 260, (done - time) / 260)));
      const lift = up * up * (3 - 2 * up);
      const turn = turnOf(hand, time);
      const [out, low] = [17.5 - 3.5 * Math.cos(turn), 37 - 3 * Math.sin(turn)];
      return [25 + (hand ? 1 : -1) * (12 + (out - 12) * lift), 49 + (low - 49) * lift];
    };
    const coat = catCoat(MOWZER);
    const arms = [0, 1].map((hand) => {
      const side = hand ? 1 : -1;
      const [shoulder, paw] = [sitShoulder(side), [25 + side * 17.5, 37] as const];
      const elbow = elbowOf(shoulder, paw, 9, 9, side);
      return { shoulder, elbow, paw, art: catBentArm(coat, shoulder, elbow, paw, 'juggle-arm').replace(/<\/g><\/g>$/, `${catArm(coat, elbow, paw, { only: 'paw' })}</g></g>`) };
    });
    const juggler = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${arms.map(({ art }) => art).join('')}</svg>`), x, high * SITTING, high, foot);
    track(juggler, [[0, { o: 0 }], [begins, { o: 0 }], [begins + 1, { o: 1 }], [done, { o: 1 }], [done + 1, { o: 0 }]]);
    const moments = range(121, (index) => begins + ((done - begins) * index) / 120);
    for (const [hand, limb] of juggler.querySelectorAll('.juggle-arm').entries()) {
      const { shoulder, elbow, paw } = arms[hand]!;
      const turns = moments.map((time) => armTurns(shoulder, elbow, paw, pawAt(hand, time)));
      animate(limb, turns.map(({ upper }) => ({ transform: `rotate(${upper.toFixed(1)}deg)` })), begins, done - begins, 'linear');
      animate(limb.querySelector('.pet-forearm')!, turns.map(({ fore }) => ({ transform: `rotate(${fore.toFixed(1)}deg)` })), begins, done - begins, 'linear');
    }
    const ball = high * 0.17;
    range(3, (index) => {
      const one = p.prop('', x, ball, ball, foot);
      one.style.cssText += `;z-index:4;border-radius:50%;box-shadow:inset -3px -4px 0 #00000030;background:${['#ff6b5c', '#ffd433', '#5cc8ff'][index]}`;
      // On top of the paw that has it.
      const on = (hand: number, time: number) => {
        const [px, py] = pawAt(hand, time);
        return { x: (px - 25) * unit, y: (py - 7 - 64) * unit + ball / 2 };
      };
      const caught = first + (index - 1) * beat;
      const from = { x: (index - 1) * p.width * 0.3, y: -p.room * 1.15 };
      const keys: Key[] = [[0, { ...from, o: 0 }], [caught - 501, { o: 0 }], [caught - 500, { ...from, o: 1 }]];
      const fly = (start: number, ms: number, a: { x: number; y: number }, b: { x: number; y: number }, peak: number) => range(10, (step) => {
        const part = (step + 1) / 10;
        keys.push([start + part * ms, { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part - 4 * peak * part * (1 - part) }]);
      });
      fly(caught - 500, 500, from, on(index % 2, caught), -p.room * 0.1);
      for (let turn = index; turn < throws; turn += 3) {
        const [hand, at] = [turn % 2, first + turn * beat];
        range(5, (step) => { const time = at - beat + ((step + 1) / 5) * beat; keys.push([time, on(hand, time)]); });
        if (turn + 3 < throws) fly(at, beat * 2, on(hand, at), on(1 - hand, at + beat * 2), high * 0.72);
        // The last time it goes up, and does not come down again.
        else keys.push([at + 320, { x: on(hand, at).x, y: -p.room * 1.2 }], [at + 321, { o: 0 }]);
      }
      track(one, keys);
    });
    p.say('hop', ...range(throws, (turn) => first + turn * beat));
    // The confetti lies about, gets up, and is back in its box before the lid shuts.
    const wide = Math.min(p.width * 0.22, high * 0.8);
    const boxX = p.width * 0.78;
    const colors = ['#ff6b5c', '#ffd433', '#5cc8ff', '#8fd06b', '#ffffff', '#c79bff'];
    const box = p.prop(svg('0 0 60 50', '<path d="M4 10 H56 V50 H4 Z" fill="#3d7fc4" stroke="#1d3f66" stroke-width="2.4"/><path d="M30 18 L33 26 L42 26 L35 31 L38 40 L30 35 L22 40 L25 31 L18 26 L27 26 Z" fill="#ffd433"/>'), boxX, wide, wide * 0.84, foot);
    const lid = p.prop(svg('0 0 64 12', '<rect x="1" y="1" width="62" height="11" rx="2" fill="#5c9ade" stroke="#1d3f66" stroke-width="2.4"/>'), boxX, wide * 1.08, wide * 0.2, foot - wide * 0.66);
    lid.style.transformOrigin = '100% 100%';
    const shut = 5700;
    track(lid, [[0, { r: 118 }], [shut, {}, IN], [shut + 160, { r: 0 }], [shut + 230, { r: 10 }], [shut + 300, { r: 0 }]]);
    track(box, [[shut + 160, { sy: 1 }, OUT], [shut + 230, { sy: 0.86 }], [shut + 420, { sy: 1 }]]);
    range(64, (index) => {
      const fromX = p.random() * p.width;
      const bit = p.prop('', boxX, 9, 6, foot - wide * 0.45);
      bit.style.background = colors[index % 6]!;
      const at = 2700 + p.random() * 1900;
      const low = wide * 0.45 - p.random() * p.room * 0.04 + p.floor - foot;
      track(bit, [[0, { x: fromX - boxX, y: low, r: index * 40 }], [at, {}, IN], [at + 500, { x: (fromX - boxX) * 0.7, y: -p.room * (0.3 + p.random() * 0.4), r: index * 40 + 300 }, SOFT], [at + 850, { x: 0, y: -wide * 0.8 }, IN], [at + 980, { y: 0, r: index * 40 + 600 }], [at + 990, { o: 0 }]]);
    });
    const start = p.prop(sign('THE', 'BEGINNING'), p.width * 0.5, board, board * 0.42, p.floor - p.room * 0.62);
    track(start, [[0, { y: -p.room }], [5000, {}, SOFT], [5500, { y: 0 }]]);
    for (const side of [-1, 1]) {
      const cloth = p.prop(CURTAIN, side < 0 ? p.width * 0.25 : p.width * 0.75, p.width * 0.51, p.room * 1.25, p.floor);
      cloth.style.transformOrigin = side < 0 ? '0 0' : '100% 0';
      track(cloth, [[0, { sx: 0.12 }], [6300, {}, SOFT], [7300, { sx: 1 }]]);
    }
    p.say('trumpet', 500);
    p.say('whoosh', 2700, 3700);
    p.say('tok', shut + 160);
    p.say('drum-low', 6300);
    p.voice('meow', 1000);
  }],
  show: { shapes: ['paper', 'star', 'dot'], colors: ['#ff6b5c', '#ffd433', '#5cc8ff', '#ffffff'] },
};
export default day;
