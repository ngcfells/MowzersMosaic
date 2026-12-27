/** World Hello Day: one tile waves, the next waves back, and so many wave that they take off; a cat on a hill calls hello, and the echo comes back in every language. */
import { IN, OUT, SOFT, cover, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3c4c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const TONES = ['#f8b46c', '#f0d47c', '#a4d4a4', '#94c4e8', '#c8a8e4', '#f4a4b0'] as const;

const day: DayScene = {
  reload: [5400, (b) => {
    const [first, back, all, fly] = [200, 850, 1500, 3300];
    const start = b.tiles.reduce((best, tile) => (Math.hypot(tile.x - b.box.left, tile.y - b.mid.y) < Math.hypot(best.x - b.box.left, best.y - b.mid.y) ? tile : best));
    const most = Math.max(...b.tiles.map((tile) => Math.hypot(tile.x - start.x, tile.y - start.y)));
    for (const tile of b.tiles) {
      const own = b.random();
      const far = Math.hypot(tile.x - start.x, tile.y - start.y);
      const wakes = tile === start ? first : far < b.size * 1.200 ? back : all + (far / most) * 1100 + own * 120;
      const tone = TONES[(tile.row * 2 + tile.col) % 6]!;
      const face = cover(tile, 'inset:4%', svg('0 0 60 60', `<path d="M12 4 H48 C54 4 56 6 56 12 V48 C56 54 54 56 48 56 H12 C6 56 4 54 4 48 V12 C4 6 6 4 12 4 Z" fill="${tone}" ${S}/><circle cx="21" cy="26" r="4" fill="${L}"/><circle cx="39" cy="26" r="4" fill="${L}"/><path d="M20 38 q10 10 20 0" fill="none" ${S}/>`));
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: wakes, duration: 160, fill: 'forwards' });
      track(face, [[wakes, { o: 0, sx: 0.200 }], [wakes + 30, { o: 1 }, OUT], [wakes + 200, { sx: 1 }]]);
      const hand = document.createElement('div');
      hand.style.cssText = 'position:absolute;left:58%;top:-42%;width:62%;height:90%;z-index:4;transform-origin:22% 96%';
      hand.innerHTML = svg('0 0 50 72', `<path d="M8 68 C16 60 20 50 23 40" fill="none" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M8 68 C16 60 20 50 23 40" fill="none" stroke="${tone}" stroke-width="6" stroke-linecap="round"/><path d="M12 30 C8 20 12 14 18 16 C18 6 28 4 30 12 C38 8 44 16 40 24 C46 30 42 40 34 42 C24 46 16 42 12 30 Z" fill="#fff" ${S}/><path d="M19 17 L23 25 M30 13 L30 23 M39 24 L34 28" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/>`);
      tile.el.append(hand);
      tile.el.style.zIndex = String(3 + tile.row);
      const until = fly + own * 500;
      track(hand, [[wakes + 120, { o: 0, s: 0, r: 40 }], [wakes + 121, { o: 1 }, OUT], [wakes + 300, { s: 1.100, r: -12 }], ...range(Math.max(2, Math.floor((until + 900 - wakes - 300) / 130)), (one): Key => [wakes + 430 + one * 130, { s: 1, r: one % 2 ? 26 : -20 }, SOFT])]);
      const way = (own - 0.500) * 2;
      track(tile.el, [[wakes, { y: 0, r: 0 }, OUT], [wakes + 130, { y: -b.size * 0.160 }, IN], [wakes + 260, { y: 0 }], [until - 260, { y: 0, x: 0, r: 0 }, SOFT], [until, { y: b.size * 0.120, r: 0 }, IN], [until + 500, { y: -b.view.height * 0.220, x: way * b.size * 0.600, r: way * 9 }, 'linear'], [until + 1300, { y: -(tile.y + b.size * 3), x: way * b.size * 2.200, r: -way * 9 }]]);
    }
    b.voice('meow1', first + 100, 1.200, 0.450);
    b.voice('meow2', back + 100, 1.300, 0.450);
    b.say('pop', all, all + 300, all + 600, all + 900);
    b.say('rotor', fly - 500, fly + 100);
    b.say('whoosh', fly + 500, fly + 900);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#7cbce4, #dcf0f4 80%)');
    const [calls, waits, echoes, waves] = [700, 1900, 2700, 7600];
    for (const [one, [tone, second, size]] of ([['#b4c8d8', '#a4bccc', 0.620], ['#94b8b4', '#84a8a4', 0.460]] as const).entries()) { const range1 = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 100 V60 L40 30 L70 52 L120 8 L170 58 L210 34 L250 62 L300 14 L350 54 L400 26 V100 Z" fill="${one ? second : tone}"/><path d="M120 8 L104 23 L114 26 L121 20 L130 28 L137 25 Z M300 14 L284 28 L296 32 L303 26 L312 33 L318 29 Z" fill="#fff"/></svg>`, mid + (one ? w * 0.040 : 0), w * 1.100, h * size); range1.style.zIndex = '1'; }
    p.prop(hills('#8cbc6c', '#a4cc7c'), mid, w * 1.020, h * 0.240).style.zIndex = '2';
    const cx = phone ? w * 0.260 : mid - h * 0.720;
    const top = p.floor - h * 0.200;
    const mound = p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 60 C40 56 60 4 100 4 C140 4 160 56 200 60 Z" fill="#6ca454"/></svg>', cx, h * 0.900, h * 0.240);
    mound.style.zIndex = '3';
    const tall = h * (phone ? 0.360 : 0.420);
    const coat = catCoat(5);
    const SHOUT = `<path d="M20 25 C20 34 30 34 30 25 Z" fill="#a43c4c" stroke="${coat.line}" stroke-width="1.500" stroke-linejoin="round"/>`;
    const make = (mood: 'calm' | 'happy', arms: [number, [number, number], [number, number]?][], extra = '') => { const front = arms.length === 2 ? 'none' : arms.length ? 'left' : null; const el = p.prop(catSitSvg(5, mood, 'up', front ? { front } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${extra}${catHold(coat, '', arms as never)}</svg>`), cx, tall * 0.780, tall, top); el.style.zIndex = '5'; return el; };
    const [sits, shouts, waving] = [make('calm', []), make('happy', [[-1, [14, 30]], [1, [36, 30]]], SHOUT), make('happy', [[1, [49, 14]]])];
    const swap: [number, number][] = [[calls, calls + 900]];
    track(sits, [[0, { o: 1 }], [calls, { o: 1 }], [calls + 1, { o: 0 }], [calls + 900, { o: 0 }], [calls + 901, { o: 1, r: 0 }, SOFT], [waits + 200, { r: 6 }, SOFT], ...range(7, (one): Key => [echoes + 200 + one * 640, { r: one % 2 ? 5 : -3 }, SOFT]), [waves, { r: 0, o: 1 }], [waves + 1, { o: 0 }]]);
    for (const [from, to] of swap) track(shouts, [[from, { o: 0, sy: 0.920 }], [from + 1, { o: 1 }, OUT], [from + 180, { sy: 1.080 }, SOFT], [to - 200, { sy: 1.040 }, SOFT], [to, { sy: 1 }], [to + 1, { o: 0 }]]);
    track(waving, [[waves, { o: 0 }], [waves + 1, { o: 1 }], ...range(9, (one): Key => [waves + 200 + one * 240, { r: one % 2 ? 5 : -5 }, SOFT])]);
    // One goes out. The hills talk it over, and it turns out that they are not empty at all.
    const mouth = { x: cx + tall * 0.200, y: top - tall * 0.600 };
    const word = (text: string, tone: string, size: number, side: 1 | -1) => { const wide = Math.max(1.700, [...text].reduce((sum, letter) => sum + (letter > '\u2fff' ? 1.050 : 0.620), 0.900)) * size; return { wide, html: `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:${tone};border:${Math.max(2, size * 0.080).toFixed(1)}px solid ${L};border-radius:${(size * 0.700).toFixed(1)}px;box-sizing:border-box;font:800 ${size.toFixed(1)}px/1 system-ui, sans-serif;color:${L};white-space:nowrap">${text}</div><svg viewBox="0 0 30 24" style="position:absolute;${side > 0 ? 'right' : 'left'}:18%;top:calc(100% - ${Math.max(2, size * 0.080).toFixed(1)}px);width:${(size * 0.700).toFixed(1)}px;height:${(size * 0.560).toFixed(1)}px" aria-hidden="true"><path d="M3 0 L${side > 0 ? 27 : 3} 22 L27 0" fill="${tone}" stroke="${L}" stroke-width="3.600" stroke-linejoin="round"/></svg>` }; };
    const big = h * (phone ? 0.066 : 0.074);
    const mine = word('Hello!', '#fff', big, -1);
    const out = p.prop(mine.html, mouth.x + mine.wide * 0.500, mine.wide, big * 1.700, mouth.y - big);
    out.style.zIndex = '7';
    out.style.transformOrigin = '10% 100%';
    track(out, [[calls + 120, { o: 0, s: 0.200 }], [calls + 150, { o: 1 }, OUT], [calls + 400, { s: 1.100 }, SOFT], [calls + 800, { s: 1 }, IN], [waits + 400, { s: 0.200, x: phone ? w * 0.300 : h * 1.100, y: -h * 0.100, o: 1 }], [waits + 440, { o: 0 }]]);
    const words = phone
      ? [['¡Hola!', 0.740, 0.460], ['Bonjour', 0.300, 0.780], ['Ciao', 0.820, 0.580], ['こんにちは', 0.700, 0.860], ['Hallo', 0.200, 0.660], ['Привет', 0.740, 0.700], ['Olá', 0.520, 0.600], ['नमस्ते', 0.800, 0.300]] as const
      : [['¡Hola!', 0.560, 0.480], ['Bonjour', 0.780, 0.640], ['Ciao', 0.440, 0.660], ['こんにちは', 0.640, 0.780], ['Hallo', 0.900, 0.460], ['Привет', 0.340, 0.820], ['你好', 0.700, 0.420], ['Olá', 0.520, 0.860], ['नमस्ते', 0.840, 0.820], ['مرحبا', 0.230, 0.680], ['Aloha', 0.460, 0.400], ['Kia ora', 0.940, 0.660]] as const;
    const each = (waves - 500 - echoes) / words.length;
    for (const [one, [text, x, y]] of words.entries()) {
      const at = echoes + one * each;
      const side = one % 2 ? -1 : 1;
      const card = word(text, TONES[one % 6]!, big * 0.860, side);
      const el = p.prop(card.html, Math.max(card.wide / 2 + 6, Math.min(w - card.wide / 2 - 6, w * x)), card.wide, big * 1.500, p.floor - h * y);
      el.style.zIndex = '6';
      el.style.transformOrigin = '50% 180%';
      track(el, [[at, { o: 0, s: 0.150, y: h * 0.060 }], [at + 30, { o: 1 }, OUT], [at + 300, { s: 1.120, y: 0 }, SOFT], [at + 450, { s: 1 }], [waves + 200, { y: 0 }, SOFT], ...range(4, (beat): Key => [waves + 500 + beat * 450, { y: (beat + one) % 2 ? 0 : -h * 0.020, r: (beat + one) % 2 ? 2 : -2 }, SOFT])]);
    }
    p.voice('meow1', calls + 50, 1, 0.700);
    for (const one of range(words.length, (index) => index)) p.voice((['meow2', 'meow3', 'meow4', 'meow5', 'trill1', 'kitten1'] as const)[one % 6]!, echoes + one * each, 0.800 + (one % 4) * 0.150, 0.280);
    p.say('gust', 100, waits + 200);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#f8b46c', '#94c4e8', '#c8a8e4', '#a4d4a4'] },
};
export default day;
