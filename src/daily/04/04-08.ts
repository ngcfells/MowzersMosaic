/** Zoo Lovers Day: the bars of the grid lift like gates, and the tiles tiptoe out while the keeper sleeps; the animals walk past a glass with cats on sofas behind it, and read the sign. */
import { IN, OUT, SOFT, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg, dogCoat, dogFace } from '../../ui/pets';

const KEEPER = svg('0 0 80 100', `<path d="M15 98 V40 M55 80 V98" fill="none" stroke="#6b4014" stroke-width="5.500" stroke-linecap="round"/><path d="M12 74 H60 V82 H12 Z" fill="#a8703c" stroke="#4a2a0c" stroke-width="2.200" stroke-linejoin="round"/><path d="M22 72 C18 50 24 40 38 40 C54 40 58 54 56 72 Z" fill="#7a8a5c" stroke="#3a4426" stroke-width="2.200" stroke-linejoin="round"/><path d="M40 70 H62 V94 H70" fill="none" stroke="#3a4426" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 70 H62 V94 H70" fill="none" stroke="#5f6e44" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M47 47 C52 52 54 58 58 65" fill="none" stroke="#3a4426" stroke-width="10.500" stroke-linecap="round"/><path d="M47 47 C52 52 54 58 57 63.500" fill="none" stroke="#7a8a5c" stroke-width="6.600" stroke-linecap="round"/><circle cx="59.500" cy="67" r="5" fill="#9c6a3f" stroke="#3e2814" stroke-width="2"/>${dogFace(38, 27, 15, dogCoat(0))}<path d="M27 23 q4 3 7 0 M41 23 q4 3 7 0" stroke="#2c1a10" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M20 18 C22 4 54 4 56 18 Z" fill="#5f6e44" stroke="#3a4426" stroke-width="2"/><path d="M18 18 H64" stroke="#3a4426" stroke-width="4" stroke-linecap="round"/><g><circle cx="30" cy="62" r="5" fill="none" stroke="#d9b030" stroke-width="2"/><path d="M30 67 V76 h3 M34 65 L38 73" stroke="#d9b030" stroke-width="2.200" fill="none"/></g>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height, bottom, right } = b.box;
    // One gate for a column on a small board, for two or three on a big one.
    const bars = Math.min(16, b.cols + 1);
    const thick = Math.max(4, Math.min(8, b.size * 0.24));
    for (const index of range(bars, (one) => one)) {
      const bar = b.prop('', left + (index / (bars - 1)) * width, b.mid.y, thick, height * 1.05);
      bar.style.cssText += `;background:linear-gradient(90deg, #5c6470, #b8c2ce 45%, #4a525c);border-radius:${thick}px;z-index:4`;
      const at = 1250 + index * 55;
      track(bar, [[350 + index * 20, { y: -height * 1.3, o: 0 }], [360 + index * 20, { o: 1 }, IN], [720 + index * 20, { y: 0 }], [at, {}, SOFT], [at + 520, { y: -height * 0.35 }], [at + 600, { y: -height * 0.33 }], [at + 900, {}, IN], [at + 1350, { y: -height * 1.4, o: 0 }]]);
    }
    const tall = Math.min(height * 0.44, width * 0.48);
    const keeper = b.prop(KEEPER, right - tall * 0.44, bottom - tall / 2, tall * 0.8, tall);
    keeper.style.zIndex = '4';
    keeper.style.transformOrigin = '50% 100%';
    track(keeper, [[250, { x: b.view.width * 0.6 }, OUT], [700, { x: 0 }], ...range(7, (one): Key => [1000 + one * 560, { sy: one % 2 ? 1 : 1.035, r: one % 2 ? 0 : 1.4 }, SOFT]), [4950, {}, IN], [5450, { x: b.view.width * 0.6 }]]);
    for (const index of range(6, (one) => one)) {
      const z = b.prop(svg('0 0 20 20', '<path d="M3 3 H17 L3 17 H17" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 3 H17 L3 17 H17" fill="none" stroke="#4a5cc0" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"/>'), right - tall * 0.62, bottom - tall * 0.95, tall * 0.13);
      z.style.zIndex = '4';
      const at = 1000 + index * 620;
      track(z, [[at, { s: 0.4, o: 0 }], [at + 60, { o: 1 }, OUT], [at + 900, { s: 1.3, x: -tall * 0.2, y: -tall * 0.36, r: 14 }], [at + 1100, { o: 0 }]]);
    }
    // Three steps, and they stand still, for he moved. Then on.
    for (const tile of b.tiles) {
      const wait = 1750 + ((tile.x - left) / width) * 700 + (tile.row % 3) * 60;
      const far = tile.x - left + b.size * 2 + left;
      const step = far / 11;
      const keys: Key[] = [[wait, { y: 0 }]];
      let at = wait;
      for (const one of range(11, (index) => index)) {
        // Everybody at the same moment.
        const next = at + 150;
        keys.push([at + 75, { y: -b.size * 0.3, x: -step * (one + 0.5), r: one % 2 ? 9 : -9 }], [next, { y: 0, x: -step * (one + 1), r: 0 }]);
        at = next;
        if (one === 3) { at = Math.max(at + 200, 3350 + (tile.row % 3) * 30); keys.push([at, {}]); }
      }
      track(tile.el, keys);
    }
    b.say('clank', 720, 1300);
    b.say('servo', 1500);
    b.say('scuttle', 1950, 2300, 3500, 4000);
    b.say('horn', 2850);
    b.voice('snicker', 4400);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#7a9a8a, #5c7a6c)');
    const floor = p.floor;
    // Behind the glass: a sitting room, with those who live in it.
    const [glassWide, glassTall] = [Math.min(w * 0.94, h * 1.5), h * 0.52];
    const glassFoot = floor - h * 0.22;
    const room = p.prop('<svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H300 V120 H0 Z" fill="#f3ddb8"/><path d="M0 92 H300 V120 H0 Z" fill="#b07a50"/><g fill="#e6c894"><path d="M20 0 H34 V92 H20 Z M70 0 H84 V92 H70 Z M120 0 H134 V92 H120 Z M170 0 H184 V92 H170 Z M220 0 H234 V92 H220 Z M270 0 H284 V92 H270 Z"/></g></svg>', mid, glassWide, glassTall, glassFoot);
    room.style.border = '6px solid #3a4a44';
    room.style.boxSizing = 'border-box';
    const inFoot = glassFoot - h * 0.035;
    const sofa = Math.min(glassWide * 0.46, h * 0.62);
    const sofaX = mid - glassWide * (phone ? 0.16 : 0.2);
    p.prop(svg('0 0 140 60', '<path d="M12 40 V14 C12 4 24 4 30 4 H110 C116 4 128 4 128 14 V40 Z" fill="#c0485c" stroke="#5c1a28" stroke-width="2.400"/><path d="M70 5 V34" stroke="#5c1a28" stroke-width="1.800"/><path d="M4 26 C4 16 20 16 20 26 V34 H120 V26 C120 16 136 16 136 26 V52 H4 Z" fill="#d9607a" stroke="#5c1a28" stroke-width="2.400" stroke-linejoin="round"/><path d="M14 52 V59 M126 52 V59" stroke="#5c1a28" stroke-width="5" stroke-linecap="round"/>'), sofaX, sofa, sofa * 0.43, inFoot);
    const cat = h * 0.23;
    const seat = inFoot - sofa * 0.17;
    const lies = p.prop(curledCat(1), sofaX - sofa * 0.2, cat * 0.92, cat * 0.46, seat);
    track(lies, range(8, (one): Key => [one * 1300, { sy: one % 2 ? 1.06 : 1 }, SOFT]));
    const reads = p.prop(catSitSvg(3, 'calm', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catHold(catCoat(3), '<g transform="translate(25 46) rotate(-3)"><path d="M-17 -10 L0 -7 L17 -10 V9 L0 12 L-17 9 Z" fill="#fffbe8" stroke="#4a4034" stroke-width="1.600" stroke-linejoin="round"/><path d="M0 -7 V12 M-13 -5 L-4 -3 M-13 0 L-4 2 M4 -3 L13 -5 M4 2 L13 0" stroke="#4a4034" stroke-width="1.200"/></g>', [[-1, [8.5, 48]], [1, [41.5, 47]]])}</svg>`), sofaX + sofa * 0.18, cat * 0.78, cat, seat);
    track(reads, [[3000, { r: 0 }, SOFT], [3300, { r: 5 }], [4800, {}, SOFT], [5200, { r: 0 }]]);
    // The one on the lamp's side comes up to the glass.
    const glassX = mid + glassWide * (phone ? 0.3 : 0.27);
    p.prop(svg('0 0 40 100', '<path d="M20 30 V96 M8 97 H32" stroke="#5c4030" stroke-width="4" stroke-linecap="round"/><path d="M6 32 L13 4 H27 L34 32 Z" fill="#ffe08a" stroke="#8a6414" stroke-width="2.200" stroke-linejoin="round"/>'), mid + glassWide * 0.44, h * 0.13, h * 0.36, inFoot);
    const curious = p.prop(catSitSvg(0, 'happy'), glassX, cat * 0.86, cat * 1.1, inFoot + h * 0.02);
    // A visitor's flipper on one side, a paw on the other.
    const meet = 7200;
    track(curious, [[meet - 1700, { x: -glassWide * 0.05, s: 0.8, r: 0 }], ...range(4, (one): Key => [meet - 1700 + (one + 1) * 150, { x: -glassWide * 0.05 * (1 - (one + 1) / 4), y: one % 2 ? 0 : -h * 0.02, s: 0.8 + (one + 1) * 0.05 }]), [meet, { r: 0 }, SOFT], [meet + 300, { r: -10 }, SOFT], [meet + 900, { r: 8 }, SOFT], [meet + 1500, { r: -8 }, SOFT], [meet + 2100, { r: 0 }]]);
    // The glass itself.
    p.prop('<svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0 L70 0 L20 120 L-0 120 V70 Z M90 0 H104 L54 120 H40 Z M230 0 H262 L212 120 H180 Z" fill="#fff" opacity="0.2"/><path d="M100 0 V120 M200 0 V120" stroke="#3a4a44" stroke-width="2"/></svg>', mid, glassWide, glassTall, glassFoot);
    p.prop('', mid, w, h * 0.2).style.background = 'linear-gradient(#c8b89a, #a08c6c)';
    // The sign: a cat, its dinner, and how many hours it sleeps.
    const signX = mid - glassWide * (phone ? 0.36 : 0.4);
    const sign = Math.min(h * 0.24, w * 0.26);
    p.prop(svg('0 0 80 90', '<path d="M40 50 V90" stroke="#5c4030" stroke-width="6"/><path d="M3 3 H77 V56 H3 Z" fill="#2f6a4c" stroke="#f6ead0" stroke-width="3" stroke-linejoin="round"/><g fill="#f6ead0"><path d="M12 30 C10 20 14 18 14 10 L20 15 H26 L32 10 C32 18 36 20 34 30 C30 37 16 37 12 30 Z"/><path d="M44 12 H70 M44 19 H64" stroke="#f6ead0" stroke-width="3"/><path d="M12 46 L18 42 V50 Z M17 46 C20 40 32 40 35 46 C32 52 20 52 17 46 Z"/><path d="M50 32 h16 v0 M44 34 H72 V46 H44 Z M44 28 V50 M72 40 V50" stroke="#f6ead0" stroke-width="2.600" fill="none"/></g><circle cx="19" cy="24" r="1.800" fill="#2f6a4c"/><circle cx="27" cy="24" r="1.800" fill="#2f6a4c"/>'), signX, sign * 0.89, sign, floor - h * 0.13);
    // The visitors. Each stops, reads, looks in, and goes on.
    const foot = floor - h * 0.012;
    const visitors: readonly [html: string, wide: number, tall: number, at: number, stop: number][] = [
      [svg('0 0 120 90', '<path d="M12 40 C2 44 2 60 6 66" fill="none" stroke="#6a7484" stroke-width="4" stroke-linecap="round"/><path d="M14 88 V46 C14 22 34 16 56 18 C74 18 84 28 84 46 V88 H68 V66 H34 V88 Z" fill="#9aa6b8" stroke="#4a5464" stroke-width="2.400" stroke-linejoin="round"/><path d="M78 20 C96 10 112 22 110 42 C110 58 116 66 116 76 C116 84 106 84 106 76 C106 68 98 64 94 54 C82 54 74 40 78 20 Z" fill="#a8b4c4" stroke="#4a5464" stroke-width="2.400" stroke-linejoin="round"/><path d="M80 18 C62 14 58 38 68 50 C80 50 88 36 86 24 Z" fill="#8a96aa" stroke="#4a5464" stroke-width="2.200" stroke-linejoin="round"/><circle cx="98" cy="32" r="2.600" fill="#17120f"/><path d="M94 52 L102 60" stroke="#fffbe8" stroke-width="4" stroke-linecap="round"/><path d="M84 12 h20 l-3 -9 h-14 Z M78 12 H110" fill="#e0a030" stroke="#7a4c10" stroke-width="2.200" stroke-linejoin="round"/>'), h * 0.46, h * 0.35, 700, phone ? 0.62 : 0.36],
      [svg('0 0 80 170', '<path d="M14 96 C6 100 6 112 8 118" fill="none" stroke="#8a5a28" stroke-width="3" stroke-linecap="round"/><path d="M16 168 V104 C16 88 32 84 46 88 L50 40 C50 28 62 28 62 40 V104 C62 110 60 114 58 118 V168 H49 V124 H27 V168 Z" fill="#f3c860" stroke="#8a5a28" stroke-width="2.400" stroke-linejoin="round"/><path d="M48 30 C46 16 58 12 66 18 L80 28 C84 34 78 40 72 38 C62 40 50 40 48 30 Z" fill="#f3c860" stroke="#8a5a28" stroke-width="2.400" stroke-linejoin="round"/><path d="M52 16 L49 5 M60 14 L61 3" stroke="#8a5a28" stroke-width="3" stroke-linecap="round"/><circle cx="49" cy="4" r="3" fill="#8a5a28"/><circle cx="61" cy="3" r="3" fill="#8a5a28"/><circle cx="64" cy="24" r="2.400" fill="#17120f"/><g fill="#b87830"><path d="M52 46 h7 v8 h-7 Z M54 62 h7 v9 h-7 Z M49 78 h8 v8 h-8 Z M22 96 h9 v9 h-9 Z M36 98 h10 v9 h-10 Z M52 98 h7 v9 h-7 Z M28 110 h9 v7 h-9 Z"/></g><path d="M50 56 C54 60 60 60 63 57 V64 C58 68 53 67 50 64 Z" fill="#e0405c" stroke="#7a1426" stroke-width="1.400"/>'), h * 0.34, h * 0.72, 2700, phone ? 0.5 : 0.5],
      [svg('0 0 50 70', '<path d="M10 66 H22 M28 66 H40" stroke="#f0a030" stroke-width="6" stroke-linecap="round"/><path d="M8 62 C2 30 10 6 26 6 C42 6 48 30 42 62 C34 68 16 68 8 62 Z" fill="#2c3444" stroke="#12161f" stroke-width="2.200"/><path d="M16 62 C12 40 16 24 28 22 C40 24 42 44 38 62 C32 66 22 66 16 62 Z" fill="#fff"/><path d="M38 15 L50 19 L38 23 Z" fill="#f0a030" stroke="#8a5410" stroke-width="1.400" stroke-linejoin="round"/><circle cx="33" cy="15" r="2.800" fill="#fff"/><circle cx="34" cy="15" r="1.400" fill="#12161f"/><path d="M12 30 C4 40 4 48 6 54" fill="none" stroke="#12161f" stroke-width="5" stroke-linecap="round"/>'), h * 0.19, h * 0.27, 5000, 0],
    ];
    for (const [index, [html, wide, tall, at, stop]] of visitors.entries()) {
      const last = index === 2;
      const goal = last ? glassX - wide * 0.55 : w * stop;
      const one = p.prop(html, 0, wide, tall, foot);
      const stride = (from: number, to: number, start: number, end: number): Key[] => range(8, (step): Key => [start + ((step + 1) / 8) * (end - start), { x: from + ((to - from) * (step + 1)) / 8, y: step % 2 ? 0 : -h * 0.012, r: step % 2 ? 1.600 : -1.600 }]);
      const arrive = at + 1400;
      track(one, [[at, { x: -wide }], ...stride(-wide, goal, at, arrive), [arrive + 150, { r: 0 }, SOFT], [arrive + 400, { r: last ? -6 : 5 }, SOFT], [arrive + 800, { r: last ? 5 : -3 }], [arrive + 1050, { r: 0 }], ...(last ? [[meet + 300, {}, SOFT] as Key, [meet + 900, { r: -8 }, SOFT] as Key, [meet + 1500, { r: 8 }, SOFT] as Key, [meet + 2100, { r: 0 }] as Key] : stride(goal, w + wide, arrive + 1100, arrive + 2700))]);
      p.say('stomp', at + 300, at + 800);
    }
    const spark = p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff6a84" stroke="#8a1c34" stroke-width="1.800"/>'), glassX - cat * 0.2, h * 0.06, h * 0.056, glassFoot - cat * 1.16);
    track(spark, [[meet + 800, { s: 0, o: 0 }], [meet + 810, { o: 1 }, OUT], [meet + 1100, { s: 1.200 }, SOFT], [meet + 1300, { s: 1 }]]);
    p.say('shutter', 4300);
    p.voice('purr', 1200);
    p.voice('meow1', meet + 500);
    p.voice('trill1', meet + 1300);
  }],
  show: { shapes: ['paw', 'leaf', 'heart'], colors: ['#f3c860', '#9aa6b8', '#d9607a', '#7ab08a'] },
};
export default day;
