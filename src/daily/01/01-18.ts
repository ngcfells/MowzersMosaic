/** Thesaurus Day: the squares become words, then better words, then nothing to say; a cat looks for the right word for big. */
import { IN, OUT, SOFT, range, track, type DayScene } from '../season-kit-daily';
import { catCoat, catHold } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const PAIRS = [['nice', 'splendid'], ['cold', 'glacial'], ['happy', 'jubilant'], ['fast', 'fleet'], ['old', 'ancient'], ['funny', 'hilarious'], ['tired', 'exhausted'], ['said', 'declared'], ['walk', 'saunter'], ['look', 'behold'], ['eat', 'devour'], ['small', 'minuscule'], ['pretty', 'exquisite'], ['loud', 'thunderous'], ['odd', 'peculiar'], ['jump', 'vault']] as const;
/** A word on a slip of paper, as wide as its box. */
const slip = (word: string, paper: string): string =>
  `<svg viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="98" height="32" rx="3" fill="${paper}" stroke="#7a6443" stroke-width="1.4"/><text x="50" y="22" text-anchor="middle" font-family="Georgia, serif" font-size="${word.length > 8 ? 16 : 18}" fill="#33261a"${word.length > 9 ? ' textLength="88" lengthAdjust="spacingAndGlyphs"' : ''}>${word}</text></svg>`;
const BOOK = '<path d="M3 47 C10 42 19 42 25 46 C31 42 40 42 47 47 V60 C40 56 31 56 25 60 C19 56 10 56 3 60 Z" fill="#fff8e6" stroke="#5c3417" stroke-width="1.6" stroke-linejoin="round"/><path d="M25 46 V60 M8 49 C12 47.5 17 47.5 21 49.5 M8 53 C12 51.5 17 51.5 21 53.5 M29 49.5 C33 47.5 38 47.5 42 49 M29 53.5 C33 51.5 38 51.5 42 53" fill="none" stroke="#5c3417" stroke-width="1"/>';
const GLASSES = '<g fill="#ffffff55" stroke="#4a3320" stroke-width="1.3"><circle cx="19.5" cy="19.5" r="5"/><circle cx="30.5" cy="19.5" r="5"/><path d="M24.5 19 H25.5"/></g>';

const day: DayScene = {
  reload: [5300, (b) => {
    // As many slips to a row as fit a word, all about as wide.
    const slips = Math.max(1, Math.floor(b.cols / Math.min(b.cols, Math.ceil(70 / b.size))));
    const groups = new Map<string, typeof b.tiles>();
    for (const tile of b.tiles) {
      const key = `${tile.row} ${Math.floor((tile.col * slips) / b.cols)}`;
      groups.set(key, [...(groups.get(key) ?? []), tile]);
    }
    let index = 0;
    for (const group of groups.values()) {
      const [plain, better] = PAIRS[(index * 5) % PAIRS.length]!;
      index += 1;
      const x = (group[0]!.x + group.at(-1)!.x) / 2;
      const y = group[0]!.y;
      const wide = group.length * b.size - 1;
      const at = 500 + b.random() * 700;
      const second = at + 1300 + b.random() * 400;
      const third = second + 950;
      const drop = third + 350 + (b.rows - group[0]!.row) * 25;
      for (const tile of group) track(tile.el, [[at, { rx: 0 }], [at + 160, { rx: 90 }], [at + 170, { o: 0 }]]);
      const fall = b.box.height + b.view.height * 0.2;
      const words: (readonly [string, string, number, number])[] = [[plain, '#fdf3d8', at + 160, second], [better, '#ffe3a1', second + 160, third], ['…', '#ffffff', third + 160, 0]];
      for (const [word, paper, from, to] of words) {
        const card = b.prop(slip(word, paper), x, y, wide, b.size - 1);
        if (to) track(card, [[from - 1, { rx: -90, o: 0 }], [from, { o: 1 }, OUT], [from + 180, { rx: 0 }], [to, {}, IN], [to + 160, { rx: 90 }], [to + 170, { o: 0 }]]);
        else track(card, [[from - 1, { rx: -90, o: 0 }], [from, { o: 1 }, OUT], [from + 180, { rx: 0 }], [drop + 200, {}, IN], [drop + 950, { y: fall, r: (b.random() - 0.5) * 60 }], [drop + 960, { o: 0 }]]);
      }
    }
    b.say('tok', 700, 900, 1080, 2200, 2450, 2650);
    b.say('swish', 3500, 4000);
  }],
  win: [8300, (p) => {
    p.sky('linear-gradient(#e6dcc4, #c9b58e)');
    const words = ['big', 'large', 'huge', 'enormous', 'gigantic', 'gargantuan'];
    const high = Math.min(p.room * 0.4, p.width * 0.36);
    // Shelves of books behind, all of them about words.
    const shelves = 4;
    range(shelves, (row) => {
      const tall = p.room / shelves;
      const books = Math.ceil(p.width / 22);
      p.prop(`<svg viewBox="0 0 ${books * 20} 60" preserveAspectRatio="none" aria-hidden="true">${range(books, (book) => `<rect x="${book * 20 + 1}" y="${8 + ((book * 7 + row * 5) % 4) * 4}" width="18" height="${48 - ((book * 7 + row * 5) % 4) * 4}" fill="${['#8c4a3a', '#4c6a70', '#7d7a45', '#5b4a72', '#a57a3c'][(book * 3 + row) % 5]}" opacity="0.5"/>`).join('')}<rect y="55" width="${books * 20}" height="5" fill="#7a5a34"/></svg>`, p.width / 2, p.width, tall, p.floor - row * tall);
    });
    const at = (index: number) => 1000 + index * 800;
    for (const [index, word] of words.entries()) {
      const last = index === words.length - 1;
      const wide = last ? p.width * 0.97 : p.width * (0.16 + index * 0.13);
      const tall = last ? Math.min(p.room * 0.98, wide * 0.8) : wide / Math.max(2.6, word.length * 0.62);
      const foot = last ? p.floor - Math.max(0, p.room * 0.98 - wide * 0.8) * 0.75 : p.floor - high * 1.04;
      const color = ['#6b4a2c', '#8c3f33', '#36616b', '#5d6a26', '#5b3f82', '#c8372d'][index]!;
      const big = p.prop(`<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><text x="50" y="${last ? 31 : 30}" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="${last ? 42 : 36}" textLength="96" lengthAdjust="spacingAndGlyphs" fill="${color}" stroke="#fff8e6" stroke-width="1.6" paint-order="stroke">${word}</text></svg>`, p.width / 2, wide, tall, foot);
      const from = at(index);
      track(big, last
        ? [[from, { s: 0 }, 'cubic-bezier(0.2, 1.5, 0.4, 1)'], [from + 700, { s: 1 }], [from + 1700, {}, SOFT], [from + 2300, { sy: 0.97 }, SOFT], [from + 2900, { sy: 1 }]]
        : [[from, { s: 0 }, 'cubic-bezier(0.2, 1.7, 0.4, 1)'], [from + 330, { s: 1 }], [from + 680, {}, IN], [from + 830, { s: 1.15, o: 0 }]]);
      p.say(last ? 'boom' : 'pop', from + 60);
    }
    const cat = p.prop(dressedCat(1, GLASSES + catHold(catCoat(1), BOOK, [[-1, [5, 53]], [1, [45, 53]]]), 'calm', 'up', { front: 'none' }), p.width / 2, high * SITTING, high);
    track(cat, [[100, { y: high * 1.1 }, OUT], [550, { y: 0 }], ...words.flatMap((_, index) => [[at(index) - 120, { sy: 1, r: 0 }, SOFT] as const, [at(index) + 60, { sy: 1.05, r: index % 2 ? 4 : -4 }, SOFT] as const, [at(index) + 380, { sy: 1, r: 0 }] as const]), [at(5) + 500, {}, OUT], [at(5) + 700, { sy: 0.7 }], [at(5) + 1500, { sy: 1 }]]);
    p.say('tok', 700);
    p.voice('meow', at(5) + 900);
  }],
  show: { shapes: ['paper', 'star'], colors: ['#fdf3d8', '#ffe3a1', '#c8372d', '#36616b'], sounds: ['tok'] },
};
export default day;
