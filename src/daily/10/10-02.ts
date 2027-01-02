/** Name Your Car Day: a car wash rolls over the board with brushes and foam and leaves it shining and bare; a little car coughs, is patted, is given a name, and drives on its toes. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c2c3c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [comes, rolls, ends] = [80, 700, 4500];
    const wide = width * 1.180;
    const thick = Math.min(height * 0.190, width * 0.300);
    const way = height + thick * 1.200;
    const at = (y: number) => rolls + ((y - top + thick * 0.500) / way) * (ends - rolls);
    // Foam first. It is in everybody's ears before the brush has even begun.
    const puffs = 60;
    for (const one of range(puffs, (index) => index)) {
      const x = left + ((one * 0.755) % 1) * width;
      const y = top + ((one + 0.500) / puffs) * height;
      const size = Math.min(width * 0.200, 70) * (0.700 + ((one * 0.618) % 1) * 0.700);
      const puff = b.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#fff" stroke="#b4dcf0" stroke-width="2.400"/><path d="M15 24 C17 17 22 13 28 12" fill="none" stroke="#d4ecf8" stroke-width="5" stroke-linecap="round"/></svg>', x, y, size);
      puff.style.zIndex = '4';
      const from = Math.max(comes + 200, at(y) - 900 + ((one * 0.570) % 1) * 300);
      track(puff, [[from, { s: 0, o: 1 }, OUT], [from + 300, { s: 1.100 }, SOFT], [Math.max(from + 350, at(y) - 60), { s: 1 }, IN], [Math.max(from + 500, at(y) + 160), { y: thick * 0.900, s: 0.700 }], [Math.max(from + 650, at(y) + 420), { s: 0, y: thick * 1.500 }]]);
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const go = at(tile.y);
      const side = own < 0.500 ? -1 : 1;
      track(tile.el, [[go - 90, { x: 0, y: 0, r: 0, s: 1 }], [go, { x: -side * 2, r: side * 8 }, OUT], [go + 200, { x: side * width * (0.040 + own * 0.100), y: thick * 0.500, r: side * 120, s: 0.900 }, IN], [go + 900, { x: side * width * (0.100 + own * 0.200), y: b.view.height * 0.750 + height * 0.500, r: side * 420 }]]);
      tile.el.style.zIndex = '3';
    }
    // Two rollers, against each other, in the colors in which rollers come.
    const roller = (offset: number, tones: readonly [string, string], z: string, spin: number) => {
      const brush = b.prop(`<div style="position:absolute;inset:6% 5%;overflow:hidden;border-radius:${(thick * 0.300).toFixed(0)}px;border:3px solid ${L};box-sizing:border-box;background:${tones[0]}"><div class="turn" style="position:absolute;left:0;right:0;top:-100%;height:300%;background:repeating-linear-gradient(12deg, ${tones[0]} 0 ${(thick * 0.125).toFixed(1)}px, ${tones[1]} ${(thick * 0.125).toFixed(1)}px ${(thick * 0.250).toFixed(1)}px)"></div></div><div style="position:absolute;left:0;width:6%;top:28%;height:44%;background:#f0c43c;border:3px solid ${L};border-radius:5px;box-sizing:border-box"></div><div style="position:absolute;right:0;width:6%;top:28%;height:44%;background:#f0c43c;border:3px solid ${L};border-radius:5px;box-sizing:border-box"></div>`, b.mid.x, top - thick * 0.500 + offset, wide, thick);
      brush.style.zIndex = z;
      track(brush, [[comes, { y: -b.view.height * 0.600, x: 0 }, OUT], [rolls, { y: 0 }], ...range(26, (one): Key => { const part = (one + 1) / 26; return [rolls + part * (ends - rolls), { y: part * way, x: one % 2 ? width * 0.012 : -width * 0.012 }]; }), [5450, { y: way + b.view.height * 0.500 + thick }]]);
      const teeth = thick / Math.cos((12 * Math.PI) / 180) * 0.250;
      brush.querySelector('.turn')!.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${(teeth * 4 * spin).toFixed(1)}px)` }], { delay: comes, duration: 260, iterations: 21, easing: 'linear' });
    };
    roller(-thick * 0.780, ['#3c8cd8', '#8cc8f4'], '6', -1);
    roller(0, ['#e8484c', '#f8a49c'], '7', 1);
    // And behind it: nothing, but how clean.
    for (const one of range(9, (index) => index)) { const y = top + (0.080 + ((one * 0.570) % 1) * 0.840) * height; const gleam = b.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 L24.500 15.500 L39 20 L24.500 24.500 L20 39 L15.500 24.500 L1 20 L15.500 15.500 Z" fill="#8cd4f8" stroke="#3c8cd8" stroke-width="1.600" stroke-linejoin="round"/></svg>', left + (0.100 + ((one * 0.755) % 1) * 0.800) * width, y, Math.min(width * 0.130, 44)); gleam.style.zIndex = '2'; const from = Math.min(4700, at(y) + 700); track(gleam, [[from, { s: 0, r: 0 }, OUT], [from + 220, { s: 1.100, r: 30 }, IN], [from + 520, { s: 0, r: 90 }]]); }
    b.say('bubble', 500, 1300, 2200, 3100);
    b.say('rotor', rolls, rolls + 1700);
    b.say('splash', rolls + 300, rolls + 1500, rolls + 2700);
    b.say('squeak', ends, ends + 300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4dcf0, #f4f4dc 72%)');
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C60 20 120 30 190 56 C250 78 320 22 400 42 V100 H0 Z" fill="#a4cc8c"/></svg>', mid, w * 1.020, h * 0.360, p.floor - h * 0.140).style.zIndex = '1';
    p.prop('', mid, w * 1.020, h * 0.190).style.cssText += `;background:repeating-linear-gradient(90deg, #fff 0 40px, #0000 40px 80px) 0 58%/100% 5px no-repeat, #74747f;border-top:3px solid ${L};box-sizing:border-box;z-index:2`;
    // It is not fast and it is not new. It is waiting to be somebody.
    const cw = Math.min(w * 0.640, h * 0.660);
    const ch = cw * 0.600;
    const cx = mid + (phone ? w * 0.110 : h * 0.130);
    const foot = p.floor - h * 0.075;
    const [cough, pats, names, drives] = [700, 3000, 4900, 6600];
    const BODY = `<path d="M14 66 C12 50 26 46 40 44 C46 22 58 12 84 12 C110 12 122 22 128 44 C146 46 156 52 156 68 V78 H14 Z" fill="#f0844c" ${S}/><path d="M50 43 C54 28 62 22 80 22 V43 Z M88 22 C104 22 112 28 118 43 H88 Z" fill="#d4f0f8" ${S}/><path d="M84 46 V76" stroke="${L}" stroke-width="2.400"/><path d="M92 54 h9" ${S}/><path d="M12 70 H158 V79 H12 Z" fill="#d4d8e4" ${S}/>`;
    const wheel = (x: number) => `<g class="wheel" style="transform-origin:${x}px 84px"><circle cx="${x}" cy="84" r="14" fill="#3c3c48" ${S}/><circle cx="${x}" cy="84" r="6" fill="#d4d8e4" stroke="${L}" stroke-width="2"/><path d="M${x} 78 V90 M${x - 6} 84 H${x + 6}" stroke="${L}" stroke-width="1.600"/></g>`;
    const eye = (look: string) => `<circle cx="142" cy="58" r="8" fill="#fff" ${S}/>${look}`;
    const car = p.prop(svg('0 0 170 100', `<g class="body">${BODY}<g class="sad">${eye('<path d="M134 58 A8 8 0 0 1 150 58 Z" fill="#d86c34" stroke="#2c2c3c" stroke-width="2"/><circle cx="143" cy="61" r="2.600" fill="#2c2c3c"/><path d="M141 74 q6 -5 11 0" fill="none" stroke="#2c2c3c" stroke-width="2.600" stroke-linecap="round"/>')}</g><g class="glad">${eye('<circle cx="144" cy="57" r="4" fill="#2c2c3c"/><circle cx="145.500" cy="55.500" r="1.400" fill="#fff"/><path d="M139 71 q7 7 13 0" fill="none" stroke="#2c2c3c" stroke-width="2.600" stroke-linecap="round"/><ellipse cx="129" cy="66" rx="5" ry="3" fill="#ffb49c"/>')}</g><g class="plate"><path d="M44 60 H80 V76 H44 Z" fill="#fff" ${S}/><text x="62" y="73" text-anchor="middle" font-family="ui-rounded, 'Trebuchet MS', sans-serif" font-weight="800" font-size="13" fill="${L}">Bean</text></g></g>${wheel(42)}${wheel(126)}`).replace('<svg ', '<svg overflow="visible" '), cx, cw, ch, foot);
    car.style.zIndex = '5';
    const [sad, glad, plate, body] = ['.sad', '.glad', '.plate', '.body'].map((name) => car.querySelector(name)!);
    sad!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: pats + 900, duration: 1, fill: 'both' });
    glad!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: pats + 900, duration: 1, fill: 'both' });
    plate!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: names + 700, duration: 60, fill: 'both' });
    const coughs = [cough, cough + 700, cough + 1500];
    track(car, [[0, { r: 0, sy: 1 }], ...coughs.flatMap((at): Key[] => [[at, { sy: 1, x: 0 }], [at + 70, { sy: 0.900, x: -w * 0.006 }], [at + 150, { sy: 1.060, x: w * 0.006 }], [at + 260, { sy: 1, x: 0 }]]), ...range(4, (one): Key[] => [[pats + 200 + one * 320, { sy: 1 }], [pats + 330 + one * 320, { sy: 0.960 }]]).flat(), [names, { sy: 1 }], [names + 700, { sy: 1, y: 0 }, OUT], [names + 850, { y: -h * 0.050, sy: 1.050 }, IN], [names + 1000, { y: 0, sy: 0.940 }, SOFT], [names + 1120, { sy: 1 }], [drives, { x: 0, r: 0 }, IN], ...range(12, (one): Key => { const part = (one + 1) / 12; return [drives + part * 2900, { x: (w - cx + cw) * part ** 1.800, y: one % 2 ? 0 : -h * 0.016, r: one % 2 ? 1 : -1.500 }]; })]);
    // On its toes: the body goes up, and the wheels touch the road with one point each.
    body!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }], { delay: drives - 300, duration: 300, easing: 'ease-out', fill: 'both' });
    for (const one of car.querySelectorAll('.wheel')) one.animate([{ transform: 'rotate(0deg)' }, { transform: 'scaleX(0.820) rotate(200deg)', offset: 0.300 }, { transform: 'scaleX(0.820) rotate(1300deg)' }], { delay: drives, duration: 3000, easing: 'ease-in', fill: 'both' });
    for (const [one, at] of coughs.entries()) for (const puff of range(3, (index) => index)) {
      const smoke = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 28 C0 26 2 14 10 15 C10 5 24 3 27 12 C36 10 40 22 33 27 C31 36 13 37 8 28 Z" fill="#8c8c98" stroke="#2c2c3c" stroke-width="2"/></svg>', cx - cw * 0.460, h * 0.080, h * 0.080, foot - ch * 0.170);
      smoke.style.zIndex = '4';
      const from = at + 60 + puff * 70;
      track(smoke, [[from, { s: 0.200, o: 0 }], [from + 1, { o: 1 }, OUT], [from + 420, { x: -h * (0.060 + puff * 0.050), y: -h * (0.030 + one * 0.010 + puff * 0.030), s: 1 }], [from + 900, { y: -h * 0.150, o: 0, s: 1.400 }]]);
    }
    // One pats it on the hood, and thinks. One does not name a thing one is going to leave.
    const tall = h * (phone ? 0.360 : 0.420);
    const catX = cx - cw * 0.500 - tall * (phone ? 0.160 : 0.300);
    const coat = catCoat(MOWZER);
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const pose = (mood: 'calm' | 'happy' | 'scared', arms: Arms, thing = '') => { const cat = p.prop(catSitSvg(MOWZER, mood, mood === 'scared' ? 'flat' : 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, thing, arms as never)}</svg>`), catX, tall * 0.780, tall, p.floor - h * 0.030); cat.style.zIndex = '6'; return cat; };
    const brush = '<path d="M47 24 L55 10" stroke="#2c2c3c" stroke-width="4" stroke-linecap="round"/><path d="M53 13 L58 4 L51 7 Z" fill="#e8484c" stroke="#2c2c3c" stroke-width="1.200"/>';
    const [waits, pat, paints, waves] = [pose('scared', [[1, [36, 48]]]), pose('calm', [[1, [50, 34]]]), pose('calm', [[1, [47, 26]]], brush), pose('happy', [[1, [44, 12]]])];
    track(waits, [[0, { o: 1 }], ...coughs.flatMap((at): Key[] => [[at + 80, { y: 0 }, OUT], [at + 180, { y: -h * 0.020 }, IN], [at + 280, { y: 0 }]]), [pats, { o: 1 }], [pats + 1, { o: 0 }]]);
    track(pat, [[pats, { o: 0 }], [pats + 1, { o: 1 }], ...range(9, (one): Key => [pats + 170 + one * 160, { r: one % 2 ? 5 : -1 }, SOFT]), [names, { o: 1 }], [names + 1, { o: 0 }]]);
    track(paints, [[names, { o: 0 }], [names + 1, { o: 1 }], ...range(8, (one): Key => [names + 90 + one * 90, { r: one % 2 ? 4 : 0 }]), [names + 900, { o: 1 }], [names + 901, { o: 0 }]]);
    track(waves, [[names + 900, { o: 0 }], [names + 901, { o: 1 }], ...range(14, (one): Key => [names + 1000 + one * 300, { r: one % 2 ? 4 : -4 }, SOFT])]);
    const heart = p.prop('<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33 C4 22 2 12 6 6 C11 0 18 3 20 9 C22 3 29 0 34 6 C38 12 36 22 20 33 Z" fill="#f0547c" stroke="#2c2c3c" stroke-width="2.400" stroke-linejoin="round"/></svg>', cx + cw * 0.060, h * 0.090, h * 0.081, foot - ch * 1.050);
    heart.style.zIndex = '6';
    track(heart, [[names + 750, { s: 0, o: 1 }, OUT], [names + 930, { s: 1.200 }, SOFT], [names + 1050, { s: 1 }], [drives + 200, { o: 1, y: -h * 0.020 }, IN], [drives + 700, { o: 0, y: -h * 0.100 }]]);
    p.say('rattle', ...coughs);
    p.say('spook', cough + 100);
    p.say('tok', ...range(4, (one) => pats + 330 + one * 320));
    p.say('squeak', names + 300, names + 550);
    p.say('horn', names + 850, drives + 100);
    p.say('beam', drives + 200);
    p.voice('trill1', pats + 500);
    p.voice('meow1', drives + 500);
  }],
  show: { shapes: ['heart', 'bubble', 'star'], colors: ['#f0844c', '#8cc8f4', '#f0c43c', '#fff'] },
};
export default day;
