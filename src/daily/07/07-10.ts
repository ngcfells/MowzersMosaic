/** Kitten Day: kittens climb the board like a curtain, and it comes down with the rail; kittens fall asleep in the middle of what they were doing, one after another, in a wave. */
import { IN, OUT, SOFT, backCat, cover, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catGrip, catSitSvg, sitShoulder } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [hangs, climbs, creaks, falls] = [150, 900, 3300, 3900];
    const folds = Math.max(3, Math.round(b.cols / 3));
    const deep = (x: number) => Math.sin(((x - left) / width) * folds * Math.PI * 2);
    const count = Math.max(4, Math.min(6, Math.floor(width / 60)));
    const size = Math.min((width / count) * 0.900, 78);
    const kittens = range(count, (one) => ({ x: left + ((one + 0.500) / count) * width, at: climbs + ((one * 3) % count) * 170, to: top + height * (0.140 + ((one * 5) % 4) * 0.110) }));
    // One end goes first. It is always the left.
    const slope = (x: number, part: number) => ((left + width - x) / width) * height * 0.220 * part;
    for (const tile of b.tiles) {
      const cloth = cover(tile, `inset:-1px;background:linear-gradient(90deg, transparent, #00000022), ${deep(tile.x) > 0 ? '#b84c6c' : '#a03c5c'}`, tile.row % 2 === tile.col % 2 ? '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M20 10 L30 20 L20 30 L10 20 Z" fill="#f0c87c"/></svg>' : '');
      const at = hangs + ((tile.y - top) / height) * 400;
      track(cloth, [[at, { o: 0 }], [at + 240, { o: 1 }]]);
      const loose = (tile.y - top) / height;
      const wave = (beat: number) => deep(tile.x + beat * 24) * b.size * 0.140 * loose;
      const pull = Math.max(0, ...kittens.map((kitten) => 1 - Math.abs(tile.x - kitten.x) / (width / count))) * b.size * 0.300 * loose;
      const tip = (part: number) => slope(tile.x, part);
      const drop = falls + 90 + ((tile.x - left) / width) * 160;
      track(tile.el, [[at + 240, { x: 0, y: 0, r: 0 }, SOFT], ...range(6, (one): Key => [climbs + 100 + one * 380, { x: wave(one), y: pull * ((one + 1) / 6) }, SOFT]), [creaks, { y: pull }, IN], [creaks + 140, { y: pull + tip(1), r: -8 }, OUT], [creaks + 260, { y: pull + tip(0.900) }, SOFT], [drop, { y: pull + tip(1) }, IN], [drop + 520 + (1 - loose) * 160, { x: (b.random() - 0.500) * b.size * 2, y: bottom - tile.y + b.random() * height * 0.120 * (1 - loose), r: (b.random() - 0.500) * 80 }], [5000, {}, IN], [5520, { y: b.view.height - tile.y + b.size * 2 }]]);
    }
    const thick = Math.max(12, b.size * 0.360);
    const rail = b.prop(`<div style="position:absolute;inset:0;border-radius:99px;background:linear-gradient(#f4dc9c, #b8863c);border:2px solid #4c3410;box-sizing:border-box"></div><div style="position:absolute;left:-${thick}px;top:-${(thick * 0.400).toFixed(1)}px;width:${(thick * 1.800).toFixed(1)}px;height:${(thick * 1.800).toFixed(1)}px;border-radius:50%;background:#d8a44c;border:2px solid #4c3410;box-sizing:border-box"></div><div style="position:absolute;right:-${thick}px;top:-${(thick * 0.400).toFixed(1)}px;width:${(thick * 1.800).toFixed(1)}px;height:${(thick * 1.800).toFixed(1)}px;border-radius:50%;background:#d8a44c;border:2px solid #4c3410;box-sizing:border-box"></div>`, b.mid.x, top - thick * 0.200, width * 1.040, thick);
    rail.style.zIndex = '6';
    rail.style.transformOrigin = '100% 50%';
    const lean = (Math.atan2(height * 0.220, width) * 180) / Math.PI;
    track(rail, [[hangs, { y: -b.view.height * 0.300 }, OUT], [hangs + 350, { y: 0, r: 0 }], [creaks, { r: 0 }, IN], [creaks + 140, { r: -lean }, OUT], [creaks + 260, { r: -lean * 0.900 }, SOFT], [falls + 90, { r: -lean }, IN], [falls + 650, { y: height * 0.860, r: -6 }, OUT], [falls + 760, { y: height * 0.830, r: 3 }, IN], [falls + 860, { y: height * 0.860, r: 0 }], [5000, {}, IN], [5520, { y: b.view.height }]]);
    const paints = [0, 5, 1, 3, 4, 2];
    for (const [index, { x, at, to }] of kittens.entries()) {
      const kitten = b.prop(backCat(paints[index % 6]!), x, to, size * 0.860, size * 1.200);
      kitten.style.zIndex = '7';
      const far = b.view.height - to + size;
      const steps = 9;
      const end = Math.min(creaks - 60, at + 1900);
      const tip = slope(x, 1);
      const pops = falls + 850 + index * 60;
      track(kitten, [[at, { y: far, r: 0 }, SOFT], ...range(steps, (step): Key => [at + ((step + 1) / steps) * (end - at), { y: far * (1 - (step + 1) / steps), r: step % 2 ? 9 : -9, x: step % 2 ? size * 0.060 : -size * 0.060 }, SOFT]), [creaks, { r: 0 }, IN], [creaks + 140, { y: tip }], [falls + 90, { y: tip }, IN], [falls + 640, { y: bottom - to - size * 0.300, r: index % 2 ? 60 : -60 }], [pops, { s: 1 }, OUT], [pops + 160, { y: bottom - to - size * 1.100, r: 0 }, IN], [pops + 300, { y: bottom - to - size * 0.500 }], [pops + 320, {}, IN], [Math.max(pops + 340, 5000), {}, IN], [5520, { y: b.view.height }]]);
      if (index < 4) b.voice((['kitten1', 'kitten2'] as const)[index % 2]!, at + 400, 1 + index * 0.080, 0.350);
    }
    b.say('scuttle', climbs + 200, climbs + 900, climbs + 1600);
    b.say('squeak', creaks - 100);
    b.say('clank', creaks + 130);
    b.say('boom', falls + 620);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#ffe8c8, #fcd8b8)');
    const dusk = p.sky('linear-gradient(#4c4480, #a87ca4)');
    dusk.style.isolation = 'isolate';
    p.prop('', mid, w, h * 0.300).style.background = 'repeating-linear-gradient(90deg, #0000000e 0 2px, transparent 2px 70px), #d89c68';
    p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="20" rx="98" ry="18" fill="#7cb8c0" stroke="#2c5c68" stroke-width="2.600"/><ellipse cx="100" cy="20" rx="82" ry="13" fill="none" stroke="#fff4e0" stroke-width="2" stroke-dasharray="4 4"/></svg>', mid, Math.min(w * 1.020, h * 2), h * 0.260, p.floor - h * 0.010);
    const wave = 4200;
    const each = phone ? 480 : 380;
    // What they were doing. All of it was extremely urgent.
    type Way = 'ball' | 'jump' | 'bat' | 'chase' | 'box' | 'milk' | 'roll';
    const ways: readonly Way[] = phone ? ['ball', 'jump', 'milk', 'bat', 'chase'] : ['ball', 'jump', 'milk', 'bat', 'box', 'roll', 'chase'];
    const paints = [0, 1, 5, 3, 4, 2, 6];
    const span = Math.min(w, h * 1.950);
    const tall = h * (phone ? 0.260 : 0.290);
    for (const [index, way] of ways.entries()) {
      const paint = paints[index]!;
      const coat = catCoat(paint);
      const count = ways.length;
      const x = mid + ((index + 0.500) / count - 0.500) * span * 0.980;
      const row = index % 2;
      const foot = p.floor - h * (phone ? 0.060 + row * 0.190 : 0.060 + row * 0.120);
      const at = wave + index * each;
      const up: readonly [number, number] = [25 + 17, 12];
      const art = way === 'bat' || way === 'jump' ? catSitSvg(paint, 'happy', 'up', { front: way === 'jump' ? 'none' : 'left' }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(1), up)}${way === 'jump' ? catArm(coat, sitShoulder(-1), [8, 12]) : ''}${catGrip(coat, sitShoulder(1), up)}${way === 'jump' ? catGrip(coat, sitShoulder(-1), [8, 12]) : ''}</svg>`) : catSitSvg(paint, way === 'milk' ? 'happy' : 'calm');
      const kitten = p.prop(art, x, tall * 0.780, tall, foot);
      kitten.style.zIndex = row ? '3' : '5';
      if (way === 'roll') kitten.style.transformOrigin = '50% 60%';
      const busy: Key[] = [];
      const beat = 230 + index * 14;
      const last = Math.floor((at - 200) / beat);
      for (const step of range(last, (one) => one)) {
        const odd = step % 2;
        const time = 200 + step * beat;
        if (way === 'jump') busy.push([time, { y: odd ? -h * 0.150 : 0, sy: odd ? 1.060 : 0.900 }, odd ? IN : OUT]);
        else if (way === 'chase') busy.push([time, { sx: odd ? -1 : 1, y: odd ? -h * 0.012 : 0 }, 'steps(1, end)']);
        else if (way === 'roll') busy.push([time, { r: step * 45 * (Math.floor(step / 8) % 2 ? -1 : 1), y: -tall * 0.050 }]);
        else if (way === 'box') busy.push([time, { sy: odd ? 1.050 : 0.620 }, SOFT]);
        else busy.push([time, { r: odd ? 7 : -7, y: odd ? -h * 0.012 : 0 }, SOFT]);
      }
      // And then, as if one had pulled a plug.
      const stop = way === 'jump' ? -h * 0.150 : 0;
      track(kitten, [...busy, [at, { y: stop, sx: 1, sy: 1, r: 0 }, IN], [at + 200, { y: 0, r: 16, sy: 0.900 }, IN], [at + 340, { r: 34, sy: 0.600 }], [at + 341, { o: 0 }]]);
      const long = tall * 1.050;
      const nap = p.prop(curledCat(paint), x, long, long / 2, foot + h * 0.006);
      nap.style.zIndex = row ? '3' : '5';
      track(nap, [[at + 340, { o: 0, sy: 1.300 }], [at + 341, { o: 1 }, OUT], [at + 520, { sy: 0.920 }, SOFT], [at + 700, { sy: 1 }, SOFT], ...range(4, (one): Key => [at + 1300 + one * 650, { sy: one % 2 ? 1 : 1.070 }, SOFT]).filter(([time]) => time < 9950)]);
      for (const letter of range(3, (one) => one).filter((one) => at + 900 + one * 1100 < 9000)) {
        const z = p.prop(`<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M6 6 H24 L6 24 H24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`, x - long * 0.300, h * 0.050, h * 0.050, foot - long * 0.420);
        z.style.zIndex = '7';
        const from = at + 900 + letter * 1100;
        track(z, [[from, { s: 0.300, o: 0 }], [from + 150, { o: 1 }, OUT], [Math.min(9980, from + 1300), { s: 1.100, x: -h * 0.050, y: -h * 0.150, r: 14, o: 0 }]]);
      }
      // The thing they did it with has not been told yet.
      if (way === 'ball') { const ball = p.prop(svg('0 0 40 40', '<circle cx="20" cy="20" r="17" fill="#f0506c" stroke="#5c1424" stroke-width="2.600"/><path d="M6 14 C16 10 28 16 34 28 M4 24 C14 18 24 24 28 34" fill="none" stroke="#ffb0bc" stroke-width="2.400"/>'), x + tall * 0.360, tall * 0.300, tall * 0.300, foot + h * 0.010); ball.style.zIndex = '6'; ball.style.transformOrigin = '50% 50%'; track(ball, [...range(last, (step): Key => [200 + step * beat, { x: step % 2 ? tall * 0.200 : 0, r: step % 2 ? 90 : 0 }, SOFT]), [at, { x: 0 }, OUT], [at + 1500, { x: tall * 0.500, r: 300 }]]); }
      if (way === 'bat') { const mouse = p.prop(`<svg viewBox="0 0 40 120" aria-hidden="true" overflow="visible"><path d="M20 -200 V90" stroke="#5c4c3c" stroke-width="2.400"/><ellipse cx="20" cy="100" rx="10" ry="14" fill="#b0b4bc" stroke="#34343c" stroke-width="2.600"/><circle cx="12" cy="90" r="5" fill="#ff9cac" stroke="#34343c" stroke-width="2"/><circle cx="28" cy="90" r="5" fill="#ff9cac" stroke="#34343c" stroke-width="2"/></svg>`, x + tall * 0.330, h * 0.090, h * 0.270, foot - tall * 0.640); mouse.style.zIndex = '4'; mouse.style.transformOrigin = '50% -100%'; track(mouse, [...range(last, (step): Key => [200 + step * beat, { r: step % 2 ? 9 : -7 }, SOFT]), [at, { r: 0 }, SOFT], [at + 500, { r: 6 }, SOFT], [at + 1000, { r: -4 }, SOFT], [at + 1600, { r: 0 }]]); }
      if (way === 'box') { const box = p.prop(svg('0 0 100 60', '<path d="M4 6 H96 V57 H4 Z" fill="#d8a868" stroke="#6c4414" stroke-width="3" stroke-linejoin="round"/><path d="M44 6 H56 V57 H44 Z" fill="#ecc890"/>'), x, tall * 0.980, tall * 0.580, foot + h * 0.012); box.style.zIndex = row ? '4' : '6'; track(nap, [[at + 340, { o: 0, y: -tall * 0.400 }], [at + 341, { o: 1 }], [9900, { o: 1 }]]); }
      if (way === 'milk') { const dish = p.prop(svg('0 0 60 26', '<path d="M3 8 H57 C54 20 46 24 30 24 C14 24 6 20 3 8 Z" fill="#6c9cd8" stroke="#1c3860" stroke-width="2.600" stroke-linejoin="round"/><ellipse cx="30" cy="8" rx="27" ry="5" fill="#fff" stroke="#1c3860" stroke-width="2.400"/>'), x - tall * 0.180, tall * 0.440, tall * 0.190, foot + h * 0.030); dish.style.zIndex = '6'; }
      p.voice(index % 2 ? 'kitten2' : 'kitten1', 500 + index * 430, 1 + (index % 3) * 0.080, 0.350);
      p.say('hop', at + 330);
    }
    const end = wave + ways.length * each + 300;
    track(dusk, [[wave, { o: 0 }, SOFT], [end + 900, { o: 0.850 }]]);
    const shade = p.sky('#2c2458', wave + 600, 3000);
    shade.style.zIndex = '6';
    shade.style.mixBlendMode = 'multiply';
    shade.style.filter = 'opacity(0.35)';
    p.voice('purr', wave + 1500, 1.200, 0.400);
    p.voice('purr', end + 400, 1, 0.500);
  }],
  show: { calm: true, shapes: ['star', 'paw', 'heart'], colors: ['#f0506c', '#7cb8c0', '#ffe8c8', '#d8a868'] },
};
export default day;
