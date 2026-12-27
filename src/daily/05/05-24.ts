/** Scavenger Hunt Day: a list is ticked off, and each tile found is dropped in a bag; arrows lead over the page and back to the cat's own tail, with a bow on it. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

/** The five things on the list, each 40 x 40. */
const FINDS = [
  '<path d="M6 36 C4 20 16 4 36 3 C36 20 26 32 12 32 Z" fill="#8ab8e8" stroke="#28406c" stroke-width="2" stroke-linejoin="round"/><path d="M5 37 C12 24 20 16 32 7 M14 26 L22 28 M18 20 L28 21" fill="none" stroke="#28406c" stroke-width="1.700" stroke-linecap="round"/>',
  '<path d="M4 26 C2 14 14 7 24 9 C34 10 40 20 36 28 C32 36 8 37 4 26 Z" fill="#a8a4b0" stroke="#4c485c" stroke-width="2.200"/><path d="M12 18 C16 14 20 13 24 14" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity="0.800"/>',
  '<path d="M8 36 C2 18 14 4 35 4 C37 26 26 37 8 36 Z" fill="#e88c3c" stroke="#7a3c0c" stroke-width="2.200" stroke-linejoin="round"/><path d="M5 39 L28 12 M14 28 L14 18 M18 23 L28 24" fill="none" stroke="#7a3c0c" stroke-width="1.800" stroke-linecap="round"/>',
  '<path d="M20 36 C6 36 1 24 5 14 C10 4 30 4 35 14 C39 24 34 36 20 36 Z" fill="#f8c8b8" stroke="#8a4c3c" stroke-width="2.200" stroke-linejoin="round"/><path d="M20 35 V8 M17 35 C12 26 10 18 11 11 M23 35 C28 26 30 18 29 11" fill="none" stroke="#c87c68" stroke-width="1.900" stroke-linecap="round"/>',
  '<path d="M13 12 C13 6 27 6 27 12 V15 H13 Z" fill="#d8a868" stroke="#6a4010" stroke-width="2"/><path d="M5 17 C5 11 35 11 35 17 C35 20 33 21 31 21 H9 C7 21 5 20 5 17 Z" fill="#9c6c34" stroke="#5c3408" stroke-width="2.200"/><path d="M8 21 H32 C32 32 24 36 20 39 C16 36 8 32 8 21 Z" fill="#d89c50" stroke="#5c3408" stroke-width="2.200" stroke-linejoin="round"/><path d="M20 6 V2" stroke="#5c3408" stroke-width="3" stroke-linecap="round"/>',
] as const;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const [start, each] = [900, 640];
    const bagTall = Math.min(height * 0.34, width * 0.5);
    const bagY = Math.min(bottom, b.view.height) - bagTall * 0.5;
    const mouth = bagY - bagTall * 0.36;
    // The list hangs over the board, high up; nobody can say it was not there to read.
    const paper = Math.min(width * 0.42, height * 0.34);
    const listY = b.box.top + height * 0.36;
    const list = b.prop(svg('0 0 100 130', `<path d="M6 6 H94 V118 L84 124 L74 118 L64 124 L54 118 L44 124 L34 118 L24 124 L14 118 L6 122 Z" fill="#fffaec" stroke="#6a5c44" stroke-width="2.600" stroke-linejoin="round"/>${range(5, (one) => `<g transform="translate(12 ${12 + one * 21}) scale(0.450)">${FINDS[one]}</g><path d="M36 ${21 + one * 21} h30" stroke="#b8ac94" stroke-width="3" stroke-linecap="round"/><path d="M74 ${14 + one * 21} h14 v14 h-14 Z" fill="none" stroke="#6a5c44" stroke-width="1.800"/><path class="tick" d="M74 ${20 + one * 21} l5 6 l12 -15" fill="none" stroke="#3c9c4c" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join('')}`), b.mid.x, listY, paper, paper * 1.300);
    list.style.zIndex = '7';
    track(list, [[200, { y: -b.view.height, r: -20 }, OUT], [650, { y: 0, r: -5 }, SOFT], [850, { r: -3 }], [4550, {}, IN], [5000, { y: -b.view.height, r: 10 }]]);
    for (const [index, tick] of [...list.querySelectorAll('.tick')].entries()) tick.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { delay: start + index * each + 330, duration: 220, fill: 'both' });
    const back = '<path d="M14 26 C14 14 86 14 86 26 C86 34 14 34 14 26 Z" fill="#5c3c20" stroke="#3c2410" stroke-width="2.400"/>';
    const inside = b.prop(svg('0 0 100 100', back), b.mid.x, bagY, bagTall, bagTall);
    inside.style.zIndex = '4';
    const bag = b.prop(svg('0 0 100 100', '<path d="M14 26 C20 34 80 34 86 26 L92 88 C92 98 8 98 8 88 Z" fill="#c8986c" stroke="#3c2410" stroke-width="2.800" stroke-linejoin="round"/><path d="M24 30 C16 56 18 78 22 94 M76 30 C84 56 82 78 78 94" fill="none" stroke="#a87848" stroke-width="2.400"/><path d="M34 52 H66 V76 H34 Z" fill="#d8ac80" stroke="#3c2410" stroke-width="2.200" stroke-linejoin="round"/><path d="M34 58 H66" stroke="#3c2410" stroke-width="1.800"/><circle cx="50" cy="65" r="3" fill="#f0c860" stroke="#3c2410" stroke-width="1.500"/>'), b.mid.x, bagY, bagTall, bagTall);
    bag.style.zIndex = '6';
    const leaves = 4600;
    const bagKeys: Key[] = [[150, { y: b.view.height * 0.6 }, OUT], [600, { y: 0 }]];
    for (const index of range(5, (one) => one)) { const at = start + index * each + 520; bagKeys.push([at, { sy: 1, sx: 1 + index * 0.030 }, OUT], [at + 90, { sy: 0.920, sx: 1.060 + index * 0.030 }, SOFT], [at + 200, { sy: 1, sx: 1.030 + index * 0.030 }]); }
    // Too full to be carried with dignity: it hops.
    const hops = range(6, (one): Key => [leaves + (one + 1) * 150, { x: ((one + 1) / 6) * (b.view.width / 2 + bagTall), y: one % 2 ? 0 : -bagTall * 0.140, r: one % 2 ? 6 : -4 }]);
    track(bag, [...bagKeys, [leaves, { x: 0, y: 0 }], ...hops]);
    track(inside, [...bagKeys, [leaves, { x: 0, y: 0 }], ...hops]);
    for (const tile of b.tiles) {
      const kind = (tile.row * 2 + tile.col * 3 + (tile.row % 3)) % 5;
      const at = start + kind * each + b.random() * 200;
      const find = cover(tile, 'inset:-6%;z-index:6', `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block">${FINDS[kind]}</svg>`);
      track(find, [[at - 120, { s: 0, r: -40 }, OUT], [at + 60, { s: 1.200, r: 6 }], [at + 130, { s: 1, r: 0 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at - 60, { o: 1 }], [at + 60, { o: 0 }]]);
      const [x, y] = [b.mid.x - tile.x, mouth - tile.y];
      tile.el.style.zIndex = '5';
      track(tile.el, [[at + 130, { x: 0, y: 0 }, OUT], [at + 330, { x: x * 0.600, y: Math.min(y * 0.300, y - bagTall * 0.500), r: 60, s: 1.100 }, IN], [at + 560, { x: x + (b.random() - 0.5) * bagTall * 0.400, y: y + bagTall * 0.160, r: 160, s: 0.500 }], [at + 570, { o: 0 }]]);
    }
    b.say('swish', 250);
    b.say('tok', ...range(5, (one) => start + one * each + 340));
    b.say('rattle', start + 500, start + 500 + each * 2, start + 500 + each * 4);
    b.say('hop', leaves + 60, leaves + 360, leaves + 660);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#9cd8f0, #e8f4d0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const span = Math.min(w, h * 1.5);
    const X = (part: number) => mid + (part - 0.5) * span;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V40 C90 20 170 50 260 34 C320 24 360 36 400 28 V100 Z" fill="#b0dc8c"/><path d="M0 100 V72 C120 60 270 80 400 66 V100 Z" fill="#8cc86c"/></svg>', mid, w, h * 0.36);
    // A garden with three floors to it: the lawn, a shed roof, a branch.
    const lawn = p.floor - h * 0.050;
    const roof = p.floor - h * 0.32;
    const branch = p.floor - h * 0.58;
    const shed = span * 0.34;
    p.prop(svg('0 0 100 80', '<path d="M8 80 V18 H92 V80 Z" fill="#d89868" stroke="#5c3418" stroke-width="2.600"/><path d="M8 32 H92 M8 46 H92 M8 60 H92 M8 72 H92" stroke="#b87848" stroke-width="1.800"/><path d="M-2 10 H102 L98 21 H2 Z" fill="#7a5470" stroke="#38203c" stroke-width="2.600" stroke-linejoin="round"/><path d="M36 80 V38 H64 V80 Z" fill="#8c5c40" stroke="#5c3418" stroke-width="2.400"/><circle cx="58" cy="60" r="2.400" fill="#f0c860"/>').replace('<svg ', '<svg preserveAspectRatio="none" '), X(0.74), shed, h * 0.31, lawn);
    p.prop(svg('0 0 120 170', '<path d="M34 170 C44 140 40 90 36 40 H56 C54 90 56 140 70 170 Z" fill="#9a6c44" stroke="#4a2c14" stroke-width="2.800" stroke-linejoin="round"/><path d="M48 62 C70 54 96 58 122 52 L122 58 C98 68 74 68 52 78 Z" fill="#9a6c44" stroke="#4a2c14" stroke-width="2.600" stroke-linejoin="round"/><g fill="#6ab44c" stroke="#1f5a24" stroke-width="2.600"><circle cx="16" cy="36" r="24"/><circle cx="46" cy="16" r="28"/><circle cx="80" cy="24" r="22"/></g><g fill="#6ab44c"><circle cx="16" cy="36" r="22"/><circle cx="46" cy="16" r="26"/><circle cx="80" cy="24" r="20"/></g><circle cx="120" cy="50" r="9" fill="#6ab44c" stroke="#1f5a24" stroke-width="2.400"/>'), X(0.22), h * 0.62, h * 0.88, lawn + h * 0.010);
    const size = Math.min(h * 0.19, span * 0.26);
    // Where it goes, and where an arrow is found each time.
    const stops: [x: number, foot: number, turn: number][] = [[0.5, lawn, 0], [0.88, lawn, -90], [0.82, roof, 180], [0.44, branch, 90], [0.16, lawn, 0], [0.5, lawn, 90]];
    const arrives: number[] = [900];
    const keys: Key[] = [[900, { x: X(0.5), y: 0 }]];
    const ways: Keyframe[] = [];
    const total = 5600;
    let at = 900;
    for (const [index, [part, foot]] of stops.slice(1).entries()) {
      const [px, pf] = stops[index]!;
      const far = Math.abs(part - px);
      const level = Math.abs(foot - pf) < 1;
      const ms = level ? 550 + far * 900 : 700;
      const way = part >= px ? 1 : -1;
      ways.push({ offset: (at - 900) / total, transform: `scaleX(${way})` });
      const beats = 6;
      for (const step of range(beats, (one) => one)) {
        const done = (step + 1) / beats;
        const rise = level ? (step % 2 ? 0 : -h * 0.020) : -Math.sin(done * Math.PI) * h * 0.140;
        keys.push([at + done * ms, { x: X(px + (part - px) * done), y: pf - lawn + (foot - pf) * done + rise, r: level ? 0 : way * (done < 0.5 ? -24 : 16) * (step === beats - 1 ? 0 : 1) }]);
      }
      at += ms;
      ways.push({ offset: (at - 1 - 900) / total, transform: `scaleX(${way})` });
      arrives.push(at);
      p.say(level ? 'scuttle' : 'hop', at - ms + 40);
      at += 320;
      keys.push([at, {}]);
    }
    const home = arrives.at(-1)!;
    for (const [index, [part, foot, turn]] of stops.slice(0, 5).entries()) {
      // Each one hangs in the air over the place, big enough to be believed.
      const sign = p.prop(svg('0 0 60 40', '<path d="M4 13 H32 V3 L57 20 L32 37 V27 H4 Z" fill="#ff7a5c" stroke="#7a2414" stroke-width="3" stroke-linejoin="round"/><path d="M9 17 H34" stroke="#ffd0b8" stroke-width="3" stroke-linecap="round"/>'), X(part), size * 0.62, size * 0.413, foot - size * 0.900);
      sign.style.transformOrigin = '50% 50%';
      const shows = Math.max(250, arrives[index]! - 260);
      track(sign, [[shows, { s: 0, r: turn - 60, o: 0 }], [shows + 10, { o: 1 }, OUT], [shows + 220, { s: 1.250, r: turn + 6 }, SOFT], [shows + 340, { s: 1, r: turn }], [home, { s: 1 }], [home + 300, { o: index ? 0.900 : 0 }]]);
      p.say('pop', shows);
    }
    const runner = p.prop(`<div class="way" style="position:absolute;inset:0">${sideSvg(0)}</div>`, 0, size, size * 0.600, lawn);
    track(runner, [...keys, [home + 330, { o: 1 }], [home + 331, { o: 0 }]]);
    const span01 = ways.filter(({ offset }) => (offset as number) <= 1);
    runner.querySelector('.way')!.animate([...span01, { offset: 1, transform: 'scaleX(1)' }], { delay: 900, duration: total, fill: 'both' });
    // The last one points down. It looks at the ground. It looks round.
    const tall = size * 1.350;
    const last = p.prop(svg('0 0 60 40', '<path d="M4 13 H32 V3 L57 20 L32 37 V27 H4 Z" fill="#ffd45c" stroke="#7a5414" stroke-width="3" stroke-linejoin="round"/>'), X(0.5) + tall * 0.5, size * 0.8, size * 0.533, lawn - tall * 0.92);
    last.style.transformOrigin = '50% 50%';
    track(last, [[home + 300, { s: 0, r: 30, o: 0 }], [home + 310, { o: 1 }, OUT], [home + 560, { s: 1.200, r: 96 }, SOFT], [home + 680, { s: 1, r: 90 }], ...range(5, (one): Key => [home + 1000 + one * 330, { y: one % 2 ? 0 : h * 0.030 }, SOFT])]);
    const BOW = '<g class="bow"><path d="M46 44 C38 35 33 41 36 46 C33 51 39 55 46 47 C53 55 60 51 56 46 C60 40 53 35 46 44 Z" fill="#e0486c" stroke="#6a1430" stroke-width="1.500" stroke-linejoin="round"/><circle cx="46" cy="45.500" r="2.600" fill="#ff8aa4" stroke="#6a1430" stroke-width="1.200"/></g>';
    const sits = (mood: 'calm' | 'happy') => p.prop(catSitSvg(0, mood).replace(/<\/svg>$/, `${BOW}</svg>`), X(0.5), tall * 0.78, tall, lawn + h * 0.010);
    const calm = sits('calm');
    const glad = sits('happy');
    const finds = home + 1500;
    track(calm, [[home + 330, { o: 0 }], [home + 331, { o: 1 }], [home + 700, { r: 0 }, SOFT], [home + 950, { r: -8 }, SOFT], [home + 1250, { r: 12 }], [finds, { o: 1 }], [finds + 1, { o: 0 }]]);
    track(glad, [[finds, { o: 0, r: 12 }], [finds + 1, { o: 1 }, OUT], [finds + 180, { y: -h * 0.080, r: 0 }, IN], [finds + 360, { y: 0 }, OUT], [finds + 540, { y: -h * 0.060 }, IN], [finds + 720, { y: 0 }], [Math.min(9400, finds + 1100), { r: 7 }, SOFT], [Math.min(9850, finds + 1500), { r: 0 }]]);
    for (const index of range(8, (one) => one)) {
      const angle = (index / 8) * Math.PI * 2;
      const star = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 L12.500 7.500 L19 8 L14 12.300 L15.800 19 L10 15.300 L4.200 19 L6 12.300 L1 8 L7.500 7.500 Z" fill="#ffd45c" stroke="#7a5414" stroke-width="1.300" stroke-linejoin="round"/></svg>', X(0.5) + tall * 0.33, h * 0.040, h * 0.040, lawn - tall * 0.24);
      track(star, [[finds, { s: 0, o: 0 }], [finds + 10, { o: 1 }, OUT], [finds + 500, { x: Math.cos(angle) * tall * 0.6, y: Math.sin(angle) * tall * 0.6, s: 1.100, r: 90 }, IN], [finds + 900, { o: 0, s: 0.500 }]]);
    }
    p.voice('meow3', home + 800, 1.100, 0.350);
    p.say('jingle', finds);
    p.voice('meow2', finds + 100, 1.200);
  }],
  show: { shapes: ['star', 'leaf', 'heart'], colors: ['#ff7a5c', '#ffd45c', '#e0486c', '#8ab8e8'] },
};
export default day;
