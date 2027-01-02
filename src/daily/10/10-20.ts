/** Chefs Day: a knife flies over the board: slices, sticks, cubes, dust, and into the pan; a plate is dressed with tweezers for an hour, a cat in a tall hat nods, and it is one pea. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3034';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [slices, sticks, dust, sweeps, ends] = [350, 1500, 2650, 3500, 4600];
    const gap = Math.min(b.size * 0.280, (b.view.width - width) / (b.cols * 1.200) + b.size * 0.120);
    const gapY = b.size * 0.160;
    const panW = Math.min(width * 0.800, 260);
    const panY = bottom + panW * 0.020;
    for (const tile of b.tiles) {
      const own = b.random();
      const cutRow = slices + (tile.row / b.rows) * 900;
      const cutCol = sticks + (tile.col / b.cols) * 900;
      const cx = (tile.col - (b.cols - 1) / 2) * gap;
      const cy = (tile.row - (b.rows - 1) / 2) * gapY;
      const go = sweeps + (1 - (tile.y - top) / height) * 250 + own * 120;
      // Slices. Sticks. Cubes. Nobody has ever needed it so fast; but one can.
      track(tile.el, [[cutRow, { x: 0, y: 0, r: 0 }, OUT], [cutRow + 110, { y: cy }], [cutCol, { x: 0 }, OUT], [cutCol + 110, { x: cx }], [dust, { r: 0, s: 1 }], [dust + own * 350, { s: 0.950 }], [dust + own * 350 + 120, { s: 0.420, r: own * 360, x: cx + (own - 0.500) * b.size * 0.800, y: cy + (((own * 7.300) % 1) - 0.500) * b.size * 0.800 }], [go, { s: 0.420 }, IN], [go + 620, { x: -tile.dx + (own - 0.500) * panW * 0.500, y: panY - tile.y, r: own * 720 }], [go + 640, { o: 0 }]]);
      tile.el.style.zIndex = '3';
      // Each piece in four, once it is dust.
      const crumbs = document.createElement('div');
      crumbs.style.cssText = 'position:absolute;inset:0';
      crumbs.innerHTML = range(4, (one) => `<div style="position:absolute;left:${one % 2 ? 62 : -8}%;top:${one > 1 ? 62 : -8}%;width:52%;height:52%;background:${['#8c9c6c', '#c8a45c', '#a4604c', '#7c6c58'][(tile.col + tile.row + one) % 4]!};border-radius:18%;transform:rotate(${one * 27 + own * 60}deg)"></div>`).join('');
      tile.el.append(crumbs);
      track(crumbs, [[dust + own * 350 + 60, { o: 0 }], [dust + own * 350 + 120, { o: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: dust + own * 350 + 80, duration: 60, fill: 'both' }));
    }
    const KNIFE = `<path d="M4 34 C40 8 120 6 176 8 V44 H20 C12 44 6 40 4 34 Z" fill="#dce4ec" ${S}/><path d="M16 38 H170" stroke="#fff" stroke-width="4"/><path d="M176 6 H188 V34 H176 Z" fill="#8c98a4" ${S}/><path d="M188 8 H250 C258 8 258 32 250 32 H188 Z" fill="#3c3034" ${S}/><circle cx="204" cy="20" r="3.400" fill="#dce4ec"/><circle cx="222" cy="20" r="3.400" fill="#dce4ec"/><circle cx="240" cy="20" r="3.400" fill="#dce4ec"/>`;
    const kw = Math.max(width * 1.350, 200);
    const level = b.prop(svg('0 0 262 50', KNIFE), b.mid.x + kw * 0.140, top, kw, kw * 0.191);
    level.style.zIndex = '6';
    const chops = Math.min(b.rows, 12);
    const kh = kw * 0.191;
    held(b, level, 2, [0.85, 0.4], -90, [[80, { x: b.view.width * 0.700 + kw * 0.500, y: -kh * 0.500 }, OUT], [slices - 60, { x: 0, y: -kh * 0.900 }], ...range(chops, (one): Key[] => { const time = slices + (one / chops) * 900; const y = ((one + 1) / chops) * height - kh * 0.400; return [[time, { y: y - kh * 0.450 }, IN], [time + 34, { y }]]; }).flat(), [slices + 960, {}, IN], [slices + 1160, { x: b.view.width * 0.700 + kw * 0.500 }]]);
    const upW = Math.max(height * 1.150, 260);
    const upright = b.prop(`<div style="position:absolute;left:50%;top:50%;width:${upW.toFixed(0)}px;height:${(upW * 0.191).toFixed(0)}px;transform:translate(-50%,-50%) rotate(90deg)">${svg('0 0 262 50', KNIFE).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`, left, b.mid.y + upW * 0.140, upW * 0.191, upW);
    upright.style.zIndex = '6';
    const cuts = Math.min(b.cols, 12);
    const uw = upW * 0.191;
    held(b, upright, 2, [0.6, 0.85], 0, [[slices + 850, { y: b.view.height * 0.700 + upW * 0.500 }, OUT], [sticks - 40, { y: 0, x: 0 }], ...range(cuts, (one): Key[] => { const time = sticks + (one / cuts) * 900; const x = ((one + 1) / cuts) * width + uw * 0.300; return [[time, { x: x + uw * 0.350 }, IN], [time + 34, { x }]]; }).flat(), [sticks + 960, {}, IN], [sticks + 1160, { y: b.view.height * 0.700 + upW * 0.500 }]]);
    // The rest is hardly visible: something blinks to and fro, and there is a sound like rain.
    const blur = b.prop(svg('0 0 262 50', KNIFE), b.mid.x, b.mid.y, kw * 0.800, kw * 0.153);
    blur.style.zIndex = '6';
    held(b, blur, 2, [0.85, 0.4], 0, [[dust - 300, { y: b.view.height }, OUT], ...range(14, (one): Key => [dust - 40 + one * 38, { x: Math.sin(one * 2.100) * width * 0.250, y: Math.cos(one * 1.700) * height * 0.400, r: (one * 67) % 180 }]), [dust + 520, { r: 200 }], [sweeps, { x: 0, y: -height * 0.500 - kh, r: 180, sx: 1.200 }], ...range(4, (one): Key => [sweeps + 150 + one * 180, { y: -height * 0.500 + (one + 1) * 0.230 * height, r: one % 2 ? 176 : 184 }]), [ends - 150, {}, IN], [ends + 100, { x: -b.view.width * 0.700 - kw * 0.500 }]], { follow: 0 });
    const pan = b.prop(svg('0 0 200 70', `<path d="M136 20 L196 6 L199 17 L138 34 Z" fill="#3c3034" ${S}/><path d="M6 14 H140 L130 52 C128 62 18 62 16 52 Z" fill="#4c5460" ${S}/><path d="M4 10 H142 V20 H4 Z" fill="#6c7484" ${S}/><path d="M26 30 L30 48" stroke="#8c94a4" stroke-width="5" stroke-linecap="round"/>`), b.mid.x + panW * 0.130, panY + panW * 0.100, panW, panW * 0.350);
    pan.style.zIndex = '5';
    track(pan, [[sweeps - 450, { y: b.view.height * 0.400 }, OUT], [sweeps - 80, { y: 0 }], ...range(6, (one): Key => [sweeps + 450 + one * 120, { y: one % 2 ? 0 : panW * 0.020 }]), [ends + 100, { y: 0, r: 0 }, SOFT], [ends + 280, { y: -panW * 0.120, r: -9 }, SOFT], [ends + 460, { y: 0, r: 4 }, IN], [5520, { y: b.view.height * 0.500 }]]);
    b.say('tok', ...range(chops, (one) => slices + 34 + (one / chops) * 900), ...range(cuts, (one) => sticks + 34 + (one / cuts) * 900));
    b.say('rattle', dust, dust + 250);
    b.say('swish', sweeps + 100, sweeps + 500);
    b.say('crackle', ends - 200, ends + 200);
    b.say('clank', sweeps - 80);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#e4e8ec, #c4ccd4)');
    const tiled = p.prop('', mid, w * 1.020, h * 1.300, p.floor);
    const cell = (h * 0.110).toFixed(0);
    tiled.style.cssText += `;z-index:1;background:linear-gradient(#b4bcc4 2px, #0000 2px) 0 0/${cell}px ${cell}px, linear-gradient(90deg, #b4bcc4 2px, #0000 2px) 0 0/${cell}px ${cell}px, #f0f4f4`;
    p.prop('', mid, w * 1.020, h * 0.230).style.cssText += `;background:linear-gradient(#dce4ec, #a4b0bc);border-top:4px solid ${L};box-sizing:border-box;z-index:3`;
    const [begins, leaf, pea, turns, judges, nods] = [600, 1500, 3700, 5300, 6400, 7900];
    const px = phone ? mid : mid - h * 0.300;
    const pw = phone ? w * 0.800 : h * 1.020;
    const deck = p.floor - h * 0.080;
    const plate = p.prop(svg('0 0 300 70', `<ellipse cx="150" cy="38" rx="146" ry="29" fill="#fff" ${S}/><ellipse cx="150" cy="35" rx="96" ry="16" fill="#f0f4f8" stroke="#c4ccd4" stroke-width="2.400"/>`), px, pw, pw * 0.233, deck);
    plate.style.zIndex = '4';
    const spot = deck - pw * 0.112;
    // It is 6 o'clock. It is 7 o'clock. The left dot is a hair too left.
    const clock = p.prop(svg('0 0 80 80', `<circle cx="40" cy="40" r="35" fill="#fff" ${S}/>${range(12, (one) => `<path d="M${(40 + Math.sin((one / 6) * Math.PI) * 26).toFixed(1)} ${(40 - Math.cos((one / 6) * Math.PI) * 26).toFixed(1)} L${(40 + Math.sin((one / 6) * Math.PI) * 30).toFixed(1)} ${(40 - Math.cos((one / 6) * Math.PI) * 30).toFixed(1)}" stroke="${L}" stroke-width="2.600"/>`).join('')}<path class="hour" d="M40 40 V24" stroke="${L}" stroke-width="4.600" stroke-linecap="round" style="transform-origin:40px 40px"/><path class="minute" d="M40 40 V15" stroke="#e8545c" stroke-width="3" stroke-linecap="round" style="transform-origin:40px 40px"/>`), phone ? w * 0.180 : px - h * 0.360, h * 0.190, h * 0.190, p.floor - h * 0.700);
    clock.style.zIndex = '2';
    clock.querySelector('.minute')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(1080deg)' }], { delay: begins, duration: judges - begins, fill: 'both' });
    clock.querySelector('.hour')!.animate([{ transform: 'rotate(180deg)' }, { transform: 'rotate(270deg)' }], { delay: begins, duration: judges - begins, fill: 'both' });
    const dots = range(5, (one) => { const size = pw * (0.050 - one * 0.007); const dot = p.prop(`<svg viewBox="0 0 30 18" aria-hidden="true"><ellipse cx="15" cy="9" rx="13" ry="7.500" fill="#e8743c" stroke="${L}" stroke-width="1.800"/><ellipse cx="11" cy="6.500" rx="4" ry="1.800" fill="#fff" opacity="0.700"/></svg>`, px + pw * (0.120 + one * 0.052), size, size * 0.600, spot + pw * (0.036 - one * 0.005)); dot.style.zIndex = '5'; return dot; });
    for (const [one, dot] of dots.entries()) { const at = begins + 200 + one * 130; track(dot, [[at, { s: 0, o: 1 }, OUT], [at + 110, { s: 1.200 }], [at + 180, { s: 1 }]]); }
    const LEAF = `<path d="M2 26 C10 4 34 0 50 10 C44 30 22 38 2 26 Z" fill="#6cb44c" ${S}/><path d="M6 25 C18 20 32 14 44 12" fill="none" stroke="${L}" stroke-width="2.400"/>`;
    const ps = pw * 0.082;
    const leafEl = p.prop(svg('0 0 52 36', LEAF), px, ps * 1.500, ps * 1.040, spot + pw * 0.012);
    const peaEl = p.prop(svg('0 0 30 30', `<circle cx="15" cy="15" r="13" fill="#7ccc54" ${S}/><path d="M8 13 C9 9 12 7 15 7" fill="none" stroke="#e4fcc4" stroke-width="3.400" stroke-linecap="round"/>`), px, ps, ps, spot + pw * 0.012);
    for (const el of [leafEl, peaEl]) { el.style.zIndex = '6'; el.style.transformOrigin = '50% 50%'; }
    const up = h * 1.050;
    const th = h * 0.620;
    // Two long steel fingers. Long steel fingers never shake; what shakes is the rest of the kitchen.
    const grip = p.prop(`<svg viewBox="0 0 70 280" overflow="visible" aria-hidden="true" style="transform-origin:50% 100%;transform:rotate(28deg)"><g class="l" style="transform-origin:35px 10px"><path d="M32 4 C-14 60 -4 190 30 274 L35 274 C14 190 6 80 38 14 Z" fill="#c4ccd4" ${S}/></g><g class="r" style="transform-origin:35px 10px"><path d="M38 4 C84 60 74 190 40 274 L35 274 C56 190 64 80 32 14 Z" fill="#dce4ec" ${S}/></g></svg>`, px, th * 0.250, th, spot + pw * 0.006 - ps * 0.350);
    grip.style.zIndex = '7';
    const nudges = range(5, (one): Key => [pea + 650 + one * 170, { x: [0.012, -0.008, 0.006, -0.003, 0][one]! * pw, y: 0 }, SOFT]);
    const hold = (down: number, open: number): Key[] => [[down, { y: -up }, OUT], [down + 420, { y: 0 }], [open, { y: 0 }], [open + 100, { y: -h * 0.030 }, IN]];
    track(grip, [...hold(leaf, leaf + 900), [leaf + 1150, { x: pw * 0.010, y: 0 }, SOFT], [leaf + 1400, { x: 0, y: 0 }], [leaf + 1500, { y: 0 }, IN], [leaf + 1850, { y: -up }], ...hold(pea, pea + 540), ...nudges, [pea + 1460, { y: 0 }, IN], [pea + 1560, { y: -h * 0.050 }], [turns + 200, { y: -up }]]);
    track(leafEl, [[leaf, { y: -up }, OUT], [leaf + 420, { y: 0 }], [leaf + 900, { r: 0 }], [leaf + 1150, { r: 14 }, SOFT], [leaf + 1400, { r: 0 }], [leaf + 1500, { y: 0 }, IN], [leaf + 1850, { y: -up }]]);
    track(peaEl, [[pea, { y: -up }, OUT], [pea + 420, { y: 0 }], ...nudges, [pea + 1600, { r: 0 }]]);
    // They come. Behind the hat one can hear the whole kitchen not breathing.
    const paint = MOWZER;
    const coat = catCoat(paint);
    const tall = h * (phone ? 0.420 : 0.560);
    const cx = phone ? w * 0.700 : px + h * 0.780;
    const HAT = `<path d="M13 10 L11 -6 C2 -8 4 -21 13 -20 C15 -28 35 -28 37 -20 C46 -21 48 -8 39 -6 L37 10 Z" fill="#fff" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M13 4 C20 8 30 8 37 4 L37 11 C30 15 20 15 13 11 Z" fill="#fff" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M19 -6 V2 M25 -8 V3 M31 -6 V2" stroke="#b4bcc4" stroke-width="1.600" stroke-linecap="round"/>`;
    const GLASS = `<circle cx="9" cy="22" r="8" fill="#d4f0fc" fill-opacity="0.600" stroke="${L}" stroke-width="2.200"/><path d="M12 30 L15 38" stroke="${L}" stroke-width="3.400" stroke-linecap="round"/>`;
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const make = (mood: 'calm' | 'happy', arms: Arms, thing = '') => { const cat = p.prop(catSitSvg(paint, mood, 'up', { front: arms.length > 1 ? 'none' : 'right' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M16 34 C21 38 29 38 34 34 L31 42 L25 38 L19 42 Z" fill="#5c8cd8" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/>${catHold(coat, thing, arms as never)}${HAT}</svg>`), cx, tall * 0.780, tall, phone ? p.floor - h * 0.200 : p.floor - h * 0.060); cat.style.zIndex = phone ? '2' : '5'; return cat; };
    const [looks, nodsYes] = [make('calm', [[-1, [15, 40]]], GLASS), make('happy', [[-1, [18, 47]], [1, [32, 47]]])];
    const away = w - cx + tall;
    track(looks, [[turns, { x: away }], ...range(4, (one): Key => [turns + (one + 1) * 220, { x: away * (1 - (one + 1) / 4), y: one % 2 ? 0 : -h * 0.014 }, SOFT]), [judges, { r: 0 }, SOFT], [judges + 450, { r: -11 }, SOFT], [judges + 1000, { r: -13 }, SOFT], [nods - 250, { r: 0, o: 1 }], [nods, { o: 1 }], [nods + 1, { o: 0 }]]);
    track(nodsYes, [[nods, { o: 0 }], [nods + 1, { o: 1 }, SOFT], [nods + 180, { r: -6, y: h * 0.010 }, SOFT], [nods + 380, { r: 0, y: 0 }, SOFT], [nods + 580, { r: -6, y: h * 0.010 }, SOFT], [nods + 780, { r: 0, y: 0 }], ...range(3, (one): Key => [nods + 1100 + one * 300, { r: one % 2 ? 2 : -2 }, SOFT])]);
    for (const one of range(3, (index) => index)) { const star = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 L25.500 13.500 L38 15.200 L29 24 L31.200 37 L20 30.800 L8.800 37 L11 24 L2 15.200 L14.500 13.500 Z" fill="#fcc83c" stroke="#2c3034" stroke-width="2" stroke-linejoin="round"/></svg>', (phone ? w * 0.290 : px) + (one - 1) * h * (phone ? 0.115 : 0.140), h * 0.110, h * 0.110, spot - h * (0.220 + (one === 1 ? 0.040 : 0))); star.style.zIndex = '7'; const at = nods + 700 + one * 200; track(star, [[at, { s: 0, r: -60, o: 1 }, OUT], [at + 180, { s: 1.250, r: 10 }, SOFT], [at + 320, { s: 1, r: 0 }]]); }
    p.say('tok', ...range(4, (one) => begins + one * 700), leaf + 500);
    p.say('drum-low', begins + 200, begins + 460);
    p.say('squeak', leaf + 1050, pea + 700, pea + 1040, pea + 1380);
    p.say('hum', judges);
    p.say('clank', pea + 1600);
    p.say('jingle', nods + 700, nods + 900, nods + 1100);
    p.voice('meow2', judges + 500, 0.800, 0.300);
    p.voice('trill1', nods + 250, 0.900, 0.500);
  }],
  show: { shapes: ['star', 'leaf', 'dot'], colors: ['#7ccc54', '#e8743c', '#fcc83c', '#fff'] },
};
export default day;
