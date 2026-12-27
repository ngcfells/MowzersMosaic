/** Left-Handers Day: all is mirrored, and the tiles are pushed off by the other hand; a left paw writes, and the ink does not smudge, for once, and everything opens the right way. */
import { IN, OUT, SOFT, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, right, width, height } = b.box;
    const [turns, arrives, pushes] = [250, 1500, 2200];
    // The board turns over about its middle: now it is written the way they have always felt it was.
    for (const tile of b.tiles) {
      const half = 420;
      const at = turns + Math.abs(tile.dy / height) * 260;
      const mirror = range(9, (step): Key => { const c = Math.cos(((step + 1) / 9) * Math.PI); return [at + ((step + 1) / 9) * half * 2, { x: tile.dx * (c - 1), sx: Math.abs(c) < 0.080 ? 0.080 : c, y: -Math.sin(((step + 1) / 9) * Math.PI) * b.size * 0.300 }]; });
      const here = left + (right - tile.x);
      // Pushed from the left. Whoever gets to the edge falls off it.
      const part = (here - left) / width;
      const met = pushes + part * 1700;
      const own = b.random();
      const edge = met + 60 + (1 - part) * 60;
      track(tile.el, [[at, { x: 0, sx: 1 }], ...mirror, [met, { x: -2 * tile.dx, y: 0 }, 'linear'], [edge + 40 + own * 120, { x: -2 * tile.dx + b.size * (0.600 + own * 0.500), r: own * 20 - 6 }, IN], [Math.min(5460, edge + 900 + own * 150), { x: -2 * tile.dx + b.size * (2.500 + own * 2) + width * (1 - part) * 0.450, y: b.view.height - tile.y + b.size * 2, r: 90 + own * 220 }]]);
    }
    const coat = catCoat(5);
    const thick = Math.min(height * 0.420, 150);
    const long = b.view.width * 1.300;
    const arm = b.prop(`<div style="position:absolute;left:50%;top:50%;width:${thick.toFixed(1)}px;height:${long.toFixed(1)}px;transform:translate(-50%,-50%) rotate(90deg)">${reach(coat.fur, coat.line, Math.round((long / thick) * 40))}</div>`, left - long / 2 - thick * 0.100, b.mid.y, long, thick);
    arm.style.zIndex = '6';
    track(arm, [[arrives, { x: -width * 0.900 }, OUT], [arrives + 450, { x: -b.size * 0.300 }, SOFT], [pushes - 80, { x: -b.size * 0.700 }, SOFT], [pushes, { x: -b.size * 0.300 }, 'linear'], [pushes + 1700, { x: width - b.size * 0.300 }, SOFT], [pushes + 1900, { x: width }, SOFT], [pushes + 2900, { x: -width * 1.200 }]]);
    b.say('swish', turns + 200);
    b.say('scuttle', pushes + 100, pushes + 700, pushes + 1300);
    b.voice('trill1', pushes + 1900);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#c4e4d8, #f8f0d8)');
    const L = '#2c2c4c';
    const S = `stroke="${L}" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round"`;
    const span = Math.min(w * 0.960, h * 1.250);
    p.prop('', mid, w, h * 0.250).style.cssText += ';background:linear-gradient(#c88c5c, #a86c44);border-top:3px solid #54301c;box-sizing:border-box;z-index:3';
    // Seen from in front: its left is on our right.
    const tall = h * 0.460;
    const catX = mid + span * (phone ? 0.080 : 0.060);
    const catFoot = p.floor - h * 0.180;
    const [writes, done, opens, last] = [900, 4700, 5300, 8300];
    const writer = p.prop(catSitSvg(3, 'calm', 'up', { front: 'left', tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, '</svg>'), catX, tall * 0.780, tall, catFoot);
    const glad = p.prop(catSitSvg(3, 'happy', 'up', { front: 'left', tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(3), '', [[1, [47, 14]]])}</svg>`), catX, tall * 0.780, tall, catFoot);
    writer.style.zIndex = glad.style.zIndex = '2';
    track(writer, [[0, { r: 0 }], [writes, { r: 0 }, SOFT], ...range(9, (one): Key => [writes + 400 + one * 380, { r: one % 2 ? 2 : -2 }, SOFT]), [done, { r: 0, o: 1 }], [done + 1, { o: 0 }]]);
    track(glad, [[done, { o: 0 }], [done + 1, { o: 1 }, OUT], [done + 150, { y: -h * 0.020 }, SOFT], [done + 320, { y: 0 }], ...range(6, (one): Key => [opens + 200 + one * 560, { r: one % 2 ? 3 : -3 }, SOFT]), [9700, { r: 0 }]]);
    // The sheet lies toward us, so we read what it writes: from the right to the left, and behind the paw all is dry.
    const wide = span * (phone ? 0.900 : 0.700);
    const sheetH = h * 0.200;
    const lines = 2;
    const loops = (y: number, from: number, to: number) => { const count = Math.round((from - to) / 17); return `M${from} ${y} ${range(count, (one) => { const x = from - one * 17; return `C${x - 4} ${y - 17} ${x - 13} ${y - 17} ${x - 11} ${y - 3} S${x - 17} ${y + 5} ${x - 17} ${y - (one % 3 === 1 ? 6 : 0)} L${x - 17} ${y}`; }).join(' ')}`; };
    const sheet = p.prop(`<svg viewBox="0 0 300 86" preserveAspectRatio="none" aria-hidden="true"><path d="M8 4 H292 L298 82 H2 Z" fill="#fffef4" ${S}/><path d="M18 34 H282 M16 64 H284" stroke="#a8c8e8" stroke-width="2"/>${range(lines, (one) => `<path class="ink" pathLength="100" d="${loops(32 + one * 30, 274 + one * 2, one ? 90 : 26)}" fill="none" stroke="#2c4cac" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 101" opacity="0"/>`).join('')}<path class="heart" d="M58 62 C48 54 46 44 53 43 C57 43 58 47 58 49 C58 47 60 43 64 43 C71 44 68 54 58 62 Z" fill="#e8504c" style="transform-origin:58px 52px"/></svg>`, mid, wide, sheetH, p.floor - h * 0.020);
    sheet.style.zIndex = '4';
    const lineMs = (done - 400 - writes) / lines;
    sheet.querySelectorAll('.ink').forEach((ink, one) => ink.animate([{ strokeDasharray: '0 101', opacity: 1 }, { strokeDasharray: '100 101', opacity: 1 }], { delay: writes + one * lineMs, duration: lineMs * (one ? 0.700 : 0.920), fill: 'both' }));
    sheet.querySelector('.heart')!.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.400)', offset: 0.600 }, { transform: 'scale(1)' }], { delay: done - 350, duration: 330, fill: 'both' });
    // The paw that holds the pen, large, over the paper. A left one.
    const coat = catCoat(3);
    const handW = h * 0.170;
    const hand = p.prop(svg('0 0 80 110', `<path d="M8 96 L34 52" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M8 96 L34 52" stroke="#e8504c" stroke-width="8" stroke-linecap="round"/><path d="M0 110 L4 92 L14 98 Z" fill="${L}"/><path d="M24 60 C14 44 26 28 44 30 L56 32 L64 52 L58 70 C46 84 30 76 24 60 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3" stroke-linejoin="round"/><path d="M24 60 C14 44 26 28 42 32 C54 38 60 56 54 72 C44 82 30 76 24 60 Z" fill="${coat.muzzle ?? coat.fur}" stroke="${coat.line}" stroke-width="3" stroke-linejoin="round"/><path d="M28 48 L38 53 M26 58 L37 62" stroke="${coat.line}" stroke-width="2.600" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), mid, handW, handW * 1.375, p.floor - h * 0.020);
    hand.style.zIndex = '6';
    // An arm goes with it, from the shoulder, as long as it has to be.
    const base = tall * 0.300;
    const shoulder = { x: catX + ((33.600 - 25) / 64) * tall, y: catFoot - tall * (1 - 36 / 64) };
    const arm = p.prop(`<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M6 15 H94" stroke="${coat.line}" stroke-width="28" stroke-linecap="round"/><path d="M6 15 H94" stroke="${coat.fur}" stroke-width="20" stroke-linecap="round"/></svg>`, shoulder.x + base / 2, base, tall * 0.130, shoulder.y + tall * 0.065);
    arm.style.zIndex = '5';
    arm.style.transformOrigin = '0 50%';
    const at = (px: number, py: number) => ({ x: (px / 300 - 0.500) * wide + handW / 2, y: -(1 - py / 86) * sheetH });
    const moves: Key[] = [[0, { ...at(300, 20), o: 1 }], [writes - 499, at(300, 20), OUT], [writes - 40, at(274, 32)], ...range(lines, (one): Key[] => { const [from, to] = [274 + one * 2, one ? 90 : 26]; const ms = lineMs * (one ? 0.700 : 0.920); return [...range(12, (step): Key => [writes + one * lineMs + (step / 11) * ms, { ...at(from + ((to - from) * step) / 11, 32 + one * 30), y: at(0, 32 + one * 30).y - (step % 2 ? h * 0.014 : 0) }]), ...(one ? [] : [[writes + lineMs - 30, at(276, 62)] as Key])]; }).flat(), [done - 300, at(58, 52)], [done, at(62, 40)], [done + 1, { o: 0 }]];
    track(hand, moves);
    track(arm, moves.map(([time, { x = 0, y = 0, o }, easing]): Key => { const [dx, dy] = [mid + x - handW * 0.050 - shoulder.x, p.floor - h * 0.020 + y - handW * 0.700 - shoulder.y]; const pose = { r: (Math.atan2(dy, dx) * 180) / Math.PI, sx: Math.hypot(dx, dy) / base, ...(o === undefined ? {} : { o }) }; return easing ? [time, pose, easing] : [time, pose]; }));
    // Then all the world's small things, one after another, find out which way round they are.
    const things = [
      { art: `<path d="M20 60 H80 V96 H20 Z" fill="#a8c4d8" ${S}/><g class="lid" style="transform-origin:20px 60px"><path d="M16 50 H84 V62 H16 Z" fill="#7ca0bc" ${S}/></g><path d="M34 74 h32 v12 h-32 Z" fill="#fff" stroke="${L}" stroke-width="2"/>`, turn: -70, name: 'tin' },
      { art: `<path d="M24 34 H70 V88 C70 98 24 98 24 88 Z" fill="#e8504c" ${S}/><path d="M24 46 C4 44 4 78 24 76" fill="none" stroke="${L}" stroke-width="9"/><path d="M24 46 C4 44 4 78 24 76" fill="none" stroke="#e8504c" stroke-width="4"/><g class="lid" style="transform-origin:47px 30px"><path d="M36 24 q-6 -8 0 -15 M48 24 q-6 -8 0 -15 M60 24 q-6 -8 0 -15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`, turn: 8, name: 'mug' },
      { art: `<g class="lid" style="transform-origin:50px 50px"><path d="M46 52 L82 10" stroke="#dce4ec" stroke-width="10" stroke-linecap="round"/></g><path d="M54 52 L18 10" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M54 52 L18 10" stroke="#dce4ec" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="48" r="4" fill="${L}"/><circle cx="34" cy="78" r="13" fill="none" stroke="#3c9c6c" stroke-width="7"/><circle cx="68" cy="78" r="13" fill="none" stroke="#3c9c6c" stroke-width="7"/><path d="M42 67 L50 48 L60 67" fill="none" stroke="#3c9c6c" stroke-width="7" stroke-linejoin="round"/>`, turn: 22, name: 'scissors' },
      { art: `<path d="M14 6 H86 V98 H14 Z" fill="#f4e4c4" ${S}/><g class="lid" style="transform-origin:82px 50px"><path d="M20 12 H82 V96 H20 Z" fill="#3c84bc" ${S}/><circle cx="29" cy="54" r="4.600" fill="#ffd84c" stroke="${L}" stroke-width="2"/></g>`, turn: 0, name: 'door' },
    ];
    const size = Math.min(span * 0.210, h * 0.190);
    for (const [index, { art, turn, name }] of things.entries()) {
      const begins = opens + index * 700;
      const [dx, dy] = phone ? [[-0.360, 0.610], [-0.330, 0.400], [0.390, 0.620], [0.400, 0.400]][index]! : [[-0.420, 0.560], [-0.230, 0.420], [0.330, 0.560], [0.460, 0.360]][index]!;
      const one = p.prop(svg('0 0 100 100', `<circle cx="50" cy="52" r="50" fill="#fff" opacity="0.550"/>${art}`).replace('<svg ', '<svg overflow="visible" '), mid + span * dx!, size, size, p.floor - h * dy!);
      one.style.zIndex = '1';
      track(one, [[begins, { s: 0 }, OUT], [begins + 220, { s: 1.150 }, SOFT], [begins + 340, { s: 1 }], [last + index * 90, { y: 0 }, OUT], [last + 170 + index * 90, { y: -h * 0.030 }, IN], [last + 340 + index * 90, { y: 0 }]]);
      const lid = one.querySelector('.lid')!;
      if (name === 'door') lid.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.250)' }], { delay: begins + 420, duration: 380, easing: 'ease-in-out', fill: 'both' });
      else lid.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-Math.abs(turn)}deg)` }, ...(name === 'tin' ? [] : [{ transform: 'rotate(0deg)' }])], { delay: begins + 420, duration: 380, easing: 'ease-in-out', fill: 'both', iterations: name === 'tin' ? 1 : 4 });
      p.say((['pop', 'bubble', 'tok', 'squeak'] as const)[index]!, begins + 440);
    }
    p.say('chomp', done - 300);
    p.say('scuttle', writes + 100, writes + 900, writes + 2000);
    p.voice('trill1', done + 80);
    p.voice('purr', 8700);
  }],
  show: { shapes: ['paw', 'heart', 'star'], colors: ['#e8504c', '#2c4cac', '#3c9c6c', '#ffd84c'] },
};
export default day;
