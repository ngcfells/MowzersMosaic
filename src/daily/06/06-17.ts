/** Eat Your Vegetables Day: tiles are pushed round a plate, hidden under a potato, and fed to someone under the table; a carrot orchestra: a pumpkin drum, a leek flute, and soup for all after. */
import { IN, OUT, SOFT, held, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const size = Math.min(width * 1.040, height * 0.900);
    const plate = b.prop(svg('0 0 100 100', '<circle cx="50" cy="50" r="48" fill="#fffef8" stroke="#8c94a8" stroke-width="1.600"/><circle cx="50" cy="50" r="42" fill="none" stroke="#5c94c8" stroke-width="2.400"/><circle cx="50" cy="50" r="34" fill="#f4f2ea" stroke="#d0d0cc" stroke-width="1.200"/>'), b.mid.x, b.mid.y, size, size, true);
    const [serves, pushes, hides, feeds, leaves] = [250, 1200, 2600, 3500, 4900];
    track(plate, [[serves - 200, { s: 0.300, o: 0 }, OUT], [serves + 300, { s: 1, o: 1 }], [leaves, { y: 0 }, IN], [5560, { y: b.view.height }]]);
    const heap = size * 0.300;
    const potato = { x: b.mid.x - size * 0.130, y: b.mid.y - size * 0.090 };
    const edge = { x: b.mid.x + size * 0.260, y: b.mid.y + size * 0.310 };
    const small = Math.min(1, (size * 0.085) / b.size);
    for (const [index, tile] of b.tiles.entries()) {
      // As peas on a plate: in a heap at first, then round and round, for as long as that can be made to last.
      const angle = index * 2.400;
      const far = Math.sqrt((index + 0.500) / b.tiles.length) * heap;
      const own = b.random() * 200;
      const at = (turn: number, push: number, more: number) => ({ x: b.mid.x + Math.cos(turn) * push + Math.cos(angle + turn) * far * more - tile.x, y: b.mid.y + Math.sin(turn) * push + Math.sin(angle + turn) * far * more - tile.y });
      const round = range(6, (one): Key => { const turn = -1.200 + one * 1.050; return [pushes + one * 210 + own * 0.500, { ...at(turn, size * 0.170, 0.620), r: one * 60 + index * 30 }, SOFT]; });
      const under = index % 5 < 3;
      const goal = under ? potato : edge;
      const spread = under ? size * 0.090 : size * 0.085;
      const last = pushes + 5 * 210 + 110;
      const hide = Math.max(hides + own, last + 20);
      const keys: Key[] = [[serves + own, { x: 0, y: 0, s: 1, r: 0 }, SOFT], [serves + 600 + own, { ...at(0, 0, 1), s: small, r: index * 30 }, SOFT], ...round, [hide, {}, SOFT], [hide + 400, { x: goal.x + Math.cos(angle) * spread * (far / heap) - tile.x, y: goal.y + Math.sin(angle) * spread * (far / heap) - tile.y }]];
      if (under) keys.push([leaves, { o: 1 }], [leaves + 1, { o: 0 }]);
      else { const wave = feeds + Math.floor(((index % 25) / 25) * 3) * 420; keys.push([Math.max(wave, hide + 420), {}, SOFT], [Math.max(wave, hide + 420) + 330, { x: b.mid.x + size * 0.380 - tile.x, y: b.view.height + 40 - tile.y }]); }
      track(tile.el, keys);
    }
    const fork = b.prop(svg('0 0 40 160', '<path d="M8 4 V30 C8 42 16 46 16 52 V150 C16 158 24 158 24 150 V52 C24 46 32 42 32 30 V4 M16 4 V28 M24 4 V28" fill="none" stroke="#5c6474" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 4 V30 C8 42 16 46 16 52 V150 C16 158 24 158 24 150 V52 C24 46 32 42 32 30 V4 M16 4 V28 M24 4 V28" fill="none" stroke="#e4e8f0" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>'), b.mid.x, b.mid.y + size * 0.260, size * 0.120, size * 0.480);
    fork.style.zIndex = '7';
    const push = (turn: number) => ({ x: Math.cos(turn) * size * 0.170, y: Math.sin(turn) * size * 0.170 });
    held(b, fork, 1, [0.5, 0.85], 0, [[700, { x: b.view.width * 0.700, y: size * 0.200, r: -20 }, OUT], [pushes - 80, { ...push(-1.900), r: -24 }, SOFT], ...range(6, (one): Key => [pushes + one * 210, { ...push(-1.900 + one * 1.050), r: one % 2 ? -10 : -26 }, SOFT]), [hides + 200, { x: potato.x - b.mid.x + size * 0.080, y: potato.y - b.mid.y }, SOFT], [hides + 700, { x: size * 0.200, y: size * 0.180 }, SOFT], [feeds + 200, { x: size * 0.300, y: size * 0.330 }, SOFT], [feeds + 1200, {}, IN], [leaves + 200, { x: b.view.width * 0.900, y: size * 0.200 }]]);
    // The potato looks as if it had nothing to do with it.
    const spud = b.prop(svg('0 0 100 80', '<path d="M10 46 C4 22 26 4 52 6 C82 8 100 28 92 52 C86 74 60 78 38 74 C20 72 12 62 10 46 Z" fill="#dcb06c" stroke="#6c4818" stroke-width="3" stroke-linejoin="round"/><path d="M24 26 C30 18 38 14 48 14" fill="none" stroke="#f4d8a4" stroke-width="5" stroke-linecap="round"/><path d="M20 54 l5 3 M78 28 l5 -3 M70 62 l6 0" stroke="#9c7434" stroke-width="3" stroke-linecap="round"/><path d="M34 38 q5 -5 10 0 M56 38 q5 -5 10 0" fill="none" stroke="#4c3008" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="52" r="4" fill="none" stroke="#4c3008" stroke-width="2.600"/>'), potato.x, potato.y, size * 0.420, size * 0.336);
    spud.style.zIndex = '6';
    track(spud, [[600, { y: -b.view.height, r: -30 }, IN], [1000, { y: -size * 0.200, x: -size * 0.120, r: 0 }, OUT], [1150, { y: -size * 0.220 }, SOFT], [hides, {}, SOFT], [hides + 250, { y: -size * 0.300, r: -12 }, SOFT], [hides + 620, {}, IN], [hides + 820, { x: 0, y: 0, r: 0, sy: 0.880 }, OUT], [hides + 940, { sy: 1 }], [leaves, { y: 0 }, IN], [5560, { y: b.view.height }]]);
    // Under the table there is always somebody.
    const { fur, line } = catCoat(3);
    const arm = size * 0.150;
    const long = size * 0.900;
    const paw = b.prop(reach(fur, line, Math.round((long / arm) * 40)), b.mid.x + size * 0.380, Math.min(bottom, b.view.height) + long * 0.500 - size * 0.200, arm, long);
    paw.style.zIndex = '7';
    track(paw, [[feeds - 300, { y: long }, OUT], ...range(3, (one): Key[] => [[feeds + one * 420 - 20, { y: -size * 0.020, r: -6 }, SOFT], [feeds + one * 420 + 90, { r: 5 }, IN], [feeds + one * 420 + 300, { y: long * 0.700 }, OUT]]).flat(), [feeds + 1500, { y: long }]]);
    b.say('tok', 850, 1100);
    b.say('squeak', pushes + 200, pushes + 620, pushes + 1040);
    b.say('thud', hides + 820);
    b.voice('smack', feeds + 350, 1.200, 0.400);
    b.voice('smack', feeds + 770, 1.300, 0.400);
    b.voice('smack', feeds + 1190, 1.200, 0.400);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#5c2438, #8c3c4c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const span = Math.min(w, h * 1.600);
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(phone ? 6 : 14, (one) => { const step = 400 / (phone ? 6 : 14); return `<path d="M${one * step} 0 C${one * step + step * 0.300} 30 ${one * step + step * 0.100} 70 ${one * step + step * 0.200} 100 H${one * step + step * 0.800} C${one * step + step * 0.900} 70 ${one * step + step * 0.700} 30 ${(one + 1) * step} 0 Z" fill="#a84c5c"/>`; }).join('')}</svg>`, mid, w, h * 0.760, p.floor - h * 0.200);
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V60 H0 Z" fill="#c89058"/><path d="M0 1 H400" stroke="#f0c088" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M0 24 H400 M0 44 H400" stroke="#8c5c30" stroke-width="1.500" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.240);
    p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0 L100 88 C90 100 10 100 0 88 Z" fill="#fff4c4" opacity="0.170"/></svg>', mid, span * 1.050, h * 0.980, p.floor - h * 0.020);
    /** A carrot with a face, 60 x 110; its arms are drawn by what it plays. */
    const carrot = (extra: string, mouth: string, behind = '') => svg('0 0 60 110', `${behind}<path d="M30 24 C20 14 18 4 12 0 M30 24 C28 12 32 4 28 -6 M30 24 C38 14 40 6 48 2" fill="none" stroke="#2c6424" stroke-width="8" stroke-linecap="round"/><path d="M30 24 C20 14 18 4 12 0 M30 24 C28 12 32 4 28 -6 M30 24 C38 14 40 6 48 2" fill="none" stroke="#5cac44" stroke-width="4.500" stroke-linecap="round"/><path d="M20 98 V108 M38 98 V108" stroke="#7a3c08" stroke-width="5" stroke-linecap="round"/><path d="M8 34 C12 20 48 20 52 34 C56 56 44 88 36 100 C32 104 28 104 24 100 C16 88 4 56 8 34 Z" fill="#ff9434" stroke="#7a3c08" stroke-width="2.600" stroke-linejoin="round"/><path d="M12 62 h8 M44 70 h-8 M18 80 h7 M42 54 h7" stroke="#d86c14" stroke-width="2.400" stroke-linecap="round"/><path d="M18 42 q4 -4 8 0 M34 42 q4 -4 8 0" fill="none" stroke="#3c1c04" stroke-width="2.400" stroke-linecap="round"/>${mouth}${extra}`);
    const smile = '<path d="M25 50 q5 5 10 0" fill="none" stroke="#3c1c04" stroke-width="2.200" stroke-linecap="round"/>';
    const limb = (d: string) => `<path d="${d}" fill="none" stroke="#7a3c08" stroke-width="6.500" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ff9434" stroke-width="3.200" stroke-linecap="round"/>`;
    const drum = '<g><path d="M0 84 C-4 66 14 60 30 60 C46 60 64 66 60 84 C58 102 44 108 30 108 C16 108 2 102 0 84 Z" fill="#f07c24" stroke="#6c2c04" stroke-width="2.600"/><path d="M18 63 C10 74 10 94 18 106 M30 60 V108 M42 63 C50 74 50 94 42 106" fill="none" stroke="#b8500c" stroke-width="2.200"/><ellipse cx="30" cy="64" rx="24" ry="7" fill="#ffe0a4" stroke="#6c2c04" stroke-width="2.400"/></g>';
    const leek = '<g transform="rotate(14 34 52)"><path d="M30 48 H72 V56 H30 Z" fill="#f4f8e4" stroke="#3c5c1c" stroke-width="2"/><path d="M72 46 L98 38 L90 52 L100 60 L72 58 Z" fill="#6cac4c" stroke="#2c5c1c" stroke-width="2" stroke-linejoin="round"/><path d="M42 52 h2 M50 52 h2 M58 52 h2" stroke="#3c5c1c" stroke-width="2.600" stroke-linecap="round"/></g>';
    const cello = '<g transform="rotate(8 50 80)"><path d="M46 40 V60" stroke="#4c1c4c" stroke-width="5"/><path d="M48 56 C64 56 66 72 60 80 C70 92 64 110 48 110 C32 110 28 92 38 80 C32 72 34 56 48 56 Z" fill="#7c3c84" stroke="#34103c" stroke-width="2.600" stroke-linejoin="round"/><path d="M42 40 C40 32 56 32 54 40 Z" fill="#5cac44" stroke="#1f5a24" stroke-width="2"/><path d="M46 60 V104 M50 60 V104" stroke="#f0e0f0" stroke-width="1.200"/></g>';
    const horn = '<g><path d="M34 52 C48 52 52 44 66 34 L80 52 C66 58 52 60 34 56 Z" fill="#e8d04c" stroke="#6c5404" stroke-width="2.200" stroke-linejoin="round"/><path d="M50 48 l4 9 M58 43 l5 11" stroke="#a88c1c" stroke-width="1.800"/><path d="M34 50 C28 50 28 58 34 58" fill="none" stroke="#6c5404" stroke-width="2.200"/></g>';
    const players = [
      [-0.380, carrot(`${cello}${limb('M12 60 C6 74 24 78 36 72')}<g class="bow" style="transform-origin:44px 84px">${limb('M50 58 C62 66 62 78 52 84')}<path d="M20 88 L74 80" stroke="#3c2410" stroke-width="2.600" stroke-linecap="round"/></g>`, smile), 'bow'],
      [-0.150, carrot(`${drum}<g class="left" style="transform-origin:10px 56px">${limb('M10 56 C-2 52 2 42 10 40')}<path d="M10 40 L26 58" stroke="#5cac44" stroke-width="4" stroke-linecap="round"/></g><g class="right" style="transform-origin:50px 56px">${limb('M50 56 C62 52 58 42 50 40')}<path d="M50 40 L34 58" stroke="#5cac44" stroke-width="4" stroke-linecap="round"/></g>`, smile), 'drum'],
      [0.140, carrot(`${leek}${limb('M12 60 C20 66 34 64 44 57')}${limb('M50 58 C56 62 58 62 60 58')}`, '<circle cx="31" cy="51" r="2.400" fill="#3c1c04"/>'), 'flute'],
      [0.370, carrot(`${horn}${limb('M12 60 C20 68 38 66 48 58')}${limb('M50 60 C58 64 62 60 62 54')}`, '<circle cx="33" cy="53" r="2.400" fill="#3c1c04"/>'), 'horn'],
    ] as const;
    const tall = Math.min(h * 0.420, span * 0.360);
    const wide = tall * 0.545;
    const foot = p.floor - h * 0.170;
    const [begins, ends, soup] = [1200, 6300, 6900];
    for (const [index, [x, art, name]] of players.entries()) {
      const one = p.prop(art, mid + x * span, wide, tall, foot + (index % 2) * h * 0.030);
      track(one, [[600, { r: 0, y: 0 }, SOFT], ...range(16, (each): Key => [begins + each * 320, { r: each % 2 ? 4 : -4, y: each % 2 ? 0 : -h * 0.012 }, SOFT]), [ends + 200, { r: 0, y: 0 }, SOFT], [ends + 500, { r: 0 }], ...range(8, (each): Key => [soup + 700 + each * 300 + index * 40, { y: each % 2 ? 0 : -h * 0.014 }, SOFT])]);
      if (name === 'bow') one.querySelector('.bow')!.animate([{ transform: 'translate(-8px, 1px)' }, { transform: 'translate(8px, -1px)' }, { transform: 'translate(-8px, 1px)' }], { delay: begins, duration: 640, iterations: 8, easing: 'ease-in-out' });
      if (name === 'drum') { one.querySelector('.left')!.animate([{ transform: 'rotate(-30deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-30deg)' }], { delay: begins, duration: 320, iterations: 16 }); one.querySelector('.right')!.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(30deg)' }, { transform: 'rotate(-6deg)' }], { delay: begins, duration: 320, iterations: 16 }); }
      // A bowl for each, when the music is over.
      const bowl = p.prop(svg('0 0 60 50', '<path d="M20 12 C14 6 24 2 18 -6 M34 12 C28 6 38 2 32 -6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.800"/><path d="M4 18 H56 C54 38 44 46 30 46 C16 46 6 38 4 18 Z" fill="#5c94c8" stroke="#1c3c64" stroke-width="2.600" stroke-linejoin="round"/><ellipse cx="30" cy="18" rx="26" ry="7" fill="#ffb84c" stroke="#1c3c64" stroke-width="2.600"/><circle cx="22" cy="18" r="2.400" fill="#5cac44"/><circle cx="36" cy="19" r="2.400" fill="#ff7c34"/>'), mid + x * span, wide * 0.800, wide * 0.667, foot + h * 0.075);
      bowl.style.zIndex = '4';
      track(bowl, [[soup + index * 180, { y: h * 0.300, o: 1 }, OUT], [soup + 380 + index * 180, { y: -h * 0.020 }, SOFT], [soup + 500 + index * 180, { y: 0 }]]);
    }
    // The conductor is short and stands on a crate; the baton is a stick of celery.
    const small = tall * 0.720;
    const leader = p.prop(carrot(`${limb('M12 60 C2 64 0 56 -4 50')}<g class="baton" style="transform-origin:50px 60px">${limb('M50 60 C60 58 64 50 66 42')}<path d="M66 42 L76 12" stroke="#3c7c24" stroke-width="5" stroke-linecap="round"/><path d="M66 42 L76 12" stroke="#a4d47c" stroke-width="2.600" stroke-linecap="round"/><path d="M76 12 l-5 -6 M76 12 l5 -7" stroke="#3c7c24" stroke-width="3" stroke-linecap="round"/></g>`, smile, '<path d="M4 40 L-2 92 L18 84 Z M56 40 L62 92 L42 84 Z" fill="#241c2c"/>'), mid, small * 0.545, small, p.floor - h * 0.110);
    leader.style.zIndex = '5';
    leader.querySelector('.baton')!.animate([{ transform: 'rotate(-30deg)' }, { transform: 'rotate(26deg)' }, { transform: 'rotate(-30deg)' }], { delay: begins - 300, duration: 640, iterations: 8, easing: 'ease-in-out' });
    p.prop('', mid, small * 0.560, h * 0.090, p.floor - h * 0.020).style.background = 'repeating-linear-gradient(90deg, #00000028 0 2px, transparent 2px 14px), #d8a45c';
    track(leader, [[600, { r: 0 }, SOFT], ...range(8, (each): Key => [begins + each * 640, { r: each % 2 ? 6 : -6 }, SOFT]), [ends + 300, { r: 0 }], [ends + 500, { sx: 1 }, IN], [ends + 600, { sx: 0.050 }, OUT], [ends + 700, { sx: 1 }, SOFT], [ends + 950, { r: 0, sy: 0.880 }, SOFT], [ends + 1300, { sy: 1 }]]);
    for (const one of range(phone ? 7 : 12, (each) => each)) {
      const note = p.prop(svg('0 0 30 40', `<path d="M11 32 V6 L25 2 V27" fill="none" stroke="#ffe08c" stroke-width="3" stroke-linejoin="round"/><ellipse cx="7" cy="33" rx="6" ry="4.500" fill="#ffe08c"/><ellipse cx="21" cy="28" rx="6" ry="4.500" fill="#ffe08c"/>`), mid + players[one % 4]![0] * span, h * 0.060, h * 0.080, foot - tall);
      const at = begins + 200 + one * (phone ? 640 : 390);
      track(note, [[at, { o: 0, y: h * 0.040 }], [at + 150, { o: 1 }, SOFT], [at + 700, { x: h * 0.040, y: -h * 0.070, r: 12 }, SOFT], [at + 1250, { x: -h * 0.020, y: -h * 0.150, r: -10, o: 1 }], [at + 1400, { o: 0 }]]);
    }
    p.say('fiddle', begins, begins + 1280, begins + 2560, begins + 3840);
    p.say('fife', begins + 640, begins + 1920, begins + 3200);
    p.say('drum-low', ...range(8, (one) => begins + one * 640));
    p.say('trumpet', begins + 4480);
    p.say('tok', soup + 400, soup + 580, soup + 760, soup + 940);
    p.voice('smack', soup + 1500);
    p.voice('purr', soup + 1900);
  }],
  show: { shapes: ['leaf', 'dot', 'star'], colors: ['#ff9434', '#5cac44', '#7c3c84', '#ffe08c'] },
};
export default day;
