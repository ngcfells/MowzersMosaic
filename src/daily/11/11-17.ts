/** Black Cat Day in Italy: a ladder, a mirror, spilled salt: a black cat puts each right, and the tiles go back in the cupboard; ink is spilled, runs into a puddle, and the puddle sits up, washes and purrs. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c2438';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, bottom, width, height } = b.box;
    const [leans, breaks, spills, home] = [700, 1600, 2500, 3400];
    const cs = Math.min(width * 0.460, 160);
    const foot = Math.min(b.view.height - 6, bottom + cs * 0.350);
    const paint = 2;
    // The cupboard the board came out of: it stands behind, and its doors close last.
    const inside = b.prop('', b.mid.x, b.mid.y, width * 1.060, height * 1.040, true);
    inside.style.cssText += `;background:linear-gradient(#7c5444, #5c3c34);border:5px solid ${L};border-radius:8px;box-sizing:border-box;z-index:1`;
    track(inside, [[0, { o: 0 }], [300, { o: 1 }], [5150, { o: 1 }], [5500, { o: 0 }]]);
    for (const side of [-1, 1]) {
      const leaf = b.prop(`<svg viewBox="0 0 100 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M2 2 H98 V198 H2 Z" fill="#a87454" stroke="${L}" stroke-width="5" vector-effect="non-scaling-stroke"/><path d="M16 14 H84 V92 H16 Z M16 108 H84 V186 H16 Z" fill="#bc8860" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><div style="position:absolute;top:50%;${side < 0 ? 'right' : 'left'}:7%;width:12px;height:12px;border-radius:50%;background:#fcc43c;border:2.500px solid ${L}"></div>`, b.mid.x + side * width * 0.265, b.mid.y, width * 0.530, height * 1.040);
      leaf.style.zIndex = '6';
      leaf.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%';
      track(leaf, [[home + 700, { sx: 0, o: 1 }, IN], [home + 1000, { sx: 1.030 }, OUT], [home + 1080, { sx: 0.980 }, SOFT], [home + 1180, { sx: 1 }], [5150, { o: 1 }], [5500, { o: 0 }]]);
    }
    // Three kinds of bad luck, one to each third of the board: the ladder's squares are askew, the mirror's are cracked, the salt's are strewn.
    for (const tile of b.tiles) {
      const own = b.random();
      const part = Math.min(2, Math.floor(((tile.x - left) / width) * 3));
      const upset = [leans, breaks, spills][part]! - 620;
      const mend = [leans, breaks, spills][part]! + 260 + own * 160;
      const mess = part === 0 ? { x: (0.500 - own) * b.size * 0.300, y: 0, r: 24 } : part === 1 ? { x: (own - 0.500) * b.size * 0.700, y: (((own * 7) % 1) - 0.500) * b.size * 0.700, r: (own - 0.500) * 90 } : { x: (own - 0.500) * b.size * 0.800, y: (bottom - tile.y) * 0.180 + own * b.size * 0.500, r: own * 180 };
      const shut = home + 600 + own * 250;
      track(tile.el, [[upset, { x: 0, y: 0, r: 0 }, OUT], [upset + 220, mess], [mend, mess, SOFT], [mend + 260, { x: 0, y: 0, r: 0 }], [shut, { s: 1, o: 1 }, IN], [shut + 260, { s: 0.860 }], [home + 1200, { o: 1 }], [home + 1201, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    const third = (one: number) => left + (width * (one * 2 + 1)) / 6;
    const ladder = b.prop(svg('0 0 60 160', `<path d="M12 156 L20 4 M48 156 L40 4" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M12 156 L20 4 M48 156 L40 4" fill="none" stroke="#e8b474" stroke-width="5" stroke-linecap="round"/>${range(6, (one) => `<path d="M${19 - one} ${24 + one * 23} H${41 + one}" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M${19 - one} ${24 + one * 23} H${41 + one}" stroke="#e8b474" stroke-width="4" stroke-linecap="round"/>`).join('')}`), third(0), b.mid.y, height * 0.360, height * 0.960);
    ladder.style.zIndex = '5';
    ladder.style.transformOrigin = '50% 100%';
    track(ladder, [[60, { o: 0, r: 0 }], [200, { o: 1, r: 26 }], [leans + 200, { r: 26 }, SOFT], [leans + 480, { r: -4 }, SOFT], [leans + 620, { r: 0 }], [home, { y: 0 }, IN], [home + 420, { y: -b.view.height }]]);
    const GLASS = (whole: boolean) => svg('0 0 100 140', `<ellipse cx="50" cy="62" rx="44" ry="58" fill="#e8b43c" ${S}/><ellipse cx="50" cy="62" rx="34" ry="47" fill="#c4e8f4" ${S}/><path d="M30 118 H70 L76 136 H24 Z" fill="#e8b43c" ${S}/>${whole ? '<path d="M34 40 L46 26 M34 58 L58 30" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' : `<path d="M50 60 L28 26 M50 60 L78 36 M50 60 L82 80 M50 60 L44 106 M50 60 L18 78 M36 38 L58 32 M68 45 L70 74 M46 90 L68 72 M32 70 L36 38" fill="none" ${S}/>`}`);
    const ms = Math.min(width * 0.300, height * 0.560);
    const [cracked, whole] = [b.prop(GLASS(false), third(1), b.mid.y, ms, ms * 1.400), b.prop(GLASS(true), third(1), b.mid.y, ms, ms * 1.400)];
    for (const el of [cracked, whole]) el.style.zIndex = '5';
    track(cracked, [[breaks - 640, { o: 0, s: 0.500 }], [breaks - 620, { o: 1 }, OUT], [breaks - 440, { s: 1 }], [breaks + 420, { o: 1 }], [breaks + 421, { o: 0 }]]);
    track(whole, [[breaks + 420, { o: 0 }], [breaks + 421, { o: 1, s: 1 }, OUT], [breaks + 540, { s: 1.120 }, SOFT], [breaks + 680, { s: 1 }], [home + 60, { y: 0 }, IN], [home + 480, { y: -b.view.height }]]);
    const SHAKER = `<path d="M14 26 H46 L52 84 C52 90 8 90 8 84 Z" fill="#fff" ${S}/><path d="M14 26 C14 2 46 2 46 26 Z" fill="#b4bccc" ${S}/><circle cx="24" cy="15" r="2" fill="${L}"/><circle cx="36" cy="15" r="2" fill="${L}"/><circle cx="30" cy="10" r="2" fill="${L}"/><path d="M38 44 C34 38 22 40 24 48 C26 56 38 52 38 60 C38 68 24 68 22 62" fill="none" ${S}/>`;
    const ss = Math.min(width * 0.240, height * 0.420);
    const salt = b.prop(svg('0 0 60 92', SHAKER), third(2), b.mid.y, ss * 0.652, ss);
    salt.style.zIndex = '5';
    const pile = b.prop(svg('0 0 120 40', `<path d="M4 38 C24 34 40 6 60 6 C80 6 96 34 116 38 Z" fill="#fff" ${S}/><circle cx="14" cy="22" r="3" fill="#fff" stroke="${L}" stroke-width="1.500"/><circle cx="102" cy="18" r="3" fill="#fff" stroke="${L}" stroke-width="1.500"/>`), third(2) - ss * 0.300, b.mid.y + ss * 0.560, ss * 0.900, ss * 0.300);
    pile.style.zIndex = '4';
    track(salt, [[spills - 700, { o: 0 }], [spills - 660, { o: 1, r: 0 }, IN], [spills - 460, { r: -104, y: ss * 0.260 }], [spills + 220, { r: -104, y: ss * 0.260 }, SOFT], [spills + 480, { r: 8, y: 0 }, SOFT], [spills + 600, { r: 0 }], [home + 120, { y: 0 }, IN], [home + 540, { y: -b.view.height }]]);
    track(pile, [[spills - 460, { s: 0, o: 1 }, OUT], [spills - 200, { s: 1 }], [spills + 220, { s: 1 }, IN], [spills + 470, { s: 0 }]]);
    // The one they blame for all three.
    const [walks, mends] = [b.prop(catSitSvg(paint, 'calm', 'up').replace('<svg ', '<svg overflow="visible" '), 0, foot - cs / 2, cs * 0.780, cs), b.prop(catSitSvg(paint, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(paint), '', [[1, [47, 14]]] as never)}</svg>`), 0, foot - cs / 2, cs * 0.780, cs)];
    const stops = [leans, breaks, spills].map((at, one) => [at, third(one) - cs * 0.200] as const);
    const steps: Key[] = [[0, { x: -cs * 1.500, y: 0 }]];
    for (const [at, x] of stops) steps.push([at - 420, {}, OUT], [at - 200, { x: ((steps[steps.length - 1]![1].x ?? 0) + x) / 2 + (at === leans ? -cs * 0.600 : 0), y: -cs * 0.250 }, IN], [at, { x, y: 0 }]);
    const last = stops[2]![1];
    steps.push([home + 150, { x: last, y: 0 }, OUT], [home + 330, { x: (last + b.mid.x) / 2, y: -cs * 0.250 }, IN], [home + 520, { x: b.mid.x, y: 0 }], [5000, { y: 0, x: b.mid.x }, IN], [5450, { x: right + b.view.width * 0.500 + cs }]);
    const turns = [...stops.map(([at]) => [at + 60, at + 520] as const), [home + 560, home + 1250] as const];
    const only = (on: boolean): Key[] => [[0, { o: on ? 1 : 0 }], ...turns.flatMap(([from, to]): Key[] => [[from, { o: on ? 1 : 0 }], [from + 1, { o: on ? 0 : 1 }], [to, { o: on ? 0 : 1 }], [to + 1, { o: on ? 1 : 0 }]])];
    for (const [el, on] of [[walks, true], [mends, false]] as const) {
      el!.style.zIndex = '8';
      track(el!, steps);
      track(el!.querySelector('svg')!, only(on));
    }
    b.say('servo', leans - 600);
    b.say('clank', breaks - 620, home + 1000);
    b.say('snow', spills - 440);
    b.say('pop', leans + 480, breaks + 430, spills + 480);
    b.voice('meow2', home + 1250, 1, 0.450);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f4e4c4, #fcf4e0 80%)');
    const [tips, runs, pools, stirs, up, washes, purrs] = [600, 1100, 2700, 3500, 4300, 5300, 7700];
    const unit = phone ? h * 0.860 : h;
    // A desk, a letter begun, and a bottle too near its edge.
    const desk = p.floor - h * 0.020;
    p.prop('', mid, w * 1.020, h * 0.330).style.cssText += `;background:linear-gradient(#b07850, #94603c);border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const sheet = p.prop(svg('0 0 300 120', `<path d="M40 6 H270 L294 114 H8 Z" fill="#fffdf4" ${S}/><path d="M62 26 q8 -9 15 0 t15 0 t15 0 t15 0 M58 44 q8 -9 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 M52 62 q8 -9 15 0 t15 0 t15 0" fill="none" stroke="#5c5478" stroke-width="3" stroke-linecap="round"/>`), phone ? w * 0.560 : mid + unit * 0.180, unit * (phone ? 1.050 : 1.250), unit * (phone ? 0.260 : 0.280), desk);
    sheet.style.zIndex = '2';
    const bx = phone ? w * 0.200 : mid - unit * 0.720;
    const bs = unit * 0.200;
    const bottleFoot = desk - h * 0.150;
    const bottle = p.prop(svg('0 0 80 90', `<path d="M30 4 H50 V28 C66 32 74 42 74 58 V78 C74 86 6 86 6 78 V58 C6 42 14 32 30 28 Z" fill="#c4e0ec" ${S}/><path d="M11 54 C28 48 52 60 69 54 V76 C69 82 11 82 11 76 Z" fill="#181424"/><path d="M27 2 H53 V12 H27 Z" fill="#c4e0ec" ${S}/><path d="M18 58 C18 48 22 42 28 40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`), bx, bs * 0.889, bs, bottleFoot);
    bottle.style.zIndex = '4';
    bottle.style.transformOrigin = '90% 96%';
    track(bottle, [[0, { r: 0 }], ...range(4, (one): Key => [tips - 420 + one * 100, { r: one % 2 ? 7 : -5 }, SOFT]), [tips, { r: 10 }, IN], [tips + 330, { r: 96 }, OUT], [tips + 440, { r: 86 }, IN], [tips + 540, { r: 92 }]]);
    // It runs down the letter and collects where the paper dips.
    const px = phone ? w * 0.560 : mid + unit * 0.120;
    const pf = desk - h * 0.030;
    const cs = unit * 0.660;
    const start = { x: bx + bs * 0.900, y: bottleFoot - bs * 0.100 };
    const box = { x: Math.min(start.x, px - 40) - 20, y: start.y - 20, w: Math.abs(px - start.x) + 60, h: pf - start.y + 30 };
    const [fromX, fromY, toX, toY] = [start.x - box.x, start.y - box.y, px - box.x, pf - box.y - h * 0.030];
    const stream = document.createElement('div');
    stream.style.cssText = `position:absolute;left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;z-index:5`;
    stream.innerHTML = `<svg viewBox="0 0 ${box.w.toFixed(1)} ${box.h.toFixed(1)}" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M${fromX.toFixed(1)} ${fromY.toFixed(1)} C${(fromX + (toX - fromX) * 0.350).toFixed(1)} ${(fromY - 4).toFixed(1)} ${(fromX + (toX - fromX) * 0.250).toFixed(1)} ${toY.toFixed(1)} ${toX.toFixed(1)} ${toY.toFixed(1)}" pathLength="100" fill="none" stroke="#181424" stroke-width="${(h * 0.036).toFixed(1)}" stroke-linecap="round" stroke-dasharray="100 200" stroke-dashoffset="100"/></svg>`;
    p.scene.append(stream);
    const flow = stream.querySelector('path')!;
    flow.animate([{ strokeDashoffset: 100, opacity: 0, offset: 0 }, { strokeDashoffset: 99, opacity: 1, offset: 0.020 }, { strokeDashoffset: 0, opacity: 1, offset: 0.550 }, { strokeDashoffset: 0, opacity: 1, offset: 0.700, easing: 'ease-in' }, { strokeDashoffset: -101, opacity: 1, offset: 0.990 }, { strokeDashoffset: -101, opacity: 0, offset: 1 }], { delay: runs - 100, duration: pools + 900 - runs, fill: 'both' });
    const POOL = (eyes: 'none' | 'shut' | 'open') => svg('0 0 200 60', `<path d="M14 36 C6 20 40 22 52 12 C70 0 96 12 112 8 C134 2 150 14 168 18 C196 24 198 42 176 46 C160 50 156 58 132 54 C110 50 96 60 74 56 C50 52 22 56 14 36 Z" fill="#181424"/><path d="M46 24 C60 16 74 16 86 18" fill="none" stroke="#5c5484" stroke-width="5" stroke-linecap="round"/>${eyes === 'none' ? '' : eyes === 'shut' ? '<path d="M80 34 q8 5 16 0 M108 34 q8 5 16 0" fill="none" stroke="#fcc43c" stroke-width="3.400" stroke-linecap="round"/>' : '<ellipse cx="88" cy="32" rx="8" ry="7" fill="#fcc43c"/><ellipse cx="116" cy="32" rx="8" ry="7" fill="#fcc43c"/><ellipse cx="88" cy="32" rx="2.200" ry="6" fill="#181424"/><ellipse cx="116" cy="32" rx="2.200" ry="6" fill="#181424"/>'}`);
    const [pw, ph] = [unit * 0.620, unit * 0.186];
    const [plain, winks, looks] = (['none', 'shut', 'open'] as const).map((eyes) => { const el = p.prop(POOL(eyes), px, pw, ph, pf + h * 0.010); el.style.zIndex = '6'; return el; });
    track(plain!, [[runs + 700, { s: 0, o: 1 }], [pools, { s: 0.620 }, OUT], [pools + 700, { s: 1 }], [stirs, { o: 1 }], [stirs + 1, { o: 0 }]]);
    track(winks!, [[stirs, { o: 0 }], [stirs + 1, { o: 1 }], [stirs + 260, { o: 1 }], [stirs + 261, { o: 0 }]]);
    track(looks!, [[stirs + 260, { o: 0 }], [stirs + 261, { o: 1, x: 0 }], ...range(4, (one): Key => [stirs + 340 + one * 90, { x: one % 2 ? 4 : -4 }]), [up, { x: 0, sx: 1, sy: 1 }, IN], [up + 160, { sx: 0.700, sy: 1.700, o: 1 }], [up + 161, { o: 0 }]]);
    const paint = 2;
    const coat = catCoat(paint);
    const TONGUE = `<path d="M23 27 C23 33 28 33 28 27 Z" fill="#f08ca0" stroke="${coat.line}" stroke-width="1.200"/>`;
    const make = (mood: 'calm' | 'happy', extra: string, front?: 'left') => { const el = p.prop(catSitSvg(paint, mood, 'up', front ? { front } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${extra}</svg>`), px, cs * 0.780, cs, pf + h * 0.012); el.style.zIndex = '7'; return el; };
    const [sits, licks, glad] = [make('calm', ''), make('happy', TONGUE + catHold(coat, '', [[1, [33, 31], [44, 40]]] as never), 'left'), make('happy', '')];
    track(sits, [[up + 150, { o: 0, sy: 0.260, sx: 1.350 }], [up + 151, { o: 1 }, OUT], [up + 420, { sy: 1.180, sx: 0.860 }, SOFT], [up + 600, { sy: 0.920, sx: 1.060 }, SOFT], [up + 760, { sy: 1, sx: 1 }], ...range(5, (one): Key => [up + 780 + one * 30, { x: one % 2 ? 4 : -4 }]), [washes - 40, { x: 0 }], [washes, { o: 1 }], [washes + 1, { o: 0 }]]);
    track(licks, [[washes, { o: 0 }], [washes + 1, { o: 1 }], ...range(9, (one): Key => [washes + 100 + one * 250, { r: one % 2 ? 3 : -3, sy: one % 2 ? 1 : 0.980 }, SOFT]), [purrs, { o: 1, r: 0, sy: 1 }], [purrs + 1, { o: 0 }]]);
    track(glad, [[purrs, { o: 0 }], [purrs + 1, { o: 1 }], ...range(12, (one): Key => [purrs + 60 + one * 170, { sy: one % 2 ? 1.018 : 0.990, sx: one % 2 ? 0.990 : 1.010 }, SOFT])]);
    // Where it shook itself there are drops, and where it walks there will be prints.
    for (const one of range(9, (index) => index)) {
      const angle = -0.200 - (one / 8) * 2.740;
      const drop = p.prop(svg('0 0 40 40', '<circle cx="20" cy="20" r="14" fill="#181424"/><circle cx="15" cy="15" r="4" fill="#5c5484"/>'), px, h * (0.026 + (one % 3) * 0.010), h * (0.026 + (one % 3) * 0.010), pf - cs * 0.480);
      drop.style.zIndex = '6';
      const reach = unit * (0.320 + (one % 3) * 0.080);
      track(drop, [[up + 800, { o: 0 }], [up + 801, { o: 1, s: 0.500 }, OUT], [up + 1100, { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * 0.700, s: 1 }, IN], [up + 1700, { x: Math.cos(angle) * reach * 1.400, y: cs * 0.420 - (one % 3) * h * 0.030 }], [up + 1701, { sy: 0.400, sx: 1.400 }]]);
    }
    const PRINT = svg('0 0 40 40', '<path d="M20 20 C12 20 8 28 11 33 C14 37 17 34 20 34 C23 34 26 37 29 33 C32 28 28 20 20 20 Z" fill="#181424"/><ellipse cx="8" cy="18" rx="4" ry="5.500" fill="#181424"/><ellipse cx="16" cy="10" rx="4" ry="5.500" fill="#181424"/><ellipse cx="25" cy="10" rx="4" ry="5.500" fill="#181424"/><ellipse cx="33" cy="18" rx="4" ry="5.500" fill="#181424"/>');
    // Signed.
    const signed = p.prop(PRINT, px + cs * (phone ? 0.420 : 0.620), unit * 0.090, unit * 0.090, pf + h * 0.006);
    signed.style.zIndex = '6';
    track(signed, [[washes - 260, { o: 0, s: 1.500 }], [washes - 200, { o: 1, s: 1 }]]);
    p.say('clank', tips + 330);
    p.say('splash', runs);
    p.say('bubble', runs + 500, pools, pools + 400);
    p.say('pop', up + 160);
    p.say('stamp', washes - 220);
    p.voice('smack', washes + 300, 1, 0.500);
    p.voice('smack', washes + 1300, 1.100, 0.500);
    p.voice('purr', purrs, 1, 0.700);
  }],
  show: { shapes: ['paw', 'heart', 'star'], colors: ['#2c2438', '#fcc43c', '#e8747c', '#5cb47c'] },
};
export default day;
