/** Look Alike Day: each tile gets a twin, the twins argue over who is real, and both leave; a cat makes faces at a mirror, and the mirror cat is half a beat late. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height } = b.box;
    // On a big board not everyone can have a twin of its own; every second one is enough to make a crowd.
    const some = b.tiles.length > 130 ? 2 : 1;
    const off = b.size * 0.34;
    for (const [index, tile] of b.tiles.entries()) {
      const at = 600 + b.random() * 800;
      const quarrel = 2100 + ((tile.row * 3 + tile.col * 5) % 7) * 60;
      const side = (tile.row + tile.col) % 2 ? 1 : -1;
      const leave = quarrel + 1720 + b.random() * 300;
      const nods = (first: number): Key[] => range(5, (one): Key[] => [[quarrel + first + one * 270, {}, OUT], [quarrel + first + one * 270 + 90, { y: -b.size * 0.2, r: side * (first ? -1 : 1) * 13 }, IN], [quarrel + first + one * 270 + 190, { y: 0, r: 0 }]]).flat();
      const away = { x: (tile.dx / width) * b.view.width * 0.4, y: b.view.height * 0.7 };
      if (index % some) {
        track(tile.el, [[quarrel, { r: 0 }], ...nods(0), [leave, {}, IN], [leave + 800, { x: side * b.view.width * 0.7, r: side * 200 }]]);
        continue;
      }
      const twin = tile.el.cloneNode(true) as HTMLElement;
      for (const square of twin.querySelectorAll<HTMLElement>('.is-in-block')) square.style.position = 'absolute';
      b.layer.append(twin);
      // It steps out of the first, like a breath on glass.
      track(tile.el, [[at, { x: 0 }, SOFT], [at + 350, { x: -off, s: 0.78 }], ...nods(0), [quarrel + 1500, {}, OUT], [quarrel + 1600, { x: -off * 1.5 }, IN], [quarrel + 1680, { x: -off * 0.7 }], [leave, {}, IN], [leave + 850, { x: -b.view.width * 0.8 + away.x, y: -height * 0.12, r: -160 }]]);
      track(twin, [[at, { x: 0, o: 0 }], [at + 10, { o: 0.6 }, SOFT], [at + 350, { x: off, s: 0.78, o: 1 }], ...nods(135), [quarrel + 1520, {}, OUT], [quarrel + 1620, { x: off * 1.5 }, IN], [quarrel + 1700, { x: off * 0.7 }], [leave, {}, IN], [leave + 850, { x: b.view.width * 0.8 + away.x, y: -height * 0.12, r: 160 }]]);
    }
    b.say('hop', 700, 900, 1100, 1300);
    b.voice('chitter', 2150, 1.300, 0.4);
    b.voice('chitter', 2650, 1.700, 0.4);
    b.voice('chitter', 3150, 1.300, 0.4);
    b.say('stomp', 3680);
    b.say('whoosh', 4000);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#a8c4c0, #c8d8cc)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    // A hall, and a tall mirror in a gold frame in the middle of it, seen from the side of the cat: the glass is the right half.
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(10, (one) => `<path d="M${one * 40 + 4} 4 h32 V96 h-32 Z" fill="none" stroke="#8aa8a4" stroke-width="1.600"/>`).join('')}</svg>`, mid, w, h * 0.5, p.floor - h * 0.24);
    p.prop('', mid, w, h * 0.22).style.background = 'repeating-linear-gradient(90deg, #00000012 0 2px, transparent 2px 62px), linear-gradient(#b88c64, #8a6444)';
    const size = Math.min(h * 0.44, w * 0.36);
    const foot = p.floor - h * 0.07;
    const gap = size * 0.6;
    const glassWide = Math.min(w * 0.46, size * 1.4);
    const glassTall = h * 0.78;
    const glassX = mid + gap * 0.18 + glassWide / 2;
    const glass = p.prop('', glassX, glassWide, glassTall, foot + h * 0.02);
    glass.style.cssText += ';overflow:hidden;border-radius:50% 50% 6px 6px / 22% 22% 6px 6px;background:linear-gradient(120deg, #dcecec 0 30%, #eef8f8 40%, #cfe2e2 60%, #dcecec)';
    const floorIn = document.createElement('div');
    floorIn.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:${(h * 0.17).toFixed(0)}px;background:linear-gradient(#cdb8a0, #b09880)`;
    glass.append(floorIn);
    // Six faces, and the ones who make them.
    const coat = catCoat(5);
    const line = coat.line;
    const base = (mood: 'calm' | 'happy' | 'scared', extra = '', ears: 'up' | 'flat' = 'up', front: 'both' | 'left' | 'none' = 'both') => catSitSvg(5, mood, ears, { front }).replace(/<\/svg>$/, `${extra}</svg>`);
    const arm = (side: 1 | -1, x: number, y: number) => `<path d="M${25 + side * 9} 38 L${x} ${y}" stroke="${line}" stroke-width="8.600" stroke-linecap="round"/><path d="M${25 + side * 9} 38 L${x} ${y}" stroke="${coat.fur}" stroke-width="5.400" stroke-linecap="round"/>`;
    const FACES = [
      base('calm'),
      base('happy', '<path d="M22 25 H28 V30 C28 33 22 33 22 30 Z" fill="#f0788a" stroke="#7a2c38" stroke-width="1"/><path d="M25 25.500 V30" stroke="#b04a5c" stroke-width="0.900"/>'),
      base('scared', `${arm(1, 41, 22)}${arm(-1, 9, 22)}`, 'up', 'none'),
      base('calm', `<path d="M17 14 L23 17 M33 14 L27 17" stroke="${line}" stroke-width="2.200" stroke-linecap="round"/><path d="M20 28 q5 -4 10 0" fill="none" stroke="${line}" stroke-width="1.600" stroke-linecap="round"/>`, 'flat'),
      base('happy', arm(1, 45, 12), 'up', 'left'),
      base('calm', `<circle cx="20.600" cy="19.400" r="5.200" fill="#fffbe8" stroke="${line}" stroke-width="1"/><circle cx="29.400" cy="19.400" r="5.200" fill="#fffbe8" stroke="${line}" stroke-width="1"/><circle cx="23.400" cy="20.400" r="2" fill="#17120f"/><circle cx="26.600" cy="20.400" r="2" fill="#17120f"/>`),
    ];
    // Which face when. The other one follows; and by the end it is so late that it makes the last one first.
    const mine: readonly [at: number, face: number][] = [[600, 0], [1500, 1], [2300, 0], [2900, 2], [3700, 3], [4500, 0], [5000, 4], [5900, 0], [6500, 5], [7300, 0]];
    const late = [120, 160, 200, 260, 320, 380, 450, 450, 450, 450];
    const its: readonly [at: number, face: number][] = [...mine.map(([at, face], index): [number, number] => [at + late[index]!, face]), [8000, 1]];
    const last: readonly [at: number, face: number][] = [...mine, [8500, 2]];
    const mineX = mid - gap * 0.55 - size * 0.12;
    const itsX = glassX - glassWide * 0.02;
    const stand = (script: readonly (readonly [at: number, face: number])[], make: (html: string) => HTMLElement, from: Key[]) => {
      for (const [face, html] of FACES.entries()) {
        const spans = script.flatMap(([at, one], index) => (one === face ? [[at, script[index + 1]?.[0] ?? 9900] as const] : []));
        if (!spans.length) continue;
        const el = make(html);
        el.style.transformOrigin = '50% 100%';
        const keys: Key[] = [];
        const first = script[0]![0];
        if (face === script[0]![1]) keys.push(...from); else keys.push([0, { o: 0 }]);
        for (const [at, to] of spans) {
          if (at > first) keys.push([at - 1, { o: 0, sy: 1 }], [at, { o: 1, sy: 0.93 }, OUT]);
          keys.push([at + 130, { sy: 1.040 }, SOFT], [at + 230, { sy: 1 }]);
          if (to < 9900) keys.push([to - 1, { o: 1 }], [to, { o: 0 }]);
        }
        track(el, keys);
      }
    };
    const walk = (far: number, lag: number): Key[] => [[100 + lag, { x: far }], ...range(4, (one): Key => [100 + lag + (one + 1) * 120, { x: far * (1 - (one + 1) / 4), y: one % 2 ? 0 : -h * 0.015 }])];
    stand(its, (html) => {
      const el = document.createElement('div');
      const [wide, tall] = [size * 0.7, size * 0.9];
      el.style.cssText = `position:absolute;left:${(itsX - (glassX - glassWide / 2) - wide / 2).toFixed(0)}px;bottom:${(h * 0.05).toFixed(0)}px;width:${wide.toFixed(0)}px;height:${tall.toFixed(0)}px;filter:brightness(1.04) saturate(0.8)`;
      el.innerHTML = `<div style="transform:scaleX(-1);width:100%;height:100%">${html}</div>`;
      glass.append(el);
      return el;
    }, walk(glassWide, 0).map(([at, pose, easing]): Key => [at, pose, easing]));
    // The shine on the glass and the gold round it.
    p.prop('<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M58 8 L82 30 L30 196 H12 Z M88 40 L94 52 L54 196 H42 Z" fill="#fff" opacity="0.260"/></svg>', glassX, glassWide, glassTall, foot + h * 0.02).style.cssText += ';overflow:hidden;border-radius:50% 50% 6px 6px / 22% 22% 6px 6px';
    p.prop('', glassX, glassWide + 14, glassTall + 14, foot + h * 0.02 + 7).style.cssText += ';border:9px solid #d8a838;border-radius:50% 50% 10px 10px / 22% 22% 10px 10px;box-sizing:border-box;box-shadow:inset 0 0 0 2px #8a6414, 0 0 0 2px #8a6414';
    p.prop(svg('0 0 60 26', '<path d="M4 24 C4 8 18 6 22 16 C24 4 36 4 38 16 C42 6 56 8 56 24 Z" fill="#d8a838" stroke="#8a6414" stroke-width="2.200" stroke-linejoin="round"/><circle cx="30" cy="16" r="4.400" fill="#e0607a" stroke="#8a6414" stroke-width="1.600"/>'), glassX, glassWide * 0.4, glassWide * 0.17, foot + h * 0.03 - glassTall);
    stand(last, (html) => p.prop(html, mineX, size * 0.78, size, foot + h * 0.02), walk(-w * 0.5, 0));
    const WHAT = svg('0 0 30 40', '<path d="M6 12 C6 0 26 0 25 13 C24 20 16 20 16 28" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M6 12 C6 0 26 0 25 13 C24 20 16 20 16 28" fill="none" stroke="#c0486c" stroke-width="5" stroke-linecap="round"/><circle cx="16" cy="36" r="4.400" fill="#c0486c" stroke="#fff" stroke-width="1.600"/>');
    const mark = p.prop(WHAT, mineX, size * 0.16, size * 0.21, foot - size * 1.02);
    track(mark, [[8500, { s: 0 }, OUT], [8680, { s: 1.250 }, SOFT], [8820, { s: 1 }]]);
    p.say('squeak', 1500, 2900);
    p.say('tok', 1660, 3160);
    p.voice('meow4', 3750);
    p.voice('meow4', 4020, 0.940, 0.3);
    p.voice('trill1', 5050);
    p.voice('trill1', 5500, 0.940, 0.3);
    p.voice('snicker', 8000, 1, 0.4);
    p.voice('meow3', 8550, 1.200);
  }],
  show: { shapes: ['paw', 'star', 'dot'], colors: ['#d8a838', '#dcecec', '#e0607a', '#a8c4c0'] },
};
export default day;
