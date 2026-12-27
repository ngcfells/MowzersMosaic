/** World Pasta Day: the board goes through a press and comes out as long strings, hung over a rod; a fork is turned in a plate, and the table, the lamp and the cook are wound up in it. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c2c20';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const DOUGH = '#fcdc8c';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [comes, presses, ends, lifts] = [80, 750, 3900, 4450];
    const thick = Math.min(width * 0.300, 110);
    const start = top - thick * 0.200;
    const way = height + thick * 0.300;
    const at = (y: number) => presses + ((y - start) / way) * (ends - presses);
    for (const tile of b.tiles) {
      const go = Math.max(presses, at(tile.y - b.size * 0.500));
      track(tile.el, [[go - 120, { sy: 1, y: 0 }], [go, { sy: 1.080, y: -b.size * 0.040 }, IN], [go + 170, { sy: 0.100, y: -b.size * 0.300 }], [go + 171, { o: 0 }]]);
      tile.el.style.zIndex = '2';
    }
    // What was square is long now. It is the same dough; it only looks at it differently.
    const strings = Math.max(9, Math.round(width / 16));
    const rodY = top - thick * 0.120;
    const long = height + thick * 0.350;
    for (const one of range(strings, (index) => index)) {
      const own = b.random();
      const x = left + ((one + 0.500) / strings) * width;
      const sw = width / strings;
      const waves = Math.max(4, Math.round(long / (sw * 5)));
      const line = `M10 0 ${range(waves, (turn) => `Q${turn % 2 ? 6 : 14} ${turn * 40 + 20} 10 ${turn * 40 + 40}`).join(' ')}`;
      const string = b.prop(`<svg viewBox="0 0 20 ${waves * 40}" preserveAspectRatio="none" overflow="visible" aria-hidden="true"><path d="${line}" fill="none" stroke="#c8903c" stroke-width="13" stroke-linecap="round"/><path d="${line}" fill="none" stroke="${one % 2 ? DOUGH : '#fce8ac'}" stroke-width="9" stroke-linecap="round"/></svg>`, x, rodY + long / 2, sw, long);
      string.style.zIndex = '3';
      string.style.transformOrigin = '50% 0';
      track(string, [[presses - 1, { sy: 0, o: 0 }], [presses, { o: 1 }], [ends, { sy: 1 }], ...range(5, (beat): Key => [ends + 60 + beat * 160, { r: (beat % 2 ? 1 : -1) * (3 - beat * 0.400) * (0.700 + own * 0.600) }, SOFT]), [lifts + 350, { r: 0 }, IN], [5450 - own * 60, { y: -b.view.height * 0.600 - long }]]);
    }
    const rod = b.prop(svg('0 0 260 24', `<path d="M10 8 H250 V16 H10 Z" fill="#c89460" ${S}/><circle cx="10" cy="12" r="9" fill="#c89460" ${S}/><circle cx="250" cy="12" r="9" fill="#c89460" ${S}/>`), b.mid.x, rodY, width * 1.160, width * 0.107);
    rod.style.zIndex = '4';
    track(rod, [[comes, { x: -b.view.width * 0.600 - width }, OUT], [comes + 450, { x: 0 }], [lifts + 350, { y: 0 }, IN], [5420, { y: -b.view.height * 0.600 - long }]]);
    // The machine: two rollers and a handle, and a noise like a small tram.
    const teeth = range(8, (one) => `<path d="M${40 + one * 22} 60 v14" stroke="${L}" stroke-width="5"/>`).join('');
    const press = b.prop(svg('0 0 260 90', `<g class="crank" style="transform-origin:246px 38px"><path d="M246 38 L246 8 H258" fill="none" stroke="${L}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M246 38 L246 8 H258" fill="none" stroke="#e8545c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g><path d="M20 6 H240 V68 H20 Z" fill="#c4d0dc" ${S}/><path d="M30 14 H230 V32 H30 Z M30 40 H230 V58 H30 Z" fill="#8c9cb0" ${S}/><path class="grain" d="${range(12, (one) => `M${40 + one * 17} 16 l-6 14 M${40 + one * 17} 42 l6 14`).join(' ')}" stroke="#c4d0dc" stroke-width="3.400" stroke-linecap="round"/><path d="M10 0 H28 V76 H10 Z M232 0 H250 V76 H232 Z" fill="#e8545c" ${S}/>${teeth}`).replace('<svg ', '<svg overflow="visible" '), b.mid.x, start, width * 1.240, thick);
    press.style.zIndex = '6';
    track(press, [[comes + 150, { y: -b.view.height * 0.500 }, OUT], [presses - 100, { y: 0 }], ...range(24, (one): Key => { const part = (one + 1) / 24; return [presses + part * (ends - presses), { y: part * way, x: one % 2 ? 2 : -2 }]; }), [ends + 100, { x: 0 }, IN], [ends + 650, { y: way + b.view.height * 0.600 }]]);
    press.querySelector('.crank')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { delay: presses, duration: 450, iterations: 7 });
    press.querySelector('.grain')!.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(11px)' }], { delay: presses, duration: 220, iterations: 14 });
    b.say('rattle', presses, presses + 900, presses + 1800, presses + 2600);
    b.say('servo', presses + 300, presses + 1900);
    b.say('squeak', presses + 1300);
    b.say('clank', ends + 100);
    b.say('swish', lifts + 550);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fce4b4, #f8c494)');
    p.prop('', mid, w * 1.020, h * 0.190).style.cssText += `;background:#c87c5c;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const [starts, cloth, lampGoes, cookGoes, stops] = [1000, 3000, 4400, 5700, 7600];
    const deck = p.floor - h * 0.270;
    const tw = Math.min(w * 0.960, h * 1.250);
    const table = p.prop(svg('0 0 300 100', `<path d="M40 14 L30 98 M260 14 L270 98" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M40 14 L30 97 M260 14 L270 97" stroke="#a8683c" stroke-width="8.500" stroke-linecap="round"/><path d="M4 2 H296 V16 H4 Z" fill="#c8844c" ${S}/>`), mid, tw, tw / 3, deck + tw / 3);
    table.style.zIndex = '3';
    const sheet = p.prop(`<svg viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="d1017-check" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0 H20 V20 H0 Z" fill="#fff"/><path d="M0 0 H10 V20 H0 Z" fill="#e8545c" opacity="0.500"/><path d="M0 0 H20 V10 H0 Z" fill="#e8545c" opacity="0.500"/></pattern></defs><path d="M14 2 H286 L296 56 C270 66 250 50 226 60 C200 70 176 50 150 60 C124 70 100 50 74 60 C50 68 28 52 4 56 Z" fill="url(#d1017-check)" ${S}/></svg>`, mid, tw * 0.960, h * 0.150, deck + h * 0.145);
    sheet.style.zIndex = '4';
    const plateW = h * 0.560;
    const plate = p.prop(svg('0 0 200 40', `<path d="M4 8 C40 40 160 40 196 8 Z" fill="#fff" ${S}/><ellipse cx="100" cy="8" rx="96" ry="7" fill="#fff" ${S}/>`), mid, plateW, plateW * 0.200, deck + h * 0.010);
    plate.style.zIndex = '5';
    // The middle of it all, turning. It has begun as one forkful.
    const cy = deck - h * 0.200;
    const bs = h * 0.560;
    const loops = range(9, (one) => `<ellipse cx="100" cy="100" rx="${88 - (one % 3) * 14}" ry="${34 + (one % 4) * 15}" transform="rotate(${one * 20} 100 100)" fill="none" stroke="#c8903c" stroke-width="13"/><ellipse cx="100" cy="100" rx="${88 - (one % 3) * 14}" ry="${34 + (one % 4) * 15}" transform="rotate(${one * 20} 100 100)" fill="none" stroke="${one % 2 ? '#fce8ac' : DOUGH}" stroke-width="8.500"/>`).join('');
    const ball = p.prop(svg('0 0 200 200', `<circle cx="100" cy="100" r="88" fill="#e8b45c" ${S}/>${loops}<g fill="#d8443c" ${S}><circle cx="62" cy="66" r="12"/><circle cx="136" cy="126" r="13"/></g><path d="M118 52 C132 42 146 52 142 64 C130 68 120 64 118 52 Z M58 128 C46 132 42 146 52 152 C62 148 66 138 58 128 Z" fill="#5cac4c" ${S}/>`), mid, bs, bs, cy + bs / 2);
    ball.style.zIndex = '7';
    ball.style.transformOrigin = '50% 50%';
    const grows = [[0, 0.420], [starts, 0.420], [cloth, 0.560], [lampGoes, 0.700], [cookGoes, 0.820], [stops, 1.080]] as const;
    const size = (time: number) => { const next = grows.findIndex(([at]) => at > time); if (next < 1) return time <= 0 ? 0.420 : 1.080; const [[a, x], [z, y]] = [grows[next - 1]!, grows[next]!]; return x + ((y - x) * (time - a)) / (z - a); };
    const low = (time: number) => (0.500 - size(time) * 0.500) * bs * 0.300 + (size(time) < 0.700 ? (0.700 - size(time)) * h * 0.300 : 0);
    track(ball, [[0, { s: 0.420, r: 0, y: low(0) }], ...range(28, (one): Key => { const time = starts + ((one + 1) / 28) * (stops - starts); const turned = ((time - starts) / (stops - starts)) ** 1.500 * 2300; return [time, { s: size(time) * (one % 2 ? 1.020 : 0.980), r: turned, y: low(time) }]; }), [stops + 250, { s: 1.150, r: 2330 }, SOFT], [stops + 500, { s: 1.080, r: 2320 }]]);
    const noodles = p.prop(svg('0 0 200 60', `${range(7, (one) => { const d = `M${14 + one * 5} ${50 - one * 4} C${50 + one * 6} ${10 + one * 5} ${120 + one * 6} ${58 - one * 3} ${186 - one * 5} ${50 - one * 4}`; return `<path d="${d}" fill="none" stroke="#c8903c" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${one % 2 ? '#fce8ac' : DOUGH}" stroke-width="6.500" stroke-linecap="round"/>`; }).join('')}`), mid, plateW * 0.860, plateW * 0.258, deck - h * 0.020);
    noodles.style.zIndex = '6';
    track(noodles, [[starts, { sx: 1, o: 1 }], ...range(8, (one): Key => [starts + (one + 1) * 250, { sx: 1 - (one + 1) * 0.100, sy: one % 2 ? 1 : 1.100, x: one % 2 ? 3 : -3 }]), [cloth + 100, { s: 0 }]]);
    const fh = h * 0.660;
    const fork = p.prop(svg('0 0 60 240', `<path d="M23 82 L25 232 C25 240 35 240 35 232 L37 82 Z" fill="#d4dce8" ${S}/><path d="M8 4 V46 C8 70 18 82 30 84 C42 82 52 70 52 46 V4 H43 V44 H35 V4 H25 V44 H17 V4 Z" fill="#d4dce8" ${S}/>`).replace('<svg ', '<svg style="transform:rotate(180deg)" '), mid, fh * 0.250, fh, cy + h * 0.160);
    fork.style.zIndex = '6';
    track(fork, [[0, { y: -h * 0.040 }], ...range(28, (one): Key => { const time = starts + ((one + 1) / 28) * (stops - starts); return [time, { sx: Math.cos(one * 1.900) * 0.550 + 0.450 > 0.150 ? Math.cos(one * 1.900) * 0.450 + 0.550 : 0.150, y: -h * 0.040, x: one % 2 ? h * 0.004 : -h * 0.004 }]; }), [stops + 200, { sx: 1, x: 0 }]]);
    // Anything that hangs, lies or stands near it is, if one thinks about it, also a kind of noodle.
    const swirl = (x: number, y: number, at: number): Key[] => range(9, (one): Key => { const part = (one + 1) / 9; const angle = part * Math.PI * 2.500; const far = (1 - part) ** 1.100; const [dx, dy] = [mid - x, cy - y]; return [at + part * 1150, { x: dx - (dx * Math.cos(angle) - dy * Math.sin(angle)) * far, y: dy - (dx * Math.sin(angle) + dy * Math.cos(angle)) * far, r: part * 700, s: 1 - part * 0.750 }]; });
    track(sheet, [[cloth - 500, { r: 0 }, SOFT], [cloth - 350, { r: 1.500 }, SOFT], [cloth - 150, { r: -1.500 }, SOFT], [cloth, { x: 0, y: 0, r: 0, s: 1 }], ...swirl(mid, deck + h * 0.070, cloth), [cloth + 1151, { o: 0 }]]);
    const lampX = phone ? w * 0.200 : mid - h * 0.620;
    const lamp = p.prop(svg('0 0 80 110', `<path d="M40 0 V50" stroke="${L}" stroke-width="4"/><path d="M26 50 H54 L74 88 H6 Z" fill="#4c9c84" ${S}/><path d="M26 88 C26 104 54 104 54 88 Z" fill="#fff4b4" ${S}/>`), lampX, h * 0.220, h * 0.303, p.floor - h * 0.690);
    lamp.style.zIndex = '4';
    track(lamp, [[lampGoes - 900, { r: 0 }, SOFT], [lampGoes - 500, { r: -8 }, SOFT], [lampGoes - 100, { r: -14 }], [lampGoes, { x: 0, y: 0, r: -16, s: 1 }], ...swirl(lampX, p.floor - h * 0.840, lampGoes), [lampGoes + 1151, { o: 0 }]]);
    const cs = h * (phone ? 0.330 : 0.400);
    const cx = phone ? w * 0.830 : mid + h * 0.660;
    const HAT = `<path d="M13 10 C4 4 8 -8 16 -7 C18 -14 32 -14 34 -7 C42 -8 46 4 37 10 Z" fill="#fff" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M13 7 H37 V13 H13 Z" fill="#fff" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/>`;
    const pose = (mood: 'calm' | 'happy' | 'scared', arms: readonly (readonly [1 | -1, readonly [number, number]])[]) => { const cat = p.prop(catSitSvg(4, mood, mood === 'scared' ? 'flat' : 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(4), '', arms as never)}${HAT}</svg>`), cx, cs * 0.780, cs, p.floor - h * 0.090); cat.style.zIndex = '4'; return cat; };
    const [proud, alarmed] = [pose('happy', [[-1, [14, 50]], [1, [36, 50]]]), pose('scared', [[-1, [6, 22]], [1, [44, 22]]])];
    track(proud, [[0, { o: 1 }], ...range(6, (one): Key => [400 + one * 400, { r: one % 2 ? 3 : -3 }, SOFT]), [cloth + 200, { r: 0, o: 1 }], [cloth + 201, { o: 0 }]]);
    track(alarmed, [[cloth + 200, { o: 0 }], [cloth + 201, { o: 1 }], ...range(12, (one): Key => [cloth + 300 + one * 180, { x: one % 2 ? h * 0.006 : -h * 0.006 }]), [cookGoes, { x: 0, y: 0, r: 0, s: 1 }], ...swirl(cx, p.floor - h * 0.090 - cs * 0.500, cookGoes), [cookGoes + 1151, { o: 0 }]]);
    // Pop. It is warm in here. It is actually rather good.
    const hs = h * 0.330;
    const face = p.prop(svg('0 -22 50 60', catSitSvg(4, 'happy').replace(/<svg[^>]*>|<\/svg>/g, '') + HAT).replace('<svg ', '<svg style="clip-path:inset(0 0 4% 0 round 0 0 45% 45%)" '), mid, hs * 0.830, hs, cy + hs * 0.430);
    face.style.zIndex = '8';
    face.style.transformOrigin = '50% 60%';
    track(face, [[stops + 400, { s: 0, o: 1 }, OUT], [stops + 560, { s: 1.200 }, SOFT], [stops + 700, { s: 1 }], ...range(4, (one): Key => [stops + 1000 + one * 340, { r: one % 2 ? 6 : -6 }, SOFT])]);
    p.say('servo', starts, starts + 1700, starts + 3500);
    p.say('swish', cloth, lampGoes, cookGoes);
    p.say('clank', lampGoes + 900);
    p.say('gust', cookGoes - 300);
    p.say('pop', stops + 450);
    p.voice('meow5', cookGoes + 100, 1, 0.500);
    p.voice('smack', stops + 1000, 1, 0.600);
    p.voice('purr', stops + 1500);
  }],
  show: { shapes: ['heart', 'leaf', 'star'], colors: ['#fcdc8c', '#d8443c', '#5cac4c', '#fff'] },
};
export default day;
