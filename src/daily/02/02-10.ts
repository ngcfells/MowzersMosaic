/** Arabian Leopard Day: desert wind smooths the board into sand with one line of tracks; a leopard steps out of a wall it was part of. */
import { IN, OUT, SOFT, range, svg, track, wildFace, type DayScene, type Key, type WildCoat } from '../season-kit-daily';
import { animate } from '../../ui/scenes';

const COAT: WildCoat = { fur: '#dcb06c', line: '#4a3014', mark: '#6b4318', pale: '#fbeed2' };
const spot = (x: number, y: number, size: number, turn: number): string =>
  `<path d="M-6 -1 C-6 -6 -1 -7 2 -5 M5 -3 C7 1 5 5 1 6 M-3 5 C-6 4 -7 2 -6 1" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn}) scale(${size})" fill="none" stroke="${COAT.mark}" stroke-width="2.8" stroke-linecap="round"/>`;
const PRINT = svg('0 0 40 40', '<g fill="#a5743c"><path d="M20 18 C12 18 8 26 10 31 C12 36 17 34 20 34 C23 34 28 36 30 31 C32 26 28 18 20 18 Z"/><ellipse cx="8" cy="18" rx="4" ry="5.4"/><ellipse cx="15.5" cy="10" rx="4" ry="5.6"/><ellipse cx="24.5" cy="10" rx="4" ry="5.6"/><ellipse cx="32" cy="18" rx="4" ry="5.4"/></g>');
const LEOPARD = (() => {
  const edge = `stroke="${COAT.line}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
  return svg('0 0 120 130', `<path d="M88 116 C118 118 116 92 104 84" fill="none" stroke="${COAT.line}" stroke-width="13" stroke-linecap="round"/><path d="M88 116 C118 118 116 92 104 84" fill="none" stroke="${COAT.fur}" stroke-width="8.4" stroke-linecap="round"/><path d="M36 54 C22 76 18 104 22 122 C30 129 90 129 98 122 C102 104 98 76 84 54 Z" fill="${COAT.fur}" ${edge}/><path d="M46 60 C44 84 50 100 60 108 C70 100 76 84 74 60 Z" fill="${COAT.pale}"/>${[[32, 84, 0.9, 10], [28, 104, 1, 60], [40, 74, 0.8, 120], [88, 84, 0.9, 200], [92, 104, 1, 260], [80, 74, 0.8, 330]].map(([x, y, s, r]) => spot(x!, y!, s!, r!)).join('')}<path d="M44 92 C42 106 42 116 42 122 C42 129 57 129 57 122 C58 112 58 102 57 94 M76 92 C78 106 78 116 78 122 C78 129 63 129 63 122 C62 112 62 102 63 94" fill="${COAT.fur}" ${edge}/><path d="M47 122 v4 M52 122 v4 M68 122 v4 M73 122 v4" ${edge}/><g transform="translate(18 0) scale(1.4)">${wildFace(COAT, `<path d="M18 13 l2 3 M42 13 l-2 3 M25 11 l1 3 M35 11 l-1 3" stroke="${COAT.mark}" stroke-width="2.4" stroke-linecap="round"/>`)}</g>`);
})();

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height, left, bottom } = b.box;
    const sand = b.prop('', b.mid.x, b.mid.y, width, height);
    const waves = Math.max(8, Math.round(height / 34));
    sand.innerHTML = `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true"><rect width="${width}" height="${height}" rx="6" fill="#e6c188"/>${range(waves, (index) => { const y = ((index + 0.5) / waves) * height; return `<path d="M${(index % 3) * 14 + 6} ${y} q${width * 0.12} -9 ${width * 0.25} 0 t${width * 0.25} 0 t${width * 0.22} 0" fill="none" stroke="#d1a566" stroke-width="2.4" stroke-linecap="round"/>`; }).join('')}</svg>`;
    const [blow, over] = [500, 1700];
    animate(sand, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], blow + 130, over);
    track(sand, [[4500, { o: 1 }, SOFT], [5200, { o: 0 }]]);
    for (const tile of b.tiles) {
      const at = blow + ((tile.x - left) / width) * over;
      track(tile.el, [[at - 260, {}], [at - 170, { x: 2, r: 3 }], [at - 80, { x: -1, r: -3 }, OUT], [at + 130, { x: b.size * 0.5, y: b.size * 0.12, r: 10, sy: 0.7 }], [at + 200, { o: 0 }]]);
    }
    for (const index of range(18, (one) => one)) {
      const y = b.box.top + b.random() * height;
      const streak = b.prop('', left - 60, y, 50 + b.random() * 70, 2.6);
      streak.style.cssText += ';border-radius:2px;background:linear-gradient(90deg, #d9a95c00, #d9a95c)';
      const at = 300 + index * 120 + (index > 12 ? 1900 : 0);
      track(streak, [[at, { o: 0 }], [at + 60, { o: 1 }], [at + 800, { x: width + 160, y: (b.random() - 0.5) * 30 }], [at + 860, { o: 0 }]]);
    }
    // Nobody saw who made them.
    const steps = 11;
    const size = Math.min(width * 0.13, 46);
    range(steps, (step) => {
      const part = step / (steps - 1);
      const bend = Math.sin(part * Math.PI * 2) * width * 0.16;
      const x = left + width * (0.2 + part * 0.6) + bend + (step % 2 ? 1 : -1) * size * 0.36;
      const print = b.prop(PRINT, x, bottom - height * (0.08 + part * 0.82), size);
      const turn = 32 + Math.cos(part * Math.PI * 2) * 40;
      const at = 2350 + step * 150;
      track(print, [[at, { r: turn, s: 1.2, o: 0 }, OUT], [at + 130, { s: 1, o: 1 }], [4500 + step * 20, {}, SOFT], [5000 + step * 20, { o: 0 }]]);
      if (step % 2 === 0) b.say('snow', at);
    });
    b.say('gust', 300, 1200, 4400);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#f3c98f, #e8b36e)');
    const [w, h] = [p.width, p.room * 1.12];
    const every = Math.max(34, Math.sqrt((w * h) / 150));
    const [across, down] = [Math.ceil(w / every) + 1, Math.ceil(h / every) + 1];
    p.prop(`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" fill="${COAT.fur}"/><path d="M0 ${h * 0.3} C${w * 0.2} ${h * 0.24} ${w * 0.3} ${h * 0.36} ${w * 0.5} ${h * 0.3} S${w * 0.85} ${h * 0.22} ${w} ${h * 0.31} V${h * 0.36} C${w * 0.8} ${h * 0.28} ${w * 0.7} ${h * 0.4} ${w * 0.5} ${h * 0.35} S${w * 0.2} ${h * 0.3} 0 ${h * 0.35} Z M0 ${h * 0.62} C${w * 0.3} ${h * 0.56} ${w * 0.5} ${h * 0.68} ${w} ${h * 0.6} V${h * 0.63} C${w * 0.5} ${h * 0.72} ${w * 0.3} ${h * 0.6} 0 ${h * 0.66} Z" fill="#c9985202"/><path d="M${w * 0.12} 0 L${w * 0.16} ${h * 0.4} L${w * 0.1} ${h * 0.7} M${w * 0.86} 0 L${w * 0.82} ${h * 0.3} L${w * 0.9} ${h * 0.8}" fill="none" stroke="#c08d48" stroke-width="5" stroke-linejoin="round"/>${range(across * down, (index) => { const [col, row] = [index % across, Math.floor(index / across)]; return spot((col + (row % 2) * 0.5) * every + ((index * 37) % 9) - 4, row * every + ((index * 53) % 11) - 5, every / 22, (index * 71) % 360); }).join('')}</svg>`, w / 2, w, h);
    p.prop('', w / 2, w, p.room * 0.08).style.background = 'linear-gradient(#c08d48, #a5743c)';
    const high = Math.min(p.room * 0.62, w * 0.78);
    const [x, foot] = [w * 0.5, p.floor - p.room * 0.1];
    // First there are eyes.
    const eyes = p.prop(svg('0 0 120 130', '<g transform="translate(18 0) scale(1.4)" fill="#f3e06b" stroke="#4a3014" stroke-width="2"><ellipse cx="19" cy="25" rx="5" ry="5.4"/><ellipse cx="41" cy="25" rx="5" ry="5.4"/><g fill="#17120f" stroke="none"><circle cx="19" cy="25" r="2.6"/><circle cx="41" cy="25" r="2.6"/></g></g>'), x, high * (120 / 130), high, foot);
    eyes.style.transformOrigin = '50% 27%';
    const blink = (at: number): Key[] => [[at, { sy: 1 }], [at + 80, { sy: 0.06 }], [at + 170, { sy: 1 }]];
    track(eyes, [[1200, { sy: 0.06, o: 0 }], [1210, { o: 1 }, OUT], [1400, { sy: 1 }], ...blink(2100), ...blink(2500), [3500, { o: 1 }], [3700, { o: 0 }]]);
    const leopard = p.prop(LEOPARD, x, high * (120 / 130), high, foot);
    const out = 3000;
    track(leopard, [[out, { o: 0 }, SOFT], [out + 700, { o: 0.4 }, SOFT], [out + 1300, { o: 1 }], [out + 1500, { s: 1, y: 0 }, IN], [out + 1750, { y: -high * 0.05, s: 1.08 }, OUT], [out + 2050, { y: p.room * 0.06, s: 1.16 }], [out + 2300, {}, SOFT], [out + 2700, { r: 2 }, SOFT], [out + 3300, { r: -2 }, SOFT], [out + 3900, { r: 0 }]]);
    const shade = p.prop('', x, high * 0.9, high * 0.1, foot + p.room * 0.075);
    shade.style.cssText += ';border-radius:50%;background:#5c381450';
    leopard.before(shade);
    track(shade, [[out + 1700, { o: 0 }], [out + 2050, { o: 1 }]]);
    p.say('gust', 300, 1700);
    p.say('beam', 1250);
    p.say('stomp', out + 2050);
    p.voice('purr', out + 2500, 0.6, 0.8);
  }],
  show: { shapes: ['paw', 'star', 'dot'], colors: ['#dcb06c', '#6b4318', '#fbeed2', '#f3e06b'] },
};
export default day;
