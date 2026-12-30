/** Eat an Extra Dessert Day: a cloche goes over the tiles, is lifted, and they are pudding, with a spoon already in it; a trolley comes by again and again, and each time the cat's buttons go further. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c2414';
const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const [covers, lifts, eats] = [150, 1500, 2300];
    for (const tile of b.tiles) track(tile.el, [[covers + 750, { o: 1 }], [covers + 751, { o: 0 }]]);
    const wide = Math.min(width * 1.120, b.view.width);
    // Exactly as high as the board was; the kitchen has pride.
    const tall = height * 0.720;
    const plate = b.prop(`<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="20" rx="98" ry="18" fill="#fff" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><ellipse cx="100" cy="17" rx="74" ry="11" fill="#e4ecf4"/></svg>`, b.mid.x, bottom - height * 0.080, wide, height * 0.160);
    plate.style.zIndex = '3';
    track(plate, [[covers + 750, { o: 0 }], [covers + 751, { o: 1 }], [5050, { y: 0 }, IN], [5500, { y: b.view.height * 0.600 }]]);
    const pudding = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M46 14 C60 4 140 4 154 14 L186 176 C180 200 20 200 14 176 Z" fill="#ffdc7c" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M46 14 C60 4 140 4 154 14 L164 62 C158 84 150 62 142 66 C134 72 136 104 126 102 C116 100 120 66 108 68 C98 70 98 88 88 86 C78 84 82 62 70 64 C60 66 60 90 50 86 C42 84 42 70 36 62 Z" fill="#a8501c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M62 24 C80 18 100 18 116 20" fill="none" stroke="#e8985c" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, bottom - height * 0.080 - tall / 2, width * 0.860, tall);
    pudding.style.zIndex = '4';
    pudding.style.transformOrigin = '50% 100%';
    const bites = 4;
    const each = 620;
    track(pudding, [[covers + 750, { o: 0 }], [covers + 751, { o: 1 }], [lifts, { sx: 1, sy: 1 }], ...range(6, (one): Key => [lifts + 180 + one * 100, { sx: one % 2 ? 0.980 + one * 0.003 : 1.050 - one * 0.006, sy: one % 2 ? 1.030 - one * 0.004 : 0.960 + one * 0.005 }, SOFT]), ...range(bites, (bite): Key[] => { const at = eats + bite * each; const left = 1 - (bite + 1) / bites; return [[at + 120, {}, OUT], [at + 200, { sy: Math.max(0.010, left - 0.040) }, SOFT], [at + 330, { sy: Math.max(0.010, left + 0.030), sx: 1.030 }, SOFT], [at + 440, { sy: Math.max(0.010, left), sx: 1 }]]; }).flat(), [eats + bites * each, { o: 0 }]]);
    const size = Math.min(width * 0.640, 260);
    const spoon = b.prop(svg('0 0 100 200', `<path d="M50 96 C46 130 46 160 44 190 C44 200 56 200 56 190 C54 160 54 130 50 96 Z" fill="#c4ccd8" stroke="${L}" stroke-width="3" transform="rotate(180 50 96)"/><path d="M50 92 C72 92 80 116 76 138 C72 160 28 160 24 138 C20 116 28 92 50 92 Z" fill="#dce4ec" stroke="${L}" stroke-width="3"/><path class="full" d="M26 130 C24 108 38 98 50 100 C64 98 78 110 74 130 C70 140 30 140 26 130 Z" fill="#ffdc7c" stroke="${L}" stroke-width="2.600"/>`), b.mid.x + width * 0.180, bottom - height * 0.080 - tall, size * 0.500, size);
    spoon.style.zIndex = '5';
    // It was in it before the lid was off. Nobody will say whose it is.
    const rest = { x: 0, y: -size * 0.020, r: 16 };
    const eater = held(b, spoon, 5, [0.5, 0.08], 180, [[covers + 750, { ...rest, o: 0 }], [covers + 751, { o: 1 }], [eats - 150, { ...rest }, SOFT], ...range(bites, (bite): Key[] => { const at = eats + bite * each; const depth = (bite / bites) * tall; return [[at + 100, { x: -width * 0.140, y: depth - size * 0.060, r: 30 }, OUT], [at + 330, { x: width * 0.160, y: depth - size * 0.420, r: -10 }, SOFT], [at + 480, { x: width * 0.300, y: depth - size * 0.500, r: -30 }]]; }).flat(), [eats + bites * each + 100, {}, IN], [5400, { x: b.view.width * 0.600 + size, y: -height * 0.500, r: 60 }]]);
    track(eater, [[lifts + 250, { y: b.view.height }, OUT], [eats - 150, { y: 0 }]]);
    const lid = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M88 16 C82 -2 118 -2 112 16 Z" fill="#e8b84c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M8 184 V44 C8 24 20 16 40 16 H160 C180 16 192 24 192 44 V184 Z" fill="#c4d0e0" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M54 18 V182 M100 18 V182 M146 18 V182" stroke="#a4b4c8" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M24 168 V52 M70 168 V36" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M2 182 H198 V197 H2 Z" fill="#a4b4c8" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, b.mid.y, wide, height * 1.030);
    lid.style.zIndex = '7';
    track(lid, [[covers, { y: -b.view.height * 0.500 - height * 0.600 }, IN], [covers + 700, { y: 0 }, OUT], [covers + 780, { y: -height * 0.020 }, IN], [covers + 860, { y: 0 }], [lifts, { y: 0, r: 0 }, IN], [lifts + 600, { y: -b.view.height * 0.500 - height * 0.600, r: -9 }]]);
    b.say('clank', covers + 700);
    b.say('jingle', lifts + 250);
    b.say('chomp', ...range(bites, (bite) => eats + bite * each + 480));
    b.voice('purr', eats + bites * each);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8c3c54, #c46c74)');
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.prop('', mid, w, h * 0.170).style.cssText += `;background:repeating-linear-gradient(90deg, #5c2c34 0 50px, #6c3840 50px 100px);border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    for (const side of phone ? [0] : [-1, 0, 1]) p.prop(svg('0 0 100 90', `<path d="M50 0 V20" ${S}/><path d="M12 40 C12 24 88 24 88 40 M24 40 V28 M50 30 V18 M76 40 V28" fill="none" stroke="#e8b84c" stroke-width="5" stroke-linecap="round"/><g fill="#fff4b4" ${S}><path d="M8 40 C4 54 26 54 20 40 Z M44 42 C40 58 62 58 56 42 Z M80 40 C74 54 96 54 92 40 Z"/></g>`), mid + side * Math.min(w * 0.350, h * 0.800), h * 0.260, h * 0.234, p.floor - h * 0.700).style.zIndex = '1';
    // A table for one. It is going to be a long evening.
    const catX = mid + (phone ? -w * 0.170 : -h * 0.080);
    const foot = p.floor - h * 0.070;
    const tall = h * 0.520;
    const visits = [900, 3300, 5700];
    const wides = [1, 1.170, 1.360, 1.560];
    const front = (buttons: number, gap: number) => `<path d="M14 33 C8 42 7 54 10 61 H40 C43 54 42 42 36 33 L25 40 Z" fill="#3c5c94" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M${25 - gap} 40 C${25 - gap * 1.500} 48 ${25 - gap * 1.500} 54 ${25 - gap} 61 H${25 + gap} C${25 + gap * 1.500} 54 ${25 + gap * 1.500} 48 ${25 + gap} 40 L25 38 Z" fill="#fff" stroke="${L}" stroke-width="1.200"/>${range(buttons, (one) => `<path d="M${25 - gap - 1} ${46 + one * 6} H${25 + gap + 1}" stroke="${L}" stroke-width="0.900"/><circle cx="25" cy="${46 + one * 6}" r="1.900" fill="#ffd84c" stroke="${L}" stroke-width="0.900"/>`).join('')}<path d="M16 32 L25 36 L34 32 L33 40 L25 36.500 L17 40 Z" fill="#e8504c" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/>`;
    const fork = '<path d="M46 56 V28 M42 18 V25 C42 30 50 30 50 25 V18 M46 18 V28" fill="none" stroke="#4c2414" stroke-width="3.600" stroke-linecap="round"/><path d="M46 55 V28 M42 18.500 V25 C42 29.500 50 29.500 50 25 V18.500 M46 18.500 V28" fill="none" stroke="#e4ecf4" stroke-width="1.700" stroke-linecap="round"/>';
    for (const [stage, wide] of wides.entries()) {
      const from = stage ? visits[stage - 1]! + 1300 : 0;
      const until = stage < 3 ? visits[stage]! + 1300 : 10000;
      const cat = p.prop(catSitSvg(3, stage % 2 ? 'happy' : 'calm', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${front(3 - stage, 1 + stage * 1.700)}${catHold(catCoat(3), fork, [[1, [46, 44]], [-1, [8, 50]]])}</svg>`), catX, tall * 0.780, tall, foot);
      cat.style.zIndex = '3';
      const before = stage ? wides[stage - 1]! : 1;
      track(cat, [[from, { o: from ? 0 : 1, sx: before }], [from + 1, { o: 1 }, OUT], [from + 180, { sx: wide * 1.070, sy: 0.950 }, SOFT], [from + 360, { sx: wide * 0.980, sy: 1.020 }, SOFT], [from + 520, { sx: wide, sy: 1 }], ...range(stage === 3 ? 4 : 1, (one): Key => [from + 900 + one * 420, { r: one % 2 ? 4 : -4 }, SOFT]), ...(until < 10000 ? [[Math.max(until - 1, from + 901), { o: 1, r: 0 }] as Key, [until, { o: 0 }] as Key] : [])]);
      if (!stage) continue;
      // Ping.
      const button = p.prop(svg('0 0 20 20', `<circle cx="10" cy="10" r="8" fill="#ffd84c" stroke="${L}" stroke-width="2"/><path d="M8 8 h0.500 M12 12 h0.500" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/>`), catX, h * 0.050, h * 0.050, foot - tall * 0.260);
      button.style.zIndex = '8';
      const way = stage % 2 ? 1 : -1;
      track(button, [[from, { o: 0, x: 0 }], [from + 1, { o: 1 }, OUT], [from + 350, { x: way * h * 0.300, y: -h * 0.420, r: 400 }, IN], [from + 850, { x: way * h * 0.480, y: h * 0.140, r: 900 }, OUT], [from + 1000, { y: h * 0.080, x: way * h * 0.530 }, IN], [from + 1150, { y: h * 0.140, x: way * h * 0.570 }], [from + 1700, { o: 1 }], [from + 1900, { o: 0 }]]);
      p.say('zap', from + 20);
      p.say('coin', from + 850);
    }
    const tableTop = foot - tall * 0.300 + h * 0.040;
    p.prop(`<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M20 12 H180 L190 78 H10 Z" fill="#fff" ${S} vector-effect="non-scaling-stroke"/><path d="M44 14 L38 78 M76 14 L73 78 M108 14 L110 78 M140 14 L146 78" stroke="#dce4ec" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M8 3 H192 V14 H8 Z" fill="#fff" ${S} vector-effect="non-scaling-stroke"/></svg>`, catX, h * 0.520, h * 0.200, p.floor - h * 0.010).style.zIndex = '5';
    // One plate and then another. The empty ones are the witnesses.
    const sweets = [
      `<path d="M14 40 L56 26 V44 L14 52 Z" fill="#ffe4b4" ${S}/><path d="M14 40 L40 22 L56 26 Z" fill="#ff8ca4" ${S}/><circle cx="40" cy="20" r="6" fill="#d8243c" ${S}/>`,
      `<path d="M16 50 C12 26 58 26 54 50 Z" fill="#7c4424" ${S}/><path d="M20 38 C24 22 46 22 50 38 C46 46 42 36 36 42 C30 48 26 36 20 38 Z" fill="#fff" ${S}/><circle cx="35" cy="22" r="5" fill="#d8243c" ${S}/>`,
      `<path d="M20 20 H50 L44 50 H26 Z" fill="#d4f0fc" ${S}/><circle cx="28" cy="18" r="9" fill="#ffa4bc" ${S}/><circle cx="43" cy="18" r="9" fill="#fff4c8" ${S}/><circle cx="35" cy="8" r="9" fill="#a4704c" ${S}/>`,
    ];
    const trolleyX = catX + (phone ? w * 0.440 : h * 0.480);
    for (const [index, at] of visits.entries()) {
      const wide = h * 0.330;
      const trolley = p.prop(svg('0 0 110 110', `<path d="M10 30 H100 V38 H10 Z M10 70 H100 V78 H10 Z" fill="#e8b84c" ${S}/><path d="M15 38 V94 M95 38 V94 M100 32 L108 14" ${S}/><circle cx="17" cy="99" r="7" fill="#fff" ${S}/><circle cx="93" cy="99" r="7" fill="#fff" ${S}/><g transform="translate(10 0) scale(0.560)">${sweets[(index + 1) % 3]!}</g><g transform="translate(56 0) scale(0.560)">${sweets[index]!}</g><g transform="translate(18 40) scale(0.560)">${sweets[(index + 2) % 3]!}</g><g transform="translate(56 40) scale(0.560)">${sweets[(index + 1) % 3]!}</g>`).replace('<svg ', '<svg overflow="visible" '), trolleyX, wide, wide, p.floor - h * 0.010);
      trolley.style.zIndex = '6';
      // In from the right, out at the left: it does the rounds.
      track(trolley, [[at, { x: w - trolleyX + wide }, OUT], [at + 600, { x: 0 }], ...range(2, (one): Key => [at + 700 + one * 90, { r: one ? 0 : 2 }]), [at + 1350, { x: 0 }, IN], [at + 2250, { x: -trolleyX - wide }]]);
      p.say('squeak', at + 200, at + 1600);
      const dish = p.prop(svg('0 0 70 60', `<ellipse cx="35" cy="51" rx="32" ry="7" fill="#fff" ${S}/><g class="sweet">${sweets[index]!}</g>`), catX, h * 0.170, h * 0.146, tableTop + h * 0.010);
      dish.style.zIndex = '7';
      const stack = { x: (index - 1) * h * 0.012 + h * 0.190, y: -index * h * 0.020 };
      track(dish, [[at + 650, { x: trolleyX - catX, y: h * 0.060, o: 0 }], [at + 651, { o: 1 }, OUT], [at + 850, { x: (trolleyX - catX) * 0.500, y: -h * 0.100 }, IN], [at + 1050, { x: 0, y: 0 }], [at + 1500, { x: 0, y: 0 }, SOFT], [at + 1800, { x: stack.x, y: stack.y, s: 0.700 }]]);
      dish.querySelector('.sweet')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 1300, duration: 40, fill: 'both' });
      p.say('tok', at + 1050);
      p.say('chomp', at + 1280);
    }
    p.voice('meow1', 2800, 1, 0.500);
    p.voice('purr', 5000);
    p.voice('purr', 8300, 0.850);
  }],
  show: { shapes: ['heart', 'dot', 'star'], colors: ['#ffdc7c', '#ff8ca4', '#ffd84c', '#fff'] },
};
export default day;
