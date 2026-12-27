/** Anzac Day: in the dark before dawn the tiles fade quietly, one row at a time, and a line of light is left; lamps come along a shore to one place, the sky pales behind a lone tree, and it is still. */
import { SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, top, bottom } = b.box;
    // No haste, no jump. It gets dark, the rows go from the top, and at the last there is a line, as over the sea.
    const night = b.prop('', b.mid.x, b.mid.y, width * 1.04, height * 1.03, true);
    night.style.cssText += ';background:linear-gradient(#0c1224, #18233c 75%, #26344e);border-radius:8px';
    track(night, [[300, { o: 0 }], [1300, { o: 1 }], [4700, {}], [5500, { o: 0 }]]);
    for (const tile of b.tiles) {
      const at = 1200 + ((tile.y - top) / height) * 1900;
      tile.el.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(0.5)' }], { delay: 300, duration: 900, fill: 'both' });
      track(tile.el, [[at, { o: 1 }, SOFT], [at + 800, { o: 0 }]]);
    }
    const line = b.prop('', b.mid.x, bottom - height * 0.3, width * 0.98, 4);
    line.style.cssText += ';background:linear-gradient(90deg, #ffd9a000, #ffe6b8 30%, #fff6e0 50%, #ffe6b8 70%, #ffd9a000);box-shadow:0 0 18px 4px #ffc88066;border-radius:3px;z-index:4';
    track(line, [[2900, { sx: 0.05, o: 0 }, SOFT], [4000, { sx: 1, o: 1 }], [4800, {}], [5550, { o: 0 }]]);
    b.say('candle', 3000);
  }],
  win: [9900, (p) => {
    // Night, and then, slowly, not.
    p.sky('linear-gradient(#0a1022, #17213a 60%, #24324c)');
    p.sky('linear-gradient(#1c2a4a, #56608a 45%, #c89a90 72%, #f3c89a)', 4200, 4600);
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    for (const index of range(22, (one) => one)) {
      const star = p.prop('', w * ((index * 0.618) % 1), 2.200, 2.200, p.floor - h * (0.5 + 0.48 * ((index * 0.377) % 1)));
      star.style.cssText += ';background:#fff;border-radius:50%';
      track(star, [[0, { o: 0.75 }], [4200 + index * 60, {}], [7000 + index * 60, { o: 0 }]]);
    }
    const sea = p.floor - h * 0.3;
    // Sea, with the light on it; a dark headland; the beach.
    const water = p.prop('', w / 2, w, h * 0.2, p.floor - h * 0.13);
    water.style.background = 'linear-gradient(#1a2844, #14203a)';
    const dawn = p.prop('', w / 2, w, h * 0.2, p.floor - h * 0.13);
    dawn.style.background = 'linear-gradient(#e0a890, #7a7a9a 60%, #4a5678)';
    track(dawn, [[5000, { o: 0 }], [9000, { o: 0.9 }]]);
    const edge = p.prop('', w / 2, w, 3, sea - h * 0.015);
    edge.style.background = 'linear-gradient(90deg, #ffe6b800, #fff0d0 50%, #ffe6b800)';
    track(edge, [[3800, { o: 0, sx: 0.2 }, SOFT], [6800, { o: 1, sx: 1 }]]);
    const treeX = w * (phone ? 0.68 : 0.64);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M150 100 C190 70 230 40 280 30 C330 24 370 34 400 30 V100 Z" fill="#141a2c"/></svg>', w / 2, w, h * 0.3, p.floor - h * 0.1);
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V14 C80 4 180 16 260 12 C330 8 370 14 400 10 V60 Z" fill="#232a40"/><path d="M0 14 C80 4 180 16 260 12 C330 8 370 14 400 10" fill="none" stroke="#5c6888" stroke-width="1.400"/></svg>', w / 2, w, h * 0.17);
    // One pine, by itself.
    const tree = h * 0.46;
    const pine = p.prop(svg('0 0 100 120', '<path d="M47 120 C49 90 48 60 50 26 L54 26 C53 60 54 90 58 120 Z" fill="#0e1322"/><g fill="#0e1322"><path d="M18 60 C26 48 40 48 50 54 C42 62 28 66 18 60 Z M54 48 C64 38 80 38 90 46 C80 54 66 56 54 52 Z M22 38 C30 28 42 28 51 34 C44 42 32 44 22 38 Z M52 28 C60 18 74 18 82 26 C74 34 62 34 52 32 Z M34 18 C40 6 60 4 68 14 C62 24 44 26 34 18 Z M30 76 C36 70 44 70 50 74 C44 80 36 80 30 76 Z"/></g><path d="M50 56 L32 58 M53 50 L74 47 M51 36 L36 37 M52 30 L68 26 M50 75 L40 76" stroke="#0e1322" stroke-width="2.600"/>'), treeX, tree * 0.83, tree, p.floor - h * 0.3);
    track(pine, [[0, { y: 0 }]]);
    // The lamps come from both ends of the shore, not together, and stop.
    const count = phone ? 7 : 11;
    const stand = Math.min(w * 0.07, h * 0.075);
    const person = (tall: boolean) => svg('0 0 30 70', `<path d="M7 70 C5 44 8 26 15 26 C22 26 25 44 23 70 Z" fill="#0c101e"/><circle cx="15" cy="17" r="7" fill="#0c101e"/>${tall ? '<path d="M5 15 C8 10 22 10 25 15 Z" fill="#0c101e"/>' : ''}<path d="M22 36 L28 46" stroke="#0c101e" stroke-width="4" stroke-linecap="round"/><path d="M28 44 V50" stroke="#c8a870" stroke-width="1.200"/><rect x="25" y="50" width="6" height="8" rx="1.600" fill="#ffe2a0"/>`);
    for (const index of range(count, (one) => one)) {
      const place = treeX + (index - (count - 1) / 2) * stand * 1.020 - w * 0.03;
      const x = Math.max(stand * 0.6, Math.min(w - stand * 0.6, place));
      const fromRight = index > count * 0.65;
      const size = h * (0.13 + ((index * 7) % 4) * 0.009) * (index % 5 === 3 ? 0.72 : 1);
      const foot = p.floor - h * (0.035 + (index % 2) * 0.022);
      const from = fromRight ? w - x + size : -x - size;
      const start = 300 + (fromRight ? count - index : index) * 210;
      const steps = 12;
      const long = 3400;
      const walk: Key[] = [[start, { x: from }], ...range(steps, (one): Key => [start + ((one + 1) / steps) * long, { x: from * (1 - (one + 1) / steps), y: one % 2 ? 0 : -h * 0.004 }])];
      const glow = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffcf80" opacity="0.100"/><circle cx="50" cy="50" r="28" fill="#ffd890" opacity="0.160"/><circle cx="50" cy="50" r="12" fill="#ffe8b8" opacity="0.350"/></svg>', x + size * 0.18, size * 0.9, size * 0.9, foot + size * 0.2);
      track(glow, walk);
      const one = p.prop(person(index % 3 === 1), x, size * 0.43, size, foot);
      track(one, walk);
    }
    // Then nobody moves. One bird, far away.
    p.say('candle', 500);
    p.say('oar', 2200, 5200);
    p.say('cheep', 7800);
  }],
  show: { calm: true, still: true, shapes: ['spark'], colors: ['#fff0d0', '#ffe2a0', '#f3c89a'] },
};
export default day;
