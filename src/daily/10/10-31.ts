/** Halloween: bats that were hanging under the tiles let go, all at once, and the board has holes to the moon; a small ghost says boo to nobody, a kitten says boo to it, and it laughs its sheet off. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#2c2440';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [stirs, some, all, moonset] = [100, 1300, 2500, 4700];
    // Behind the squares it had been night the whole time.
    const night = b.prop(`<div style="position:absolute;inset:0;overflow:hidden;border-radius:6px;background:linear-gradient(#1c1c44, #4c3c74)"><svg viewBox="0 0 100 100" style="position:absolute;left:8%;top:50%;width:84%;transform:translateY(-50%)" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fcecb0"/><circle cx="34" cy="38" r="9" fill="#ecd488"/><circle cx="64" cy="60" r="13" fill="#ecd488"/><circle cx="62" cy="26" r="6" fill="#ecd488"/><circle cx="32" cy="68" r="6" fill="#ecd488"/></svg></div>`, b.mid.x, b.mid.y, width, height, true);
    night.style.zIndex = '1';
    track(night, [[stirs, { o: 1 }], [moonset, { o: 1 }], [moonset + 650, { o: 0 }]]);
    const BAT = `<svg viewBox="0 0 80 50" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><g class="wings" style="transform-origin:40px 24px"><path d="M40 16 C32 4 16 2 2 8 C8 14 8 22 6 32 C12 26 18 26 22 34 C26 28 34 28 40 36 C46 28 54 28 58 34 C62 26 68 26 74 32 C72 22 72 14 78 8 C64 2 48 4 40 16 Z" fill="#4c3c6c" ${S}/></g><path d="M32 16 L31 5 L38 11 H42 L49 5 L48 16 C52 28 48 40 40 42 C32 40 28 28 32 16 Z" fill="#6c5494" ${S}/><circle cx="36" cy="19" r="2.700" fill="#fcdc5c"/><circle cx="44" cy="19" r="2.700" fill="#fcdc5c"/><path d="M37 26 l1.500 4 l1.500 -4 l1.500 4 l1.500 -4" fill="#fff"/></svg>`;
    for (const tile of b.tiles) {
      const own = b.random();
      const early = own < 0.080;
      const at = early ? some + (own / 0.080) * 900 : all + b.random() * 260;
      const square = tile.el.querySelectorAll('.is-in-block');
      square.forEach((one) => one.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 40, duration: 140, fill: 'both' }));
      const bat = cover(tile, 'inset:0 -28%', BAT);
      track(bat, [[at, { o: 0, r: 180, y: b.size * 0.200, s: 0.500 }], [at + 60, { o: 1 }, SOFT], [at + 300, { r: 0, y: 0, s: 1 }]]);
      bat.querySelector('.wings')!.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(0.620, 1.150)' }], { delay: at + 150, duration: 130, iterations: 18, direction: 'alternate' });
      const peek = early || own > 0.860;
      if (peek) { const eyes = cover(tile, `inset:auto 22% -8% 22%;height:26%;background:${L};border-radius:40%`, `<svg viewBox="0 0 40 16" style="display:block;width:100%;height:100%" aria-hidden="true"><circle cx="13" cy="8" r="5" fill="#fcdc5c"/><circle cx="27" cy="8" r="5" fill="#fcdc5c"/></svg>`); const shows = stirs + b.random() * 580; track(eyes, [[shows, { sy: 0, o: 1 }], [shows + 120, { sy: 1 }], [shows + 420, { sy: 1 }], [shows + 480, { sy: 0.100 }], [shows + 560, { sy: 1 }], [at, { o: 1 }], [at + 60, { o: 0 }]]); }
      const turn = Math.atan2(tile.dy - height * 0.150, tile.dx + (own - 0.500) * width * 0.500);
      const far = Math.hypot(b.view.width, b.view.height) * 0.800;
      const [x, y] = [Math.cos(turn) * far, Math.sin(turn) * far - b.view.height * 0.200];
      const wave = (own - 0.500) * b.size * 4;
      const long = 1250 + own * 450;
      track(tile.el, [[at - 200, { x: 0, y: 0 }], [at - 140, { x: 2 }], [at - 80, { x: -2 }], [at, { x: 0, y: 0 }, OUT], [at + 200, { y: b.size * 0.500 }, SOFT], [at + long * 0.450, { x: x * 0.250 + wave, y: y * 0.250, s: 1.250 }, SOFT], [at + long * 0.700, { x: x * 0.550 - wave, y: y * 0.550, s: 1.500 }, 'linear'], [at + long + 250, { x, y, s: 1.900 }], [at + long + 251, { o: 0 }]]);
      tile.el.style.zIndex = early ? '6' : '4';
    }
    b.say('spook', stirs + 300);
    b.say('squeak', some + 100, some + 500, some + 850);
    b.say('swish', some + 200, all + 100, all + 350, all + 600);
    b.say('whoosh', all);
    b.voice('chitter', all + 150, 1.500, 0.350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#28204c, #7c4c7c 60%, #f0945c)');
    p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fcecb0"/><circle cx="34" cy="40" r="8" fill="#ecd488"/><circle cx="64" cy="60" r="11" fill="#ecd488"/><circle cx="62" cy="28" r="5" fill="#ecd488"/></svg>', phone ? w * 0.760 : mid + h * 0.660, h * 0.260, h * 0.260, p.floor - h * 0.600).style.zIndex = '1';
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V64 C40 52 60 60 90 52 L92 26 L104 14 L116 26 V50 L132 48 V34 L142 24 L152 34 V48 C200 42 260 62 300 54 C340 46 380 56 400 50 V100 Z" fill="#4c3464"/><path d="M100 28 h7 v9 h-7 Z M138 38 h7 v7 h-7 Z" fill="#fcc84c"/></svg>', mid, w * 1.020, h * 0.560).style.zIndex = '1';
    p.prop('', mid, w * 1.020, h * 0.140).style.cssText += `;background:#3c5c44;border-top:4px solid ${L};box-sizing:border-box;z-index:2`;
    const fence = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">${range(17, (one) => `<path d="M${one * 25 + 1} 58 V14 L${one * 25 + 6} 6 L${one * 25 + 11} 14 V58 Z" fill="#6c5478" stroke="${L}" stroke-width="1.500"/>`).join('')}<path d="M0 24 H400 M0 44 H400" stroke="${L}" stroke-width="6"/><path d="M0 24 H400 M0 44 H400" stroke="#6c5478" stroke-width="3.500"/></svg>`, mid, Math.max(w * 1.020, h * 1.400), h * 0.170, p.floor - h * 0.120);
    fence.style.zIndex = '2';
    const [first, second, sighs, sneaks, scares, laughs, off, both] = [700, 1900, 2900, 3700, 4500, 5300, 6500, 7900];
    const ground = p.floor - h * 0.050;
    const jack = (x: number, size: number) => { const pump = p.prop(svg('0 0 100 84', `<path d="M46 16 L42 4 L54 2 L56 16 Z" fill="#7c9c44" ${S}/><path d="M20 78 C0 66 2 26 26 18 C36 12 44 14 50 16 C56 14 66 12 76 18 C98 26 100 66 80 78 C62 84 38 84 20 78 Z" fill="#f08c2c" ${S}/><path d="M34 18 C22 34 22 64 34 80 M66 18 C78 34 78 64 66 80" fill="none" stroke="#b45c1c" stroke-width="3"/><g class="light" fill="#fcec84" ${S}><path d="M26 40 L36 28 L44 42 Z M56 42 L64 28 L74 40 Z M24 54 C34 60 66 60 76 54 C72 72 60 74 58 74 L56 66 H46 L44 74 C36 74 28 70 24 54 Z"/></g>`), x, size, size * 0.840, ground + h * 0.020); pump.style.zIndex = '4'; return pump; };
    const jacks = (phone ? [[w * 0.120, 0.170], [w * 0.900, 0.190]] : [[mid - h * 0.860, 0.260], [mid - h * 0.620, 0.170], [mid + h * 0.880, 0.230]]).map(([x, s]) => jack(x!, h * s!));
    for (const [one, pump] of jacks.entries()) track(pump, [[scares + one * 60, { y: 0 }, OUT], [scares + 130 + one * 60, { y: -h * 0.050 }, IN], [scares + 260 + one * 60, { y: 0 }], ...range(5, (beat): Key => [laughs + 100 + beat * 230 + one * 50, { r: beat % 2 ? 4 : -4 }, SOFT]), [off, { r: 0 }]]);
    // It has practised. In the mirror it was not there, which did not help.
    const gs = h * (phone ? 0.310 : 0.370);
    const gx = phone ? w * 0.420 : mid - h * 0.180;
    const SHEET = 'M50 6 C24 6 16 28 16 50 C16 74 10 96 6 110 C16 116 22 104 30 108 C38 118 44 108 50 110 C56 108 62 118 70 108 C78 104 84 116 94 110 C90 96 84 74 84 50 C84 28 76 6 50 6 Z';
    const HOLES = { calm: `<ellipse cx="39" cy="42" rx="5.500" ry="8" fill="${L}"/><ellipse cx="61" cy="42" rx="5.500" ry="8" fill="${L}"/><path d="M45 58 q5 4 10 0" fill="none" ${S}/>`, boo: `<ellipse cx="39" cy="40" rx="5.500" ry="8" fill="${L}"/><ellipse cx="61" cy="40" rx="5.500" ry="8" fill="${L}"/><ellipse cx="50" cy="60" rx="8" ry="10" fill="${L}"/>`, sad: `<ellipse cx="39" cy="44" rx="5" ry="7" fill="${L}"/><ellipse cx="61" cy="44" rx="5" ry="7" fill="${L}"/><path d="M44 61 q6 -6 12 0 M32 32 l9 -4 M68 32 l-9 -4" fill="none" ${S}/>`, laugh: `<path d="M32 42 q7 -9 14 0 M54 42 q7 -9 14 0" fill="none" ${S}/><path d="M38 53 H62 C62 70 38 70 38 53 Z" fill="${L}" ${S}/><path d="M43 63 q7 -5 14 0" fill="#f0747c"/>` };
    const ghost = (look: keyof typeof HOLES) => { const el = p.prop(svg('0 0 100 120', `<path d="${SHEET}" fill="#fff" ${S}/><path d="M26 76 C26 90 22 98 20 104 M74 76 C74 90 78 98 80 104 M50 86 V102" fill="none" stroke="#c4bcdc" stroke-width="3" stroke-linecap="round"/><path d="M18 56 C8 56 4 66 10 72 C16 72 20 68 20 64 M82 56 C92 56 96 66 90 72 C84 72 80 68 80 64" fill="#fff" ${S}/>${HOLES[look]}`), gx, gs * 0.833, gs, ground); el.style.zIndex = '5'; return el; };
    const looks = { calm: ghost('calm'), boo: ghost('boo'), sad: ghost('sad'), scared: ghost('boo'), laugh: ghost('laugh') };
    const boo = (at: number): Key[] => [[at, { y: -h * 0.020, s: 1 }, OUT], [at + 160, { y: -h * 0.080, s: 1.130 }, SOFT], [at + 700, { y: -h * 0.020, s: 1 }]];
    track(looks.calm, [[0, { x: -w * 0.700, y: -h * 0.020, o: 1 }, OUT], [first - 60, { x: 0 }], [first, { o: 1 }], [first + 1, { o: 0 }], [first + 700, { o: 0 }], [first + 701, { o: 1 }], [second - 400, { ry: 0 }, SOFT], [second - 200, { ry: 180 }], [second, { o: 1 }], [second + 1, { o: 0 }]]);
    track(looks.boo, [[first, { o: 0 }], [first + 1, { o: 1 }], ...boo(first + 2), [first + 703, { o: 0 }], [second, { o: 0 }], [second + 1, { o: 1 }], ...boo(second + 2), [second + 703, { o: 0 }]]);
    track(looks.sad, [[second + 700, { o: 0, y: -h * 0.020 }], [second + 701, { o: 1 }, SOFT], [sighs + 400, { y: h * 0.010, sy: 0.930 }, SOFT], [scares, { o: 1 }], [scares + 1, { o: 0 }]]);
    track(looks.scared, [[scares, { o: 0 }], [scares + 1, { o: 1, y: 0 }, OUT], [scares + 160, { y: -h * 0.200, sy: 1.120 }, SOFT], ...range(4, (one): Key => [scares + 220 + one * 70, { x: one % 2 ? 4 : -4 }]), [laughs - 100, { x: 0, y: -h * 0.030, sy: 1 }], [laughs, { o: 1 }], [laughs + 1, { o: 0 }]]);
    const ha = (from: number, count: number): Key[] => range(count, (one): Key => [from + one * 130, { y: one % 2 ? 0 : -h * 0.030, sy: one % 2 ? 0.930 : 1.050, r: one % 2 ? 4 : -4 }, SOFT]);
    // Under it there is a smaller one. There may be one under that. One does not ask.
    const kx = phone ? w * 0.780 : mid + h * 0.300;
    track(looks.laugh, [[laughs, { o: 0 }], [laughs + 1, { o: 1 }], ...ha(laughs + 20, 9), [off, { r: 0, y: 0, x: 0 }, OUT], [off + 350, { y: -h * 0.380, r: 25, s: 0.850, x: (kx - gx) * 0.400 }, SOFT], [off + 750, { y: -h * 0.330, r: 10, x: (kx - gx) * 0.850, s: 0.700 }, IN], [off + 1100, { y: h * 0.010, x: kx - gx, r: 0, s: 0.700 }]]);
    looks.laugh.style.zIndex = '7';
    const bs = gs * 0.560;
    const small = p.prop(svg('0 0 100 120', `<path d="${SHEET}" fill="#e4dcfc" ${S}/><g fill="#a48cd8"><circle cx="34" cy="78" r="4"/><circle cx="52" cy="70" r="4"/><circle cx="68" cy="82" r="4"/><circle cx="48" cy="92" r="4"/></g><path d="M18 56 C8 50 4 42 10 38 C18 40 22 48 21 56 M82 56 C92 50 96 42 90 38 C82 40 78 48 79 56" fill="#e4dcfc" ${S}/>${HOLES.laugh}<ellipse cx="30" cy="52" rx="5" ry="3.500" fill="#f4a4bc"/><ellipse cx="70" cy="52" rx="5" ry="3.500" fill="#f4a4bc"/>`), gx, bs * 0.833, bs, ground);
    small.style.zIndex = '4';
    track(small, [[off + 60, { o: 0 }], [off + 61, { o: 1 }], ...ha(off + 80, 8), [both - 100, { r: 0, y: 0, sy: 1 }], [both, { s: 1 }, OUT], [both + 160, { y: -h * 0.080, s: 1.200 }, SOFT], [both + 700, { y: 0, s: 1 }], ...ha(both + 800, 6)]);
    const ks = h * 0.190;
    const kitten = (mood: 'calm' | 'happy' | 'scared') => { const el = p.prop(catSitSvg(2, mood), kx, ks * 0.780, ks, ground + h * 0.015); el.style.zIndex = '6'; return el; };
    const [creeps, shouts, glad] = [kitten('calm'), kitten('scared'), kitten('happy')];
    const enter = w - kx + h * 0.200;
    track(creeps, [[sneaks - 600, { x: enter }], ...range(5, (one): Key => [sneaks - 400 + one * 200, { x: enter * (1 - (one + 1) / 5), y: one % 2 ? 0 : -h * 0.015, r: one % 2 ? 0 : -4 }, SOFT]), [scares - 60, { x: 0, y: 0, r: 0 }], [scares, { o: 1 }], [scares + 1, { o: 0 }]]);
    track(shouts, [[scares, { o: 0 }], [scares + 1, { o: 1 }, OUT], [scares + 130, { s: 1.250, r: -8 }, SOFT], [scares + 600, { s: 1, r: 0 }], [scares + 700, { o: 1 }], [scares + 701, { o: 0 }]]);
    track(glad, [[scares + 700, { o: 0 }], [scares + 701, { o: 1 }], ...range(7, (one): Key => [laughs + 100 + one * 170, { y: one % 2 ? 0 : -h * 0.015 }, SOFT]), [off + 1040, { o: 1, y: 0 }], [off + 1100, { o: 0 }]]);
    const EARED = `<path d="M50 14 C44 12 38 13 33 16 L24 2 L20 30 C15 40 16 48 16 54 C16 76 10 96 6 110 C16 116 22 104 30 108 C38 118 44 108 50 110 C56 108 62 118 70 108 C78 104 84 116 94 110 C90 96 84 76 84 54 C84 48 85 40 80 30 L76 2 L67 16 C62 13 56 12 50 14 Z" fill="#fff" ${S}/>`;
    const dressed = p.prop(svg('0 0 100 120', `${EARED}<circle cx="37" cy="44" r="9" fill="${L}"/><circle cx="63" cy="44" r="9" fill="${L}"/><ellipse cx="37" cy="44" rx="4" ry="6.500" fill="#b4f47c"/><ellipse cx="63" cy="44" rx="4" ry="6.500" fill="#b4f47c"/><path d="M46 60 q4 5 4 -2 q0 7 5 2" fill="none" ${S}/><path d="M30 78 C30 90 26 98 24 104 M70 78 C70 90 74 98 76 104" fill="none" stroke="#c4bcdc" stroke-width="3" stroke-linecap="round"/><path d="M84 108 C98 108 100 94 94 88" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`), kx, gs * 0.700 * 0.833, gs * 0.700, ground + h * 0.010);
    dressed.style.zIndex = '7';
    track(dressed, [[off + 1099, { o: 0 }], [off + 1100, { o: 1, sy: 0.850 }, OUT], [off + 1260, { sy: 1.060 }, SOFT], [both - 20, { sy: 1 }, OUT], [both + 160, { s: 1.180, y: -h * 0.030 }, SOFT], [both + 700, { s: 1, y: 0 }], ...range(6, (one): Key => [both + 850 + one * 170, { r: one % 2 ? 4 : -4 }, SOFT])]);
    looks.laugh.animate([{ filter: 'opacity(1)' }, { filter: 'opacity(0)' }], { delay: off + 1099, duration: 1, fill: 'both' });
    const word = (x: number, at: number, size: number, tone: string, foot: number, turn: number) => { const el = p.prop(svg('0 0 120 60', `<text x="60" y="46" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="46" fill="${tone}" stroke="${L}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">BOO!</text>`), x, size * 2, size, foot); el.style.zIndex = '8'; track(el, [[at, { s: 0, o: 1, r: turn }, OUT], [at + 150, { s: 1.200 }, SOFT], [at + 280, { s: 1 }], [at + 750, { s: 1, o: 1 }, IN], [at + 950, { o: 0, y: -h * 0.040 }]]); };
    const over = ground - gs * 1.150;
    word(gx + (phone ? w * 0.140 : h * 0.260), first + 60, h * 0.140, '#fff', over, 8);
    word(gx - (phone ? w * 0.140 : h * 0.260), second + 60, h * 0.140, '#fff', over, -8);
    word(kx - (phone ? w * 0.040 : 0), scares + 30, h * 0.190, '#fcc84c', ground - ks * 1.350, 6);
    word(gx - (phone ? w * 0.060 : 0), both + 60, h * 0.130, '#e4dcfc', ground - bs * 1.350, -8);
    word(kx, both + 160, h * 0.130, '#fff', ground - gs * 0.900, 8);
    p.say('spook', first, second, both);
    p.say('gust', sighs);
    p.say('boom', scares);
    p.say('squeak', ...range(4, (one) => laughs + 60 + one * 260));
    p.say('swish', off + 100, off + 1050);
    p.say('jingle', both + 700);
    p.voice('kitten1', scares + 20, 1, 0.600);
    p.voice('snicker', laughs + 200, 1.200, 0.450);
    p.voice('kitten2', both + 60, 1, 0.500);
  }],
  show: { shapes: ['star', 'spark', 'paw'], colors: ['#f08c2c', '#a48cd8', '#fcec84', '#fff'] },
};
export default day;
