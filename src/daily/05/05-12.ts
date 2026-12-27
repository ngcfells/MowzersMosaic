/** Limerick Day: the tiles jump off in five hops, long, long, short, short, long; an owl and a cat sail out in a pea-green boat, and the runcible moon dances with them. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5400, (b) => {
    const { top, width, height, bottom } = b.box;
    // Five lines. The first two and the last are long, and they rhyme: they go the same way.
    const LINES = [{ at: 700, long: true, way: 1 }, { at: 1450, long: true, way: 1 }, { at: 2200, long: false, way: -1 }, { at: 2650, long: false, way: -1 }, { at: 3150, long: true, way: 1 }];
    for (const tile of b.tiles) {
      const index = Math.min(4, Math.floor(((tile.y - top) / height) * 5));
      const { at: first, long, way } = LINES[index]!;
      const part = way > 0 ? 1 - (tile.x - b.box.left) / width : (tile.x - b.box.left) / width;
      const at = first + part * 170;
      const feet = long ? 3 : 2;
      const beat = long ? 340 : 300;
      const floor = bottom - tile.y - (b.rows - 1 - tile.row) * b.size * 0.12;
      const far = way * b.view.width * (long ? 1.15 : 1.05);
      const keys: Key[] = [[at - 150, { sy: 1 }, SOFT], [at - 30, { sy: 0.7, y: b.size * 0.16 }, OUT]];
      for (const foot of range(feet, (one) => one)) {
        const start = at + foot * beat;
        const [from, to] = [(foot / feet) * far, ((foot + 1) / feet) * far];
        const base = foot ? floor : 0;
        keys.push([start + beat * 0.45, { x: from + (to - from) * 0.5, y: Math.min(base, floor) - height * (long ? 0.24 : 0.13), sy: 1.12, r: way * 10 }, IN], [start + beat * 0.95, { x: to, y: floor, sy: 0.75, r: 0 }, OUT]);
      }
      track(tile.el, keys);
    }
    for (const { at, long } of LINES) {
      for (const foot of range(long ? 3 : 2, (one) => one)) {
        const beat = long ? 340 : 300;
        b.say(long ? 'drum-low' : 'tok', at + (foot + 0.95) * beat);
      }
      b.say('hop', at);
    }
    b.say('jingle', 4500);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#1c2454, #3c4c8c 60%, #6a7cb8)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const stars = p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${range(36, (one) => `<circle cx="${((one * 0.618) % 1) * 400}" cy="${((one * 0.377) % 1) * 190}" r="${0.8 + (one % 3) * 0.6}" fill="#fff6d8"/>`).join('')}</svg>`, mid, w, h * 0.74, p.floor - h * 0.3);
    track(stars, range(9, (one): Key => [one * 1200, { o: one % 2 ? 1 : 0.6 }, SOFT]));
    const waves = phone ? 7 : 16;
    const WAVE = (fill: string, line: string) => `<svg viewBox="0 0 ${waves * 40} 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V12 ${range(waves, (one) => `C${one * 40 + 10} -2 ${one * 40 + 20} -2 ${one * 40 + 26} 8 C${one * 40 + 30} 14 ${one * 40 + 36} 14 ${one * 40 + 40} 12`).join(' ')} V100 Z" fill="${fill}" stroke="${line}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
    const far = p.prop(WAVE('#34508c', '#8ab0d8'), mid, w * 1.2, h * 0.26, p.floor);
    track(far, range(9, (one): Key => [one * 1200, { x: one % 2 ? w * 0.03 : -w * 0.03 }, SOFT]));
    const beat = 600;
    const dance = 4200;
    // The moon looks on; and when the tune has got into it, comes down for a dance.
    const big = Math.min(h * 0.3, w * 0.34);
    const homeX = mid + (phone ? w * 0.26 : h * 0.62);
    const moonFoot = p.floor - h * 0.62;
    const MOON = (glad: boolean) => svg('0 0 100 100', `<circle cx="50" cy="50" r="49" fill="#fff6d0" opacity="0.22"/><circle cx="50" cy="50" r="37" fill="#fff3c4" stroke="#e0c070" stroke-width="2"/><circle cx="30" cy="62" r="5" fill="#ecd690"/><circle cx="68" cy="34" r="4" fill="#ecd690"/>${glad ? '<path d="M32 44 q6 -7 12 0 M56 44 q6 -7 12 0" fill="none" stroke="#6a5010" stroke-width="3" stroke-linecap="round"/><path d="M36 56 C40 72 60 72 64 56 Z" fill="#a8583c" stroke="#6a5010" stroke-width="2.4" stroke-linejoin="round"/>' : '<circle cx="38" cy="44" r="3.4" fill="#6a5010"/><circle cx="62" cy="44" r="3.4" fill="#6a5010"/><path d="M42 60 q8 6 16 0" fill="none" stroke="#6a5010" stroke-width="3" stroke-linecap="round"/>'}<circle cx="28" cy="54" r="4.4" fill="#f8b890" opacity="0.7"/><circle cx="72" cy="54" r="4.4" fill="#f8b890" opacity="0.7"/>`);
    const steps = 8;
    const overX = mid - homeX;
    const jig: Key[] = [[0, { r: 0 }], [2600, { r: 0 }, SOFT], [2900, { r: 8 }, SOFT], [3200, { r: -8 }, SOFT], [3500, { r: 8 }, SOFT], [dance, { r: 0 }, SOFT], ...range(steps, (one): Key[] => {
      const x = overX * (0.55 + 0.45 * Math.sin((one / steps) * Math.PI * 2 + 0.6)) + overX * 0.2;
      return [[dance + (one + 0.5) * beat, { x, y: h * 0.02, r: one % 2 ? 22 : -22, sy: 1.04 }, SOFT], [dance + (one + 1) * beat, { y: h * 0.09, r: 0, sy: 0.94 }, SOFT]];
    }).flat(), [9500, { x: overX * 0.4, y: h * 0.04, sy: 1 }]];
    const calm = p.prop(MOON(false), homeX, big, big, moonFoot);
    const glad = p.prop(MOON(true), homeX, big, big, moonFoot);
    for (const one of [calm, glad]) one.style.transformOrigin = '50% 50%';
    track(calm, [...jig.slice(0, 5), [3500, { o: 0 }]]);
    track(glad, [[0, { o: 0 }], [3499, {}], [3500, { o: 1, r: 8 }, SOFT], ...jig.slice(6)]);
    // The boat, green as peas; a jar of honey in it, and the two of them. She has the paddle, he has the small guitar.
    const boat = Math.min(w * 0.74, h * 0.86);
    const boatFoot = p.floor - h * 0.08;
    const size = boat * 0.42;
    const sails = p.prop('', mid, boat, boat * 0.8, boatFoot);
    const add = (html: string, css: string) => { const one = document.createElement('div'); one.style.cssText = `position:absolute;${css}`; one.innerHTML = html; sails.append(one); return one; };
    const cat = add(catSitSvg(5, 'happy').replace(/<\/svg>$/, '<path d="M14 32 C20 38 30 38 36 32" fill="none" stroke="#e0709c" stroke-width="3.4" stroke-linecap="round"/><path d="M25 35 L18 31 V41 Z M25 35 L32 31 V41 Z" fill="#e0709c" stroke="#6a1c3c" stroke-width="1.2" stroke-linejoin="round"/></svg>'), `left:56%;bottom:20%;width:${size * 0.78}px;height:${size}px`);
    const owl = add(svg('0 0 60 70', '<path d="M8 20 L6 4 L18 12 C26 8 34 8 42 12 L54 4 L52 20 C58 34 56 56 46 64 C38 70 22 70 14 64 C4 56 2 34 8 20 Z" fill="#a87c50" stroke="#3a2410" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 40 C22 32 38 32 42 40 C46 54 40 64 30 65 C20 64 14 54 18 40 Z" fill="#f0dcb4"/><path d="M22 44 q3 3 6 0 M32 44 q3 3 6 0 M26 51 q3 3 6 0" fill="none" stroke="#a87c50" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="24" r="10" fill="#fff6e0" stroke="#3a2410" stroke-width="2"/><circle cx="40" cy="24" r="10" fill="#fff6e0" stroke="#3a2410" stroke-width="2"/><circle cx="22" cy="25" r="4.400" fill="#17120f"/><circle cx="38" cy="25" r="4.400" fill="#17120f"/><circle cx="23.500" cy="23.500" r="1.400" fill="#fff"/><circle cx="39.500" cy="23.500" r="1.400" fill="#fff"/><path d="M27 31 H33 L30 38 Z" fill="#f0a83c" stroke="#3a2410" stroke-width="1.500" stroke-linejoin="round"/><g transform="rotate(-18 34 52)"><path d="M40 49.500 H64 V54.500 H40 Z" fill="#6a3c1c" stroke="#2c1408" stroke-width="1.300"/><path d="M14 52 C14 42 24 42 28 46 C32 43 42 44 42 52 C42 60 32 61 28 58 C24 62 14 62 14 52 Z" fill="#e8a04c" stroke="#2c1408" stroke-width="1.600"/><circle cx="31" cy="52" r="3" fill="#2c1408"/><path d="M18 51 H62 M18 53.500 H62" stroke="#fff6dc" stroke-width="0.700"/></g><g class="wing"><path d="M8 34 C2 44 4 56 12 58 C22 60 28 56 29 51 C22 52 18 44 18 36 Z" fill="#8a6038" stroke="#3a2410" stroke-width="2" stroke-linejoin="round"/></g>'), `left:12%;bottom:21%;width:${size * 0.8}px;height:${size * 0.933}px`);
    const wing = owl.querySelector<SVGGElement>('.wing')!;
    wing.style.transformOrigin = '12px 36px';
    wing.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-6deg)' }], { delay: 900, duration: beat / 2, iterations: 29, easing: 'ease-in-out' });
    add(svg('0 0 200 70', '<path d="M4 8 C40 20 160 20 196 8 C190 46 168 66 140 68 H60 C32 66 10 46 4 8 Z" fill="#9ac84c" stroke="#3c5c14" stroke-width="3" stroke-linejoin="round"/><path d="M10 26 C50 38 150 38 190 26 M20 44 C60 54 140 54 180 44" fill="none" stroke="#6a9a2c" stroke-width="3"/><path d="M88 18 V-6 H112 V18 Z" fill="#f0b43c" stroke="#6a4408" stroke-width="2.200"/><path d="M86 -12 H114 V-5 H86 Z" fill="#fff3d0" stroke="#6a4408" stroke-width="2"/><path d="M93 3 H107 V12 H93 Z" fill="#fff3d0"/>'), 'left:0;right:0;bottom:-6%;height:44%');
    track(sails, [[0, { x: -w * 0.9 }, OUT], [2300, { x: 0, r: -2 }, SOFT], ...range(12, (one): Key => [2300 + (one + 1) * beat, { r: one % 2 ? -4 : 4, y: one % 2 ? 0 : -h * 0.014 }, SOFT])]);
    for (const [index, one] of [cat, owl].entries()) {
      one.style.transformOrigin = '50% 100%';
      track(one, [[2600, { r: 0 }], ...range(11, (step): Key => [2900 + step * beat, { r: ((step + index) % 2 ? 1 : -1) * 6, y: (step + index) % 2 ? -h * 0.014 : 0 }, SOFT])]);
    }
    const near = p.prop(WAVE('#2c4478', '#a8c8e8'), mid, w * 1.2, h * 0.14, p.floor);
    track(near, range(9, (one): Key => [one * 1100, { x: one % 2 ? -w * 0.04 : w * 0.04 }, SOFT]));
    for (const index of range(5, (one) => one)) {
      const at = 1500 + index * 1500;
      const note = p.prop(svg('0 0 40 40', '<path d="M22 31 V5 C24 12 33 12 32 21" fill="none" stroke="#ffe9a8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="16.500" cy="32" rx="7" ry="5.400" fill="#ffe9a8"/>'), mid - boat * 0.2, h * 0.07, h * 0.07, boatFoot - boat * 0.52);
      track(note, [[at, { s: 0.3, o: 0 }], [at + 100, { o: 1 }, OUT], [at + 700, { x: -h * 0.05, y: -h * 0.1, s: 1, r: -12 }, SOFT], [at + 1400, { x: h * 0.02, y: -h * 0.22, r: 12, o: 0 }]]);
    }
    p.say('splash', 400, 2300);
    p.say('pluck', ...range(14, (one) => 1000 + one * beat));
    p.say('hop', ...range(4, (one) => dance + (one * 2 + 1) * beat));
    p.voice('trill1', 3500, 1);
    p.voice('meow2', 6600, 1.1);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#fff3c4', '#9ac84c', '#ffe9a8', '#8ab0d8'] },
};
export default day;
