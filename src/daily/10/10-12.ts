/** Farmer's Day: a plow turns the board over in furrows, with the gulls after it; a scarecrow gives its hat to the rain and its coat to a mouse, and gets a crow for company. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const L = '#40301c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const wheel = (x: number, y: number, r: number) => `<g class="wheel" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="#3c3c44" ${S}/><circle cx="${x}" cy="${y}" r="${r * 0.560}" fill="#fcd048" ${S}/><path d="M${x} ${y - r * 0.500} V${y + r * 0.500} M${x - r * 0.500} ${y} H${x + r * 0.500}" stroke="${L}" stroke-width="2.400"/></g>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [begins, ends] = [150, 4500];
    const passes = 4;
    const each = (ends - begins) / passes;
    const lane = height / passes;
    const size = Math.min(lane * 1.250, width * 0.420);
    const way = b.view.width + size * 3.200;
    const from = b.mid.x - way / 2;
    // There and back again, and there, and back again; that is what a field is.
    const when = (pass: number, x: number) => begins + pass * each + ((pass % 2 ? way - (x - from) : x - from) / way) * each * 1.020;
    const back = size * 0.950;
    for (const tile of b.tiles) {
      const pass = Math.min(passes - 1, Math.floor((tile.y - top) / lane));
      const own = b.random();
      const side = pass % 2 ? -1 : 1;
      const at = when(pass, tile.x + side * back * 0.600);
      track(tile.el, [[at, { x: 0, y: 0, rx: 0, r: 0 }, OUT], [at + 180, { x: side * b.size * 0.300, y: -b.size * (0.500 + own * 0.500), rx: -100, r: side * 30 }, IN], [at + 400, { x: side * b.size * 0.100, y: b.size * 0.200, rx: -180, r: side * (10 + own * 30), s: 0.700 }], [at + 420, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    for (const pass of range(passes, (index) => index)) {
      const side = pass % 2 ? -1 : 1;
      const ridge = Math.max(4, Math.round(width / 26));
      const soil = b.prop(`<svg viewBox="0 0 ${ridge * 20} 60" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M0 0 H${ridge * 20} V60 H0 Z" fill="#8c5c34"/>${[0, 1, 2].map((line) => `<path d="M0 ${line * 20 + 9} ${'q5 -8 10 0 t10 0 '.repeat(ridge)} V${line * 20 + 20} H0 Z" fill="#6c4424"/>`).join('')}<path d="${range(ridge, (one) => `M${one * 20 + 6} ${8 + (one % 3) * 20} l5 3 M${one * 20 + 14} ${15 + ((one + 1) % 3) * 20} l4 -2`).join(' ')}" stroke="#b4844c" stroke-width="2.400" stroke-linecap="round"/></svg><div class="sprouts" style="position:absolute;inset:0"></div>`, b.mid.x, top + (pass + 0.500) * lane, width, lane * 1.010, true);
      const [at, till] = side > 0 ? [when(pass, left + back * 0.600), when(pass, left + width + back * 0.600)] : [when(pass, left + width - back * 0.600), when(pass, left - back * 0.600)];
      soil.animate([{ clipPath: side > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: at, duration: till - at, fill: 'both' });
      const goes = ends + 250 + pass * 90;
      track(soil, [[goes, { o: 1, sy: 1 }, IN], [goes + 550, { o: 0, sy: 0.200 }]]);
      const field = soil.querySelector<HTMLElement>('.sprouts')!;
      field.innerHTML = range(Math.max(5, Math.round(width / 40)) * 2, (one) => { const across = Math.max(5, Math.round(width / 40)); return `<svg class="sprout" viewBox="0 0 20 20" aria-hidden="true" style="position:absolute;left:${(((one % across) + 0.250) / across) * 100}%;top:${one < across ? 2 : 48}%;width:${(lane * 0.340).toFixed(0)}px;height:${(lane * 0.340).toFixed(0)}px;transform-origin:50% 100%"><path d="M10 19 V9 M10 12 C3 12 2 6 3 3 C8 3 11 7 10 12 C11 5 14 3 18 3 C18 9 15 12 10 12 Z" fill="#7cc44c" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/></svg>`; }).join('');
      field.querySelectorAll('.sprout').forEach((sprout, one) => sprout.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.150)', offset: 0.700 }, { transform: 'scale(1)' }], { delay: Math.min(ends - 200, till + 200) + ((one * 0.618) % 1) * 250, duration: 300, easing: 'ease-out', fill: 'both' }));
    }
    const tractor = `<path d="M22 66 L6 78 L-14 78 M6 78 L-4 96 C-14 94 -18 86 -14 78" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 96 C-16 94 -20 84 -12 76 L2 80 Z" fill="#c4ccd4" ${S}/><path d="M38 44 V10 H76 L80 44" fill="#cce8f4" ${S}/><path d="M32 4 H84 V13 H32 Z" fill="#d8443c" ${S}/><g transform="translate(57 30)">${catFace(0, 0, 11, catCoat(0), 'happy')}<path d="M-13 -8 H13 M-8 -9 C-7 -17 7 -17 8 -9 Z" fill="#f4dc8c" stroke="${L}" stroke-width="2.200" stroke-linecap="round"/></g><path d="M24 44 H130 C136 44 138 52 138 60 V74 H24 Z" fill="#d8443c" ${S}/><path d="M112 44 V22 H120 V44" fill="#5c5c68" ${S}/><path d="M96 54 h28 M96 62 h28" stroke="#fff4dc" stroke-width="3" stroke-linecap="round"/>${wheel(44, 76, 24)}${wheel(120, 84, 15)}`;
    for (const pass of range(passes, (index) => index)) {
      const side = pass % 2 ? -1 : 1;
      const y = top + (pass + 0.400) * lane;
      const car = b.prop(svg('-24 -4 168 106', side > 0 ? tractor : `<g transform="translate(120 0) scale(-1 1)">${tractor}</g>`), from, y, size * 1.500, size * 0.946);
      car.style.zIndex = '6';
      const at = begins + pass * each;
      const steps = 14;
      track(car, [[at, { x: side > 0 ? 0 : way, y: 0, o: 1 }], ...range(steps, (one): Key => { const part = (one + 1) / steps; return [at + part * each * 1.020, { x: side > 0 ? part * way : way - part * way, y: one % 2 ? 0 : -size * 0.018 }]; }), [at + each * 1.020 + 1, { o: 0 }]]);
      car.querySelectorAll('.wheel').forEach((one) => one.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${side * 360}deg)` }], { delay: at, duration: 420, iterations: 3 }));
      for (const gull of range(3, (index) => index)) {
        const bird = b.prop(`<div style="position:absolute;inset:0" class="up">${svg('0 0 50 30', `<path d="M25 18 C18 4 8 2 2 7 C10 8 16 13 20 21 C23 25 27 25 30 21 C34 13 40 8 48 7 C42 2 32 4 25 18 Z" fill="#fff" ${S}/>`)}</div><div style="position:absolute;inset:0" class="down">${svg('0 0 50 30', `<path d="M25 12 C18 12 10 18 5 27 C13 24 17 22 21 20 C24 23 26 23 29 20 C33 22 37 24 45 27 C40 18 32 12 25 12 Z" fill="#fff" ${S}/>`)}</div>`, from, y - lane * 0.300 + ((gull * 0.618) % 1) * lane * 0.600, size * 0.420, size * 0.252);
        bird.style.zIndex = '7';
        const lag = side * -(size * (1.250 + gull * 0.420));
        track(bird, [[at, { x: (side > 0 ? 0 : way) + lag, o: 1 }], ...range(8, (one): Key => { const part = (one + 1) / 8; return [at + part * each * 1.050, { x: (side > 0 ? part * way : way - part * way) + lag * (1 - part * 0.200), y: Math.sin(one * 1.900 + gull) * lane * 0.220 }, SOFT]; }), [at + each * 1.050 + 1, { o: 0 }]]);
        bird.querySelector('.up')!.animate([{ opacity: 1 }, { opacity: 1, offset: 0.500 }, { opacity: 0, offset: 0.510 }, { opacity: 0 }], { duration: 260, iterations: 22 });
        bird.querySelector('.down')!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.500 }, { opacity: 1, offset: 0.510 }, { opacity: 1 }], { duration: 260, iterations: 22 });
      }
    }
    b.say('rumble', begins, begins + 1500, begins + 3000);
    b.say('burner', begins + 300, begins + 2400);
    b.say('cheep', begins + 900, begins + 1700, begins + 2800, begins + 3700);
    b.say('pop', ends - 50, ends + 100);
    b.voice('meow1', begins + 500, 1, 0.350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fcd48c, #fcecc4 70%)');
    const gray = p.sky('linear-gradient(#8c9cb4, #ccd4dc 75%)');
    track(gray, [[900, { o: 0 }], [1500, { o: 1 }], [6200, { o: 1 }], [7300, { o: 0 }]]);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C70 12 140 20 210 34 C280 46 340 22 400 30 V100 H0 Z" fill="#d8b454"/></svg>', mid, w * 1.020, h * 0.460).style.zIndex = '1';
    p.prop(svg('0 0 120 100', `<path d="M14 98 V46 L40 22 L66 46 V98 Z" fill="#c84c3c" ${S}/><path d="M8 50 L40 18 L72 50" fill="none" stroke="#fff4dc" stroke-width="6" stroke-linejoin="round"/><path d="M28 98 V68 H52 V98 Z M28 68 L52 98 M52 68 L28 98" fill="#fff4dc" ${S}/><path d="M78 98 V40 C78 26 106 26 106 40 V98 Z" fill="#c4ccd4" ${S}/>`), phone ? w * 0.860 : mid + h * 0.720, h * 0.200, h * 0.167, p.floor - h * 0.330).style.zIndex = '1';
    const [blows, hat, coatGoes, mouseIn, crowIn, sits, sun] = [1000, 1900, 3600, 4700, 5700, 7000, 6400];
    // Two sticks and a sack of straw; and it looks after everybody who comes to steal.
    const sx = phone ? mid - w * 0.080 : mid - h * 0.080;
    const size = h * 0.780;
    const foot = p.floor - h * 0.060;
    const straw = (x: number, y: number, turn: number) => `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0 L22 -9 M0 0 L26 -2 M0 0 L25 6 M0 0 L19 12" stroke="#e8b83c" stroke-width="4" stroke-linecap="round"/>`;
    const man = p.prop(svg('0 0 200 220', `<path d="M94 218 V90 H106 V218 Z" fill="#9c6c3c" ${S}/><path d="M12 92 H188 V102 H12 Z" fill="#9c6c3c" ${S}/>${straw(184, 98, 0)}${straw(16, 98, 180)}${straw(88, 174, 100)}${straw(112, 174, 70)}<path d="M66 86 H134 L176 88 V108 L134 112 V172 H66 V112 L24 108 V88 Z" fill="#fff0cc" ${S}/><path d="M78 88 V170 M94 88 V170 M110 88 V170 M126 88 V170" stroke="#e87c5c" stroke-width="4" opacity="0.800"/><path d="M76 138 h18 v18 h-18 Z" fill="#7cb4dc" ${S}/>${straw(100, 84, 200)}${straw(100, 84, -20)}<path d="M100 14 C128 14 138 34 134 56 C130 76 116 84 100 84 C84 84 70 76 66 56 C62 34 72 14 100 14 Z" fill="#e8c88c" ${S}/><path d="M78 82 C90 90 110 90 122 82" fill="none" stroke="#c84c3c" stroke-width="7" stroke-linecap="round"/><g class="open"><circle cx="86" cy="46" r="6" fill="${L}"/><circle cx="114" cy="46" r="6" fill="${L}"/></g><g class="shut"><path d="M79 47 q7 6 14 0 M107 47 q7 6 14 0" fill="none" ${S}/></g><path d="M100 50 L94 60 H106 Z" fill="#f08c3c" ${S}/><path d="M78 64 C88 78 112 78 122 64 M75 61 l6 5 M125 61 l-6 5" fill="none" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><circle cx="76" cy="58" r="6" fill="#f0a47c"/><circle cx="124" cy="58" r="6" fill="#f0a47c"/>`).replace('<svg ', '<svg overflow="visible" '), sx, size * 0.909, size, foot);
    man.style.zIndex = '3';
    track(man, [[blows, { r: 0 }, SOFT], ...range(12, (one): Key => [blows + 250 + one * 320, { r: one % 2 ? 2.500 : -2 }, SOFT]), [crowIn, { r: 0 }], [sits, { r: 0 }], [sits + 90, { r: 3 }, OUT], [sits + 400, { r: 0 }]]);
    const shuts = [[0, 0], [sits + 900, 0], [sits + 901, 1], [10000, 1]] as const;
    man.querySelector('.shut')!.animate(shuts.map(([at, opacity]) => ({ opacity, offset: at / 10000 })), { duration: 10000, fill: 'both' });
    man.querySelector('.open')!.animate(shuts.map(([at, opacity]) => ({ opacity: 1 - opacity, offset: at / 10000 })), { duration: 10000, fill: 'both' });
    const unit = size / 220;
    const headTop = foot - size + 14 * unit;
    // The hat goes first: it fills up with rain, and is a pond for one.
    const hw = 104 * unit;
    const hx = phone ? w * 0.780 : sx + h * 0.560;
    const cap = p.prop(svg('0 0 120 70', `<path d="M34 52 L42 10 C56 2 66 8 78 8 L88 52 Z" fill="#8c6c4c" ${S}/><path d="M37 38 H85 L88 52 H34 Z" fill="#c84c3c" ${S}/><path d="M4 50 C30 40 90 40 116 50 C104 66 16 66 4 50 Z" fill="#8c6c4c" ${S}/>`), sx, hw, hw * 0.583, headTop + 16 * unit);
    cap.style.zIndex = '4';
    cap.style.transformOrigin = '50% 60%';
    const down = foot + h * 0.020 - (headTop + 16 * unit);
    track(cap, [[blows, { r: 0 }], [hat - 200, { r: -8 }, SOFT], [hat, { r: 10, y: 0 }, OUT], [hat + 450, { x: (hx - sx) * 0.500, y: -h * 0.110, r: 100 }, SOFT], [hat + 800, { x: (hx - sx) * 0.850, y: h * 0.080, r: 150 }, IN], [hat + 1200, { x: hx - sx, y: down, r: 188 }], [hat + 1320, { y: down - h * 0.020, r: 176 }], [hat + 1450, { y: down, r: 180 }]]);
    const pond = p.prop(svg('0 0 100 60', `<ellipse cx="50" cy="44" rx="44" ry="8" fill="#7cc4e4" ${S}/><g class="frog" style="transform-origin:50px 44px"><path d="M26 42 C22 22 34 16 50 16 C66 16 78 22 74 42 Z" fill="#7cc44c" ${S}/><circle cx="36" cy="14" r="8" fill="#7cc44c" ${S}/><circle cx="64" cy="14" r="8" fill="#7cc44c" ${S}/><circle cx="36" cy="14" r="3" fill="${L}"/><circle cx="64" cy="14" r="3" fill="${L}"/><path d="M36 28 q14 10 28 0" fill="none" ${S}/></g>`).replace('<svg ', '<svg overflow="visible" '), hx, hw * 0.920, hw * 0.552, foot + h * 0.020 - hw * 0.140);
    pond.style.zIndex = '5';
    track(pond, [[hat + 1450, { o: 0 }], [hat + 2000, { o: 1 }]]);
    pond.querySelector('.frog')!.animate([{ transform: 'translateY(0) scale(1, 0)' }, { transform: 'translateY(-14px) scale(1, 1.200)', offset: 0.600 }, { transform: 'translateY(0) scale(1)' }], { delay: hat + 2100, duration: 420, easing: 'ease-out', fill: 'both' });
    // Then the coat. It is only straw in there; straw does not get cold. Not very.
    const jw = 176 * unit;
    const mx = phone ? w * 0.190 : sx - h * 0.560;
    const JACKET = `<path d="M50 6 L4 12 V34 L42 36 V88 H76 V30 L88 6 L100 30 V88 H134 V36 L172 34 V12 L126 6 L104 6 L88 22 L72 6 Z" fill="#4c7c9c" ${S}/><path d="M48 62 h18 v14 h-18 Z M110 62 h18 v14 h-18 Z" fill="#6c9cbc" ${S}/><circle cx="104" cy="44" r="3" fill="#fcd048"/><circle cx="104" cy="56" r="3" fill="#fcd048"/>`;
    const jacketFoot = foot - size + 176 * unit;
    const jacket = p.prop(svg('0 0 176 92', JACKET), sx, jw, jw * 0.523, jacketFoot);
    jacket.style.zIndex = '4';
    const jy = foot + h * 0.020 - jacketFoot;
    track(jacket, [[blows, { r: 0 }, SOFT], ...range(8, (one): Key => [blows + 250 + one * 300, { r: one % 2 ? 2.500 : -2 }, SOFT]), [coatGoes, { x: 0, y: 0, r: 0 }, OUT], [coatGoes + 350, { x: (mx - sx) * 0.350, y: -h * 0.100, r: -14 }, SOFT], [mouseIn - 100, { x: mx - sx, y: jy - h * 0.080, r: 8, s: 0.700 }, IN], [mouseIn + 150, { y: jy, r: 0, sy: 0.800, sx: 0.800 }]]);
    const mouse = p.prop(svg('0 0 60 60', `<circle cx="14" cy="18" r="11" fill="#b4a49c" ${S}/><circle cx="46" cy="18" r="11" fill="#b4a49c" ${S}/><circle cx="14" cy="18" r="5.500" fill="#f4b4bc"/><circle cx="46" cy="18" r="5.500" fill="#f4b4bc"/><path d="M30 14 C46 14 52 26 50 38 C48 52 40 58 30 58 C20 58 12 52 10 38 C8 26 14 14 30 14 Z" fill="#c8b8b0" ${S}/><circle cx="22" cy="33" r="3" fill="${L}"/><circle cx="38" cy="33" r="3" fill="${L}"/><circle cx="30" cy="40" r="3" fill="#f08ca0" stroke="${L}" stroke-width="1.600"/><path d="M26 47 q4 3 8 0" fill="none" stroke="${L}" stroke-width="2.200" stroke-linecap="round"/>`), mx, h * 0.100, h * 0.100, foot + h * 0.020);
    mouse.style.zIndex = '5';
    track(mouse, [[blows + 600, { x: -mx - h * 0.100 }, OUT], [blows + 1200, { x: 0 }], ...range(16, (one): Key => [blows + 1250 + one * 80, { x: one % 2 ? h * 0.004 : -h * 0.004 }]), [mouseIn - 60, { x: 0, y: 0 }], [mouseIn + 150, { sy: 0.700 }], [mouseIn + 400, { sy: 1, y: -h * 0.045 }, SOFT], ...range(6, (one): Key => [mouseIn + 800 + one * 500, { r: one % 2 ? 5 : -5 }, SOFT])]);
    // The rain, which has to be somewhere as well.
    const drops = phone ? 26 : 54;
    for (const one of range(drops, (index) => index)) { const drop = p.prop('<svg viewBox="0 0 6 30" preserveAspectRatio="none" aria-hidden="true"><path d="M4 2 L2 28" stroke="#6c9ccc" stroke-width="2.600" stroke-linecap="round"/></svg>', (((one * 0.755) % 1) * 1.100) * w, h * 0.012, h * 0.060, p.floor - h * 1.050); drop.style.zIndex = '6'; const at = 1300 + ((one * 0.618) % 1) * 600; const rounds = 8; track(drop, range(rounds, (turn): Key[] => [[at + turn * 560, { x: 0, y: -h * 0.150, o: turn < rounds ? 1 : 0 }], [at + turn * 560 + 540, { x: -h * 0.080, y: h * 1.050 }], [at + turn * 560 + 541, { o: 0 }]]).flat()); }
    // And who comes? The one it was put up against.
    const cw = 92 * unit;
    const crowBody = (wings: string) => svg('0 0 120 90', `${wings}<path d="M22 60 L2 76 L30 74 Z" fill="#34344c" ${S}/><path d="M20 62 C22 36 50 30 72 34 C74 18 98 16 100 34 C102 54 84 76 56 76 C38 76 22 72 20 62 Z" fill="#44445c" ${S}/><path d="M100 30 L118 36 L99 43 Z" fill="#f0a43c" ${S}/><circle cx="88" cy="32" r="5" fill="#fff"/><circle cx="90" cy="32" r="2.600" fill="${L}"/>`).replace('<svg ', '<svg overflow="visible" ');
    const crow = p.prop(`<div class="fly" style="position:absolute;inset:0"><div class="a" style="position:absolute;inset:0">${crowBody(`<path d="M40 44 C30 10 44 -16 66 -22 C60 0 70 22 68 42 Z" fill="#5c5c78" ${S}/>`)}</div><div class="b" style="position:absolute;inset:0">${crowBody('').replace('</svg>', `<path d="M38 48 C24 70 26 98 44 112 C48 92 64 78 68 52 Z" fill="#5c5c78" ${S}/></svg>`)}</div></div><div class="rest" style="position:absolute;inset:0">${crowBody('').replace('</svg>', `<path d="M28 60 C34 44 58 42 70 50 C62 66 44 72 24 70 Z" fill="#5c5c78" ${S}/><path d="M50 76 v10 M62 75 v10" stroke="#f0a43c" stroke-width="5" stroke-linecap="round"/></svg>`)}</div>`, sx, cw, cw * 0.750, headTop + 6 * unit);
    crow.style.zIndex = '5';
    track(crow, [[crowIn, { x: -sx - cw, y: -h * 0.060 }, SOFT], [crowIn + 500, { x: (-sx - cw) * 0.500, y: h * 0.020 }, SOFT], [sits - 250, { x: -cw * 0.200, y: -h * 0.060 }, IN], [sits, { x: 0, y: 0, sy: 0.850 }, OUT], [sits + 160, { sy: 1 }], ...range(6, (one): Key => [sits + 700 + one * 420, { r: one % 2 ? 4 : -4 }, SOFT])]);
    const settle = [{ opacity: 1, offset: 0 }, { opacity: 1, offset: sits / 10000 }, { opacity: 0, offset: (sits + 1) / 10000 }, { opacity: 0, offset: 1 }];
    crow.querySelector('.fly')!.animate(settle, { duration: 10000, fill: 'both' });
    crow.querySelector('.rest')!.animate(settle.map((frame) => ({ ...frame, opacity: 1 - frame.opacity })), { duration: 10000, fill: 'both' });
    crow.querySelector('.a')!.animate([{ opacity: 1 }, { opacity: 1, offset: 0.490 }, { opacity: 0, offset: 0.500 }, { opacity: 0 }], { duration: 300, iterations: 34 });
    crow.querySelector('.b')!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.490 }, { opacity: 1, offset: 0.500 }, { opacity: 1 }], { duration: 300, iterations: 34 });
    const ears = Math.max(8, Math.round(w / (h * 0.060)));
    const corn = p.prop(`<svg viewBox="0 0 ${ears * 20} 70" preserveAspectRatio="none" overflow="visible" aria-hidden="true">${range(ears, (one) => { const [x, y] = [one * 20 + 10, 8 + ((one * 0.618) % 1) * 18]; return `<path d="M${x} 72 C${x} 50 ${x + 2} 36 ${x + 3} ${y + 16}" fill="none" stroke="#c8983c" stroke-width="3"/><path d="M${x + 3} ${y - 6} C${x + 10} ${y} ${x + 10} ${y + 16} ${x + 3} ${y + 22} C${x - 4} ${y + 16} ${x - 4} ${y} ${x + 3} ${y - 6} Z M${x - 2} ${y + 6} L${x + 3} ${y + 11} L${x + 8} ${y + 6}" fill="#f4cc5c" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`; }).join('')}</svg>`, mid, w * 1.040, h * 0.130);
    corn.style.zIndex = '7';
    track(corn, range(18, (one): Key => [one * 580, { r: one % 2 ? 0.500 : -0.500, x: one % 2 ? h * 0.010 : -h * 0.010 }, SOFT]));
    p.say('gust', blows, hat, coatGoes);
    p.say('splash', hat + 1300, hat + 2400);
    p.say('rattle', 1700, 3000, 4300);
    p.say('squeak', blows + 1300, mouseIn + 300);
    p.say('spook', crowIn + 200);
    p.say('tok', sits);
    p.say('fiddle', sun + 900);
  }],
  show: { shapes: ['leaf', 'heart', 'drop'], colors: ['#f4cc5c', '#c84c3c', '#7cc44c', '#7cc4e4'] },
};
export default day;
