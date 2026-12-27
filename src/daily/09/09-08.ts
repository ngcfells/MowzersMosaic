/** Literacy Day: letters are picked out of the board like fruit, and spell a word that takes off; a kitten sounds out a sign, and as the words come clear, so does the town around it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3450';
const ABC = 'ABCDEGHIJKMNOPQRSTUVWXZ';
const FONT = 'font-family:inherit;font-weight:800;line-height:1';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const [ripens, picks, flies, drops] = [100, 1300, 3400, 3600];
    const word = 'FLY';
    // Three that are ripe, far from one another; one has to look for them.
    const wish = [[0.180, 0.680], [0.780, 0.340], [0.420, 0.880]];
    const chosen = wish.map(([x, y]) => b.tiles.map((tile) => ({ tile, far: Math.hypot(tile.x - b.box.left - x! * width, tile.y - b.box.top - y! * height) })).sort((one, two) => one.far - two.far)[0]!.tile);
    const big = Math.min(width * 0.270, height * 0.260);
    for (const tile of b.tiles) {
      const own = b.random();
      const mine = chosen.indexOf(tile);
      const at = ripens + own * 700;
      const letter = mine >= 0 ? word[mine]! : ABC[Math.floor(own * 2300) % ABC.length]!;
      const tone = mine >= 0 ? '#d8344c' : ['#7cac5c', '#8cb86c', '#9cc07c'][Math.floor(own * 77) % 3]!;
      const fruit = cover(tile, `inset:3%;background:${tone};border-radius:46% 46% 50% 50%;display:grid;place-items:center;color:#fff;${FONT};font-size:${(b.size * 0.620).toFixed(1)}px;box-shadow:inset 0 0 0 1.500px ${L}`, `<span>${letter}</span><svg viewBox="0 0 20 10" aria-hidden="true" style="position:absolute;left:36%;top:-16%;width:50%"><path d="M2 9 C2 2 12 -2 18 3 C14 9 8 10 2 9 Z" fill="#3c8444" stroke="${L}" stroke-width="1.400"/></svg>`);
      track(fruit, [[at, { s: 0.300, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 250, { s: 1.080 }, SOFT], [at + 350, { s: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 150, duration: 150, fill: 'both' }));
      if (mine >= 0) {
        tile.el.style.zIndex = '7';
        const pick = picks + mine * 600;
        const [x, y] = [b.mid.x + (mine - 1) * big * 1.120 - tile.x, b.mid.y - height * 0.080 - tile.y];
        const s = big / b.size;
        // Off the branch with a snap; then it stands where it belongs; then it does what it says.
        track(tile.el, [[pick - 120, { r: 0 }, SOFT], [pick - 60, { r: 14 }, SOFT], [pick, { r: -10, y: -b.size * 0.100 }, OUT], [pick + 90, { y: b.size * 0.250, s: 1.200, r: 0 }, SOFT], [pick + 480, { x, y, s: s * 1.080 }, SOFT], [pick + 580, { s }], [flies - 300, { y, sy: 1 }, SOFT], [flies - 60 + mine * 60, { y: y + big * 0.120, sy: 0.880 }, OUT], ...range(6, (one): Key => { const part = (one + 1) / 6; return [flies + 40 + mine * 60 + part * 1500, { x: x + part ** 1.600 * (b.view.width * 0.560 + big), y: y - part ** 1.200 * (b.view.height * 0.600 + big) + (one % 2 ? big * 0.100 : 0), r: 12 + (one % 2 ? 6 : -4), sy: 1 }]; })]);
        for (const side of [-1, 1] as const) {
          const wing = document.createElement('div');
          wing.style.cssText = `position:absolute;top:8%;${side < 0 ? 'right:88%' : 'left:88%'};width:80%;height:70%;z-index:4`;
          wing.innerHTML = `<svg viewBox="0 0 60 50" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:visible;transform:scaleX(${side})"><path class="flap" style="transform-origin:0 34px" d="M0 40 C-2 20 20 0 58 2 C54 10 48 14 42 15 C46 16 48 18 48 20 C42 26 36 27 32 27 C34 28 36 30 36 32 C26 42 12 44 0 40 Z" fill="#fff" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/></svg>`;
          tile.el.append(wing);
          wing.querySelector('.flap')!.animate([{ transform: 'rotate(-18deg)' }, { transform: 'rotate(34deg)' }], { delay: flies - 300, duration: 120, iterations: 18, direction: 'alternate', easing: 'ease-in-out' });
          track(wing, [[flies - 450, { s: 0, o: 0 }], [flies - 449, { o: 1 }, OUT], [flies - 250, { s: 1 }]]);
        }
        b.say('pluck', pick);
        b.say('pop', pick + 480);
      } else {
        const fall = drops + own * 900;
        const land = bottom + b.view.height * 0.500 - tile.y;
        track(tile.el, [[flies - 700, { r: 0 }, SOFT], [flies - 400, { r: own * 8 - 4 }], [fall, { y: 0 }, IN], [Math.min(5580, fall + 950), { y: land, r: own * 260 - 130 }]]);
      }
    }
    b.say('swish', flies, flies + 400);
    b.say('rattle', drops + 500);
    b.voice('trill1', flies + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const word = 'LIBRARY';
    const starts = 1000;
    const each = 640;
    const done = starts + word.length * each;
    p.sky('linear-gradient(#8cccf4, #f4f0d4 75%)');
    // Everything is there from the start. It is only that nobody has said yet what it is.
    const town = document.createElement('div');
    town.style.cssText = 'position:absolute;inset:0;z-index:1';
    p.scene.append(town);
    const into = (one: HTMLElement) => { town.append(one); return one; };
    into(p.prop('', mid, w, h * 0.200)).style.cssText += `;background:#a4cc7c;border-top:3px solid ${L};box-sizing:border-box`;
    const base = p.floor - h * 0.180;
    const wide = Math.min(h * 0.840, w * 0.980);
    into(p.prop(svg('0 0 200 130', `<path d="M10 128 V52 H190 V128 Z" fill="#f4e4c4" ${S}/><path d="M2 54 L100 6 L198 54 Z" fill="#e8d0a4" ${S}/><path d="M100 22 C92 18 82 18 76 21 V38 C82 35 92 35 100 39 C108 35 118 35 124 38 V21 C118 18 108 18 100 22 Z M100 22 V39" fill="#fff" ${S}/><path d="M20 60 H36 V122 H20 Z M58 60 H74 V122 H58 Z M126 60 H142 V122 H126 Z M164 60 H180 V122 H164 Z" fill="#fff" ${S}/><path d="M84 76 H116 V128 H84 Z" fill="#8c5438" ${S}/><path d="M100 76 V128" ${S}/><path d="M40 76 H54 V100 H40 Z M146 76 H160 V100 H146 Z" fill="#7cbce8" ${S}/><path d="M4 122 H196 V129 H4 Z" fill="#dcc89c" ${S}/>`), mid, wide, wide * 0.650, base));
    for (const side of phone ? [] : [-1, 1]) { into(p.prop(svg('0 0 120 150', `<path d="M12 148 V50 H108 V148 Z" fill="${side < 0 ? '#f0a48c' : '#a4c4e8'}" ${S}/><path d="M4 52 L60 10 L116 52 Z" fill="${side < 0 ? '#a84c44' : '#4c648c'}" ${S}/><path d="M24 66 H50 V90 H24 Z M70 66 H96 V90 H70 Z" fill="#fff4b4" ${S}/><path d="M20 112 H100 V146 H20 Z" fill="#dcf4fc" ${S}/><path d="M14 104 H106 L112 116 H8 Z" fill="#fff" ${S}/><path d="M26 105 L23 115 M46 105 L44 115 M66 105 L67 115 M86 105 L89 115" stroke="${side < 0 ? '#d8443c' : '#4c9c5c'}" stroke-width="7"/>`), mid + side * (wide * 0.500 + h * 0.270), h * 0.480, h * 0.600, base)); into(p.prop(svg('0 0 60 100', `<path d="M30 98 V56" stroke="${L}" stroke-width="11"/><path d="M30 98 V56" stroke="#a87848" stroke-width="6"/><circle cx="30" cy="32" r="27" fill="#6cac54" ${S}/>`), mid + side * (wide * 0.500 + h * 0.600), h * 0.260, h * 0.433, base + h * 0.020)); }
    const steps = range(word.length + 1, (one) => one / word.length);
    town.animate(steps.map((part, one) => ({ filter: `blur(${((1 - part) * 9).toFixed(1)}px) saturate(${(0.100 + part * 0.900).toFixed(2)})`, offset: one === 0 ? 0 : (starts + one * each) / 10000 })).concat([{ filter: 'blur(0px) saturate(1)', offset: 1 }]), { duration: 10000, fill: 'both' });
    // Its board, over the door, in letters as long as one's arm.
    const signW = Math.min(w * 0.940, h * 1.000);
    const letterW = (signW * 0.920) / word.length;
    const signY = phone ? h * 0.690 : h * 0.740;
    const sign = p.prop('', mid, signW, letterW * 1.550, p.floor - signY);
    sign.style.cssText += `;background:#34507c;border:4px solid ${L};border-radius:10px;box-sizing:border-box;z-index:3`;
    const marks = ['M12 8 C30 20 6 34 28 52', 'M8 14 H30 M20 14 C8 34 34 40 12 54', 'M10 50 C2 20 34 6 30 28 C28 44 14 38 18 28', 'M8 10 L30 30 L8 50 M30 10 V52', 'M20 8 C40 20 0 36 20 54 M8 32 H32', 'M10 10 C30 6 34 28 12 30 C34 32 32 56 8 52', 'M8 12 C12 34 28 34 32 12 M20 30 C10 40 30 48 20 56'];
    for (const [index, letter] of [...word].entries()) {
      const x = mid + (index - (word.length - 1) / 2) * letterW;
      const at = starts + index * each + 120;
      const squiggle = p.prop(svg('0 0 40 62', `<path d="${marks[index]!}" fill="none" stroke="#a4b4d4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`), x, letterW * 0.800, letterW * 1.240, p.floor - signY - letterW * 0.150);
      squiggle.style.zIndex = '4';
      track(squiggle, [[at, { o: 1, s: 1 }, IN], [at + 160, { s: 0.300, o: 0 }]]);
      const clear = p.prop(`<div style="position:absolute;inset:0;display:grid;place-items:center;${FONT};font-size:${(letterW * 1.050).toFixed(1)}px;color:#ffe47c"><span>${letter}</span></div>`, x, letterW, letterW * 1.240, p.floor - signY - letterW * 0.150);
      clear.style.zIndex = '4';
      track(clear, [[at + 100, { s: 0.300, o: 0 }], [at + 101, { o: 1 }, OUT], [at + 300, { s: 1.350 }, SOFT], [at + 450, { s: 1 }], [done + 150 + index * 60, { y: 0 }, OUT], [done + 270 + index * 60, { y: -letterW * 0.200 }, IN], [done + 390 + index * 60, { y: 0 }]]);
      // And the sound of it, small, out of a small mouth.
      const kitX = mid;
      const sound = p.prop(`<div style="position:absolute;inset:0;display:grid;place-items:center;border-radius:50%;background:#fff;border:3px solid ${L};box-sizing:border-box;${FONT};font-size:${(h * 0.062).toFixed(1)}px;color:${L}"><span>${letter.toLowerCase()}</span></div>`, kitX + (index % 2 ? 1 : -1) * h * 0.170, h * 0.120, h * 0.120, p.floor - h * 0.300);
      sound.style.zIndex = '6';
      track(sound, [[at - 120, { s: 0.200, x: (index % 2 ? -1 : 1) * h * 0.080, y: h * 0.040, o: 0 }], [at - 119, { o: 1 }, OUT], [at + 60, { s: 1, x: 0, y: 0 }], [at + 350, { o: 1 }], [at + 560, { o: 0, y: -h * 0.080 }]]);
      p.say('tok', at);
      p.say('pluck', at + 120);
    }
    // One paw goes along under the letters.
    const tall = h * 0.360;
    for (const mood of ['calm', 'happy'] as const) {
      const coat = catCoat(0);
      const kitten = p.prop(catSitSvg(0, mood, 'up', { front: mood === 'calm' ? 'left' : 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, '', mood === 'calm' ? [[1, [46, 22]]] : [[-1, [3, 24]], [1, [47, 24]]])}</svg>`), mid, tall * 0.780, tall, p.floor - h * 0.020);
      kitten.style.zIndex = '5';
      if (mood === 'calm') track(kitten, [[0, { r: 0, o: 1 }], ...range(word.length, (index): Key[] => { const at = starts + index * each; return [[at, { r: -7 + index * 2.300 }, SOFT], [at + 120, { sy: 1.040 }, SOFT], [at + 300, { sy: 1 }]]; }).flat(), [done, { o: 1 }], [done + 1, { o: 0 }]]);
      else track(kitten, [[done, { o: 0 }], [done + 1, { o: 1 }, OUT], ...range(9, (one): Key => [done + 170 + one * 210, { y: one % 2 ? 0 : -h * 0.060 }, one % 2 ? OUT : IN]), [done + 2300, { sy: 1 }, SOFT], [done + 2700, { sy: 1.040 }, SOFT], [done + 3100, { sy: 1 }]]);
    }
    p.say('jingle', done + 100);
    p.voice('kitten1', done + 250, 1.100);
    p.voice('kitten2', done + 1300, 1.100);
    p.say('cheep', done + 700, done + 1500);
  }],
  show: { shapes: ['paper', 'star', 'heart'], colors: ['#ffe47c', '#34507c', '#d8344c', '#a4cc7c'] },
};
export default day;
