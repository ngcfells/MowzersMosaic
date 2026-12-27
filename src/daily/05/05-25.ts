/** Rescue Cat Day in Japan: a carrier is set down with its door open, and the tiles come to it, shy, one step at a time; a cat under a sofa puts out one paw, day after day a little more, and then its chin on a knee. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const wide = Math.min(width * 0.66, height * 0.5);
    const tall = wide * 0.78;
    const y = Math.min(bottom, b.view.height - 4) - tall / 2;
    const door = { x: b.mid.x, y: y + tall * 0.120 };
    const back = b.prop(svg('0 0 100 78', '<path d="M24 24 H76 V70 H24 Z" fill="#3c3444"/><path d="M26 58 H74 V69 H26 Z" fill="#f0a0b0"/><path d="M26 60 C36 55 44 63 54 58 C62 55 68 61 74 58" fill="none" stroke="#fff" stroke-width="1.800"/>'), b.mid.x, y, wide, tall);
    back.style.zIndex = '4';
    const front = b.prop(`<div style="position:absolute;inset:0">${svg('0 0 100 78', '<path d="M34 8 C34 -4 66 -4 66 8" fill="none" stroke="#2c5068" stroke-width="7" stroke-linecap="round"/><path d="M34 8 C34 -4 66 -4 66 8" fill="none" stroke="#e8eef4" stroke-width="3" stroke-linecap="round"/><path fill-rule="evenodd" d="M12 8 H88 C94 8 97 12 97 18 V68 C97 74 94 76 88 76 H12 C6 76 3 74 3 68 V18 C3 12 6 8 12 8 Z M30 22 C26 22 24 24 24 28 V64 C24 68 26 70 30 70 H70 C74 70 76 68 76 64 V28 C76 24 74 22 70 22 Z" fill="#6ab0d0" stroke="#2c5068" stroke-width="2.600" stroke-linejoin="round"/><path d="M4 40 H23 M77 40 H96" stroke="#2c5068" stroke-width="2.200"/><path d="M9 18 v12 M15 18 v12 M85 18 v12 M91 18 v12" stroke="#2c5068" stroke-width="2.600" stroke-linecap="round"/>')}</div><div class="door" style="position:absolute;left:24%;top:28%;width:52%;height:62%;transform-origin:0 50%">${svg('0 0 52 48', '<path d="M2 2 H50 V46 H2 Z" fill="none" stroke="#e8eef4" stroke-width="3.600" stroke-linejoin="round"/><path d="M11 2 V46 M20 2 V46 M29 2 V46 M38 2 V46 M2 24 H50" stroke="#e8eef4" stroke-width="2.200"/><path d="M2 2 H50 V46 H2 Z" fill="none" stroke="#5c7488" stroke-width="1"/>')}</div>`, b.mid.x, y, wide, tall);
    front.style.zIndex = '6';
    const [shut, lifts] = [4350, 4800];
    const comes: Key[] = [[150, { y: b.view.height * 0.7 }, OUT], [600, { y: 0 }], [lifts, { y: 0, r: 0 }, IN], [5500, { y: -b.view.height * 1.100, r: 3 }]];
    track(back, comes);
    track(front, comes);
    front.querySelector('.door')!.animate([{ transform: 'perspective(400px) rotateY(0deg)', offset: 0 }, { transform: 'perspective(400px) rotateY(-130deg)', offset: 0.120 }, { transform: 'perspective(400px) rotateY(-130deg)', offset: 0.920 }, { transform: 'perspective(400px) rotateY(0deg)', offset: 1 }], { delay: 700, duration: shut + 250 - 700, easing: 'linear', fill: 'both' });
    const furthest = Math.max(...b.tiles.map((tile) => Math.hypot(tile.x - door.x, tile.y - door.y)));
    for (const tile of b.tiles) {
      // A step, a look, a step back; and the nearest are the bravest.
      const far = Math.hypot(tile.x - door.x, tile.y - door.y) / furthest;
      const [x, up] = [door.x - tile.x, door.y - tile.y];
      const begins = 950 + far * 1250 + b.random() * 200;
      const small = Math.min(1, (wide * 0.3) / b.size);
      const step = (part: number, more: Key[1] = {}): Key[1] => ({ x: x * part, y: up * part, ...more });
      const [first, second] = [0.120 + b.random() * 0.080, 0.450 + b.random() * 0.120];
      tile.el.style.zIndex = '5';
      track(tile.el, [[begins, step(0, { r: 0 }), SOFT], [begins + 180, step(first, { r: 7 }), SOFT], [begins + 420, step(first, { r: -6 }), SOFT], [begins + 580, step(first * 0.500, { r: 0 }), SOFT], [begins + 840, step(first * 0.500), SOFT], [begins + 1080, step(second, { r: 6, s: (1 + small) / 2 }), SOFT], [begins + 1330, step(second, { r: -4 }), IN], [begins + 1640, step(1, { r: 0, s: small * 0.900 }), OUT], [begins + 1800, { s: small * 0.500, o: 0 }]]);
    }
    b.say('thud', 600);
    b.say('squeak', 800);
    b.say('tok', 1300, 1700, 2150, 2600, 3050);
    b.voice('kitten1', 1900, 0.900, 0.300);
    b.voice('kitten2', 3300, 1, 0.350);
    b.say('clank', shut + 240);
    b.voice('purr', shut + 300);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#f0e4d4, #e4d0bc)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const span = Math.min(w, h * 1.6);
    const wallFoot = p.floor - h * 0.24;
    // A window, to count the days by.
    const pane = h * 0.3;
    const windowX = phone ? w * 0.24 : mid - span * 0.36;
    const glass = p.prop('', windowX, pane, pane, wallFoot - h * 0.32);
    glass.style.overflow = 'hidden';
    glass.style.background = '#a4dcf4';
    const night = document.createElement('div');
    night.style.cssText = 'position:absolute;inset:0;background:#28305c';
    const wheel = document.createElement('div');
    wheel.style.cssText = 'position:absolute;left:-20%;top:15%;width:140%;height:140%';
    wheel.innerHTML = svg('0 0 100 100', '<circle cx="50" cy="12" r="10" fill="#ffe07a"/><path d="M50 78 A10 10 0 1 0 60 92 A12 12 0 0 1 50 78 Z" fill="#fff6d0"/>');
    glass.append(night, wheel);
    p.prop(svg('0 0 100 100', '<path d="M3 3 H97 V97 H3 Z M50 3 V97 M3 50 H97" fill="none" stroke="#fffaf0" stroke-width="6"/><path d="M0 0 H100 V100 H0 Z" fill="none" stroke="#a88c6c" stroke-width="1.800"/>'), windowX, pane * 1.040, pane * 1.040, wallFoot - h * 0.32 + pane * 0.020);
    p.prop('', mid, w, h * 0.25).style.background = 'repeating-linear-gradient(90deg, #00000012 0 2px, transparent 2px 70px), linear-gradient(#c89c70, #b0845a)';
    p.prop('', mid, w, h * 0.022, wallFoot + h * 0.012).style.background = '#fffaf0';
    p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="20" rx="98" ry="18" fill="#8cb4a4" stroke="#4c7464" stroke-width="1.500"/><ellipse cx="100" cy="20" rx="84" ry="13" fill="none" stroke="#e4f0e8" stroke-width="1.600"/></svg>', mid, span * 0.92, h * 0.15, p.floor - h * 0.020);
    const sofaWide = Math.min(span * 0.62, h * 0.85);
    const sofaX = phone ? w * 0.36 : mid - span * 0.08;
    const sofaFoot = p.floor - h * 0.12;
    const sofaTall = sofaWide * 0.500;
    // Under it, in the dark: two eyes at first, and what comes out comes out in front.
    p.prop('', sofaX, sofaWide * 0.92, sofaTall * 0.24, sofaFoot).style.background = 'linear-gradient(#1c1420, #3c2c34)';
    const holeY = sofaFoot - sofaTall * 0.100;
    const eyes = p.prop(svg('0 0 40 16', '<ellipse cx="10" cy="8" rx="6" ry="6.500" fill="#d8e85c"/><ellipse cx="30" cy="8" rx="6" ry="6.500" fill="#d8e85c"/><ellipse cx="10" cy="8" rx="2.600" ry="5" fill="#17120f"/><ellipse cx="30" cy="8" rx="2.600" ry="5" fill="#17120f"/>'), sofaX - sofaWide * 0.24, sofaTall * 0.32, sofaTall * 0.128, holeY + sofaTall * 0.040);
    const days = [900, 2300, 3700, 5100];
    const blink = (at: number): Key[] => [[at, { sy: 1 }], [at + 80, { sy: 0.100 }], [at + 170, { sy: 1 }]];
    track(eyes, [[300, { o: 0 }], [500, { o: 1 }], ...blink(1300), ...blink(2700), ...blink(4100), [5100, { o: 1 }], [5200, { o: 0 }]]);
    const coat = catCoat(1);
    const armLong = sofaWide * 0.42;
    const armThick = sofaTall * 0.160;
    const holder = p.prop('', sofaX - sofaWide * 0.24 + armLong / 2, armLong, armThick * 1.600, sofaFoot + armThick * 0.650);
    holder.style.clipPath = 'inset(-10px -400px -10px 0)';
    const limb = document.createElement('div');
    limb.style.cssText = 'position:absolute;inset:0';
    limb.innerHTML = svg('0 0 100 26', `<path d="M-60 6 H88 C102 6 102 24 88 24 H-60 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.400"/><path d="M90 11 H97 M90 18 H97" stroke="${coat.line}" stroke-width="1.900" stroke-linecap="round"/>`);
    holder.append(limb);
    const out = [0.780, 0.500, 0.200];
    const pawKeys: Key[] = [[days[0]! - 100, { x: -armLong * 1.050 }, SOFT]];
    for (const [index, part] of out.entries()) pawKeys.push([days[index]! + 350, { x: -armLong * part }, SOFT], [days[index]! + 550, { x: -armLong * (part - 0.050) }, SOFT], [days[index]! + 850, { x: -armLong * part }, SOFT]);
    track(limb, [...pawKeys, [days[3]!, {}, IN], [days[3]! + 300, { x: -armLong * 1.050 }]]);
    p.prop(svg('0 0 200 100', '<path d="M22 88 v10 M178 88 v10" stroke="#5c3c24" stroke-width="8" stroke-linecap="round"/><path d="M22 60 V26 C22 8 34 4 48 4 H152 C166 4 178 8 178 26 V60 Z" fill="#d87c6c" stroke="#5c2820" stroke-width="3" stroke-linejoin="round"/><path d="M100 6 V56" stroke="#5c2820" stroke-width="2.200"/><path d="M16 54 H184 V84 H16 Z" fill="#e89484" stroke="#5c2820" stroke-width="3" stroke-linejoin="round"/><path d="M100 54 V72 M22 72 H178" stroke="#5c2820" stroke-width="2.200"/><path d="M4 44 C4 34 26 34 28 46 V86 H6 Z M196 44 C196 34 174 34 172 46 V86 H194 Z" fill="#d87c6c" stroke="#5c2820" stroke-width="3" stroke-linejoin="round"/>'), sofaX, sofaWide, sofaTall, sofaFoot - sofaTall * 0.060);
    // Somebody sits on the floor and reads. Every day, a book, and no looking.
    const human = h * 0.56;
    const humanX = Math.min(w - human * 0.36, sofaX + sofaWide * 0.5 + human * 0.38);
    const kneeX = humanX - human * 0.300;
    p.prop(svg('0 0 120 120', '<path d="M64 60 C60 40 70 28 84 28 C100 28 108 40 108 62 L110 108 H66 Z" fill="#6a9c8c" stroke="#24443c" stroke-width="2.600" stroke-linejoin="round"/><path d="M104 112 H60 C40 112 32 96 30 78 C28 66 40 62 46 72 L56 88 H100 Z" fill="#4c6494" stroke="#1c2c4c" stroke-width="2.600" stroke-linejoin="round"/><path d="M32 78 C26 94 20 102 10 108 C4 112 8 117 14 117 H40 C46 112 46 96 44 86" fill="#4c6494" stroke="#1c2c4c" stroke-width="2.600" stroke-linejoin="round"/><path d="M12 108 C2 108 -2 116 4 118 H30 V111 Z" fill="#f4e4c8" stroke="#6a543c" stroke-width="2.200" stroke-linejoin="round"/><circle cx="82" cy="17" r="13.500" fill="#e8b890" stroke="#5c3820" stroke-width="2.400"/><path d="M70 14 C68 0 84 -4 92 2 C104 4 102 26 93 32 C96 22 92 14 86 11 C80 13 74 14 70 14 Z" fill="#4c3024" stroke="#2c1810" stroke-width="2" stroke-linejoin="round"/><path d="M71.500 20 q3 2 5.500 0" fill="none" stroke="#5c3820" stroke-width="1.900" stroke-linecap="round"/><path d="M72 26 q4 3 7 0" fill="none" stroke="#5c3820" stroke-width="1.700" stroke-linecap="round"/><path d="M50 40 L66 48 L64 66 L48 58 Z" fill="#f0c868" stroke="#6a4c10" stroke-width="2.200" stroke-linejoin="round"/><path d="M92 46 C94 62 82 66 64 60" fill="none" stroke="#24443c" stroke-width="13" stroke-linecap="round"/><path d="M92 46 C94 62 82 66 66 60.500" fill="none" stroke="#7cb0a0" stroke-width="8.500" stroke-linecap="round"/><circle cx="62" cy="59" r="5" fill="#e8b890" stroke="#5c3820" stroke-width="2"/>'), humanX, human, human, p.floor - h * 0.020);
    // The fourth day all of it is out, and it sits down as if it had always sat there. Then the chin.
    const tall = human * 0.62;
    const comesOut = days[3]! + 200;
    const chin = 7300;
    const catFoot = p.floor - h * 0.028;
    const catX = kneeX - tall * 0.42;
    const sits = p.prop(catSitSvg(1, 'calm'), catX, tall * 0.78, tall, catFoot);
    track(sits, [[comesOut, { x: sofaX - sofaWide * 0.24 - catX, y: sofaFoot - catFoot, s: 0.500, sy: 0.500, o: 0 }], [comesOut + 100, { o: 1 }, SOFT], [comesOut + 700, { x: (sofaX - sofaWide * 0.24 - catX) * 0.500, y: 0, s: 0.900, sy: 0.800 }, SOFT], [comesOut + 1000, { sy: 1, s: 1 }, SOFT], [comesOut + 1500, { x: 0 }], [chin - 300, { r: 0 }, SOFT], [chin, { r: 16 }], [chin + 1, { o: 0 }]]);
    const rests = p.prop(`<svg viewBox="0 0 50 64" aria-hidden="true">${catSitSvg(1, 'happy').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`, catX, tall * 0.78, tall, catFoot);
    track(rests, [[chin, { o: 0, r: 16 }], [chin + 1, { o: 1 }, SOFT], [chin + 500, { r: 24, x: tall * 0.040 }, SOFT], ...range(3, (one): Key => [chin + 1100 + one * 600, { sy: one % 2 ? 1 : 1.025 }, SOFT])]);
    const heart = p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff7a90" stroke="#8a2c44" stroke-width="1.800"/>'), kneeX - human * 0.020, h * 0.080, h * 0.075, p.floor - human * 0.620);
    track(heart, [[chin + 700, { s: 0, o: 0 }], [chin + 710, { o: 1 }, OUT], [chin + 1000, { s: 1.200 }, SOFT], [chin + 1200, { s: 1 }, SOFT], [9900, { y: -h * 0.120, o: 0.300 }]]);
    // One day after the other goes by outside; dark is short in a story.
    const turns: Key[] = [[500, { r: -20 }, SOFT]];
    const dark: Key[] = [[500, { o: 0 }]];
    for (const [index, at] of days.slice(1).entries()) { turns.push([at - 500, { r: index * 360 + 20 }, SOFT], [at + 100, { r: (index + 1) * 360 - 20 }, SOFT]); dark.push([at - 450, { o: 0 }, SOFT], [at - 250, { o: 1 }, SOFT], [at - 100, { o: 1 }, SOFT], [at + 100, { o: 0 }]); }
    track(wheel, [...turns, [9900, { r: 1090 }]]);
    track(night, dark);
    const dim = p.prop('', mid, w * 1.020, h * 1.500, p.floor + 2);
    dim.style.background = '#1c2048';
    track(dim, dark.map(([at, { o }, easing]): Key => [at, { o: o! * 0.450 }, easing]));
    p.say('tok', ...days.slice(1).map((at) => at - 200));
    p.voice('kitten1', days[1]! + 400, 0.800, 0.250);
    p.voice('trill1', comesOut + 700, 0.900, 0.350);
    p.voice('purr', chin + 200, 0.800, 0.700);
  }],
  show: { shapes: ['heart', 'paw', 'dot'], colors: ['#ff7a90', '#6ab0d0', '#f0a0b0', '#ffe07a'] },
};
export default day;
