/** World Braille Day: a paw reads along the rows and the tiles become raised dots; dots rise and turn into letters of light. */
import { CAT_COATS } from '../../ui/cat-arm';
import { OUT, SOFT, catReach, range, svg, track, type DayScene } from '../season-kit-daily';

/** The dots of a braille letter are numbered 1 2 3 down the left and 4 5 6 down the right. */
const LETTERS: readonly (readonly [letter: string, dots: readonly number[]])[] = [['M', [1, 3, 4]], ['E', [1, 5]], ['O', [1, 3, 5]], ['W', [2, 4, 5, 6]]];

const day: DayScene = {
  reload: [5200, (b) => {
    // The hand reads line by line, each line some rows tall.
    const lines = Math.max(3, Math.min(5, Math.round(b.rows / 3.4)));
    const each = 3500 / lines;
    const readAt = (row: number, across: number) => {
      const line = Math.min(lines - 1, Math.floor((row / b.rows) * lines));
      return 350 + line * each + across * each * 0.82;
    };
    for (const tile of b.tiles) {
      const at = readAt(tile.row, (tile.x - b.box.left) / b.box.width);
      track(tile.el, [[at, {}, OUT], [at + 110, { s: 0.86, y: 3 }, SOFT], [at + 330, { s: 0.1 }], [at + 340, { o: 0 }]]);
      // Two dots of three stand in every cell of braille here.
      if ((tile.row * 7 + tile.col * 5 + tile.row * tile.col) % 3 === 0) continue;
      const wide = tile.size * 0.46;
      const dot = b.prop('', tile.x, tile.y, wide, wide);
      dot.style.cssText += ';border-radius:50%;background:radial-gradient(circle at 34% 30%, #fffaf0, #d9c39a 62%, #96794a)';
      track(dot, [[at + 180, { s: 0 }, 'cubic-bezier(0.2, 1.8, 0.4, 1)'], [at + 420, { s: 1 }], [4350 + tile.row * 22, {}, SOFT], [4700 + tile.row * 22, { s: 0.2, o: 0 }]]);
    }
    const wide = b.box.height / lines;
    // As big as an arm of the game: a thin one looked like a stick (owner, 2026-12-29).
    const arm = Math.min(b.box.width * 0.32, 140);
    const long = b.view.height * 1.1;
    const hand = b.prop(catReach(CAT_COATS[0]!, arm, long), 0, long / 2, arm, long);
    hand.style.transformOrigin = '50% 0';
    track(hand, [
      [0, { x: b.box.left - wide, y: b.box.top + wide * 0.4, r: -18, o: 0 }], [200, { o: 1 }],
      ...range(lines, (line) => {
        const y = b.box.top + (line + 0.4) * wide;
        return [[350 + line * each, { x: b.box.left, y }] as const, [350 + line * each + each * 0.82, { x: b.box.right, y }, SOFT] as const];
      }).flat(),
      [3950, { x: b.box.right + wide, o: 0 }],
    ]);
    b.say('tok', ...range(lines * 3, (index) => 400 + (index * each) / 3));
  }],
  win: [7800, (p) => {
    p.sky('radial-gradient(circle at 50% 70%, #33284f, #100c20)');
    const step = Math.min(p.width / 4.6, p.room * 0.48);
    const far = step * 0.24;
    const top = p.floor - p.room * 0.93;
    for (const [index, [letter, dots]] of LETTERS.entries()) {
      const x = p.width / 2 + (index - 1.5) * step;
      const at = 700 + index * 950;
      // All six places come up, and the ones that say something stay.
      range(6, (place) => {
        const on = dots.includes(place + 1);
        const [dx, dy] = [place < 3 ? -far / 1.6 : far / 1.6, (place % 3) * far * 1.2];
        const size = far * 0.8;
        const dot = p.prop('', x + dx, size, size, top + dy + size);
        dot.style.cssText += `;border-radius:50%;transform-origin:50% 50%;background:${on ? 'radial-gradient(circle at 36% 32%, #ffffff, #ffd86b 60%, #d98a2b)' : '#6b5f8a'}`;
        track(dot, [[at, { y: p.room * 0.9, o: 0 }], [at + 60, { o: 1 }, OUT], [at + 520 + place * 45, { y: 0 }], [at + 900, {}], [at + 1080, on ? { s: 1.35 } : { s: 0.45, o: 0.45 }], [at + 1250, on ? { s: 1 } : {}]]);
      });
      const sign = p.prop(svg('0 0 60 60', `<text x="30" y="51" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="58" fill="#fff3c4" stroke="#ff9f43" stroke-width="1.4">${letter}</text>`), x, step * 0.66, step * 0.66, top + far * 2.4 + far + step * 0.72);
      sign.style.transformOrigin = '50% 50%';
      track(sign, [[at + 1080, { o: 0, s: 0.4 }, OUT], [at + 1400, { o: 1, s: 1.12 }], [at + 1600, { s: 1 }]]);
      p.say('bubble', at + 200);
      p.say('pluck', at + 1090);
    }
    // And the one who read it says so.
    const high = Math.min(p.room * 0.3, 110);
    const cat = p.cat(4, p.width / 2, high);
    track(cat, [[4400, { y: high * 1.1 }, OUT], [4900, { y: 0 }], [5300, { r: -5 }, SOFT], [5900, { r: 5 }, SOFT], [6500, { r: 0 }]]);
    p.voice('meow', 5200, 1, 0.6);
  }],
  show: { shapes: ['dot', 'spark'], colors: ['#ffd86b', '#ffffff', '#ff9f43', '#c3b2ff'] },
};
export default day;
