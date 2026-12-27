/** Mother's Day: a big paw washes each tile behind the ears, and they squirm away clean; a kitten's gift is hidden, found, hidden, and she acts surprised every time. */
import { IN, OUT, SOFT, cover, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catHold, catSitSvg, sitShoulder } from '../../ui/pets';

const HEART = '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff7a90" stroke="#8a2c44" stroke-width="1.8"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const strokes = Math.max(4, Math.min(5, Math.round(b.rows / 3)));
    const band = height / strokes;
    const [start, end] = [900, 3900];
    const each = (end - start) / strokes;
    const coat = catCoat(4);
    const thick = Math.min(Math.max(band * 1.15, 64), width * 0.36);
    const long = b.view.height * 1.4;
    const arm = b.prop(reach(coat.fur, coat.line, Math.round((long / thick) * 40)), 0, long / 2, thick, long);
    arm.style.zIndex = '6';
    arm.style.transformOrigin = '50% 0';
    const cloth = b.prop(svg('0 0 80 60', '<path d="M8 10 C24 2 40 14 56 6 C66 2 76 8 74 18 C80 30 70 38 74 48 C60 58 46 48 34 56 C22 60 6 56 8 44 C0 32 10 24 8 10 Z" fill="#8ac8ec" stroke="#2c5c80" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 18 C30 14 44 22 62 16 M16 34 C30 28 50 38 66 32 M22 48 C34 42 48 46 60 42" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.8"/>'), 0, 0, thick * 1.4, thick * 1.05);
    cloth.style.zIndex = '5';
    const keys: Key[] = [];
    const rub: Key[] = [];
    for (const index of range(strokes, (one) => one)) {
      const way = index % 2 ? -1 : 1;
      const y = top + (index + 0.5) * band;
      for (const step of range(9, (one) => one)) {
        const at = start + index * each + (step / 9) * each;
        const x = way > 0 ? left + (step / 8) * width : right - (step / 8) * width;
        const dip = step % 2 ? band * 0.26 : -band * 0.26;
        keys.push([at, { x, y: y + dip - thick * 0.1, r: way * (step % 2 ? 4 : -3) }, SOFT]);
        rub.push([at, { x, y: y + dip, r: step % 2 ? 20 : -16 }, SOFT]);
      }
      b.say('squeak', start + index * each + 120, start + index * each + each * 0.6);
    }
    const lastX = keys.at(-1)![1].x!;
    track(arm, [[start - 400, { x: left, y: b.view.height }, OUT], ...keys, [end + 120, { x: lastX }, IN], [end + 560, { y: b.view.height * 1.1 }]]);
    track(cloth, [[start - 400, { x: left, y: b.view.height }, OUT], ...rub, [end + 120, { x: lastX }, IN], [end + 560, { y: b.view.height * 1.1 }]]);
    for (const tile of b.tiles) {
      const index = Math.min(strokes - 1, Math.floor((tile.y - top) / band));
      const part = index % 2 ? (right - tile.x) / width : (tile.x - left) / width;
      const at = start + (index + part) * each * 0.99;
      const suds = cover(tile, 'inset:-18%;z-index:6', `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block"><g fill="#fff" stroke="#8ac0dc" stroke-width="1.6"><circle cx="12" cy="14" r="8"/><circle cx="27" cy="11" r="7"/><circle cx="31" cy="25" r="8"/><circle cx="16" cy="29" r="9"/><circle cx="22" cy="20" r="7"/></g></svg>`);
      track(suds, [[at, { s: 0.3, o: 0 }], [at + 40, { o: 1 }, OUT], [at + 160, { s: 1 }], [at + 380, { o: 1 }], [at + 560, { o: 0, s: 1.2 }]]);
      const shine = cover(tile, 'inset:0;background:linear-gradient(130deg, transparent 30%, #ffffffd0 46%, #ffffffd0 54%, transparent 70%);z-index:5');
      track(shine, [[at + 420, { o: 0 }], [at + 520, { o: 1 }], [at + 900, { o: 0.35 }]]);
      // Hold still. It does not hold still.
      const side = tile.dx < 0 ? -1 : 1;
      const go = Math.max(at + 620, 2300 + b.random() * 500) + b.random() * 300;
      track(tile.el, [[at - 60, { r: 0 }], [at + 40, { r: -14, x: -side * b.size * 0.1 }], [at + 120, { r: 13, x: side * b.size * 0.1 }], [at + 200, { r: -12 }], [at + 280, { r: 10 }], [at + 380, { r: 0, x: 0 }], [go, { y: 0 }, SOFT], ...range(8, (step): Key => [go + (step + 1) * 115, { x: side * b.view.width * 0.75 * ((step + 1) / 8) ** 1.5, y: (step % 2 ? 1 : -1) * b.size * 0.18, sx: step % 2 ? 1.2 : 0.84, r: step % 2 ? 9 : -9 }, SOFT])]);
    }
    b.say('bubble', 1000, 1900, 2800, 3600);
    b.voice('purr', 700);
    b.voice('kitten1', 2500, 1.2, 0.3);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#fbe4d4, #f4cdbc)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(phone ? 8 : 18, (one) => { const step = 400 / (phone ? 8 : 18); return `<path d="M${(one + 0.25) * step} 0 h${step * 0.5} V100 h-${step * 0.5} Z" fill="#f8d8c4"/>`; }).join('')}</svg>`, mid, w, h * 0.8, p.floor - h * 0.17);
    p.prop('', mid, w, h * 0.18).style.background = 'repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 60px), linear-gradient(#c8986c, #a87850)';
    const foot = p.floor - h * 0.09;
    const span = Math.min(w, h * 1.7);
    const X = (part: number) => mid + (part - 0.5) * span;
    // Three places to hide a thing: behind the plant, behind the cushion, behind the lamp's foot. All of them bad.
    const spots = [0.14, 0.86, 0.36];
    const plantTall = h * 0.36;
    const box = Math.min(h * 0.13, w * 0.13);
    const GIFT = svg('0 0 50 50', '<path d="M4 18 H46 V48 H4 Z" fill="#f0a0b4" stroke="#7a2c44" stroke-width="2.4" stroke-linejoin="round"/><path d="M1 11 H49 V20 H1 Z" fill="#f8b8c8" stroke="#7a2c44" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 11 H30 V48 H20 Z" fill="#fff3d0" stroke="#7a2c44" stroke-width="1.6"/><path d="M25 11 C12 -6 4 4 12 9 Z M25 11 C38 -6 46 4 38 9 Z" fill="#fff3d0" stroke="#7a2c44" stroke-width="2" stroke-linejoin="round"/>');
    const each = 2350;
    const begin = 300;
    const small = Math.min(h * 0.21, w * 0.2);
    const tall = small * 1.75;
    const momX = X(0.6);
    // It goes with the kitten; it is behind the thing; it sticks out. She finds it, and it goes again.
    const gift = p.prop(GIFT, 0, box, box, foot);
    const kitten = p.prop(catSitSvg(0, 'happy'), 0, small * 0.78, small, foot + h * 0.02);
    const giftKeys: Key[] = [];
    const kitKeys: Key[] = [];
    const hop = (from: number, to: number, at: number, ms: number, high: number): Key[] => range(6, (one): Key => [at + ((one + 1) / 6) * ms, { x: from + ((to - from) * (one + 1)) / 6, y: one % 2 ? 0 : -high }]);
    let was = -small;
    const mom = { calm: [] as Key[], wow: [] as Key[] };
    const calmly = (at: number, o: number): Key[] => [[at, {}], [at + 1, { o }]];
    for (const [index, spot] of spots.entries()) {
      const at = begin + index * each;
      const hide = X(spot);
      const beside = hide + (spot < 0.5 ? 1 : -1) * small * 0.72;
      kitKeys.push([at, { x: was, y: 0 }], ...hop(was, beside, at, 700, h * 0.035));
      giftKeys.push([at, { x: was + small * 0.1, y: -small * 0.34 }], ...hop(was + small * 0.1, hide, at, 700, h * 0.035).map(([when, pose]): Key => [when, { x: pose.x, y: pose.y! - small * 0.34 }]), [at + 850, { y: -h * 0.01 }]);
      // She looks everywhere but there. Then: oh!
      const [looks, finds] = [at + 850, at + 1500];
      const toward = hide < momX ? -1 : 1;
      mom.calm.push([looks, { r: 0 }, SOFT], [looks + 220, { r: -toward * 9 }, SOFT], [looks + 440, { r: 0, y: 0 }, SOFT], [finds - 40, { r: toward * 11 }], ...calmly(finds, 0));
      mom.wow.push([finds, { o: 0, r: toward * 8, y: 0 }], [finds + 1, { o: 1 }, OUT], [finds + 130, { y: -h * 0.045 }, IN], [finds + 270, { y: 0 }], [finds + 600, { r: 0 }], ...calmly(finds + 700, 0));
      mom.calm.push([finds + 700, { r: 0 }], [finds + 701, { o: 1 }]);
      kitKeys.push([finds, { y: 0 }, OUT], [finds + 120, { y: -h * 0.05 }, IN], [finds + 240, { y: 0 }, OUT], [finds + 360, { y: -h * 0.05 }, IN], [finds + 480, { y: 0 }]);
      p.say('scuttle', at + 100);
      p.voice((['meow5', 'meow3', 'meow2'] as const)[index]!, finds + 20, 0.9);
      p.voice('kitten1', finds + 250, 1.3, 0.3);
      was = beside;
    }
    // The last time it is given.
    const gives = begin + 3 * each;
    const front = momX - tall * 0.42;
    kitKeys.push([gives, { x: was, y: 0 }], ...hop(was, front - small * 0.3, gives, 600, h * 0.03));
    giftKeys.push([gives, { x: X(spots[2]!), y: -h * 0.01 }], ...hop(X(spots[2]!), front + box * 0.2, gives, 600, h * 0.03), [gives + 700, { o: 1 }], [gives + 701, { o: 0 }]);
    mom.calm.push([gives + 700, { r: 0 }], ...calmly(gives + 720, 0));
    track(kitten, [...kitKeys, [gives + 800, { r: 0 }, SOFT], [gives + 1200, { r: 9 }]]);
    track(gift, giftKeys);
    const PEARLS = `<g fill="#fffaf0" stroke="#a89a88" stroke-width="0.8">${range(7, (one) => `<circle cx="${16 + one * 3}" cy="${(33 + Math.sin((one / 6) * Math.PI) * 3).toFixed(1)}" r="1.7"/>`).join('')}</g>`;
    const coat = catCoat(4);
    const make = (mood: 'calm' | 'scared' | 'happy', extra: string, front: 'both' | 'none' = 'both') => p.prop(catSitSvg(4, mood, 'up', { front }).replace(/<\/svg>$/, `${PEARLS}${extra}</svg>`), momX, tall * 0.78, tall, foot);
    const calm = make('calm', '');
    const wow = make('scared', `${catArm(coat, sitShoulder(-1), [14, 26])}${catArm(coat, sitShoulder(1), [36, 26])}<ellipse cx="25" cy="28" rx="2.4" ry="3" fill="#7a2c3c"/>`, 'none');
    const CARD = `<path d="M13 38 H37 V56 H13 Z" fill="#fff" stroke="#7a6a5c" stroke-width="1.4"/><circle cx="21" cy="48" r="4.4" fill="#f0dcc0" stroke="#5c4a3c" stroke-width="1.2"/><circle cx="29.500" cy="50" r="2.900" fill="#f08a3c" stroke="#5c4a3c" stroke-width="1.200"/><path d="M17.500 45.500 L17.500 41.500 L20 44 M24.500 45.500 L24.500 41.500 L22 44" fill="none" stroke="#5c4a3c" stroke-width="1.200"/><path d="M29 43.500 c-3 -2 -1.500 -4 0 -2.600 c1.500 -1.400 3 0.600 0 2.600 Z" fill="#e0405c"/>`;
    const glad = make('happy', catHold(coat, CARD, [[-1, [14, 49]], [1, [36, 49]]]), 'none');
    track(calm, mom.calm);
    track(wow, mom.wow);
    track(glad, [[gives + 720, { o: 0 }], [gives + 721, { o: 1 }, OUT], [gives + 850, { y: -h * 0.03 }, IN], [gives + 980, { y: 0 }], [gives + 1250, { r: 0 }, SOFT], [gives + 1650, { r: -8 }]]);
    p.voice('purr', gives + 950, 0.8, 0.6);
    p.say('jingle', gives + 720);
    // What it is hidden behind stands before it.
    p.prop(svg('0 0 80 110', '<g fill="#5ca860" stroke="#1f4a2c" stroke-width="2" stroke-linejoin="round"><path d="M40 74 C20 60 10 36 14 14 C32 26 42 48 42 72 Z M40 74 C60 60 72 36 66 12 C48 24 38 48 38 72 Z M40 74 C30 50 32 22 41 2 C50 22 50 50 42 74 Z M38 76 C22 72 8 62 0 46 C18 46 34 58 42 74 Z M42 76 C58 72 72 62 80 46 C62 46 46 58 38 74 Z"/></g><path d="M18 74 H62 L56 108 H24 Z" fill="#d87c54" stroke="#6a2c14" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 70 H65 V80 H15 Z" fill="#e89468" stroke="#6a2c14" stroke-width="2.4" stroke-linejoin="round"/>'), X(spots[0]!) - box * 0.42, plantTall * 0.727, plantTall, foot + h * 0.04);
    p.prop(svg('0 0 80 56', '<path d="M8 8 C26 0 54 0 72 8 C80 20 80 38 72 50 C54 56 26 56 8 50 C0 38 0 20 8 8 Z" fill="#7a9ac8" stroke="#28405c" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 16 L40 28 L60 16 M20 42 L40 28 L60 42" fill="none" stroke="#c8dcf4" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="28" r="4" fill="#28405c"/>'), X(spots[1]!) + box * 0.4, box * 1.7, box * 1.19, foot + h * 0.035);
    p.prop(svg('0 0 60 150', '<path d="M12 40 L20 4 H40 L48 40 Z" fill="#ffe0a0" stroke="#7a5414" stroke-width="2.4" stroke-linejoin="round"/><path d="M28 40 H32 V136 H28 Z" fill="#8a6440" stroke="#3a2412" stroke-width="1.6"/><path d="M12 146 C12 136 48 136 48 146 Z" fill="#8a6440" stroke="#3a2412" stroke-width="2.4" stroke-linejoin="round"/>'), X(spots[2]!) - box * 0.2, h * 0.24, h * 0.6, foot + h * 0.035);
    for (const index of range(5, (one) => one)) {
      const at = gives + 950 + index * 170;
      const love = p.prop(svg('0 0 30 28', HEART), momX + (index - 2) * tall * 0.2, tall * 0.17, tall * 0.16, foot - tall * 0.95);
      track(love, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 260, { s: 1.1 }, SOFT], [Math.min(9990, at + 1300), { y: -h * 0.1, o: 0.2 }]]);
    }
  }],
  show: { shapes: ['heart', 'flower', 'bubble'], colors: ['#ff7a90', '#f8b8c8', '#8ac8ec', '#fff3d0'] },
};
export default day;
