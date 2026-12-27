/** Reptile Awareness Day: a chameleon sits below the board and is every tile in turn, and its tongue tidies up; a lizard loses its tail, the tail grows a lizard, and they are introduced. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#2c3c28';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [comes, licks, ends] = [80, 1000, 4700];
    const size = Math.min(width * 0.620, 230);
    const mx = b.mid.x - size * 0.050;
    const my = bottom - size * 0.120;
    const shots = 9;
    const each = (ends - licks) / shots;
    // It has looked at each of them, with one eye, and with the other at something else.
    const targets = range(shots, (one) => ({ x: left + width * (0.120 + ((one * 0.618) % 1) * 0.760), y: b.box.top + height * (0.060 + ((one * 0.381 + 0.200) % 1) * 0.720) }));
    const mouth = { x: mx + size * 0.250, y: my - size * 0.080 };
    const tones = ['#7c6c58', '#e8645c', '#5c9cd8', '#fcc83c', '#b47cd0', '#5cb48c', '#f08cac', '#74b84c', '#f0944c'];
    const groups = targets.map(() => [] as (typeof b.tiles)[number][]);
    for (const tile of b.tiles) { const near = targets.map((spot, one) => [Math.hypot(spot.x - tile.x, spot.y - tile.y), one] as const).sort((one, two) => one[0] - two[0])[0]![1]; groups[near]!.push(tile); }
    for (const [one, group] of groups.entries()) {
      const at = licks + one * each + 170;
      const spot = targets[one]!;
      for (const tile of group) {
        const own = b.random();
        const tint = document.createElement('div');
        tint.style.cssText = `position:absolute;inset:0;z-index:5;background:${tones[one]!};border-radius:4px;mix-blend-mode:color`;
        tile.el.append(tint);
        track(tint, [[Math.max(100, at - 700), { o: 0 }], [Math.max(400, at - 400), { o: 1 }]]);
        track(tile.el, [[at, { x: 0, y: 0, s: 1 }, OUT], [at + 60, { x: (spot.x - tile.x) * 0.700, y: (spot.y - tile.y) * 0.700, s: 0.700, r: (own - 0.500) * 80 }, IN], [at + 190, { x: mouth.x - tile.x, y: mouth.y - tile.y, s: 0.220 }], [at + 195, { o: 0 }]]);
        tile.el.style.zIndex = '4';
      }
      const long = Math.hypot(spot.x - mouth.x, spot.y - mouth.y);
      const thick = size * 0.090;
      const tongue = b.prop(`<div style="position:absolute;inset:28% 0 28% 0;background:#f07c94;border:2.500px solid ${L};border-radius:99px;box-sizing:border-box"></div><div style="position:absolute;right:${(-thick * 0.700).toFixed(0)}px;top:50%;width:${(thick * 1.700).toFixed(0)}px;height:${(thick * 1.500).toFixed(0)}px;margin-top:${(-thick * 0.750).toFixed(0)}px;background:#f07c94;border:2.500px solid ${L};border-radius:45%;box-sizing:border-box"></div>`, mouth.x + long / 2, mouth.y, long, thick);
      tongue.style.zIndex = '5';
      tongue.style.transformOrigin = '0 50%';
      const turn = (Math.atan2(spot.y - mouth.y, spot.x - mouth.x) * 180) / Math.PI;
      track(tongue, [[at - 110, { r: turn, sx: 0, o: 0 }], [at - 109, { o: 1 }, OUT], [at, { sx: 1 }], [at + 50, { sx: 1.020 }, IN], [at + 190, { sx: 0 }], [at + 191, { o: 0 }]]);
    }
    const branch = b.prop(svg('0 0 300 40', `<path d="M4 20 C60 10 120 26 180 18 C230 12 270 22 296 16 L296 30 C250 34 200 28 150 34 C90 40 40 28 4 32 Z" fill="#a4744c" ${S}/><path d="M250 16 C258 0 276 -4 288 2 C282 14 266 20 250 16 Z M40 20 C30 8 18 6 8 10 C14 20 28 24 40 20 Z" fill="#74b84c" ${S}/>`).replace('<svg ', '<svg overflow="visible" '), b.mid.x, bottom + size * 0.180, width * 1.150, width * 0.153);
    branch.style.zIndex = '6';
    // One drawing, whose color is a matter of opinion.
    const body = `<path d="M40 78 C14 80 0 100 14 114 C28 126 46 114 38 102 C32 94 20 100 24 108" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path class="skin-line" d="M40 78 C14 80 0 100 14 114 C28 126 46 114 38 102 C32 94 20 100 24 108" fill="none" stroke="currentColor" stroke-width="9.500" stroke-linecap="round"/><path d="M36 84 C34 50 70 32 104 40 C116 24 140 22 144 40 C164 44 178 56 180 68 C176 80 158 86 140 84 C120 96 60 98 36 84 Z" fill="currentColor" ${S}/><path d="M52 60 C58 50 68 45 78 43 M60 84 C62 70 74 58 90 54 M84 88 C86 78 96 68 108 66" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.450"/><path d="M62 88 L58 106 M112 86 L116 106" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M62 87 L58 105 M112 85 L116 105" stroke="currentColor" stroke-width="9.500" stroke-linecap="round"/><path d="M142 74 C154 78 168 74 178 68" fill="none" ${S}/><circle cx="142" cy="54" r="15" fill="currentColor" ${S}/><circle cx="142" cy="54" r="9" fill="#fff" ${S}/><circle class="pupil" cx="142" cy="54" r="4" fill="${L}"/>`;
    const beast = b.prop(svg('0 20 190 110', body), mx, my + size * 0.020, size * 1.050, size * 0.608);
    beast.style.zIndex = '7';
    beast.style.color = tones[0]!;
    const low = b.view.height * 0.500;
    for (const el of [branch, beast]) track(el, [[comes, { y: low }, OUT], [comes + 500, { y: 0 }], ...(el === beast ? range(shots, (one): Key[] => { const at = licks + one * each + 170; return [[at - 110, { x: 0, sx: 1 }, OUT], [at - 20, { x: -size * 0.020, sx: 0.970 }], [at + 190, { x: size * 0.015, sx: 1.030 }], [at + 280, { x: 0, sx: 1 }]]; }).flat() : []), [ends + 250, { y: 0 }, IN], [5480, { y: low }]]);
    beast.animate(range(shots + 1, (one) => ({ color: tones[Math.min(shots - 1, one)]!, offset: Math.min(1, (licks + one * each - 100) / 5600) })).concat([{ color: '#74b84c', offset: 1 }]), { duration: 5600, fill: 'both' });
    beast.querySelector('.pupil')!.animate(range(shots, (one) => { const spot = targets[one]!; const turn = Math.atan2(spot.y - my, spot.x - mx); return { transform: `translate(${(Math.cos(turn) * 4.500).toFixed(1)}px, ${(Math.sin(turn) * 4.500).toFixed(1)}px)`, offset: Math.min(1, (one + 0.100) / shots) }; }).concat([{ transform: 'translate(0, 0)', offset: 1 }]), { delay: licks - 200, duration: ends - licks, fill: 'both' });
    b.say('swish', ...range(shots, (one) => licks + one * each + 60));
    b.say('pop', ...range(shots, (one) => licks + one * each + 360));
    b.voice('smack', ends + 100, 0.900, 0.500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fcd894, #fcf0cc 70%)');
    p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="#fff4b4"/></svg>', w * 0.200, h * 0.200, h * 0.200, p.floor - h * 0.720).style.zIndex = '1';
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 L36 48 L44 22 H92 L102 50 L170 56 L186 34 H232 L246 58 L320 52 L330 14 H376 L388 48 L400 50 V100 Z" fill="#e8a46c"/><path d="M0 74 C80 60 170 80 260 68 C330 60 370 72 400 66 V100 H0 Z" fill="#f0c48c"/></svg>', mid, w * 1.020, h * 0.500).style.zIndex = '1';
    const [scares, drops, regrows, sprouts, turns, meets] = [1500, 2100, 3500, 4600, 6900, 7800];
    const foot = p.floor - h * 0.150;
    const rock = p.prop('<svg viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path d="M4 68 C0 40 24 14 70 12 C140 4 260 6 330 12 C376 16 402 40 396 68 Z" fill="#c4a084" stroke="#2c3c28" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M60 34 h60 M240 28 h70 M150 50 h50" stroke="#a4806c" stroke-width="5" stroke-linecap="round"/></svg>', mid, Math.min(w * 0.980, h * 1.700), h * 0.210, p.floor - h * 0.010);
    rock.style.zIndex = '2';
    for (const one of phone ? [0.920] : [0.060, 0.950]) p.prop(svg('0 0 70 100', `<path d="M27 98 V22 C27 8 45 8 45 22 V98 Z" fill="#74b84c" ${S}/><path d="M27 66 H16 C8 66 6 60 6 52 V44 C6 36 16 36 16 44 V54 H27 M45 56 H55 V38 C55 30 65 30 65 38 V52 C65 62 60 66 54 66 H45" fill="#74b84c" ${S}/><path d="M36 26 v8 M36 46 v8 M36 66 v8" stroke="${L}" stroke-width="2.400"/>`), w * one, h * 0.240, h * 0.343, p.floor - h * 0.130).style.zIndex = '1';
    // Two halves of one drawing: 0-100 is the lizard, and the tail is behind it.
    const size = phone ? w * 0.330 : h * 0.560;
    const unit = size / 100;
    const LIZARD = (tone: string, dots: string) => `<g class="legs"><path class="la" d="M36 38 L28 52 H20" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path class="lb" d="M66 38 L74 52 H82" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path class="la" d="M36 38 L28 52 H20" fill="none" stroke="${tone}" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round"/><path class="lb" d="M66 38 L74 52 H82" fill="none" stroke="${tone}" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M20 34 C20 22 40 20 60 22 C70 22 72 16 82 14 C96 12 104 20 104 27 C104 36 92 38 82 37 C76 46 50 48 34 46 C24 45 20 42 20 34 Z" fill="${tone}" ${S}/><g fill="${dots}"><circle cx="34" cy="32" r="4"/><circle cx="48" cy="29" r="4.400"/><circle cx="62" cy="32" r="4"/><circle cx="42" cy="40" r="3"/><circle cx="56" cy="40" r="3"/></g><circle cx="88" cy="22" r="5.500" fill="#fff" ${S}/><circle cx="90" cy="22" r="2.500" fill="${L}"/><path d="M88 32 q8 2 13 -2" fill="none" ${S}/>`;
    const TAIL = (tone: string, dots: string) => `<path d="M24 29 C10 24 -8 26 -22 36 C-34 45 -46 44 -52 38 C-46 52 -28 54 -14 46 C0 38 12 42 24 44 Z" fill="${tone}" ${S}/><g fill="${dots}"><circle cx="8" cy="35" r="3.400"/><circle cx="-8" cy="38" r="3"/><circle cx="-22" cy="43" r="2.600"/></g>`;
    const [green, spots] = ['#74b84c', '#c4e48c'];
    const [blue, stars] = ['#4cb4b4', '#b4ece4'];
    const at = phone ? w * 0.560 : mid + h * 0.100;
    const wrap = (inner: string) => svg('0 0 100 56', inner).replace('<svg ', '<svg overflow="visible" ');
    const lizard = p.prop(wrap(`<g class="new" style="transform-origin:24px 37px">${TAIL(green, spots)}</g><g class="self">${LIZARD(green, spots)}</g>`), at, size, size * 0.560, foot);
    lizard.style.zIndex = '5';
    const farX = phone ? w * 0.740 : at + h * 0.480;
    const step = (far: number, time: number, from: number, till: number, count = 8): Key[] => range(count, (one): Key => { const part = (one + 1) / count; return [time + part * (till - time), { x: from + (far - from) * part, y: one % 2 ? 0 : -h * 0.010, r: one % 2 ? 2 : -2 }]; });
    // "They were here first": and they mean to be here last. One can do without a tail.
    track(lizard, [[0, { x: 0, y: 0 }], ...range(3, (one): Key => [300 + one * 350, { y: one % 2 ? 0 : -h * 0.008 }, SOFT]), [scares, { y: 0 }], [scares + 70, { y: -h * 0.050, sy: 1.060 }], [scares + 220, { y: 0, sy: 1 }], [drops - 100, { x: 0 }], ...step(farX - at, drops, 0, drops + 700), [regrows, { r: 0, y: 0 }], [turns, { x: farX - at, ry: 0 }, SOFT], [turns + 300, { ry: 180 }], ...range(5, (one): Key => [meets + 200 + one * 380, { y: one % 2 ? 0 : -h * 0.014 }, SOFT])]);
    lizard.querySelector('.new')!.animate([{ transform: 'scale(1)', offset: 0 }, { transform: 'scale(1)', offset: drops / 10000 }, { transform: 'scale(0)', offset: (drops + 1) / 10000 }, { transform: 'scale(0)', offset: regrows / 10000 }, { transform: 'scale(0.500, 0.700)', offset: (regrows + 500) / 10000 }, { transform: 'scale(0.450, 0.650)', offset: (regrows + 700) / 10000 }, { transform: 'scale(1)', offset: (regrows + 1300) / 10000 }, { transform: 'scale(1)', offset: 1 }], { duration: 10000, fill: 'both' });
    const shadow = p.prop(svg('0 0 200 80', '<path d="M100 40 C80 10 40 4 4 22 C36 26 60 42 76 60 C86 72 114 72 124 60 C140 42 164 26 196 22 C160 4 120 10 100 40 Z" fill="#2c3c28" opacity="0.350"/>'), mid, h * 0.900, h * 0.360, p.floor - h * 0.060);
    shadow.style.zIndex = '6';
    track(shadow, [[scares - 500, { x: -w * 0.600 - h * 0.500 }], [scares + 700, { x: w * 0.600 + h * 0.500 }]]);
    // The tail is left behind. It wags. It waits. Then it has an idea.
    const small = p.prop(wrap(`<g class="grown" style="transform-origin:24px 37px">${LIZARD(blue, stars)}</g><g class="tail">${TAIL(green, spots)}</g><g class="tail2">${TAIL(blue, stars)}</g>`), at, size, size * 0.560, foot);
    small.style.zIndex = '4';
    const left = phone ? w * 0.330 : at - h * 0.260;
    track(small, [[drops - 1, { o: 0, s: 1 }], [drops, { o: 1 }], ...range(12, (one): Key => [drops + 100 + one * 110, { r: one % 2 ? 7 : -7, y: one % 2 ? 0 : -h * 0.010 }]), [regrows, { r: 0, y: 0 }], [sprouts - 200, { r: 0 }], ...range(4, (one): Key => [sprouts - 100 + one * 60, { x: one % 2 ? 3 : -3 }]), [sprouts + 150, { x: 0 }], [sprouts + 1400, { x: 0, s: 1 }, SOFT], ...step(left - at, sprouts + 1600, 0, turns + 100, 6), [turns + 300, { r: 0, y: 0 }], ...range(5, (one): Key => [meets + 390 + one * 380, { y: one % 2 ? 0 : -h * 0.014 }, SOFT])]);
    small.querySelector('.grown')!.animate([{ transform: 'scale(0)', offset: 0 }, { transform: 'scale(0)', offset: sprouts / 10000 }, { transform: 'scale(0.350, 0.500)', offset: (sprouts + 350) / 10000 }, { transform: 'scale(0.300, 0.450)', offset: (sprouts + 600) / 10000 }, { transform: 'scale(1.060)', offset: (sprouts + 1250) / 10000 }, { transform: 'scale(1)', offset: (sprouts + 1400) / 10000 }, { transform: 'scale(1)', offset: 1 }], { duration: 10000, fill: 'both' });
    for (const [name, from, to] of [['.tail', 1, 0], ['.tail2', 0, 1]] as const) small.querySelector(name)!.animate([{ opacity: from }, { opacity: to }], { delay: sprouts + 300, duration: 700, fill: 'both' });
    for (const who of [lizard, small]) for (const [name, far] of [['.la', 14], ['.lb', -14]] as const) who.querySelectorAll<SVGElement>(name).forEach((leg) => { leg.style.transformOrigin = name === '.la' ? '36px 38px' : '66px 38px'; leg.animate([{ transform: `rotate(${-far}deg)` }, { transform: `rotate(${far}deg)` }], { delay: who === lizard ? drops : sprouts + 1600, duration: 90, iterations: 8, direction: 'alternate' }); });
    const say = (x: number, time: number, tone: string, inner: string) => { const note = p.prop(svg('0 0 70 60', `<path d="M8 24 C8 8 22 3 36 3 C52 3 63 10 63 24 C63 38 50 44 38 44 L28 56 L28 43 C16 41 8 35 8 24 Z" fill="#fff" ${S}/>${inner.replaceAll('TONE', tone)}`), x, h * 0.200, h * 0.171, foot - size * 0.500); note.style.zIndex = '7'; track(note, [[time, { s: 0, o: 1 }, OUT], [time + 180, { s: 1.150 }, SOFT], [time + 300, { s: 1 }]]); };
    say(farX - unit * 40, meets, '#e8645c', '<path d="M36 34 C24 26 23 18 28 16 C32 14 35 17 36 19 C37 17 40 14 44 16 C49 18 48 26 36 34 Z" fill="TONE"/>');
    say(left + unit * 40, meets + 500, '#4cb4b4', '<path d="M25 20 v5 M46 20 v5 M26 31 q10 8 20 0" fill="none" stroke="TONE" stroke-width="4.400" stroke-linecap="round"/>');
    p.say('gust', scares - 200);
    p.say('pop', drops, sprouts + 350, regrows + 900);
    p.say('scuttle', drops + 100, sprouts + 1700);
    p.say('squeak', regrows + 200, sprouts + 900);
    p.say('spook', sprouts - 100);
    p.say('jingle', meets + 100);
    p.voice('trill2', meets + 550, 1.300, 0.400);
  }],
  show: { shapes: ['leaf', 'heart', 'dot'], colors: ['#74b84c', '#4cb4b4', '#fcc83c', '#e8645c'] },
};
export default day;
