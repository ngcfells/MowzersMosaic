/** Fried Rice Day: a wok is tossed, and with every toss the tiles fly higher and some do not return; a cook juggles egg, onion and rice over a tall flame, and bows with an empty bowl that is full. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c2028';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const [drops, tosses] = [150, 1350];
    const wide = Math.min(width * 0.980, b.view.width * 0.860);
    const wokY = bottom - height * 0.120;
    const each = 720;
    const throws = 5;
    for (const tile of b.tiles) {
      const own = b.random();
      const across = (tile.dx / width) * wide * 0.560;
      const rest = { x: b.mid.x + across - tile.x, y: wokY - wide * 0.050 - Math.abs(own) * wide * 0.070 - tile.y };
      const at = drops + (1 - (tile.y - b.box.top) / height) * 600 + own * 120;
      const stays = 1 + Math.floor(b.random() * throws);
      const keys: Key[] = [[at, { x: 0, y: 0, r: 0, s: 1 }, IN], [at + 420, { x: rest.x, y: rest.y, s: 0.620 }]];
      for (const one of range(throws, (index) => index)) {
        const go = tosses + one * each + own * 70;
        const last = one + 1 >= stays;
        const up = height * (0.260 + one * 0.150) * (0.700 + own * 0.500);
        const spin = (own < 0.500 ? -1 : 1) * 360 * (one + 1);
        if (last) { keys.push([go, { ...rest, r: spin - (own < 0.500 ? -360 : 360) }, OUT], [go + 420, { x: rest.x * 1.500, y: rest.y - b.view.height * 1.050, r: spin }], [go + 440, { o: 0 }]); break; }
        keys.push([go, { ...rest }, OUT], [go + 300, { x: rest.x * 0.700 + (own - 0.500) * width * 0.300, y: rest.y - up, r: spin - (own < 0.500 ? -180 : 180) }, IN], [go + 600, { ...rest, r: spin }]);
      }
      track(tile.el, keys);
      tile.el.style.zIndex = own < 0.500 ? '3' : '5';
    }
    // Back, fire, front: the tiles lie in it, not on it.
    const make = (html: string, z: string, tall: number, y: number, w = wide) => { const one = b.prop(html, b.mid.x, y, w, tall); one.style.zIndex = z; one.style.transformOrigin = '50% 60%'; return one; };
    const back = make(svg('0 0 200 40', `<ellipse cx="100" cy="20" rx="92" ry="17" fill="#54505c" ${S}/>`), '2', wide * 0.200, wokY - wide * 0.060);
    const front = make(svg('0 0 240 80', `<path d="M212 16 L238 4" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M212 16 L237 5" stroke="#b8845c" stroke-width="8" stroke-linecap="round"/><path d="M28 14 C36 58 74 76 120 76 C166 76 204 58 212 14 C190 36 50 36 28 14 Z" fill="#3c3844" ${S}/><path d="M46 38 C58 56 78 64 98 68" fill="none" stroke="#7c7888" stroke-width="4" stroke-linecap="round"/>`), '6', wide * 0.400, wokY + wide * 0.060, wide * 1.200);
    for (const el of [back, front]) track(el, [[drops - 100, { x: b.view.width, r: 0 }, OUT], [drops + 450, { x: 0 }], ...range(throws, (one): Key[] => { const go = tosses + one * each; return [[go - 120, { y: 0, r: 0 }, SOFT], [go, { y: height * 0.030, r: 5 }, OUT], [go + 110, { y: -height * 0.045, r: -8 }, SOFT], [go + 330, { y: 0, r: 0 }], [go + 510, { y: height * 0.018 }], [go + 590, { y: 0 }]]; }).flat(), [5000, { x: 0 }, IN], [5480, { x: -b.view.width }]]);
    for (const one of range(5, (index) => index)) {
      const flame = b.prop(svg('0 0 60 90', '<path d="M30 2 C36 24 56 40 52 64 C48 90 12 90 8 64 C4 44 20 40 20 20 C26 28 30 16 30 2 Z" fill="#f0742c"/><path d="M30 34 C36 48 44 54 41 68 C38 82 22 82 19 68 C17 56 28 50 30 34 Z" fill="#ffd85c"/>'), b.mid.x + (one - 2) * wide * 0.130, wokY + wide * 0.200, wide * 0.170, wide * 0.255);
      flame.style.zIndex = '4';
      flame.style.transformOrigin = '50% 100%';
      track(flame, [[tosses - 350, { sy: 0, o: 1 }], ...range(35, (step): Key => [tosses - 250 + step * 108, { sy: 0.800 + ((step + one) % 3) * 0.200 + (step % 6 === 2 ? 0.500 : 0) }]), [4900, { sy: 0 }], [4901, { o: 0 }]]);
    }
    b.say('burner', tosses - 350, tosses + 1900);
    b.say('whoosh', ...range(throws, (one) => tosses + one * each));
    b.say('crackle', ...range(throws, (one) => tosses + one * each + 600));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 50% 60%, #ffcc84, #b8443c)');
    for (const one of range(phone ? 3 : 7, (index) => index)) { const n = phone ? 3 : 7; const lamp = p.prop(svg('0 0 60 90', `<path d="M30 0 V14 M30 70 V88" stroke="${L}" stroke-width="3"/><ellipse cx="30" cy="42" rx="25" ry="26" fill="#e8443c" ${S}/><path d="M16 22 C10 34 10 50 16 62 M30 16 V68 M44 22 C50 34 50 50 44 62" fill="none" stroke="#a82c2c" stroke-width="2"/><path d="M18 14 H42 V20 H18 Z M18 64 H42 V70 H18 Z" fill="#f0c44c" stroke="${L}" stroke-width="2"/>`), w * ((one + 0.500) / n), h * 0.090, h * 0.135, p.floor - h * (0.640 + (one % 2) * 0.040)); lamp.style.transformOrigin = '50% 0'; lamp.style.zIndex = '1'; if (phone && one === 1) lamp.style.opacity = '0'; track(lamp, [[0, { r: -4 }, SOFT], [2000, { r: 4 }, SOFT], [4000, { r: -4 }, SOFT], [6000, { r: 4 }, SOFT], [8000, { r: -4 }, SOFT], [10000, { r: 3 }]]); if (phone && one === 1) lamp.remove(); }
    const tall = h * (phone ? 0.500 : 0.560);
    const foot = p.floor - h * 0.170;
    const scale = tall / 64;
    p.prop('', mid, w * 1.020, h * 0.210).style.cssText += `;background:#7c3c34;border-top:4px solid ${L};box-sizing:border-box;z-index:5`;
    p.prop('', mid, w * 1.020, h * 0.030, p.floor - h * 0.160).style.cssText += `;background:#c4ccd4;border:3px solid ${L};box-sizing:border-box;z-index:5`;
    const [starts, ends, bows] = [500, 6300, 7300];
    const coat = catCoat(MOWZER);
    const white = { ...coat, fur: '#fff', line: L };
    const cook = (mood: 'calm' | 'happy', arms: readonly (readonly [1 | -1, readonly [number, number]])[], thing = '') => {
      const paws = arms.map(([, [x, y]]) => `<circle cx="${x}" cy="${y}" r="4.200" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.500"/>`).join('');
      const cat = p.prop(catSitSvg(MOWZER, mood, 'flat', { front: 'none', tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M15 34 C20 39 30 39 35 34 L38 60 H12 Z" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M20 35 L25 41 L30 35" fill="#d8344c" stroke="${L}" stroke-width="1.200" stroke-linejoin="round"/><path d="M15 11 C6 8 8 -4 17 -3 C19 -10 31 -10 33 -3 C42 -4 44 8 35 11 Z" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M14.500 9.500 C20 7 30 7 35.500 9.500 V14 C30 11.500 20 11.500 14.500 14 Z" fill="#fff" stroke="${L}" stroke-width="1.400"/>${catHold(white, thing, arms as never)}${paws}</svg>`), mid, tall * 0.780, tall, foot);
      cat.style.zIndex = '4';
      return cat;
    };
    const [left, right] = [cook('calm', [[-1, [4, 32]], [1, [44, 41]]]), cook('calm', [[-1, [6, 41]], [1, [46, 32]]])];
    const beat = 420;
    const beats = Math.floor((ends - starts) / beat);
    const flips = range(beats + 1, (one) => starts + one * beat);
    track(left, [[0, { o: 1 }], ...flips.flatMap((time, one): Key[] => [[time, { o: one % 2 ? 0 : 1 }], [time + 1, { o: one % 2 ? 1 : 0 }]]), [ends + 100, { o: 0 }]]);
    track(right, [[0, { o: 0 }], ...flips.flatMap((time, one): Key[] => [[time, { o: one % 2 ? 1 : 0 }], [time + 1, { o: one % 2 ? 0 : 1 }]]), [ends + 100, { o: 0 }]]);
    // Three things in the air, always. The cat has two paws; nobody is counting.
    const EGG = '<ellipse cx="30" cy="32" rx="19" ry="24" fill="#fff4e4" stroke="#2c2028" stroke-width="3"/><path d="M20 24 C22 17 26 14 30 13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
    const ONION = '<path d="M30 6 C30 16 54 20 52 38 C50 54 40 56 30 56 C20 56 10 54 8 38 C6 20 30 16 30 6 Z" fill="#c878a8" stroke="#2c2028" stroke-width="3" stroke-linejoin="round"/><path d="M30 14 C20 26 20 44 28 54 M30 14 C40 26 40 44 32 54" fill="none" stroke="#8c4474" stroke-width="2"/>';
    const RICE = '<path d="M10 40 C8 20 20 8 30 8 C40 8 52 20 50 40 C48 54 12 54 10 40 Z" fill="#fff" stroke="#2c2028" stroke-width="3"/><path d="M20 24 l5 3 M34 18 l5 4 M22 38 l6 -2 M36 34 l6 3 M30 46 l5 -2" stroke="#d8ccb8" stroke-width="3" stroke-linecap="round"/>';
    const handY = foot - scale * 26;
    const reach = scale * 21;
    const size = tall * 0.200;
    const high = h * (phone ? 0.500 : 0.460);
    const period = beat * 3;
    const wokX = mid;
    for (const [index, html] of [EGG, ONION, RICE].entries()) {
      const thing = p.prop(svg('0 0 60 60', html), mid, size, size, handY + size * 0.500);
      thing.style.zIndex = '6';
      thing.style.transformOrigin = '50% 50%';
      const keys: Key[] = [[0, { x: (index - 1) * reach, y: h * 0.300, o: 0 }]];
      let side = index % 2 ? 1 : -1;
      let time = starts + index * beat;
      keys.push([time - 1, { x: side * reach, y: 0, o: 0 }], [time, { o: 1 }]);
      while (time + period < ends) {
        // Up by one paw, over the hat, down by the other.
        for (const part of range(10, (one) => (one + 1) / 10)) keys.push([time + part * (period - 60), { x: side * reach * (1 - 2 * part) * (1 + 0.500 * part * (1 - part)), y: -4 * part * (1 - part) * high, r: keys.length * 40 }]);
        side = -side;
        time += period;
        keys.push([time, { x: side * reach, y: 0 }]);
      }
      keys.push([time + 1, { x: side * reach }, OUT], [time + 260, { x: side * reach * 0.500, y: -high * 0.700 }, IN], [time + 560, { x: 0, y: size * 0.500, s: 0.600 }], [time + 600, { o: 0 }]);
      track(thing, keys);
      p.say('hop', ...range(5, (one) => starts + index * beat + one * period));
      p.say('crackle', time + 560);
    }
    const wokW = tall * 0.700;
    for (const one of range(3, (index) => index)) {
      const flame = p.prop(svg('0 0 60 90', '<path d="M30 2 C36 24 56 40 52 64 C48 90 12 90 8 64 C4 44 20 40 20 20 C26 28 30 16 30 2 Z" fill="#f0742c"/><path d="M30 34 C36 48 44 54 41 68 C38 82 22 82 19 68 C17 56 28 50 30 34 Z" fill="#ffd85c"/>'), wokX + (one - 1) * wokW * 0.230, wokW * 0.300, wokW * 0.450, p.floor - h * 0.170 - wokW * 0.200);
      flame.style.zIndex = '6';
      track(flame, [[200, { sy: 0 }], ...range(38, (step): Key => [350 + step * 170, { sy: 0.450 + ((step + one) % 3) * 0.150 }]), [ends + 500, { sy: 1.200 }], [ends + 680, { sy: 2 }], [ends + 950, { sy: 0 }]]);
    }
    const wok = p.prop(svg('0 0 200 66', `<path d="M8 8 H192 C186 46 144 62 100 62 C56 62 14 46 8 8 Z" fill="#3c3844" ${S}/><path d="M30 24 C40 40 58 48 76 51" fill="none" stroke="#7c7888" stroke-width="4" stroke-linecap="round"/><path d="M4 8 H196" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`), wokX, wokW, wokW * 0.330, p.floor - h * 0.170 + wokW * 0.030);
    wok.style.zIndex = '7';
    track(wok, [...range(12, (one): Key => [starts + one * 480, { r: one % 2 ? 3 : -3 }, SOFT]), [ends + 700, { r: 0, y: 0, o: 1 }, IN], [ends + 1000, { y: h * 0.400 }], [ends + 1010, { o: 0 }]]);
    // The bowl. Look, it is empty. Look again; no, do not look at the paw.
    const bowl = (full: boolean) => `<g transform="translate(25 47)">${full ? '<path d="M-11 -4 C-9 -15 -3 -17 0 -17 C3 -17 9 -15 11 -4 Z" fill="#fce4a4" stroke="#2c2028" stroke-width="1.300"/><path d="M-6 -8 l2 1 M-1 -13 l2 -0.500 M4 -9 l2 1 M-2 -8 l2 1" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/><circle cx="-4" cy="-11" r="1.200" fill="#5cb04c"/><circle cx="5" cy="-6.500" r="1.200" fill="#5cb04c"/><circle cx="2" cy="-10" r="1.200" fill="#f0843c"/><circle cx="-7" cy="-6" r="1.200" fill="#f0843c"/>' : '<ellipse cx="0" cy="-4" rx="11.500" ry="2.600" fill="#a82c2c" stroke="#2c2028" stroke-width="1.200"/>'}<path d="M-12 -4 H12 C11 5 6 8 4 8 H-4 C-6 8 -11 5 -12 -4 Z" fill="#e8443c" stroke="#2c2028" stroke-width="1.500" stroke-linejoin="round"/><path d="M-8 0 h16" stroke="#f0c44c" stroke-width="1.600" stroke-dasharray="3 2"/></g>`;
    const hands = [[-1, [13, 48]], [1, [37, 48]]] as const;
    const [bare, full] = [cook('calm', hands, bowl(false)), cook('happy', hands, bowl(true))];
    track(bare, [[ends + 100, { o: 0 }], [ends + 101, { o: 1 }], [ends + 500, { r: 0 }, SOFT], [ends + 700, { r: 6 }, SOFT], [ends + 900, { r: 0 }], [bows - 1, { o: 1 }], [bows, { o: 0 }]]);
    track(full, [[bows - 1, { o: 0 }], [bows, { o: 1 }], [bows + 500, { sy: 1, y: 0 }, SOFT], [bows + 850, { sy: 0.860 }], [bows + 1250, { sy: 0.860 }, SOFT], [bows + 1600, { sy: 1 }], [bows + 1900, { r: 0 }, SOFT], [bows + 2200, { r: 4 }, SOFT], [bows + 2500, { r: -3 }]]);
    const puff = p.prop('<svg viewBox="0 0 100 80" aria-hidden="true"><path d="M20 66 C2 66 4 42 20 44 C18 20 46 12 54 28 C66 14 90 24 84 44 C100 46 98 68 80 66 Z" fill="#fff8ec"/></svg>', mid, tall * 0.560, tall * 0.450, foot - scale * 10);
    puff.style.zIndex = '7';
    track(puff, [[bows - 180, { s: 0.200, o: 0 }], [bows - 179, { o: 1 }, OUT], [bows, { s: 1 }], [bows + 380, { s: 1.300, o: 0 }]]);
    for (const one of [-1, 0, 1]) { const steam = p.prop('<svg viewBox="0 0 30 60" aria-hidden="true"><path d="M15 56 C4 44 26 34 15 22 C8 14 18 8 15 3" fill="none" stroke="#fff8e8" stroke-width="5" stroke-linecap="round"/></svg>', mid + one * scale * 16, scale * 6, scale * 12, foot - scale * (one ? 28 : 40)); steam.style.zIndex = '7'; if (!one) { steam.remove(); continue; } track(steam, [[bows + 500, { o: 0, y: 0 }, SOFT], [bows + 900, { o: 0.900 }], [bows + 1500, { y: -h * 0.050 }], [bows + 2100, { o: 0, y: -h * 0.080 }]]); }
    p.say('burner', 200, 3000);
    p.say('whoosh', ends + 550);
    p.say('pop', bows - 60);
    p.voice('trill1', bows + 200);
    p.say('fiddle', bows + 700);
    p.voice('purr', 9000);
  }],
  show: { shapes: ['star', 'egg', 'dot'], colors: ['#fff4e4', '#f0843c', '#5cb04c', '#f0c44c'] },
};
export default day;
