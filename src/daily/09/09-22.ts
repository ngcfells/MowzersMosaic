/** World Rhino Day: a small tickbird says go, and a rhino goes, straight, through the board and out at the back; a rhino in the mist is scratched behind the ear, and flowers stay stuck on its horn. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const L = '#34343c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** From the side, going to the right, on four legs like trees. */
const RHINO = `<path d="M18 52 C8 56 8 68 12 74" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path class="far" d="M50 84 V116 H66 V84 Z M112 84 V116 H128 V84 Z" fill="#7c808c" ${S}/><path d="M18 60 C18 30 44 20 72 26 C88 16 110 20 124 34 L146 40 C164 44 178 60 186 76 C188 86 180 90 170 88 C154 88 142 86 134 80 C126 92 112 94 96 94 H40 C24 92 18 78 18 60 Z" fill="#a0a4b0" ${S}/><path d="M120 34 C112 48 116 68 134 80 M46 30 C38 48 40 74 50 92" fill="none" stroke="#747884" stroke-width="3" stroke-linecap="round"/><path d="M30 80 V116 H48 V90 Z M92 88 V116 H110 V86 Z" fill="#a0a4b0" ${S}/><path d="M172 64 C178 52 188 40 192 24 C196 44 196 64 186 78 Z" fill="#f0ecdc" ${S}/><path d="M156 50 C158 42 160 36 160 30 C166 38 168 48 168 56 Z" fill="#f0ecdc" ${S}/><path d="M124 34 C116 22 118 10 126 8 C134 14 136 26 134 36 Z" fill="#a0a4b0" ${S}/><circle cx="154" cy="62" r="3.200" fill="${L}"/><path d="M168 82 q6 1 11 -2" fill="none" ${S}/>`;
const BIRD = `<path d="M8 26 L20 20 C22 10 32 6 38 12 C46 14 46 26 38 32 C30 38 16 36 8 26 Z" fill="#8c6c4c" stroke="#34343c" stroke-width="2.600" stroke-linejoin="round"/><path d="M22 33 C28 36 36 34 39 28 C34 26 26 27 22 33 Z" fill="#f0dcac"/><path d="M43 15 L56 18 L44 22 Z" fill="#e8543c" stroke="#34343c" stroke-width="2.200" stroke-linejoin="round"/><circle cx="37" cy="16" r="3.600" fill="#ffd44c"/><circle cx="37.500" cy="16" r="1.900" fill="#34343c"/><path d="M26 36 V44 M33 35 V44" stroke="#34343c" stroke-width="2.400" stroke-linecap="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, width, height } = b.box;
    const [comes, says, goes] = [150, 1300, 1900];
    const rw = Math.min(width * 0.780, height * 0.900);
    const rh = rw * 0.600;
    const lane = b.mid.y + height * 0.080;
    const start = Math.max(left - rw * 0.350, b.mid.x - b.view.width / 2 + rw * 0.520);
    const span = width + rw * 1.900 + b.view.width * 0.250;
    const ms = 1500;
    const rhino = b.prop(svg('0 0 200 120', RHINO), start, lane, rw, rh);
    rhino.style.zIndex = '7';
    const gallop: Key[] = range(14, (one): Key => { const part = (one + 1) / 14; return [goes + part * ms, { x: span * part ** 1.250, y: one % 2 ? 0 : -height * 0.028, r: one % 2 ? 2 : -3 }]; });
    track(rhino, [[comes, { x: -rw - b.view.width * 0.200 }, OUT], [comes + 800, { x: 0, r: 0, y: 0 }], [says + 250, { x: 0 }, SOFT], [goes - 30, { x: -rw * 0.080, r: 3 }], ...gallop, [goes + ms + 40, { o: 0 }]]);
    // The one who decides weighs fifty grams.
    const bw = rw * 0.170;
    const bird = b.prop(svg('0 0 60 48', BIRD), start - rw * 0.080, lane - rh * 0.290, bw, bw * 0.800);
    bird.style.zIndex = '8';
    track(bird, [[comes, { x: -rw * 0.500, y: -b.view.height * 0.500, o: 0 }], [comes + 300, { o: 1 }, OUT], [says - 250, { x: 0, y: 0 }], [says, { y: 0, r: 0 }], [says + 90, { y: -bw * 0.300, r: -16 }], [says + 200, { y: 0, r: 0 }], [says + 290, { y: -bw * 0.300, r: -16 }], [says + 400, { y: 0, r: 0 }], [goes, { x: 0, y: 0 }, OUT], [goes + 500, { x: rw * 0.060, y: -height * 0.200 }], ...range(4, (one): Key => [goes + 800 + one * 260, { x: rw * 0.060, y: -height * (one % 2 ? 0.200 : 0.170) }, SOFT]), [4300, { x: rw * 0.100 }, IN], [5300, { x: span, y: -height * 0.350 }]]);
    const go = b.prop(svg('0 0 80 60', `<path d="M8 28 C8 10 24 4 42 4 C62 4 74 12 74 28 C74 44 60 50 40 50 L22 58 L24 47 C14 44 8 38 8 28 Z" fill="#fff" ${S}/><path d="M34 14 H48 L45 32 H37 Z" fill="#e8543c"/><circle cx="41" cy="40" r="4.400" fill="#e8543c"/>`), start + rw * 0.080, lane - rh * 0.700, rw * 0.260, rw * 0.195);
    go.style.zIndex = '8';
    go.style.transformOrigin = '30% 100%';
    track(go, [[says, { s: 0, o: 1 }, OUT], [says + 160, { s: 1.100 }], [goes + 150, { s: 1 }], [goes + 350, { s: 0 }]]);
    // In front of the horn there is a board; behind the tail there is a hole the shape of a rhino.
    const time = (x: number) => goes + ms * Math.max(0.010, Math.min(1, (x - start - rw * 0.420) / span)) ** (1 / 1.250);
    for (const tile of b.tiles) {
      const own = b.random();
      const off = (tile.y - lane) / (rh * 0.520);
      const hit = time(tile.x);
      if (Math.abs(off) < 1) {
        const far = right - tile.x + width * (0.300 + own * 0.400);
        track(tile.el, [[hit, { x: 0, y: 0, r: 0 }, OUT], [hit + 300, { x: far * 0.600, y: off * height * 0.250 - height * 0.200 * own, r: own * 500 }, IN], [hit + 900, { x: far * 1.300, y: height * 0.900 + b.view.height * 0.200, r: own * 1100 }], [hit + 940, { o: 0 }]]);
        tile.el.style.zIndex = '6';
      } else {
        // The rest consider, and then agree with it.
        const later = 3500 + own * 500 + (off < 0 ? 200 : 0);
        track(tile.el, [[hit, { x: 0, y: 0, r: 0 }], [hit + 70, { x: b.size * 0.200, r: 8 }], [hit + 160, { x: -b.size * 0.150, r: -6 }], [hit + 260, { x: 0, r: 0 }], [later, { y: 0 }, IN], [later + 800, { y: b.view.height * 0.500 + height * 0.700, r: own * 260 - 130 }]]);
      }
    }
    b.voice('chitter', says, 1.400, 0.500);
    b.say('stomp', goes, goes + 200, goes + 400, goes + 600, goes + 800);
    b.say('rumble', goes + 100);
    b.say('boom', time(left) + 40);
    b.say('rattle', 3700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const [walks, scratches, blooms] = [300, 2700, 4800];
    p.sky('linear-gradient(#ecdccc, #c4d4c8)');
    for (const [x, tall, dim] of [[0.120, 0.600, 0.350], [0.860, 0.700, 0.400], [0.640, 0.460, 0.250]] as const) { const tree = p.prop(svg('0 0 200 160', `<path d="M94 158 C98 120 92 100 100 70 C108 100 104 120 108 158 Z" fill="#5c6c60"/><path d="M100 84 C80 74 70 66 56 60 M100 84 C120 72 132 66 146 60" stroke="#5c6c60" stroke-width="6" fill="none"/><path d="M6 62 C20 36 70 26 100 28 C140 26 184 38 194 62 C160 54 40 54 6 62 Z" fill="#6c8470"/>`), w * x, h * tall * 1.250, h * tall, p.floor - h * 0.200); tree.style.opacity = String(dim); tree.style.zIndex = '1'; }
    p.prop('', mid, w, h * 0.230).style.cssText += ';background:linear-gradient(#a8b88c, #8ca074);z-index:1';
    // It comes out of the mist a piece at a time. There is a good deal of it.
    const rw = Math.min(w * 0.900, h * 0.980);
    const rh = rw * 0.600;
    const rx = mid - (phone ? w * 0.020 : h * 0.160);
    const foot = p.floor - h * 0.060;
    const paint = `<g class="lid"><circle cx="154" cy="62" r="4.400" fill="#a0a4b0"/><path d="M149 62 q5 4 10 0" fill="none" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/></g>`;
    const rhino = p.prop(svg('0 0 200 120', RHINO + paint).replace('<svg ', '<svg overflow="visible" '), rx, rw, rh, foot);
    rhino.style.zIndex = '3';
    rhino.style.transformOrigin = '50% 100%';
    rhino.querySelector('.lid')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: scratches + 600, duration: 150, fill: 'both' });
    track(rhino, [[0, { x: -w * 0.140, o: 0 }], ...range(6, (one): Key => [walks + (one + 1) * 330, { x: -w * 0.140 * (1 - (one + 1) / 6), o: Math.min(1, (one + 1) / 5), y: one % 2 ? 0 : -h * 0.008 }, SOFT]), [scratches + 400, { r: 0 }, SOFT], ...range(8, (one): Key => [scratches + 900 + one * 700, { r: one % 2 ? 0 : 2 }, SOFT])]);
    for (const one of range(5, (index) => index)) {
      const fog = p.prop('', w * ((one * 0.380 + 0.100) % 1), w * 0.900, h * 0.260, p.floor - h * (0.020 + (one % 3) * 0.160));
      fog.style.cssText += ';background:radial-gradient(ellipse, #fff 10%, #ffffff00 70%);z-index:' + (one < 3 ? 5 : 2);
      track(fog, [[0, { x: 0, o: 0.950 }], [2800 + one * 300, { x: (one % 2 ? 1 : -1) * w * 0.150, o: 0.600 }], [7500, { x: (one % 2 ? 1 : -1) * w * 0.400, o: 0.050 }], [10000, { o: 0 }]]);
    }
    // There is one place it cannot reach. It has thought about this place for years.
    const ear = { x: rx + rw * (126 / 200 - 0.500), y: foot - rh * (1 - 24 / 120) };
    const coat = catCoat(4);
    const cw = h * (phone ? 0.260 : 0.300);
    // The friend stands behind it, on something, and leans over its neck.
    const cx = ear.x - rw * 0.190;
    const cy = foot - rh * (1 - 20 / 120);
    const friend = p.prop(svg('0 0 80 90', `<path d="M16 88 C12 60 22 48 40 48 C58 48 68 60 64 88 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600"/>${catFace(40, 32, 22, coat, 'happy')}`).replace('<svg ', '<svg overflow="visible" '), cx, cw, cw * 1.125, cy + cw * 0.420);
    friend.style.zIndex = '2';
    track(friend, [[scratches - 700, { y: cw * 1.200, o: 0 }], [scratches - 699, { o: 1 }, OUT], [scratches - 250, { y: 0 }], ...range(9, (one): Key => [scratches + 500 + one * 700, { y: one % 2 ? 0 : -h * 0.008 }, SOFT])]);
    const arm = p.prop(svg('0 0 100 60', `<path d="M8 44 C30 20 56 14 84 34" fill="none" stroke="${coat.line}" stroke-width="21" stroke-linecap="round"/><path d="M8 44 C30 20 56 14 84 34" fill="none" stroke="${coat.fur}" stroke-width="16" stroke-linecap="round"/><path d="M82 40 l2 5 M88 38 l4 4" stroke="${coat.line}" stroke-width="2.400" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), (cx + ear.x) / 2 + rw * 0.010, rw * 0.200, rw * 0.120, cy + cw * 0.250);
    arm.style.zIndex = '4';
    arm.style.transformOrigin = '8% 74%';
    track(arm, [[scratches - 250, { o: 0, r: -30 }], [scratches - 249, { o: 1 }, SOFT], [scratches, { r: 0 }], ...range(34, (one): Key => [scratches + 100 + one * 200, { r: one % 2 ? 5 : -4 }])]);
    // The grass was full of flowers, and it has walked with its head down.
    const spots: readonly (readonly [number, number, string])[] = [[186, 62, '#f08cb0'], [190, 47, '#fcd45c'], [182, 74, '#fff'], [193, 33, '#a488e0'], [162, 46, '#f0745c'], [160, 34, '#fcd45c'], [177, 60, '#8cc4f0']];
    const tone = (color: string) => `<g transform="translate(15 15)">${range(6, (one) => `<ellipse cx="0" cy="-8" rx="4.600" ry="6" fill="${color}" stroke="${L}" stroke-width="1.400" transform="rotate(${one * 60})"/>`).join('')}<circle r="4" fill="#ffb83c" stroke="${L}" stroke-width="1.400"/></g>`;
    for (const [index, [x, y, color]] of spots.entries()) {
      const size = rh * 0.150;
      const to = { x: rx + rw * (x / 200 - 0.500), y: foot - rh * (1 - y / 120) };
      const flower = p.prop(svg('0 0 30 30', tone(color)), to.x, size, size, to.y + size * 0.500);
      flower.style.zIndex = '4';
      flower.style.transformOrigin = '50% 50%';
      const at = blooms + index * 330;
      track(flower, [[at, { x: h * (0.200 - index * 0.050), y: -h * 0.500, o: 0, r: 0 }], [at + 1, { o: 1 }, SOFT], [at + 500, { x: h * 0.060, y: -h * 0.220, r: 120 }, SOFT], [at + 950, { x: 0, y: 0, r: 240 }], ...range(8, (one): Key => [Math.max(at + 1000, 7300) + one * 330, { y: one % 2 ? 0 : -h * 0.004, r: one % 2 ? 240 : 252 }, SOFT])]);
      p.say('pop', at + 950);
    }
    const bw = h * 0.110;
    const bird = p.prop(svg('0 0 60 48', BIRD), rx - rw * 0.200, bw, bw * 0.800, foot - rh * 0.775);
    bird.style.zIndex = '4';
    track(bird, [[6200, { x: -w * 0.500, y: -h * 0.300, o: 0 }], [6201, { o: 1 }, OUT], [7100, { x: 0, y: 0 }], ...range(8, (one): Key => [7400 + one * 300, { r: one % 2 ? 0 : -14, y: one % 2 ? 0 : -h * 0.012 }])]);
    p.say('stomp', walks + 330, walks + 990, walks + 1650);
    p.say('squeak', scratches + 200, scratches + 1000);
    p.say('honk', scratches + 1300);
    p.voice('purr', scratches + 2200, 0.600);
    p.voice('chitter', 7400, 1.400, 0.400);
    p.voice('purr', 8200, 0.600);
  }],
  show: { shapes: ['flower', 'petal', 'heart', 'leaf'], colors: ['#f08cb0', '#fcd45c', '#a488e0', '#8cc4f0'] },
};
export default day;
