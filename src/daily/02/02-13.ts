/** World Radio Day: a needle goes along the dial and the tiles are lost in static; an old set warms up, and its waves draw what is on. */
import { beatOf } from '../../audio/tunes';
import { OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { animate } from '../../ui/scenes';

/** What is on, each drawn as lines on 200 x 120. */
const SHOWS = [
  // A storm.
  ['M30 64 C12 62 14 36 36 38 C38 14 74 10 82 30 C96 14 126 22 124 42 C146 38 152 64 132 66 Z', 'M78 66 L62 92 H82 L70 116', 'M112 66 L102 84 H118 L108 104', 'M40 74 l-6 16 M54 74 l-6 16 M140 74 l-6 16 M154 70 l-6 16'],
  // A horse, at full gallop.
  ['M58 58 C76 48 104 52 122 48 C132 38 142 24 154 16 L158 8 L164 18 C172 26 182 34 184 40 C182 47 174 46 168 42 C160 46 152 58 146 72 C136 82 104 78 84 80 C66 84 52 72 58 58 Z', 'M58 60 C40 50 28 58 14 52', 'M66 78 C54 90 40 92 26 106 M78 80 C76 96 62 100 56 114', 'M138 76 C150 86 164 82 178 92 M128 80 C140 96 154 98 160 112', 'M150 20 C140 28 134 38 126 46'],
  // The band: a drum, a bass and a horn, and those who play them.
  ['M20 54 L16 38 L28 46 H40 L52 38 L48 54 C50 70 18 70 20 54 Z M14 74 H56 V104 H14 Z M14 82 H56 M10 70 L30 78 M60 70 L42 78', 'M84 44 L80 28 L92 36 H104 L116 28 L112 44 C114 60 82 60 84 44 Z M98 60 V28 M98 62 C80 66 88 82 82 90 C74 108 122 108 114 90 C108 82 116 66 98 62 Z', 'M146 54 L142 38 L154 46 H166 L178 38 L174 54 C176 70 144 70 146 54 Z M160 72 H182 L198 60 V96 L182 84 H160 Z M150 78 H160'],
];

const day: DayScene = {
  reload: [5300, (b) => {
    const { left, width, height, top } = b.box;
    const tune = [[500, 0.04], [1300, 0.42], [1750, 0.3], [2500, 0.72], [2900, 0.6], [3900, 0.98]] as const;
    // When the needle first gets there, that part goes off the air.
    const reached = (part: number): number => {
      for (let index = 1; index < tune.length; index += 1) {
        const [[t0, p0], [t1, p1]] = [tune[index - 1]!, tune[index]!];
        if (p1 >= part && p1 > p0) return t0 + Math.max(0, (part - p0) / (p1 - p0)) * (t1 - t0);
      }
      return tune.at(-1)![0];
    };
    for (const tile of b.tiles) {
      const at = reached((tile.x - left) / width) + b.random() * 120;
      const snow = cover(tile, '', `<svg viewBox="0 0 6 6" preserveAspectRatio="none" aria-hidden="true" shape-rendering="crispEdges">${range(36, (index) => { const gray = Math.floor(b.random() * 200 + 30); return `<rect x="${index % 6}" y="${Math.floor(index / 6)}" width="1.1" height="1.1" fill="rgb(${gray},${gray},${gray})"/>`; }).join('')}</svg>`);
      track(snow, [[at - 340, { o: 0 }], [at - 290, { o: 0.7 }], [at - 240, { o: 0.1 }], [at - 120, { o: 0.8 }], [at - 70, { o: 0.4 }], [at, { o: 1 }], ...range(6, (beat): Key => [at + 60 + beat * 60, { ry: beat % 2 ? 180 : 0, r: (beat % 4) * 90 }])]);
      track(tile.el, [[at, {}], ...range(5, (beat): Key => [at + 40 + beat * 60, { x: (b.random() - 0.5) * b.size * 0.9 }]), [at + 340, { x: 0, sy: 0.1, sx: 1.6 }], [at + 420, { sx: 0, o: 0 }]]);
    }
    const scale = b.prop(`<svg viewBox="0 0 ${width} 40" aria-hidden="true"><rect width="${width}" height="40" rx="8" fill="#f3d9a0" stroke="#5c3a1c" stroke-width="3"/>${range(25, (index) => `<path d="M${(width * (index + 1)) / 26} ${index % 4 ? 26 : 16} V36" stroke="#5c3a1c" stroke-width="2"/>`).join('')}</svg>`, b.mid.x, top + height + 6, width, 40);
    track(scale, [[100, { y: 60, o: 0 }, OUT], [450, { y: 0, o: 1 }], [4600, {}, SOFT], [5000, { y: 60, o: 0 }]]);
    const needle = b.prop('', left, b.mid.y + 6, 4, height + 40);
    needle.style.cssText += ';border-radius:2px;background:#d9342c;box-shadow:0 0 10px 2px #ff7a5c90';
    track(needle, [[300, { x: 0, o: 0 }], [480, { o: 1 }], ...tune.map(([at, part]): Key => [at, { x: part * width }, SOFT]), [4500, {}, SOFT], [4900, { o: 0 }]]);
    b.say('theremin', 600, 1900, 3000);
    b.say('crackle', 500, 1000, 1500, 2000, 2500, 3000, 3500);
    b.say('tok', 4000);
  }],
  win: [9000, (p) => {
    p.sky('linear-gradient(#2a1f33, #4a3040)');
    const wide = Math.min(p.width * 0.62, p.room * 0.66);
    const tall = wide * 0.6;
    const mid = p.width / 2;
    p.prop('', mid, p.width, p.room * 0.1).style.background = '#2b1a18';
    const foot = p.floor - p.room * 0.06;
    const lit = p.prop('', mid, wide * 2.4, wide * 1.7, foot + wide * 0.5);
    lit.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #ffb35c55, transparent 62%)';
    const warm = 900;
    track(lit, [[warm, { o: 0 }, SOFT], [warm + 700, { o: 1 }]]);
    const set = p.prop(svg('0 0 200 120', `<path d="M14 118 V60 C14 14 50 4 100 4 C150 4 186 14 186 60 V118 Z" fill="#8a4f2a" stroke="#33190a" stroke-width="4"/><path d="M26 112 V62 C26 26 56 16 100 16 C144 16 174 26 174 62 V112" fill="none" stroke="#b5733f" stroke-width="3"/><path d="M44 82 V56 C44 36 66 28 100 28 C134 28 156 36 156 56 V82 Z" fill="#d9b583" stroke="#33190a" stroke-width="3"/>${range(9, (index) => `<path d="M${52 + index * 12} ${index % 8 ? 34 + Math.abs(index - 4) * 2.4 : 46} V82" stroke="#6b3a1c" stroke-width="3.4"/>`).join('')}<rect x="62" y="90" width="76" height="18" rx="4" fill="#4a3320" stroke="#33190a" stroke-width="2.4"/><circle cx="44" cy="99" r="9" fill="#33190a"/><circle cx="156" cy="99" r="9" fill="#33190a"/><path d="M44 99 l5 -6 M156 99 l-5 -6" stroke="#d9b583" stroke-width="2.4" stroke-linecap="round"/><path d="M20 118 h16 M164 118 h16" stroke="#33190a" stroke-width="6"/>`), mid, wide, tall, foot);
    const glow = document.createElement('div');
    glow.style.cssText = 'position:absolute;left:32%;top:76%;width:36%;height:13%;border-radius:4px;background:linear-gradient(90deg, #ffb84a, #ffe9a8, #ffb84a)';
    set.append(glow);
    track(glow, [[warm, { o: 0 }], [warm + 80, { o: 0.6 }], [warm + 140, { o: 0.2 }], [warm + 500, { o: 1 }]]);
    const air = { wide: Math.min(p.width * 0.86, p.room * 0.86), foot: foot - tall - p.room * 0.04 };
    const each = 2150;
    // The band is the third show: it nods, and the set with it, on every half beat.
    const band = 1700 + 2 * each + 50;
    const half = beatOf('radio-band') / 2;
    const colors = ['#8fd0ff', '#ffcf6b', '#ff9fb4'];
    for (const [index, lines] of SHOWS.entries()) {
      const at = 1700 + index * each;
      const show = p.prop(svg('0 0 200 120', lines.map((d) => `<path class="air" pathLength="1" stroke-dasharray="1 2" d="${d}" fill="none" stroke="${colors[index]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join('')), mid, air.wide, air.wide * 0.6, air.foot);
      show.style.transformOrigin = '50% 60%';
      show.style.filter = `drop-shadow(0 0 5px ${colors[index]})`;
      for (const [part, line] of [...show.querySelectorAll('.air')].entries()) animate(line, [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], at + part * 130, 620, SOFT);
      const last = index === SHOWS.length - 1;
      track(show, [[at, { o: 0 }], [at + 10, { o: 1 }], ...range(last ? 12 : 5, (beat): Key => [last ? band + (beat + 5) * half : at + 850 + beat * 210, index === 0 ? { x: beat % 2 ? 4 : -4, o: beat % 2 ? 1 : 0.6 } : index === 1 ? { y: beat % 2 ? -10 : 4, r: beat % 2 ? -4 : 4 } : { y: beat % 2 ? -7 : 0, r: beat % 2 ? 3 : -3 }, SOFT]), ...(last ? [] : ([[at + 1900, { x: 0, y: 0, r: 0, o: 1 }], [at + 2080, { sy: 0.02 }], [at + 2130, { o: 0 }]] as Key[]))]);
      range(4, (ring) => {
        const wave = p.prop(svg('0 0 100 50', `<path d="M10 48 C20 10 80 10 90 48" fill="none" stroke="${colors[index]}" stroke-width="3" stroke-linecap="round"/>`), mid, wide * 0.7, wide * 0.35, foot - tall * 0.96);
        const from = at - 260 + ring * 190;
        track(wave, [[from, { s: 0.3, o: 0 }], [from + 60, { o: 0.9 }], [from + 620, { s: 1.5, y: -tall * 0.3, o: 0 }]]);
      });
    }
    track(set, [[100, { y: tall * 1.4 }, OUT], [600, { y: 0 }], ...range(10, (beat): Key => [band + (beat + 5) * half, { sy: beat % 2 ? 1.04 : 0.98, r: beat % 2 ? 1.6 : -1.6 }, SOFT])]);
    p.say('tok', warm - 60);
    p.say('hum', warm);
    p.say('crackle', warm + 100, 1700 + each - 120, 1700 + 2 * each - 120);
    p.say('rumble', 2300, 2900);
    p.voice('gallop', 1700 + each + 500);
    p.tune('radio-band', band);
  }],
  show: { shapes: ['spark', 'star', 'dot'], colors: ['#8fd0ff', '#ffcf6b', '#ff9fb4', '#ffffff'], sounds: ['drum-slap'] },
};
export default day;
