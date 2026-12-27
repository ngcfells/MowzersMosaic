/** Christmas Eve: on tiptoe the tiles are carried upstairs, past the step that creaks; a window, a kitten that will not sleep, and just when it does, a bell. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHeadSvg } from '../../ui/pets';

const L = '#2c2440';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const WRAPS = ['#c4444c', '#4c8c64', '#d4a444', '#5c78b4', '#a4649c'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height, bottom } = b.box;
    const [dims, packs, climbs, creaks, hurry] = [60, 350, 1300, 3500, 4300];
    const night = b.prop('<div style="position:absolute;inset:0;border-radius:12px;background:linear-gradient(#2c3060, #4c4470)"></div>', b.mid.x, b.mid.y, width * 1.060, height * 1.040, true);
    night.style.zIndex = '1';
    track(night, [[dims, { o: 0 }], [dims + 500, { o: 1 }], [5000, { o: 1 }], [5500, { o: 0 }]]);
    // Seven steps. It is the fifth, as everybody in the house has known for years.
    const steps = 7;
    const bad = 4;
    const [sw, sh] = [width / steps, (height * 0.620) / steps];
    const stepTop = (one: number) => bottom - sh * (one + 1);
    for (const one of range(steps, (index) => index)) {
      const high = bottom - stepTop(one);
      const stair = b.prop(`<div style="position:absolute;inset:0;background:#8c5c44;border:2.500px solid ${L};box-sizing:border-box"></div><div style="position:absolute;left:-3%;right:-3%;top:0;height:${Math.max(6, sh * 0.220)}px;background:${one === bad ? '#d49460' : '#b47c58'};border:2.500px solid ${L};border-radius:4px;box-sizing:border-box"></div>`, left + sw * (one + 0.500), stepTop(one) + high / 2, sw + 2, high);
      stair.style.zIndex = '3';
      stair.style.transformOrigin = '50% 100%';
      track(stair, [[dims + 100 + one * 45, { sy: 0, o: 1 }, OUT], [dims + 420 + one * 45, { sy: 1 }], ...(one === bad ? [[creaks, { y: 0 }, IN], [creaks + 80, { y: sh * 0.180, r: 3 }, SOFT], [creaks + 700, { y: sh * 0.180, r: 3 }, OUT], [creaks + 800, { y: 0, r: 0 }]] as Key[] : []), [5000, { o: 1 }], [5450, { o: 0 }]]);
    }
    const count = 4;
    const cs = Math.min(sw * 1.900, height * 0.200);
    const beat = 260;
    // Up, a wait, up, a wait. Over the fifth one there is a long step, and three of them take it.
    const walk = (one: number): Key[] => {
      const keys: Key[] = [];
      const start = climbs + one * 330;
      const from = { x: left - b.view.width * 0.300 - cs, y: bottom };
      keys.push([packs, { x: from.x, y: from.y }, SOFT], [start - 200, { x: left - cs * 0.350, y: bottom }, SOFT]);
      let time = start;
      const last = one === count - 1;
      const end = last ? bad : steps - 1 - one;
      for (const step of range(steps, (index) => index)) {
        if (step > end) break;
        if (step === bad && !last) continue;
        const long = step === bad + 1 ? beat * 1.300 : beat;
        if (last && step === bad) time = Math.max(time, creaks - beat);
        keys.push([time + long * 0.450, { x: left + sw * step, y: stepTop(step) - sh * (step === bad + 1 ? 0.900 : 0.550), r: -7 }, IN], [time + long * 0.900, { x: left + sw * (step + 0.500), y: stepTop(step), r: 0 }, OUT]);
        time += long;
      }
      const at = keys.at(-1)![1];
      if (last) keys.push([creaks + 90, { y: at.y! + sh * 0.180 }]);
      keys.push(...range(5, (shake): Key => [Math.max(creaks, time) + 160 + shake * 60, { x: at.x! + (shake % 2 ? 1.500 : -1.500) }]), [hurry + (count - 1 - one) * 20, { x: at.x!, r: 0 }, IN], [hurry + 750, { x: left + width + b.view.width * 0.350, y: stepTop(steps - 1) - sh * 0.500, r: -9 }]);
      return keys;
    };
    const walks = range(count, walk);
    for (const [one, keys] of walks.entries()) {
      const cat = b.prop(sideSvg([1, 5, 2, 0][one]!), 0, 0, cs, cs * 0.600);
      cat.style.zIndex = '6';
      track(cat, keys.map(([at, pose, ease]): Key => [at, { ...(pose.x === undefined ? {} : { x: pose.x }), ...(pose.y === undefined ? {} : { y: pose.y - cs * 0.300 }), ...(pose.r === undefined ? {} : { r: pose.r }) }, ease as never]));
    }
    const small = Math.min(1, (cs * 0.340) / b.size);
    for (const [index, tile] of b.tiles.entries()) {
      const own = b.random();
      const hue = WRAPS[(tile.row + tile.col * 2) % WRAPS.length]!;
      const gift = cover(tile, 'inset:2%', svg('0 0 60 60', `<path d="M4 8 H56 V56 H4 Z" fill="${hue}" ${S}/><path d="M30 8 V56 M4 32 H56" stroke="#fff4d4" stroke-width="7"/><path d="M30 10 C18 -4 8 6 16 11 Z M30 10 C42 -4 52 6 44 11 Z" fill="#fff4d4" stroke="${L}" stroke-width="2.500" stroke-linejoin="round"/>`));
      const at = dims + own * 350;
      track(gift, [[at, { o: 0 }], [at + 200, { o: 1 }]]);
      const one = index % count;
      const keys = walks[one]!;
      const level = Math.floor(index / count) % 9;
      const heap = { x: (((index * 0.618) % 1) - 0.500) * cs * 0.560 * (1 - level * 0.070), y: -cs * 0.440 - level * b.size * small * 0.560 };
      const go = packs + own * 300;
      track(tile.el, [[go, { x: 0, y: 0, r: 0, s: 1 }, SOFT], ...keys.slice(1).map(([time, pose, ease]): Key => [time, { ...(pose.x === undefined ? {} : { x: pose.x + heap.x - tile.x }), ...(pose.y === undefined ? {} : { y: pose.y + heap.y - tile.y }), s: small, r: (own - 0.500) * 22 + (pose.r ?? 0) * 0.500 }, ease as never])]);
      tile.el.style.zIndex = '5';
    }
    b.say('candle', dims + 100);
    b.say('tok', ...range(7, (one) => climbs + 230 + one * beat));
    b.say('squeak', creaks);
    b.say('servo', creaks + 60);
    b.say('scuttle', hurry + 150);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#343460, #4c4874 78%, #6c4c44 78.200%, #5c4038)');
    const [turns, ups, pulls, nods, bell, ear, after] = [700, 1900, 3300, 4700, 6900, 7700, 8300];
    // The window first, since that is where it is looking.
    const wh = p.floor * 0.560;
    const ww = phone ? w * 0.620 : wh * 1.150;
    const wx = phone ? w * 0.620 : mid + h * 0.180;
    const foot = p.floor * 0.180 + wh;
    const pane = p.prop('', wx, ww, wh, foot);
    pane.style.zIndex = '1';
    pane.innerHTML = `<div class="d1224-out" style="position:absolute;inset:0;overflow:hidden;background:linear-gradient(#101840, #38487c)"><svg viewBox="0 0 200 180" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true">${range(26, (one) => `<circle cx="${((one * 0.755) % 1) * 200}" cy="${((one * 0.570) % 1) * 110}" r="${1 + (one % 3) * 0.500}" fill="#fff"/>`).join('')}<circle cx="142" cy="52" r="25" fill="#fff8dc"/><circle cx="134" cy="45" r="5" fill="#ece0bc"/><circle cx="150" cy="60" r="7" fill="#ece0bc"/><path d="M-10 150 C40 128 90 150 130 138 C170 128 190 140 220 134 V190 H-10 Z" fill="#dce8fc"/><path d="M30 142 V126 L42 114 L54 126 V142 Z M66 144 V130 L76 120 L86 130 V144 Z" fill="#5c5078"/><path d="M27 127 L42 112 L57 127 L52 129 L42 119 L32 129 Z M63 131 L76 118 L89 131 L84 133 L76 125 L68 133 Z" fill="#fff"/><path d="M39 130 h6 v6 h-6 Z M73 134 h5 v5 h-5 Z" fill="#fcd46c"/></svg></div><svg viewBox="0 0 200 180" preserveAspectRatio="none" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"><path d="M3 3 H197 V177 H3 Z M100 3 V177 M3 86 H197" fill="none" stroke="${L}" stroke-width="11"/><path d="M3 3 H197 V177 H3 Z M100 3 V177 M3 86 H197" fill="none" stroke="#f4e8d4" stroke-width="6"/></svg>`;
    const outside = pane.querySelector<HTMLElement>('.d1224-out')!;
    const flight = document.createElement('div');
    flight.style.cssText = `position:absolute;left:${ww * 0.300}px;top:${wh * 0.200}px;width:${ww * 0.420}px;height:${ww * 0.110}px`;
    flight.innerHTML = '<svg viewBox="0 0 160 42" style="display:block;width:100%;height:100%" aria-hidden="true"><g fill="#0c1030" stroke="#0c1030" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22 C4 34 14 36 40 36 C48 36 50 28 50 18 L42 18 C40 24 24 24 18 20 L14 8 L6 10 Z" stroke-width="2"/><path d="M2 40 H50 C58 40 60 34 58 30" fill="none" stroke-width="2.500"/><path d="M50 22 H150" fill="none" stroke-width="1.200"/><circle cx="28" cy="13" r="7"/><path d="M22 9 L30 0 L35 8 Z"/><path d="M76 20 H94 L98 12 L104 12 L104 17 L99 24 L92 28 H78 Z M78 26 L70 34 M82 27 L80 36 M92 27 L98 35 M94 26 L104 30 M100 12 L98 4 M100 12 L105 5" stroke-width="2.400"/><path d="M120 18 H138 L142 10 L148 10 L148 15 L143 22 L136 26 H122 Z M122 24 L114 32 M126 25 L124 34 M136 25 L142 33 M138 24 L148 28 M144 10 L142 2 M144 10 L149 3" stroke-width="2.400"/></g></svg>';
    outside.append(flight);
    track(flight, [[bell - 200, { o: 0, x: -ww * 0.900, y: wh * 0.250, r: -10 }], [bell - 199, { o: 1 }, 'linear'], [bell + 900, { x: 0, y: 0, r: -6 }, 'linear'], [bell + 2000, { x: ww * 0.900, y: -wh * 0.120, r: -4 }]]);
    for (const one of range(12, (index) => index)) { const flake = document.createElement('div'); flake.style.cssText = `position:absolute;left:${((one * 0.755) % 1) * 100}%;top:-4%;width:${ww * 0.020}px;height:${ww * 0.020}px;border-radius:50%;background:#fff`; outside.append(flake); track(flake, range(3, (turn): Key[] => [[((one * 0.570) % 1) * 3200 + turn * 3300, { y: 0, x: 0 }, 'linear'], [((one * 0.570) % 1) * 3200 + turn * 3300 + 3290, { y: wh * 1.100, x: (one % 2 ? 1 : -1) * ww * 0.060 }]]).flat()); }
    for (const side of [-1, 1]) { const curtain = p.prop(`<svg viewBox="0 0 60 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M2 2 H58 C56 70 40 110 14 130 C18 160 16 180 20 198 H2 Z" fill="#a4444c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M18 4 C18 60 12 90 6 118 M36 4 C34 60 24 92 12 124" fill="none" stroke="#7c2c3c" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, wx + side * ww * 0.450, ww * 0.300, wh * 1.080, foot + wh * 0.040); curtain.style.zIndex = '2'; if (side > 0) curtain.style.scale = '-1 1'; }
    // The bed, the quilt, and the one under it, who is not even tired.
    const bw = phone ? w * 0.940 : h * 1.150;
    const bh = h * (phone ? 0.260 : 0.320);
    const bx = phone ? w * 0.500 : mid - h * 0.060;
    const ground = p.floor - h * 0.020;
    const frame = p.prop(svg('0 0 300 84', `<path d="M8 2 C16 -6 26 -2 26 8 V84 H8 Z" fill="#a4744c" ${S}/><path d="M276 34 C284 28 292 32 292 40 V84 H276 Z" fill="#a4744c" ${S}/><path d="M22 58 H280 V74 H22 Z" fill="#8c5c3c" ${S}/><path d="M26 40 H278 V60 H26 Z" fill="#fff" ${S}/><path d="M30 42 C28 18 88 18 90 42 Z" fill="#f4f0fc" ${S}/>`), bx, bw, bh, ground);
    frame.style.zIndex = '4';
    const headX = bx - bw * 0.300;
    const pillow = ground - bh * 0.620;
    const hs = bh * (phone ? 0.620 : 0.640);
    const coat = catCoat(0);
    const NIGHTCAP = `<path d="M5 9 C6 -4 18 -10 34 -6 C30 -3 27 2 25 9 C18 5 11 5 5 9 Z" fill="#5c78b4" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/><circle cx="35" cy="-5" r="3" fill="#fff" stroke="${L}" stroke-width="1.200"/>`;
    const head = (inner: string) => { const el = p.prop(inner.replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${NIGHTCAP}</svg>`), headX, hs, hs * 0.870, pillow); el.style.zIndex = '5'; return el; };
    const [awake, asleep] = [head(catHeadSvg(0, 'calm')), head(catHeadSvg(0, 'happy'))];
    // Sitting up it is seen from the chest: the rest is behind the pillow and the sheet.
    const body = p.prop(svg('0 0 60 66', `<path d="M6 66 C4 40 14 10 30 10 C46 10 56 40 54 66 Z" fill="#8cb4dc" ${S}/><path d="M17 24 L15 66 M43 24 L45 66" stroke="#fff" stroke-width="3"/><path d="M20 13 L30 24 L40 13 C34 8 26 8 20 13 Z" fill="${coat.fur}" ${S}/><circle cx="30" cy="34" r="2.600" fill="#fff" stroke="${L}" stroke-width="1.500"/><circle cx="30" cy="47" r="2.600" fill="#fff" stroke="${L}" stroke-width="1.500"/>`), headX, hs * 1.000, hs * 1.100, ground - bh * 0.440);
    body.style.zIndex = '3';
    track(body, [[0, { sy: 0.200 }], [ups, { sy: 0.200 }, OUT], [ups + 300, { sy: 1 }], [pulls, { sy: 1 }, IN], [pulls + 350, { sy: 0.200 }]]);
    track(awake, [[0, { r: -20, y: 0, o: 1 }], [turns, { r: -20 }, SOFT], [turns + 350, { r: 24 }, SOFT], [turns + 800, { r: 24 }, SOFT], [turns + 1050, { r: -16 }], [ups, { r: -16, y: 0 }, OUT], [ups + 300, { r: 4, y: -hs * 0.620 }, SOFT], [ups + 700, { r: 14 }, SOFT], [pulls, { r: 10, y: -hs * 0.620 }, IN], [pulls + 350, { r: -14, y: 0 }, SOFT], [nods, { r: -14, sy: 1 }, SOFT], [nods + 500, { r: -20, o: 1 }], [nods + 501, { o: 0 }]]);
    track(asleep, [[nods + 500, { o: 0, r: -20 }], [nods + 501, { o: 1 }, SOFT], ...range(4, (one): Key => [nods + 900 + one * 420, { sy: one % 2 ? 1 : 1.030 }, SOFT]), [ear, { r: -20, sy: 1 }], [ear + 80, { r: -14 }], [ear + 160, { r: -20 }], [ear + 260, { r: -15 }], [ear + 380, { r: -20 }], [after + 400, { sy: 1.030 }, SOFT], [after + 900, { sy: 1 }]]);
    const quilt = p.prop(svg('0 0 210 64', `<path d="M8 14 C40 0 70 10 100 8 C140 4 180 8 204 18 V56 C190 64 180 52 168 60 C156 66 146 54 134 60 C122 66 112 54 100 60 C88 66 78 54 66 60 C54 66 44 54 32 60 C20 66 10 58 8 52 Z" fill="#5c9c84" ${S}/>${range(5, (one) => `<path d="M${22 + one * 38} 20 h20 v20 h-20 Z" fill="${WRAPS[one]!}" stroke="#fff" stroke-width="2.500" stroke-dasharray="4 3"/>`).join('')}`), bx + bw * 0.110, bw * 0.690, bh * 0.620, ground - bh * 0.120);
    quilt.style.zIndex = '6';
    track(quilt, [[0, { sy: 1 }], [turns, { sy: 1 }, SOFT], [turns + 200, { sy: 1.080 }, SOFT], [turns + 500, { sy: 1 }], [turns + 900, { sy: 1.080 }, SOFT], [turns + 1100, { sy: 1 }], ...range(12, (one): Key => [nods + 600 + one * 400, { sy: one % 2 ? 1 : 1.040 }, SOFT])]);
    const sock = p.prop(svg('0 0 50 80', `<path d="M14 10 H36 V46 C36 52 46 54 46 64 C46 76 30 76 22 70 C14 66 14 58 14 50 Z" fill="#c4444c" ${S}/><path d="M11 6 H39 V20 H11 Z" fill="#fff" ${S}/>`), bx + bw * 0.445, h * 0.085, h * 0.136, ground - bh * 0.170);
    sock.style.zIndex = '7';
    sock.style.transformOrigin = '50% 0';
    track(sock, [[bell + 500, { r: 0 }], ...range(6, (one): Key => [bell + 700 + one * 260, { r: (one % 2 ? 9 : -9) * (1 - one / 7) }, SOFT]), [bell + 2500, { r: 0 }]]);
    for (const one of range(3, (index) => index)) { const z = p.prop(svg('0 0 40 40', '<path d="M8 8 H32 L8 32 H32" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'), headX + hs * 0.400, h * 0.050, h * 0.050, pillow - hs * 0.750); z.style.zIndex = '7'; const at = nods + 900 + one * 500; track(z, [[at, { o: 0, s: 0.500 }], [at + 150, { o: 1 }, 'linear'], [at + 1400, { x: h * 0.060, y: -h * 0.130, s: 1.100, o: 0 }]]); }
    p.say('squeak', turns + 100, turns + 850);
    p.voice('kitten1', ups + 200, 1, 0.400);
    p.say('swish', pulls + 100);
    p.voice('purr', nods + 600, 1.200, 0.500);
    p.say('jingle', bell, bell + 450, bell + 900, bell + 1500);
    p.voice('kitten2', after + 200, 0.800, 0.250);
  }],
  show: { calm: true, shapes: ['star', 'flake', 'heart'], colors: ['#fff4c4', '#c4444c', '#4c8c64', '#fff'] },
};
export default day;
