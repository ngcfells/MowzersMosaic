/** Haunted Refrigerator Night: the door creaks, a cold light falls, and something fuzzy at the back pulls the tiles in; a brave cat goes in the fridge with a candle and comes out with a new friend, who is cheese. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#28343c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [comes, creaks, wakes, pulls, shuts, ends] = [80, 750, 1900, 2400, 4450, 4850];
    const inside = b.prop('', b.mid.x, b.mid.y, width * 1.060, height * 1.040, true);
    inside.style.cssText += `;background:linear-gradient(#e4f8fc, #b4dcec);border:5px solid ${L};border-radius:12px;box-sizing:border-box;z-index:1`;
    const shelves = b.prop(range(4, (one) => `<div style="position:absolute;left:0;right:0;top:${(one + 1) * 20}%;height:5px;background:#94bccc"></div>`).join(''), b.mid.x, b.mid.y, width * 1.030, height, true);
    shelves.style.zIndex = '2';
    const door = b.prop(`<div style="position:absolute;inset:0;background:linear-gradient(100deg, #f4f0dc, #d4d4c4);border:5px solid ${L};border-radius:12px;box-sizing:border-box"></div><div style="position:absolute;right:7%;top:36%;width:5%;height:20%;background:#a4b0b4;border:3px solid ${L};border-radius:6px;box-sizing:border-box"></div><div style="position:absolute;left:0;right:0;top:27%;height:4px;background:${L}"></div><svg viewBox="0 0 60 60" style="position:absolute;left:22%;top:38%;width:36%" aria-hidden="true"><path d="M8 6 H52 V50 H8 Z" fill="#fcec94" ${S}/><path d="M16 18 H44 M16 27 H44 M16 36 H34" stroke="#8c8454" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="7" r="5" fill="#e8545c" ${S}/></svg>`, b.mid.x, b.mid.y, width * 1.060, height * 1.040);
    door.style.zIndex = '8';
    door.style.transformOrigin = '0 50%';
    const low = b.view.height * 1.050;
    // Three goes, and a noise at each. One could oil it, but then nobody would hear who gets up at night.
    track(door, [[comes, { y: low, sx: 1 }, OUT], [comes + 480, { y: 0 }], [creaks, { sx: 1 }, SOFT], [creaks + 200, { sx: 0.860 }], [creaks + 380, { sx: 0.860 }, SOFT], [creaks + 580, { sx: 0.560 }], [creaks + 720, { sx: 0.560 }, SOFT], [creaks + 1050, { sx: 0.060 }], [shuts, { sx: 0.060 }, IN], [shuts + 250, { sx: 1 }], [shuts + 300, { sx: 0.970 }], [shuts + 350, { sx: 1 }], [ends, { y: 0 }, IN], [ends + 600, { y: low }]]);
    for (const el of [inside, shelves]) track(el, [[comes, { y: low, o: 1 }, OUT], [comes + 480, { y: 0 }], [ends, { y: 0 }, IN], [ends + 600, { y: low }]]);
    const size = Math.min(width * 0.660, 230);
    const spikes = range(22, (one) => { const a = (one / 22) * Math.PI * 2; const c = ((one + 0.500) / 22) * Math.PI * 2; return `${one ? 'L' : 'M'}${(100 + Math.cos(a) * 74).toFixed(1)} ${(100 + Math.sin(a) * 68).toFixed(1)} L${(100 + Math.cos(c) * 95).toFixed(1)} ${(100 + Math.sin(c) * 88).toFixed(1)}`; }).join(' ');
    const fuzz = b.prop(svg('0 0 200 200', `<path d="${spikes} Z" fill="#8cbc64" ${S}/><circle cx="56" cy="140" r="8" fill="#b4dc84"/><circle cx="146" cy="136" r="10" fill="#b4dc84"/><circle cx="140" cy="50" r="7" fill="#b4dc84"/><g class="eyes"><circle cx="74" cy="76" r="17" fill="#fff" ${S}/><circle cx="126" cy="76" r="13" fill="#fff" ${S}/><circle cx="76" cy="78" r="7" fill="${L}"/><circle cx="125" cy="78" r="6" fill="${L}"/></g><g class="jaw"><ellipse cx="100" cy="122" rx="38" ry="26" fill="#3c2c44" ${S}/><path d="M76 104 l7 12 l8 -14 M109 102 l8 14 l7 -12" fill="#fff" ${S}/></g>`), b.mid.x, b.mid.y, size);
    fuzz.style.zIndex = '5';
    fuzz.querySelector<SVGElement>('.eyes')!.style.transformOrigin = '100px 76px';
    fuzz.querySelector('.eyes')!.animate([{ transform: 'scaleY(0.060)' }, { transform: 'scaleY(1)' }], { delay: wakes + 180, duration: 160, fill: 'both' });
    fuzz.querySelector<SVGElement>('.jaw')!.style.transformOrigin = '100px 122px';
    fuzz.querySelector('.jaw')!.animate([{ transform: 'scaleY(0.100)', offset: 0 }, { transform: 'scaleY(1.100)', offset: 0.080 }, { transform: 'scaleY(1)', offset: 0.900 }, { transform: 'scaleY(0.100)', offset: 1 }], { delay: pulls - 100, duration: 1850, fill: 'both' });
    track(fuzz, [[wakes - 100, { s: 0, o: 1 }, OUT], [wakes + 150, { s: 0.700 }, SOFT], [pulls - 100, { s: 0.720 }, OUT], [pulls + 100, { s: 0.950 }], ...range(7, (one): Key => [pulls + 250 + one * 210, { s: one % 2 ? 0.960 : 1.040, r: one % 2 ? 3 : -3 }, SOFT]), [pulls + 1780, { s: 1.180, r: 0 }, SOFT], [pulls + 1950, { s: 1.050 }], [shuts + 255, { o: 1 }], [shuts + 256, { o: 0 }]]);
    const mouth = { x: b.mid.x, y: b.mid.y + size * 0.110 };
    const most = Math.hypot(width / 2, height / 2);
    for (const tile of b.tiles) {
      const own = b.random();
      const far = Math.hypot(tile.dx, tile.dy) / most;
      const at = pulls + far * 1000 + own * 120;
      const [x, y] = [mouth.x - tile.x, mouth.y - tile.y];
      track(tile.el, [[wakes + 60, { x: 0, y: 0, r: 0 }], [wakes + 130, { r: own > 0.500 ? 4 : -4 }], [wakes + 200, { r: 0 }], [Math.max(wakes + 201, at - 250), { x: 0, y: 0 }, SOFT], [at, { x: -x * 0.040, y: -y * 0.040 }, IN], [at + 330, { x: x * 0.600 - y * 0.120, y: y * 0.600 + x * 0.120, r: 90 * (own > 0.500 ? 1 : -1), s: 0.700 }, 'linear'], [at + 520, { x, y, s: 0.150, r: 200 }], [at + 521, { o: 0 }]]);
      tile.el.style.zIndex = '6';
    }
    b.say('squeak', creaks + 50, creaks + 420, creaks + 760);
    b.say('hum', creaks + 700);
    b.say('spook', wakes);
    b.say('whoosh', pulls + 100, pulls + 700);
    b.say('chomp', pulls + 1750);
    b.say('stomp', shuts + 250);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#2c3454, #4c4c6c 80%)');
    p.prop('', mid, w * 1.020, h * 0.180).style.cssText += `;background:repeating-conic-gradient(#5c6484 0 25%, #7c84a4 0 50%) 0 0/${(h * 0.120).toFixed(0)}px ${(h * 0.120).toFixed(0)}px;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const pane = p.prop(svg('0 0 100 100', `<path d="M4 4 H96 V96 H4 Z" fill="#5c74b4" ${S}/><circle cx="66" cy="34" r="15" fill="#fcf0c4"/><path d="M50 4 V96 M4 50 H96" ${S}/>`), phone ? w * 0.200 : mid - h * 0.700, h * 0.240, h * 0.240, p.floor - h * 0.620);
    pane.style.zIndex = '1';
    const [creeps, opens, enters, closes, rattles, bangs, out, friends] = [300, 2100, 2800, 3600, 3950, 5700, 6300, 7600];
    const ground = p.floor - h * 0.070;
    const fh = h * (phone ? 0.680 : 0.780);
    const fw = fh * 0.520;
    const fx = phone ? w * 0.700 : mid + h * 0.360;
    const box = p.prop(`<div style="position:absolute;inset:0;background:linear-gradient(#e4f8fc, #a4d4e8);border:4px solid ${L};border-radius:12px;box-sizing:border-box"></div>${[24, 48].map((y) => `<div style="position:absolute;left:3%;right:3%;top:${y}%;height:4px;background:#7ca4b4"></div>`).join('')}<svg viewBox="0 0 104 200" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M14 46 V28 C14 22 20 22 20 16 H28 C28 22 34 22 34 28 V46 Z" fill="#fff" stroke="${L}" stroke-width="2"/><path d="M48 46 V26 H66 V46 Z" fill="#e8645c" stroke="${L}" stroke-width="2"/><path d="M46 22 H68 V27 H46 Z" fill="#fff" stroke="${L}" stroke-width="2"/><path d="M74 46 C74 36 94 36 94 46 Z" fill="#8cbc64" stroke="${L}" stroke-width="2"/><path d="M12 94 H48 L44 78 H16 Z" fill="#fcc83c" stroke="${L}" stroke-width="2"/><circle cx="66" cy="84" r="9" fill="#a4c454" stroke="${L}" stroke-width="2"/><circle cx="84" cy="86" r="7" fill="#e8945c" stroke="${L}" stroke-width="2"/></svg>`, fx, fw, fh, ground);
    box.style.zIndex = '3';
    const legs = p.prop('', fx, fw * 0.900, h * 0.030, ground + h * 0.020);
    legs.style.cssText += `;background:${L};z-index:2`;
    const shine = p.prop('<svg viewBox="0 0 200 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M150 0 H200 V100 H0 Z" fill="#d4f4fc" opacity="0.450"/></svg>', fx - fw * 0.750, fw * 1.600, fh * 1.060, ground + h * 0.050);
    shine.style.zIndex = '2';
    const slab = p.prop(`<div style="position:absolute;inset:0;background:linear-gradient(100deg, #f4f0dc, #d0d4cc);border:4px solid ${L};border-radius:12px;box-sizing:border-box"></div><div style="position:absolute;left:8%;top:36%;width:7%;height:18%;background:#a4b0b4;border:3px solid ${L};border-radius:6px;box-sizing:border-box"></div><div style="position:absolute;left:0;right:0;top:27%;height:4px;background:${L}"></div><svg viewBox="0 0 60 60" style="position:absolute;left:36%;top:36%;width:40%" aria-hidden="true"><path d="M6 8 L50 4 L54 48 L10 52 Z" fill="#fff" ${S}/><path d="M18 40 C14 26 28 18 38 24 C46 30 44 42 34 44 Z M24 20 l-4 -8 l9 5 M38 18 l5 -7 l2 10" fill="#f0a45c" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/><circle cx="29" cy="7" r="4.500" fill="#4c9cc8" ${S}/></svg>`, fx, fw, fh, ground);
    slab.style.zIndex = '6';
    slab.style.transformOrigin = '100% 50%';
    const ajar: Key[] = [[opens, { sx: 1 }, SOFT], [opens + 180, { sx: 0.800 }], [opens + 300, { sx: 0.800 }, SOFT], [opens + 550, { sx: 0.080 }], [closes, { sx: 0.080 }, IN], [closes + 250, { sx: 1 }], [bangs, { sx: 1 }, OUT], [bangs + 220, { sx: 0.080 }], [bangs + 320, { sx: 0.140 }, SOFT], [bangs + 450, { sx: 0.100 }]];
    track(slab, ajar);
    track(shine, [[opens + 100, { o: 0 }], [opens + 550, { o: 1 }], [closes, { o: 1 }], [closes + 200, { o: 0 }], [bangs, { o: 0 }], [bangs + 220, { o: 1 }]]);
    // What goes on in there is not for the faint of heart, or for the dates on the lids.
    const shake: Key[] = [];
    for (const one of range(12, (index) => index)) shake.push([rattles + 100 + one * 130, { x: one % 2 ? h * 0.007 : -h * 0.007 }]);
    shake.push([bangs - 60, { x: 0 }]);
    track(box, shake);
    for (const [one, word] of ['!', '?', '!'].entries()) { const mark = p.prop(svg('0 0 60 60', `<path d="M30 3 L37 16 L52 10 L48 25 L58 34 L44 39 L46 54 L32 46 L20 57 L18 42 L3 40 L13 29 L5 15 L21 17 Z" fill="${['#fcdc5c', '#a4d8ec', '#f0947c'][one]!}" ${S}/><text x="30" y="42" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="30" fill="${L}">${word}</text>`), fx + fw * [-0.700, 0.300, -0.560][one]!, h * 0.150, h * 0.150, ground - fh * [0.700, 1.000, 0.350][one]!); mark.style.zIndex = '7'; const at = rattles + 200 + one * 480; track(mark, [[at, { s: 0, o: 1 }, OUT], [at + 120, { s: 1.200 }, SOFT], [at + 230, { s: 1 }], [at + 520, { s: 1 }, IN], [at + 640, { s: 0 }]]); }
    const tall = h * 0.340;
    const paint = MOWZER;
    const paw = [48, 38] as const;
    const CANDLE = `<path d="M-9 4 C-9 9 9 9 9 4 L7 2 H-7 Z" fill="#dcac3c" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/><path d="M-3.500 3 V-13 C-2 -15 2 -15 3.500 -13 V3 Z" fill="#fff8e4" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path class="flame" d="M0 -14 C-5 -19 -1 -23 0 -27 C2 -23 5 -19 0 -14 Z" fill="#fcb43c" stroke="#e8742c" stroke-width="1.300" style="transform-origin:0px -14px"/>`;
    const NIGHTCAP = `<path d="M13 10 C16 -4 32 -8 44 4 C46 8 45 13 43 16 C42 10 39 7 36 8 L37 10 Z" fill="#5c8cd0" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><circle cx="43" cy="18" r="3.500" fill="#fff" stroke="${L}" stroke-width="1.500"/><path d="M12 10 C20 6 30 6 38 10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    const cx = phone ? w * 0.170 : mid - h * 0.500;
    const hero = (mood: 'calm' | 'happy' | 'scared', holds: boolean) => { const el = p.prop(catSitSvg(paint, mood, mood === 'scared' ? 'flat' : 'up', holds ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${NIGHTCAP}${holds ? catHold(catCoat(paint), `<g transform="translate(${paw[0]} ${paw[1]})">${CANDLE}</g>`, [[1, paw]] as never) : ''}</svg>`), cx, tall * 0.780, tall, ground + h * 0.030); return el; };
    const [goes, back] = [hero('calm', true), hero('happy', true)];
    for (const flame of [...goes.querySelectorAll('.flame'), ...back.querySelectorAll('.flame')]) flame.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(0.850, 1.150) skewX(6deg)' }, { transform: 'scale(1, 0.950) skewX(-5deg)' }], { duration: 700, iterations: 14, direction: 'alternate' });
    const beforeX = fx - fw * 0.950 - cx;
    goes.style.zIndex = '7';
    back.style.zIndex = '7';
    track(goes, [...range(7, (one): Key => [creeps + one * 230, { x: (beforeX * one) / 6, y: one % 2 ? -h * 0.020 : 0, r: one % 2 ? 3 : -2, o: 1 }, SOFT]), [opens, { x: beforeX, r: 0 }], [opens + 560, { x: beforeX }, OUT], [opens + 640, { x: beforeX - h * 0.020, sy: 0.940 }, SOFT], [enters, { sy: 1 }, SOFT], [enters + 300, { x: (beforeX + fx - cx) / 2, y: -h * 0.060 }, IN], [enters + 600, { x: fx - cx, y: -h * 0.030, s: 0.800 }], [closes + 249, { o: 1 }], [closes + 250, { o: 0 }]]);
    const restX = phone ? w * 0.250 - cx : fx - fw * 1.500 - cx;
    track(back, [[bangs, { o: 0, x: fx - cx, y: -h * 0.030, s: 0.800 }], [bangs + 60, { o: 1 }], [out, { x: fx - cx }, OUT], [out + 260, { x: (fx - cx) * 0.600 + restX * 0.400, y: -h * 0.090, s: 0.920 }, IN], [out + 520, { x: restX, y: 0, s: 1 }], [out + 600, { sy: 0.920 }, SOFT], [out + 740, { sy: 1 }], ...range(4, (one): Key => [friends + 200 + one * 450, { r: one % 2 ? 4 : -4 }, SOFT])]);
    // It had been alone at the back since the spring. It has grown a coat; it was cold.
    const FUR = range(9, (one) => `<path d="M${24 + one * 12} ${46 - one * 1.500} l3 -9 l4 8 l4 -8 l2 8 Z" fill="#8cbc64" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/>`).join('');
    const cheese = p.prop(svg('0 0 150 140', `<path d="M56 112 L52 134 H42 M100 112 L104 134 H114" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path class="arm" d="M22 82 C10 78 6 66 8 56" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round" style="transform-origin:22px 82px"/><path d="M134 80 C144 84 146 94 142 102" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M18 62 L128 30 C134 36 137 48 136 60 V112 H20 C17 96 17 78 18 62 Z" fill="#fcc83c" ${S}/><path d="M18 62 L136 60" ${S}/><path d="M18 62 L128 30 C134 36 137 48 136 60 Z" fill="#fce48c" ${S}/><circle cx="36" cy="100" r="7" fill="#dc9c1c" ${S}/><circle cx="122" cy="76" r="8" fill="#dc9c1c" ${S}/><circle cx="118" cy="104" r="5" fill="#dc9c1c" ${S}/>${FUR}<circle cx="64" cy="78" r="9" fill="#fff" ${S}/><circle cx="94" cy="78" r="9" fill="#fff" ${S}/><circle cx="62" cy="79" r="4" fill="${L}"/><circle cx="92" cy="79" r="4" fill="${L}"/><path d="M68 94 q11 10 22 0" fill="none" ${S}/><ellipse cx="52" cy="92" rx="6" ry="3.500" fill="#f4946c"/><ellipse cx="106" cy="92" rx="6" ry="3.500" fill="#f4946c"/>`), fx, h * 0.270, h * 0.252, ground + h * 0.020);
    cheese.style.zIndex = '7';
    const cheeseX = phone ? w * 0.620 - fx : -fw * 0.720;
    track(cheese, [[bangs + 200, { o: 0, y: -h * 0.040, s: 0.700 }], [bangs + 260, { o: 1 }], [out + 500, { x: 0, y: -h * 0.040 }, SOFT], [out + 640, { sy: 0.900 }, OUT], [out + 850, { x: cheeseX * 0.600, y: -h * 0.120, s: 0.900, sy: 1.050 }, IN], [out + 1080, { x: cheeseX, y: 0, s: 1 }], [out + 1160, { sy: 0.880 }, SOFT], [out + 1300, { sy: 1 }], ...range(4, (one): Key => [friends + 200 + one * 450, { r: one % 2 ? -5 : 5 }, SOFT])]);
    cheese.querySelector('.arm')!.animate([{ transform: 'rotate(-14deg)' }, { transform: 'rotate(26deg)' }], { delay: friends, duration: 280, iterations: 8, direction: 'alternate' });
    const heart = p.prop(svg('0 0 40 40', `<path d="M20 36 C2 24 2 6 12 5 C17 5 19 9 20 12 C21 9 23 5 28 5 C38 6 38 24 20 36 Z" fill="#f0747c" ${S}/>`), cx + restX + (fx + cheeseX - cx - restX) * 0.550, h * 0.090, h * 0.090, ground - h * 0.330);
    heart.style.zIndex = '7';
    track(heart, [[friends + 400, { s: 0 }, OUT], [friends + 620, { s: 1.250 }, SOFT], [friends + 800, { s: 1 }, SOFT], [friends + 1500, { y: -h * 0.030 }, SOFT], [friends + 2200, { y: 0 }]]);
    p.say('scuttle', creeps + 200, creeps + 900);
    p.say('squeak', opens + 60, opens + 380);
    p.say('stomp', closes + 250);
    p.say('rattle', rattles + 100, rattles + 800);
    p.say('spook', rattles + 500);
    p.say('zap', bangs);
    p.say('hop', out + 250, out + 850);
    p.say('jingle', friends + 450);
    p.voice('meow4', rattles + 1000, 1, 0.400);
    p.voice('trill2', friends + 100, 1, 0.500);
  }],
  show: { shapes: ['star', 'heart', 'spark'], colors: ['#fcc83c', '#8cbc64', '#a4d8ec', '#fcb43c'] },
};
export default day;
