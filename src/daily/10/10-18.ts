/** First Cat in Space Day (Félicette, 18 October 1963): a rocket climbs through the rows, and its stages fall away; a small cat floats past a round window, looks at a ball of blue wool, which is the Earth, and comes home. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const L = '#24243c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** Who looks out of the nose of it: black and white, from Paris. */
const PILOT = catFace(50, 48, 12.500, catCoat(3), 'happy');

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const [stands, lights, climbs, ends] = [80, 900, 1500, 4900];
    const rw = Math.min(width * 0.340, height * 0.260);
    const unit = rw / 100;
    const start = bottom - rw * 0.300;
    const way = height + b.view.height * 0.550 + rw * 2.400;
    // Up it goes, slowly at first, as if it had to think.
    const part = (time: number) => Math.min(1, Math.max(0, (time - climbs) / (ends - climbs))) ** 1.700;
    const passes = (y: number) => climbs + Math.max(0, Math.min(1, (start - y - rw * 0.300) / way)) ** (1 / 1.700) * (ends - climbs);
    for (const tile of b.tiles) {
      const own = b.random();
      const side = tile.dx < 0 ? -1 : 1;
      const near = 1 - Math.min(1, Math.abs(tile.dx) / (width / 2));
      const go = passes(tile.y) + (1 - near) * 260;
      track(tile.el, [[lights, { x: 0, y: 0 }], ...range(5, (one): Key => [lights + 60 + one * 110, { x: (one % 2 ? 1 : -1) * b.size * 0.050 * near }]), [Math.max(lights + 520, go - 1), { x: 0, y: 0, r: 0 }, OUT], [Math.max(lights + 800, go + 260), { x: side * width * (0.140 + own * 0.160), y: b.size * (0.200 + own), r: side * 90 }, IN], [Math.max(lights + 1500, go + 950), { x: side * (width * 0.300 + b.view.width * own * 0.350), y: bottom - tile.y + b.view.height * 0.400, r: side * 300 }]]);
      tile.el.style.zIndex = '3';
    }
    const STAGES = [
      '<path d="M50 0 C70 18 78 42 78 66 H22 C22 42 30 18 50 0 Z" fill="#fff" stroke="#24243c" stroke-width="3" stroke-linejoin="round"/><path d="M50 0 C60 9 67 20 71 32 H29 C33 20 40 9 50 0 Z" fill="#e8545c" stroke="#24243c" stroke-width="3" stroke-linejoin="round"/>',
      `<path d="M22 2 H78 V70 H22 Z" fill="#fff" ${S}/><path d="M22 2 H50 V36 H22 Z M50 36 H78 V70 H50 Z" fill="#5c8cd8" ${S}/>`,
      `<path d="M22 2 H78 V62 H22 Z" fill="#fff" ${S}/><path d="M22 14 H78 V24 H22 Z M22 32 H78 V42 H22 Z" fill="#e8545c" ${S}/><path d="M22 20 L-4 58 V78 L22 62 Z M78 20 L104 58 V78 L78 62 Z" fill="#5c8cd8" ${S}/><path d="M32 62 H68 L76 78 H24 Z" fill="#5c6480" ${S}/>`,
    ];
    const tops = [0, 66, 134];
    const FLAME = `<g class="flame" style="transform-origin:50px 0"><path d="M26 0 C20 34 38 44 50 74 C62 44 80 34 74 0 Z" fill="#f88c3c" stroke="#c8542c" stroke-width="2.400" stroke-linejoin="round"/><path d="M37 0 C34 20 44 28 50 46 C56 28 66 20 63 0 Z" fill="#fcec8c"/></g>`;
    const drops = [Infinity, climbs + 2350, climbs + 1500];
    for (const [one, body] of STAGES.entries()) {
      const tall = [66, 70, 80][one]!;
      const piece = b.prop(svg(`0 0 100 ${tall}`, `${body}${one === 0 ? `<circle cx="50" cy="48" r="17" fill="#c4e8f8" ${S}/>${PILOT}` : ''}<g class="burn" transform="translate(0 ${tall - 2})">${FLAME}</g>`).replace('<svg ', '<svg overflow="visible" '), b.mid.x, start - rw * 2.120 + (tops[one]! + tall / 2) * unit, rw, tall * unit);
      piece.style.zIndex = String(6 - one);
      const leaves = drops[one]!;
      const till = Math.min(ends, leaves);
      const steps = 20;
      const keys: Key[] = [[stands, { y: b.view.height * 0.600 + rw * 2 }, OUT], [stands + 550, { y: 0 }], ...range(5, (beat): Key => [lights + beat * 110, { x: beat % 2 ? rw * 0.012 : -rw * 0.012 }]), ...range(steps, (beat): Key => { const time = climbs + ((beat + 1) / steps) * (till - climbs); return [time, { y: -part(time) * way, x: beat % 2 ? rw * 0.006 : -rw * 0.006 }]; })];
      if (leaves < ends) keys.push([leaves + 150, { y: -part(leaves) * way - rw * 0.100, r: 0 }, IN], [leaves + 1150, { y: -part(leaves) * way + b.view.height * 0.800 + height * 0.500, x: (one % 2 ? 1 : -1) * width * 0.350, r: (one % 2 ? 1 : -1) * 220 }]);
      track(piece, keys);
      // Only the lowest one burns; when it is gone it is the next one's turn.
      const from = one === 2 ? lights : drops[one + 1]!;
      const burn = piece.querySelector('.burn')!;
      burn.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: from / 5600 }, { opacity: 1, offset: (from + 60) / 5600 }, { opacity: 1, offset: till / 5600 }, { opacity: leaves < ends ? 0 : 1, offset: Math.min(1, (till + 30) / 5600) }, { opacity: leaves < ends ? 0 : 1, offset: 1 }], { duration: 5600, fill: 'both' });
      burn.querySelector('.flame')!.animate([{ transform: 'scale(1, 0.850)' }, { transform: 'scale(0.900, 1.200)' }], { duration: 90, iterations: 62, direction: 'alternate' });
    }
    for (const one of range(12, (index) => index)) { const side = one % 2 ? 1 : -1; const puff = b.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#e4e8f0" stroke="#a4acc0" stroke-width="2"/></svg>', b.mid.x, start + rw * 0.120, rw * 0.500); puff.style.zIndex = '7'; const at = lights + one * 80; track(puff, [[at, { s: 0, o: 1 }, OUT], [at + 500, { x: side * width * (0.150 + (one % 5) * 0.080), y: rw * (0.100 - (one % 3) * 0.120), s: 1.100 }, SOFT], [at + 1100, { x: side * width * (0.250 + (one % 5) * 0.090), s: 1.500, o: 0 }]]); }
    b.say('tok', lights - 500, lights - 330, lights - 160);
    b.say('rumble', lights, climbs + 400);
    b.say('burner', climbs, climbs + 1550, climbs + 2400);
    b.say('clank', drops[2]!, drops[1]!);
    b.voice('meow4', climbs + 700, 1.200, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c6c84, #8494ac)');
    const [looks, pats, down, lands] = [2900, 4300, 6700, 8700];
    // Inside: rivets, a clock without numbers, and one window. Of course one looks out of the window.
    const cabin = p.prop('', mid, w * 1.020, h * 1.300, p.floor + 2);
    cabin.style.cssText += `;z-index:1;background:radial-gradient(circle, #44546c 0 3px, #0000 3.500px) 0 0/${(h * 0.130).toFixed(0)}px ${(h * 0.180).toFixed(0)}px, repeating-linear-gradient(90deg, #74849c 0 ${(h * 0.390 - 3).toFixed(0)}px, #54647c ${(h * 0.390 - 3).toFixed(0)}px ${(h * 0.390).toFixed(0)}px)`;
    const ws = Math.min(w * 0.900, h * 0.900);
    const wx = phone ? mid : mid + h * 0.160;
    const wy = p.floor - h * 0.520;
    const port = p.prop(`<div style="position:absolute;inset:0;border-radius:50%;background:#c4ccd8;border:4px solid ${L};box-sizing:border-box"></div>${range(12, (one) => `<div style="position:absolute;left:${(50 + Math.cos((one / 6) * Math.PI) * 45.500 - 1.800).toFixed(1)}%;top:${(50 + Math.sin((one / 6) * Math.PI) * 45.500 - 1.800).toFixed(1)}%;width:3.600%;height:3.600%;border-radius:50%;background:#7c8ca4;border:2px solid ${L};box-sizing:border-box"></div>`).join('')}<div class="out" style="position:absolute;inset:9%;border-radius:50%;overflow:hidden;background:#101028;border:4px solid ${L};box-sizing:border-box"></div>`, wx, ws, ws, wy + ws / 2);
    port.style.zIndex = '2';
    const out = port.querySelector<HTMLElement>('.out')!;
    out.innerHTML = `${range(26, (one) => `<div style="position:absolute;left:${(((one * 0.755) % 1) * 100).toFixed(0)}%;top:${(((one * 0.570) % 1) * 100).toFixed(0)}%;width:${3 + (one % 3)}px;height:${3 + (one % 3)}px;border-radius:50%;background:#fff"></div>`).join('')}<svg class="earth" viewBox="0 0 200 200" overflow="visible" aria-hidden="true" style="position:absolute;left:24%;top:30%;width:76%;height:76%"><defs><clipPath id="d1018-earth"><circle cx="100" cy="100" r="92"/></clipPath></defs><circle cx="100" cy="100" r="99" fill="#8cd4fc" opacity="0.350"/><circle cx="100" cy="100" r="92" fill="#3c84d4"/><g clip-path="url(#d1018-earth)"><g class="lands"><path d="M30 40 C54 26 76 34 74 52 C90 58 80 78 62 78 C56 96 38 90 34 74 C18 70 16 50 30 40 Z M120 70 C140 58 168 64 172 86 C186 100 172 122 154 118 C150 140 128 142 124 120 C108 112 106 82 120 70 Z M60 130 C78 124 92 136 86 152 C80 170 58 168 54 152 C50 142 52 134 60 130 Z" fill="#5cb45c"/></g><g class="wool" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.850"><path d="M10 74 C50 58 90 82 130 62 C150 54 176 58 192 66 M6 118 C40 104 70 128 110 112 C146 100 170 118 196 108 M30 160 C64 148 100 170 140 154 M46 24 C74 34 110 18 150 34"/></g></g></svg>`;
    out.querySelector('.earth')!.animate([{ transform: 'translate(6%, 8%) rotate(-8deg)' }, { transform: 'translate(-6%, -4%) rotate(10deg)' }], { duration: 7500, easing: 'linear', fill: 'both' });
    // Fourteen minutes and a bit; five of them without any up or down.
    const paint = 3;
    const coat = catCoat(paint);
    const tall = h * (phone ? 0.400 : 0.480);
    const cx = phone ? w * 0.380 : wx - ws * 0.420;
    const cy = p.floor - h * 0.140;
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const make = (mood: 'calm' | 'happy' | 'scared', arms: Arms) => { const cat = p.prop(catSitSvg(paint, mood, 'up', { front: arms.length > 1 ? 'none' : 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M17 33 C21 37 29 37 33 33 L34 39 C29 43 21 43 16 39 Z" fill="#e8545c" stroke="${coat.line}" stroke-width="1.400" stroke-linejoin="round"/>${catHold(coat, '', arms as never)}</svg>`), cx, tall * 0.780, tall, cy); cat.style.zIndex = '5'; cat.style.transformOrigin = '50% 50%'; return cat; };
    const [floats, wonders, touches] = [make('calm', [[-1, [6, 34]], [1, [44, 30]]]), make('calm', [[1, [40, 46]]]), make('happy', [[1, [48, 28]]])];
    track(floats, [[0, { x: -cx - tall, y: -h * 0.250, r: -50 }, SOFT], [900, { x: -h * 0.180, y: -h * 0.330, r: -160 }, SOFT], [1800, { x: h * 0.100, y: -h * 0.200, r: -300 }, SOFT], [looks - 200, { x: 0, y: 0, r: -360 }], [looks, { o: 1 }], [looks + 1, { o: 0 }]]);
    track(wonders, [[looks, { o: 0, r: 0, y: 0 }], [looks + 1, { o: 1 }, SOFT], [looks + 700, { y: -h * 0.020, r: 5 }, SOFT], [pats, { y: 0, r: 2, o: 1 }], [pats + 1, { o: 0 }]]);
    track(touches, [[pats, { o: 0 }], [pats + 1, { o: 1 }], ...range(7, (one): Key => [pats + 180 + one * 260, { r: one % 2 ? 0 : 7, y: one % 2 ? -h * 0.015 : 0 }, SOFT]), [down - 100, { o: 1 }]]);
    const ball = p.prop(svg('0 0 60 60', `<circle cx="30" cy="30" r="25" fill="#f0a43c" ${S}/><path d="M8 24 C22 14 40 16 52 26 M6 34 C20 24 42 28 54 36 M12 46 C24 36 38 38 48 46 M22 8 C16 22 18 40 28 54 M38 7 C44 20 42 42 34 54" fill="none" stroke="#c8782c" stroke-width="2.600" stroke-linecap="round"/><path d="M52 44 C66 50 58 62 72 60" fill="none" stroke="#f0a43c" stroke-width="3" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), phone ? w * 0.140 : wx - ws * 0.860, h * 0.120, h * 0.120, p.floor - h * 0.560);
    ball.style.zIndex = '4';
    ball.style.transformOrigin = '50% 50%';
    track(ball, range(9, (one): Key => [one * 900, { x: Math.sin(one * 1.300) * h * 0.040, y: Math.cos(one * 0.900) * h * 0.060, r: one * 40 }, SOFT]));
    // And came home. That is the part of the story one tells to kittens.
    const home = p.prop('', mid, w * 1.040, h * 1.300, p.floor + 2);
    home.style.cssText += ';z-index:6;background:linear-gradient(#7cc4f0, #fce8c4 70%);overflow:hidden';
    track(home, [[down, { o: 0 }], [down + 450, { o: 1 }]]);
    const ground = p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C50 14 110 36 180 26 C260 14 330 40 400 24 V100 H0 Z" fill="#e8c484"/><path d="M0 66 C90 46 190 72 280 56 C330 48 370 56 400 60 V100 H0 Z" fill="#d8ac64"/></svg>', mid, w * 1.040, h * 0.300, p.floor + 2);
    ground.style.zIndex = '7';
    track(ground, [[down, { o: 0 }], [down + 450, { o: 1 }]]);
    const cone = h * 0.560;
    const chute = p.prop(`<svg viewBox="0 0 200 220" overflow="visible" aria-hidden="true"><path class="lines" d="M12 66 L88 150 M70 70 L96 150 M130 70 L104 150 M188 66 L112 150" stroke="${L}" stroke-width="2.400"/><g class="silk"><path d="M8 68 C8 -14 192 -14 192 68 C178 56 156 56 146 70 C132 56 112 56 100 70 C88 56 68 56 54 70 C44 56 22 56 8 68 Z" fill="#fff" ${S}/><path d="M54 70 C56 30 72 10 100 7 C128 10 144 30 146 70 C132 56 112 56 100 70 C88 56 68 56 54 70 Z" fill="#e8545c" ${S}/></g><g transform="translate(50 146)"><path d="M50 0 C70 18 78 42 78 66 H22 C22 42 30 18 50 0 Z" fill="#fff" ${S}/><path d="M50 0 C60 9 67 20 71 32 H29 C33 20 40 9 50 0 Z" fill="#e8545c" ${S}/><circle cx="50" cy="48" r="16" fill="#c4e8f8" ${S}/>${PILOT}</g></svg>`, mid, cone * 0.909, cone, p.floor - h * 0.090);
    chute.style.zIndex = '8';
    track(chute, [[down, { y: -h * 0.900 - cone, x: -h * 0.140, r: -9, o: 1 }, SOFT], [down + 700, { y: -h * 0.420, x: h * 0.080, r: 8 }, SOFT], [down + 1350, { y: -h * 0.160, x: -h * 0.040, r: -6 }, SOFT], [lands, { y: 0, x: 0, r: 0 }]]);
    for (const part of chute.querySelectorAll('.silk, .lines')) part.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(70px, 90px) scale(0.900, 0.350) rotate(24deg)', opacity: 1 }], { delay: lands + 80, duration: 600, easing: 'ease-in', fill: 'both' });
    const love = p.prop('<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33 C4 22 2 12 6 6 C11 0 18 3 20 9 C22 3 29 0 34 6 C38 12 36 22 20 33 Z" fill="#f0547c" stroke="#24243c" stroke-width="2.400" stroke-linejoin="round"/></svg>', mid, h * 0.100, h * 0.090, p.floor - h * 0.400);
    love.style.zIndex = '9';
    track(love, [[lands + 400, { s: 0, o: 1 }, OUT], [lands + 600, { s: 1.200 }, SOFT], [lands + 750, { s: 1 }, SOFT], [9900, { y: -h * 0.040 }]]);
    p.say('hum', 100, 3000);
    p.say('beam', looks);
    p.say('squeak', pats + 180, pats + 700, pats + 1220);
    p.say('gust', down + 200);
    p.say('stomp', lands);
    p.voice('meow2', looks + 500, 1, 0.450);
    p.voice('purr', pats + 600);
    p.voice('trill1', lands + 450, 1.100, 0.500);
  }],
  show: { shapes: ['star', 'heart', 'spark'], colors: ['#3c84d4', '#e8545c', '#fff', '#f0a43c'] },
};
export default day;
