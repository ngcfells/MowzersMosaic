/** Dog Day: a stick is thrown, and the whole board runs after it and does not bring it back; a dog waits at a gate, seasons go, the gate opens, and the tail starts the whole dog. */
import { IN, OUT, SOFT, cover, dogSide, range, sideSvg, svg, track, walk, type DayScene, type Key } from '../season-kit-daily';
import { dogCoat, dogFace } from '../../ui/pets';
import { tailRoot } from '../../ui/tabby-marks';

const L = '#34241c';
const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const [wakes, throws] = [150, 1700];
    const stick = b.prop(svg('0 0 100 40', `<path d="M6 26 L62 20 L78 8 M62 20 L94 24" fill="none" stroke="${L}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 26 L62 20 L78 8 M62 20 L94 24" fill="none" stroke="#a86c3c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`), b.mid.x, b.mid.y, width * 0.340, width * 0.136);
    stick.style.zIndex = '8';
    // Shown on this side; shown on that side; and every dog turns with it.
    track(stick, [[wakes + 300, { x: -width * 0.800 - b.view.width * 0.200, y: height * 0.100, r: 0 }, OUT], [wakes + 700, { x: -width * 0.280, y: height * 0.060 }, SOFT], [wakes + 1050, { x: width * 0.280, y: -height * 0.060, r: 14 }, SOFT], [wakes + 1400, { x: -width * 0.300, y: height * 0.050, r: -20 }, IN], [throws, { x: -width * 0.050, y: -height * 0.150, r: 180 }], [throws + 700, { x: b.view.width * 0.600 + width * 0.500, y: -height * 0.300, r: 1200 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const face = cover(tile, 'inset:0;background:none;overflow:visible', dogSide(Math.floor(own * 60) % 5).replace('<svg ', '<svg style="position:absolute;inset:-14%;width:128%;height:128%;overflow:visible" '));
      const at = wakes + own * 300;
      track(face, [[at, { s: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 220, { s: 1.150 }, SOFT], [at + 330, { s: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 150, duration: 150, fill: 'both' }));
      const look = b.size * 0.140;
      const part = (tile.x - left) / width;
      const goes = throws + 120 + (1 - part) * 380 + own * 200;
      const far = b.view.width - tile.x + b.size * 3;
      const ms = 900 + own * 500;
      track(tile.el, [[wakes + 650, { x: 0, y: 0, sx: own < 0.500 ? 1 : -1 }, SOFT], [wakes + 750, { x: -look, sx: -1 }, SOFT], [wakes + 1000, { x: look, sx: -1 }, SOFT], [wakes + 1100, { sx: 1 }, SOFT], [wakes + 1320, { x: -look, sx: 1 }, SOFT], [wakes + 1420, { sx: -1 }, SOFT], [throws, { x: 0 }, SOFT], [throws + 100, { x: 0, sx: 1 }], ...range(8, (step): Key => [goes + ((step + 1) / 8) * ms, { x: far * ((step + 1) / 8) ** 1.500, y: -(step % 2 ? 0 : 1) * b.size * 0.500 + (own - 0.500) * height * 0.100 * ((step + 1) / 8), r: step % 2 ? 8 : -8 }])]);
    }
    // One of them comes back. Not with the stick; only to say how good it was.
    const back = b.prop(dogSide(3), b.mid.x, b.mid.y, Math.min(width * 0.720, height * 0.700), Math.min(width * 0.720, height * 0.700) * 0.6);
    back.style.zIndex = '9';
    const [comes, wide] = [3500, b.view.width * 0.500 + width * 0.450];
    track(back, [[comes, { x: wide, r: 0, sx: -1 }, OUT], [comes + 450, { x: 0, r: 6 }, SOFT], ...range(6, (step): Key => [comes + 600 + step * 130, { y: step % 2 ? 0 : -b.size * 0.250, r: step % 2 ? 5 : -5 }, SOFT]), [comes + 1390, { r: 0, y: 0, sx: -1 }], [comes + 1480, { sx: 1 }, IN], [comes + 1950, { x: wide }]]);
    walk(back, comes, 450, 2);
    walk(back, comes + 1480, 470, 2);
    b.say('whoosh', throws);
    b.say('scuttle', throws + 250, throws + 600, throws + 1000);
    b.voice('gallop', throws + 200, 1.300, 0.500);
    b.say('hop', comes + 600, comes + 860, comes + 1120);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const [spring, summer, fall, winter, again] = [0, 1500, 2900, 4300, 5700];
    const opens = 6500;
    const starts = 7100;
    const skies = [[spring, 'linear-gradient(#b4e4f4, #f4fce4)'], [summer, 'linear-gradient(#5cb8f0, #fff4b4)'], [fall, 'linear-gradient(#e8a86c, #fce4b4)'], [winter, 'linear-gradient(#8c9cbc, #e4ecf8)'], [again, 'linear-gradient(#a4e0f8, #fff8dc)']] as const;
    for (const [at, tone] of skies) p.sky(tone, at, 500);
    const grounds = [[spring, '#8cc85c'], [summer, '#b4c04c'], [fall, '#c8944c'], [winter, '#fff'], [again, '#8cd05c']] as const;
    const during = (one: HTMLElement, at: number, until: number, z: string) => { one.style.zIndex = z; track(one, [[Math.max(0, at - 1), { o: at ? 0 : 1 }], [at + (at ? 450 : 1), { o: 1 }], ...(until < 10000 ? [[until + 100, { o: 1 }] as Key, [until + 550, { o: 0 }] as Key] : [])]); return one; };
    for (const [index, [at, tone]] of grounds.entries()) during(p.prop(`<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 C30 0 70 1 100 5 V20 H0 Z" fill="${tone}"/></svg>`, mid, w * 1.010, h * 0.220), at, grounds[index + 1] ? grounds[index + 1]![0] + 400 : 10000, '1');
    // The tree keeps the calendar.
    const treeX = mid - (phone ? w * 0.330 : h * 0.620);
    p.prop(svg('0 0 120 180', `<path d="M52 178 C56 140 54 110 50 84 M54 120 C44 104 34 98 24 82 M55 104 C70 92 80 84 88 66 M52 88 C50 70 58 54 60 36" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M52 178 C56 140 54 110 50 84 M54 120 C44 104 34 98 24 82 M55 104 C70 92 80 84 88 66 M52 88 C50 70 58 54 60 36" fill="none" stroke="#8c5c3c" stroke-width="9" stroke-linecap="round"/>`), treeX, h * 0.480, h * 0.720, p.floor - h * 0.120).style.zIndex = '2';
    const crown = (tone: string, dots: string) => svg('0 0 140 120', `<path d="M24 96 C2 92 2 62 20 58 C14 34 40 18 56 28 C66 4 102 8 104 32 C130 30 140 62 120 72 C130 92 106 108 90 96 C76 112 40 112 24 96 Z" fill="${tone}" ${S}/>${range(9, (one) => `<circle cx="${28 + ((one * 0.755) % 1) * 86}" cy="${36 + ((one * 0.570) % 1) * 52}" r="4.600" fill="${dots}"/>`).join('')}`);
    for (const [at, until, tone, dots] of [[spring, summer, '#a4dc7c', '#ffb4d0'], [summer, fall, '#4c9c44', '#d8303c'], [fall, winter, '#e0802c', '#ffc83c'], [again, 10000, '#a4dc7c', '#ffb4d0']] as const) during(p.prop(crown(tone, dots), treeX + h * 0.010, h * 0.560, h * 0.480, p.floor - h * 0.400), at, until, '3');
    const flakes = phone ? 16 : 34;
    for (const one of range(flakes, (index) => index)) { const flake = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4.400" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.024, h * 0.024, p.floor - h * 0.100); flake.style.zIndex = '7'; const at = winter + 100 + ((one * 0.570) % 1) * 700; track(flake, [[at, { y: -h, o: 0 }], [at + 50, { o: 1 }], [at + 1000, { y: 0, x: Math.sin(one) * h * 0.060 }], [again + 420, { o: 1 }], [again + 720, { o: 0 }]]); }
    for (const one of range(phone ? 9 : 15, (index) => index)) { const leaf = p.prop(svg('0 0 24 16', `<path d="M2 12 C4 2 16 0 22 4 C18 14 8 16 2 12 Z" fill="${one % 2 ? '#e8542c' : '#ffb43c'}" stroke="${L}" stroke-width="1.600"/>`), treeX + h * (((one * 0.755) % 1) * 0.700 - 0.200), h * 0.050, h * 0.034, p.floor - h * (0.060 + (one % 4) * 0.030)); leaf.style.zIndex = '7'; const at = fall + 300 + one * 70; track(leaf, [[at, { y: -h * 0.550, o: 0 }], [at + 40, { o: 1 }, SOFT], [at + 300, { y: -h * 0.350, x: h * 0.060, r: 60 }, SOFT], [at + 600, { y: -h * 0.150, x: -h * 0.030, r: 100 }, SOFT], [at + 850, { y: 0, x: h * 0.030, r: 170 }], [Math.max(at + 851, winter + 300), { o: 1 }], [winter + 1200, { o: 0 }]]); }
    // The gate, to the right. That is the way they went.
    const gateX = mid + (phone ? w * 0.300 : h * 0.480);
    const base = p.floor - h * 0.090;
    const post = `<path d="M4 98 V14 L11 5 L18 14 V98 Z" fill="#fff" ${S}/>`;
    for (const x of [gateX - h * 0.170, gateX + h * 0.170]) p.prop(svg('0 0 22 100', post), x, h * 0.085, h * 0.386, base).style.zIndex = '4';
    for (const side of phone ? [] : [1]) p.prop(`<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 28 H200 V38 H0 Z M0 56 H200 V66 H0 Z" fill="#fff" ${S}/>${range(9, (one) => `<path d="M${6 + one * 22} 79 V16 L${13 + one * 22} 7 L${20 + one * 22} 16 V79 Z" fill="#fff" ${S}/>`).join('')}</svg>`, gateX + side * (h * 0.200 + w * 0.250), w * 0.500, h * 0.290, base).style.zIndex = '3';
    const gate = p.prop(`<svg viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><path d="M2 24 H98 V34 H2 Z M2 56 H98 V66 H2 Z" fill="#fff" ${S}/>${range(4, (one) => `<path d="M${5 + one * 24} 79 V14 L${13 + one * 24} 5 L${21 + one * 24} 14 V79 Z" fill="#fff" ${S}/>`).join('')}<circle cx="12" cy="45" r="4" fill="${L}"/></svg>`, gateX, h * 0.270, h * 0.290, base);
    gate.style.zIndex = '4';
    gate.style.transformOrigin = '100% 100%';
    track(gate, [[opens - 200, { sx: 1 }, OUT], [opens - 140, { sx: 0.960 }], [opens - 80, { sx: 1 }, SOFT], [opens + 420, { sx: 0.120 }]]);
    // Same spot every day. The coat gets thicker and thinner; the look down the road does not.
    const coat = dogCoat(2);
    const D = `stroke="${coat.line}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"`;
    const dogX = mid - (phone ? w * 0.200 : h * 0.080);
    const tall = h * 0.420;
    // From the side: a tail that sweeps the ground, a back, two front legs, and the face to us.
    const tail = `<g class="tail" style="transform-origin:22px 88px"><path d="M24 88 C10 90 0 82 -4 68" fill="none" stroke="${coat.line}" stroke-width="12" stroke-linecap="round"/><path d="M24 88 C10 90 0 82 -4 68" fill="none" stroke="${coat.fur}" stroke-width="7.400" stroke-linecap="round"/><path d="M-3 74 L-4 68" stroke="${coat.muzzle}" stroke-width="7.400" stroke-linecap="round"/></g>`;
    const dog = p.prop(svg('0 0 90 104', `<g class="rump" style="transform-origin:50px 100px">${tail}<path d="M56 40 C34 46 14 66 16 90 C17 102 30 102 44 101 H66 V60 Z" fill="${coat.fur}" ${D}/><g class="tail" style="transform-origin:22px 88px">${tailRoot('M24 88 C10 90 0 82 -4 68', 7.4, coat.fur, 32)}</g><path d="M24 100 C18 84 30 72 42 78 C52 84 50 98 46 101 H28 C25 101 24 101 24 100 Z" fill="${coat.fur}" ${D}/></g><g class="front" style="transform-origin:60px 100px"><path d="M48 52 C46 74 50 86 50 98 C50 103 62 103 62 98 V80 H64 V98 C64 103 76 103 76 98 C76 80 80 62 74 46 Z" fill="${coat.fur}" ${D}/><path d="M54 52 C54 66 70 66 71 50 Z" fill="${coat.muzzle}"/><path d="M50 47 C56 55 70 55 76 45" fill="none" stroke="#d8303c" stroke-width="6" stroke-linecap="round"/><circle cx="64" cy="55" r="4.400" fill="#ffd84c" ${D}/><g class="head" style="transform-origin:62px 40px">${dogFace(62, 24, 21, coat)}</g></g>`).replace('<svg ', '<svg overflow="visible" '), dogX, tall * (90 / 104), tall, base + h * 0.020);
    dog.style.zIndex = '6';
    track(dog, [[0, { sy: 1 }], ...range(4, (one): Key[] => [[600 + one * 1430, { sy: 1 }, SOFT], [1250 + one * 1430, { sy: 0.970 }, SOFT]]).flat(), [opens - 80, { sy: 1 }, OUT], [opens + 80, { sy: 1.060 }], ...range(8, (one): Key => [starts + 900 + one * 200, { y: one % 2 ? 0 : -h * 0.045, sy: one % 2 ? 0.960 : 1.030, x: Math.min(h * 0.060, one * h * 0.010) }, one % 2 ? OUT : IN])]);
    const part = (name: string) => dog.querySelector(`.${name}`)!;
    // It looks up: at the postman; at a bird; at nobody. Every time.
    for (const at of [900, 2400, 3800, 5200]) part('head').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(9deg)', offset: 0.250 }, { transform: 'rotate(9deg)', offset: 0.600 }, { transform: 'rotate(-4deg)', offset: 0.850 }, { transform: 'rotate(0)' }], { delay: at, duration: 1000, easing: 'ease-in-out' });
    // First the tail, then what the tail is fastened to, then everything.
    for (const tail of dog.querySelectorAll('.tail')) tail.animate([{ transform: 'rotate(-14deg)' }, { transform: 'rotate(26deg)' }], { delay: starts - 250, duration: 130, iterations: 24, direction: 'alternate', easing: 'ease-in-out' });
    part('rump').animate([{ transform: 'rotate(-5deg)' }, { transform: 'rotate(7deg)' }], { delay: starts + 300, duration: 130, iterations: 20, direction: 'alternate', easing: 'ease-in-out' });
    part('front').animate([{ transform: 'rotate(4deg)' }, { transform: 'rotate(-4deg)' }], { delay: starts + 700, duration: 130, iterations: 17, direction: 'alternate', easing: 'ease-in-out' });
    part('head').animate([{ transform: 'rotate(-12deg)' }, { transform: 'rotate(12deg)' }], { delay: starts + 900, duration: 160, iterations: 13, direction: 'alternate', easing: 'ease-in-out' });
    // Snow on the nose, and he does not mind.
    const cap = p.prop(svg('0 0 60 20', '<path d="M4 18 C2 8 14 6 20 8 C28 0 44 2 46 9 C56 8 60 16 55 18 Z" fill="#fff" stroke="#a4b4d0" stroke-width="2"/>'), dogX + tall * 0.165, tall * 0.300, tall * 0.100, base + h * 0.020 - tall * 0.950);
    cap.style.zIndex = '6';
    track(cap, [[winter + 500, { sy: 0, o: 0 }], [winter + 501, { o: 1 }, SOFT], [again - 100, { sy: 1 }, SOFT], [again + 600, { sy: 0 }]]);
    // A friend, with a knapsack, and a long story.
    const friend = p.prop(`${sideSvg(0).replace('<svg ', '<svg style="display:block;width:100%;height:100%;transform:scaleX(-1)" ')}<svg viewBox="0 0 40 36" aria-hidden="true" style="position:absolute;left:38%;top:0;width:36%;height:54%"><path d="M4 34 V14 C4 2 36 2 36 14 V34 Z" fill="#4c8c5c" ${S}/><path d="M2 8 C2 0 38 0 38 8 C38 14 2 14 2 8 Z" fill="#c8a45c" ${S}/><path d="M14 34 V22 H26 V34" fill="#6cac7c" ${S}/></svg>`, gateX - (phone ? w * 0.090 : h * 0.040), h * (phone ? 0.330 : 0.380), h * (phone ? 0.198 : 0.228), base + h * 0.020);
    friend.style.zIndex = '5';
    track(friend, [[opens + 200, { x: w - gateX + h * 0.400, o: 1 }], ...range(8, (one): Key => [opens + 200 + (one + 1) * 170, { x: (w - gateX + h * 0.400) * (1 - (one + 1) / 8), y: one % 2 ? 0 : -h * 0.012, r: one % 2 ? 1 : -1 }]), ...range(5, (one): Key => [8300 + one * 280, { y: one % 2 ? 0 : -h * 0.014, r: 0 }, SOFT])]);
    p.say('cheep', 500, 1100, 6000);
    p.say('gust', fall + 200, winter + 100);
    p.say('squeak', opens - 60);
    p.say('hop', starts + 900, starts + 1300, starts + 1700, starts + 2100);
    p.voice('meow1', opens + 900);
    p.voice('purr', 8800);
  }],
  show: { shapes: ['bone', 'heart', 'paw'], colors: ['#e0b263', '#d8303c', '#8cc85c', '#fff'] },
};
export default day;
