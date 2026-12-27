/** World Animal Day: a gangplank is let down, and the tiles go up it two by two; one animal says its word and the next joins, till the last is a mouse, and it is heard. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#3c2c24';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const eyes = (y: number, apart: number, r = 3.400) => `<circle cx="${40 - apart}" cy="${y}" r="${r}" fill="${L}"/><circle cx="${40 + apart}" cy="${y}" r="${r}" fill="${L}"/>`;
/** Heads, 80 x 80, from the front; `m` is drawn on the mouth when it speaks. */
const HEADS: Readonly<Record<string, (open: boolean) => string>> = {
  cow: (open) => `<path d="M20 26 C8 22 8 10 12 4 M60 26 C72 22 72 10 68 4" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M20 26 C8 22 8 10 12 4 M60 26 C72 22 72 10 68 4" fill="none" stroke="#f4e8cc" stroke-width="4.400" stroke-linecap="round"/><path d="M18 32 C6 26 2 32 2 38 C8 44 16 42 20 38 Z M62 32 C74 26 78 32 78 38 C72 44 64 42 60 38 Z" fill="#fff" ${S}/><path d="M18 26 C24 14 56 14 62 26 L58 60 C54 78 26 78 22 60 Z" fill="#fff" ${S}/><path d="M19 28 C24 18 36 18 38 24 C36 38 26 42 20 38 Z" fill="#5c4438"/>${eyes(38, 11)}<path d="M20 58 C20 48 60 48 60 58 C60 74 20 74 20 58 Z" fill="#f8b4b4" ${S}/><path d="M32 57 v3 M48 57 v3" ${S}/>${open ? '<ellipse cx="40" cy="67" rx="8" ry="5" fill="#a83c4c" stroke="#3c2c24" stroke-width="2.400"/>' : '<path d="M34 66 h12" stroke="#3c2c24" stroke-width="2.400" stroke-linecap="round"/>'}`,
  pig: (open) => `<path d="M16 28 L10 8 L32 16 M64 28 L70 8 L48 16" fill="#f098a8" ${S}/><path d="M40 12 C62 12 74 26 74 44 C74 62 60 74 40 74 C20 74 6 62 6 44 C6 26 18 12 40 12 Z" fill="#f8b4c0" ${S}/>${eyes(36, 15)}<ellipse cx="40" cy="48" rx="13" ry="10" fill="#f098a8" ${S}/><path d="M35 46 v4 M45 46 v4" ${S}/>${open ? '<ellipse cx="40" cy="66" rx="7" ry="5" fill="#a83c4c" stroke="#3c2c24" stroke-width="2.400"/>' : '<path d="M33 64 q7 5 14 0" fill="none" stroke="#3c2c24" stroke-width="2.600" stroke-linecap="round"/>'}`,
  sheep: (open) => `<path d="M40 6 C48 -1 60 4 60 13 C70 12 77 22 72 31 C80 38 76 50 67 52 C66 62 54 66 48 60 H32 C26 66 14 62 13 52 C4 50 0 38 8 31 C3 22 10 12 20 13 C20 4 32 -1 40 6 Z" fill="#fff" ${S}/><path d="M22 34 C12 28 6 32 6 38 C10 44 18 44 24 40 Z M58 34 C68 28 74 32 74 38 C70 44 62 44 56 40 Z" fill="#5c5058" ${S}/><path d="M24 28 C28 20 52 20 56 28 L53 58 C50 74 30 74 27 58 Z" fill="#6c606c" ${S}/><circle cx="32" cy="38" r="4.600" fill="#fff"/><circle cx="48" cy="38" r="4.600" fill="#fff"/><circle cx="33" cy="38" r="2.400" fill="${L}"/><circle cx="47" cy="38" r="2.400" fill="${L}"/>${open ? '<ellipse cx="40" cy="60" rx="7" ry="6" fill="#f08c9c" stroke="#3c2c24" stroke-width="2.400"/>' : '<path d="M40 54 v4 M34 60 q6 4 12 0" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>'}`,
  duck: (open) => `<path d="M40 8 C60 8 70 22 68 40 C66 58 56 70 40 70 C24 70 14 58 12 40 C10 22 20 8 40 8 Z" fill="#3c9c6c" ${S}/><path d="M16 56 C28 64 52 64 64 56 L66 78 H14 Z" fill="#fff" ${S}/><circle cx="28" cy="30" r="5" fill="#fff"/><circle cx="52" cy="30" r="5" fill="#fff"/><circle cx="29" cy="30" r="2.800" fill="${L}"/><circle cx="51" cy="30" r="2.800" fill="${L}"/>${open ? `<path d="M22 44 C30 32 50 32 58 44 C50 48 30 48 22 44 Z" fill="#f8b43c" ${S}/><path d="M26 50 C32 62 48 62 54 50 C46 48 34 48 26 50 Z" fill="#f8b43c" ${S}/>` : `<path d="M20 46 C28 36 52 36 60 46 C52 56 28 56 20 46 Z" fill="#f8b43c" ${S}/><path d="M24 47 C32 50 48 50 56 47" fill="none" ${S}/>`}`,
  dog: (open) => `<path d="M40 10 C60 10 70 22 70 40 C70 60 58 72 40 72 C22 72 10 60 10 40 C10 22 20 10 40 10 Z" fill="#d89c5c" ${S}/><path d="M18 16 C4 14 -2 36 8 50 C18 48 22 30 24 18 Z M62 16 C76 14 82 36 72 50 C62 48 58 30 56 18 Z" fill="#8c5834" ${S}/>${eyes(36, 12)}<path d="M26 54 C26 44 54 44 54 54 C54 68 26 68 26 54 Z" fill="#fff0dc"/><path d="M34 46 H46 L40 53 Z" fill="${L}" ${S}/>${open ? '<path d="M31 57 H49 C48 70 32 70 31 57 Z" fill="#c8444c" stroke="#3c2c24" stroke-width="2.400" stroke-linejoin="round"/>' : '<path d="M40 53 V58 M32 58 q8 6 16 0" fill="none" stroke="#3c2c24" stroke-width="2.600" stroke-linecap="round"/>'}`,
  cat: (open) => `<path d="M12 34 L10 6 L34 16 M68 34 L70 6 L46 16" fill="#f09c4c" ${S}/><path d="M40 12 C62 12 74 26 74 42 C74 60 60 72 40 72 C20 72 6 60 6 42 C6 26 18 12 40 12 Z" fill="#f09c4c" ${S}/><path d="M40 13 v11 M30 15 l3 9 M50 15 l-3 9" stroke="#c8682c" stroke-width="4" stroke-linecap="round"/>${eyes(40, 14, 4)}<path d="M35 48 H45 L40 54 Z" fill="#f08ca0" stroke="${L}" stroke-width="2"/><path d="M20 50 L2 47 M20 55 L3 57 M60 50 L78 47 M60 55 L77 57" stroke="${L}" stroke-width="2" stroke-linecap="round"/>${open ? '<path d="M33 57 H47 C46 68 34 68 33 57 Z" fill="#c8444c" stroke="#3c2c24" stroke-width="2.400" stroke-linejoin="round"/>' : '<path d="M40 54 C38 62 30 61 28 57 M40 54 C42 62 50 61 52 57" fill="none" stroke="#3c2c24" stroke-width="2.600" stroke-linecap="round"/>'}`,
  horse: (open) => `<path d="M26 20 L22 2 L38 12 M54 20 L58 2 L42 12" fill="#a86c44" ${S}/><path d="M22 20 C28 8 52 8 58 20 L54 58 C54 78 26 78 26 58 Z" fill="#a86c44" ${S}/><path d="M32 12 C34 2 48 4 48 14 C50 26 42 30 40 38 C38 28 30 24 32 12 Z" fill="#4c342c" ${S}/>${eyes(34, 11.500)}<path d="M25 60 C25 50 55 50 55 60 C55 78 25 78 25 60 Z" fill="#e0b48c" ${S}/><path d="M34 59 v3 M46 59 v3" ${S}/>${open ? '<ellipse cx="40" cy="69" rx="8" ry="4.600" fill="#a83c4c" stroke="#3c2c24" stroke-width="2.400"/>' : '<path d="M33 68 h14" stroke="#3c2c24" stroke-width="2.400" stroke-linecap="round"/>'}`,
};
const MOUSE = `<circle cx="13" cy="15" r="11" fill="#b4b4c0" ${S}/><circle cx="47" cy="15" r="11" fill="#b4b4c0" ${S}/><circle cx="13" cy="15" r="5.500" fill="#f4b4c0"/><circle cx="47" cy="15" r="5.500" fill="#f4b4c0"/><path d="M30 12 C46 12 52 24 50 34 C48 46 40 52 30 52 C20 52 12 46 10 34 C8 24 14 12 30 12 Z" fill="#c8c8d4" ${S}/><circle cx="22" cy="29" r="3" fill="${L}"/><circle cx="38" cy="29" r="3" fill="${L}"/><circle cx="30" cy="36" r="3" fill="#f08ca0" stroke="${L}" stroke-width="1.600"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { right, bottom, width, height } = b.box;
    const [furs, lands, goes, ends] = [80, 900, 1200, 4500];
    // Everybody has a coat on. Two of each, please; no, that is a beetle, three is all right.
    const coats = ['#f09c4c', '#a4a4b0', '#f8b4c0', '#fff4e4', '#a86c44', '#8cc48c', '#f8d43c', '#6c606c'];
    const pairs = new Map(b.tiles.map((tile) => [tile, tile.row * b.cols + tile.col]));
    const count = b.tiles.length;
    // The door is up on the right: they come along the bottom from wherever they stood, and go up.
    const door = { x: right - width * 0.080, y: b.box.top + height * 0.300 };
    const start = { x: b.box.left + width * 0.060, y: bottom - height * 0.030 };
    for (const tile of b.tiles) {
      const own = b.random();
      const index = pairs.get(tile)!;
      const pair = Math.floor(index / 2);
      const tone = coats[(pair * 5) % 8]!;
      const at = furs + own * 400;
      const dark = tone === '#6c606c';
      const beast = cover(tile, 'inset:0;background:none', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:-4%;width:108%;height:108%"><path d="${['M9 14 L7 3 L17 8 M31 14 L33 3 L23 8', 'M10 12 C4 0 14 0 15 9 M30 12 C36 0 26 0 25 9', 'M10 14 C2 12 2 20 6 24 M30 14 C38 12 38 20 34 24', 'M13 10 V2 M27 10 V2'][pair % 4]!}" fill="${tone}" stroke="${L}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/><path d="M20 7 C31 7 36 14 36 22 C36 31 30 36 20 36 C10 36 4 31 4 22 C4 14 9 7 20 7 Z" fill="${tone}" stroke="${L}" stroke-width="2.200"/><circle cx="14" cy="20" r="2.400" fill="${dark ? '#fff' : L}"/><circle cx="26" cy="20" r="2.400" fill="${dark ? '#fff' : L}"/><path d="M16 27 q4 3 8 0" fill="none" stroke="${dark ? '#fff' : L}" stroke-width="2" stroke-linecap="round"/></svg>`);
      track(beast, [[at, { s: 0.300, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 220, { s: 1.080 }, SOFT], [at + 320, { s: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 80, duration: 140, fill: 'both' }));
      // The bottom row goes first, or else it is trodden on.
      const turn = 1 - (Math.floor((count - 1 - index) / 2) * 2) / count;
      const go = goes + (1 - turn) * (ends - goes - 900);
      const beside = index % 2 ? b.size * 0.500 : -b.size * 0.300;
      const [sx, sy] = [start.x - tile.x + beside, start.y - tile.y];
      const [ex, ey] = [door.x - tile.x, door.y - tile.y];
      track(tile.el, [[go, { x: 0, y: 0, s: 1 }, IN], [go + 330, { x: sx, y: sy, s: 0.850 }], ...range(6, (one): Key => { const part = (one + 1) / 6; return [go + 330 + part * 560, { x: sx + (ex + beside * 0.500 - sx) * part, y: sy + (ey - sy) * part - (one % 2 ? 0 : b.size * 0.250), r: one % 2 ? 8 : -8 }]; }), [go + 940, { s: 0.300 }], [go + 950, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    const plankLength = Math.hypot(door.x - start.x, door.y - start.y) * 1.060;
    const slope = (Math.atan2(start.y - door.y, start.x - door.x) * 180) / Math.PI;
    const plank = b.prop(`<svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H198 V14 H2 Z" fill="#c88c54" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="${range(12, (one) => `M${12 + one * 16} 2 V14`).join(' ')}" stroke="${L}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`, door.x + plankLength / 2, door.y + b.size * 0.700, plankLength, Math.max(10, b.size * 0.600));
    plank.style.zIndex = '2';
    plank.style.transformOrigin = '0 50%';
    track(plank, [[furs, { r: -100, o: 0 }], [lands - 500, { r: -100, o: 1 }, IN], [lands, { r: slope }, OUT], [lands + 120, { r: slope + 3 }, IN], [lands + 220, { r: slope }], [ends, { r: slope }, SOFT], [ends + 400, { r: -100 }], [ends + 500, { o: 0 }]]);
    const aw = width * 0.560;
    const ark = b.prop(svg('0 0 160 200', `<path d="M4 60 H156 C156 130 140 180 96 196 H4 Z" fill="#a8683c" ${S}/><path d="M4 92 H154 M4 124 H148 M4 156 H132" stroke="#7c4824" stroke-width="4"/><path d="M26 60 V26 L74 4 L122 26 V60 Z" fill="#e0b47c" ${S}/><path d="M16 30 L74 0 L132 30" fill="none" stroke="${L}" stroke-width="10" stroke-linejoin="round"/><path d="M16 30 L74 0 L132 30" fill="none" stroke="#c8543c" stroke-width="5" stroke-linejoin="round"/><path d="M8 66 H52 V118 H8 Z" fill="#3c2418" ${S}/>`).replace('<svg ', '<svg overflow="visible" '), door.x + aw * 0.320, door.y + aw * 0.100, aw, aw * 1.250);
    ark.style.zIndex = '1';
    track(ark, [[furs, { x: b.view.width * 0.600 + aw }, OUT], [lands - 350, { x: 0 }], ...range(10, (one): Key => [goes + one * 330, { r: one % 2 ? 1.500 : -1.500 }, SOFT]), [ends + 450, { x: 0, r: 0 }, IN], [5560, { x: b.view.width * 0.600 + aw }]]);
    b.say('clank', lands);
    b.say('stomp', ...range(8, (one) => goes + 350 + one * 380));
    b.voice('cow', 1500, 1, 0.400);
    b.voice('goat', 2500, 1, 0.400);
    b.say('horn', ends + 350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fcd4a4, #f4f4d4 70%)');
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C60 12 130 16 200 36 C270 56 340 18 400 28 V100 H0 Z" fill="#a4cc7c"/></svg>', mid, w * 1.020, h * 0.420, p.floor + 1).style.zIndex = '1';
    const names = phone ? ['cow', 'sheep', 'dog', 'cat'] : ['horse', 'cow', 'pig', 'sheep', 'duck', 'dog', 'cat'];
    // On a phone they stand in two rows, as for a photograph.
    const spots = phone ? [[-0.250, 0.350], [0.250, 0.350], [-0.250, 0.110], [0.250, 0.110]] : names.map((_, one) => [(one - 3) * 0.125, 0.140]);
    const size = phone ? h * 0.260 : Math.min(h * 0.330, w * 0.125);
    const [starts, each] = [500, phone ? 1000 : 620];
    const hush = starts + names.length * each + 600;
    const [speaks, heard] = [hush + 900, hush + 1500];
    const word = (text: string, tone: string) => `<path d="M8 26 C8 9 30 3 60 3 C92 3 112 9 112 26 C112 43 90 49 66 49 L52 60 L52 49 C24 48 8 42 8 26 Z" fill="#fff" ${S}/><path d="M42 36 V18 L76 13 V31" fill="none" stroke="${tone}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="36" cy="36" rx="7" ry="5.500" fill="${tone}"/><ellipse cx="70" cy="31" rx="7" ry="5.500" fill="${tone}"/>${text}`;
    const tones = ['#e8545c', '#4c9ce0', '#f0943c', '#5cac5c', '#a470d0', '#c8783c', '#e87ca4'];
    for (const [one, name] of names.entries()) {
      const [dx, up] = spots[one] as [number, number];
      const x = mid + dx * w;
      const foot = p.floor - h * up;
      const at = starts + one * each;
      const body = p.prop('', x, size * 0.740, size * 0.560, foot + size * 0.480);
      body.style.cssText += `;background:${({ cow: '#fff', pig: '#f8b4c0', sheep: '#fff', duck: '#c8a47c', dog: '#d89c5c', cat: '#f09c4c', horse: '#a86c44' } as Record<string, string>)[name]!};border:3px solid ${L};border-radius:${(size * 0.300).toFixed(0)}px ${(size * 0.300).toFixed(0)}px 0 0;box-sizing:border-box;z-index:${phone && one > 1 ? 4 : 2}`;
      const [shut, open] = [HEADS[name]!(false), HEADS[name]!(true)].map((html) => { const head = p.prop(svg('0 0 80 80', html).replace('<svg ', '<svg overflow="visible" '), x, size, size, foot); head.style.zIndex = phone && one > 1 ? '5' : '3'; return head; });
      // Once begun, it goes on; each adds its own to what is there already.
      const beats = Math.floor((hush - at) / 420);
      track(open!, [[0, { o: 0 }], ...range(beats, (beat): Key[] => [[at + beat * 420, { o: 0, r: 0 }], [at + beat * 420 + 1, { o: 1 }], [at + beat * 420 + 120, { r: beat % 2 ? 5 : -5, y: -h * 0.012 }], [at + beat * 420 + 230, { r: 0, y: 0, o: 1 }], [at + beat * 420 + 231, { o: 0 }]]).flat()]);
      const turns = heard + 60 + one * 40;
      track(shut!, [[0, { o: 1 }], ...range(beats, (beat): Key[] => [[at + beat * 420, { o: 1 }], [at + beat * 420 + 1, { o: 0 }], [at + beat * 420 + 230, { o: 0 }], [at + beat * 420 + 231, { o: 1 }]]).flat(), [turns, { r: 0, y: 0 }, OUT], [turns + 140, { y: -h * 0.030 }, IN], [turns + 280, { y: 0, r: (dx < 0 ? 1 : -1) * 6 }], ...range(5, (beat): Key => [turns + 900 + beat * 330, { y: beat % 2 ? 0 : -h * 0.014 }, SOFT])]);
      const note = p.prop(svg('0 0 120 62', word('', tones[one]!)), x + size * 0.100, size * 0.640, size * 0.331, foot - size * 0.960);
      note.style.zIndex = '6';
      track(note, [[at, { s: 0, o: 1 }, OUT], [at + 150, { s: 1.150 }, SOFT], ...range(Math.max(1, beats - 1), (beat): Key => [at + 300 + beat * 420, { s: beat % 2 ? 1.120 : 0.940, r: beat % 2 ? 4 : -4 }, SOFT]), [hush, { s: 1 }, IN], [hush + 140, { s: 0 }]]);
      if (name === 'cow' || name === 'horse') p.voice(name, at, 1, 0.500);
      else if (name === 'cat') p.voice('meow1', at, 1, 0.500);
      else p.say(name === 'sheep' ? 'horn' : name === 'dog' ? 'drum-slap' : 'honk', at, at + 420);
    }
    // And then, on the fence post, somebody of four grams takes a breath.
    const post = p.prop('', mid, h * 0.055, h * (phone ? 0.090 : 0.150), p.floor + 1);
    post.style.cssText += `;background:#c89460;border:3px solid ${L};border-radius:6px 6px 0 0;box-sizing:border-box;z-index:7`;
    const ms = h * 0.110;
    const mouseFoot = p.floor - h * (phone ? 0.085 : 0.145);
    const mouse = p.prop(svg('0 0 60 60', `${MOUSE}<g class="shut"><path d="M26 42 q4 3 8 0" fill="none" stroke="${L}" stroke-width="2.200" stroke-linecap="round"/></g><g class="open"><ellipse cx="30" cy="44" rx="4.500" ry="4.500" fill="#c8444c" stroke="${L}" stroke-width="1.800"/></g>`).replace('<svg ', '<svg overflow="visible" '), mid, ms, ms, mouseFoot);
    mouse.style.zIndex = '7';
    mouse.querySelector('.open')!.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: speaks / 10000 }, { opacity: 1, offset: (speaks + 1) / 10000 }, { opacity: 1, offset: (speaks + 450) / 10000 }, { opacity: 0, offset: (speaks + 451) / 10000 }, { opacity: 0, offset: 1 }], { duration: 10000, fill: 'both' });
    track(mouse, [[hush, { y: ms * 1.100, o: 0 }], [hush + 1, { o: 1 }, OUT], [hush + 350, { y: 0 }], [speaks - 250, { sy: 1 }, SOFT], [speaks - 30, { sy: 1.180, sx: 0.900 }, IN], [speaks + 60, { sy: 0.940, sx: 1.080 }], [speaks + 450, { sy: 1, sx: 1 }], [heard + 500, { r: 0 }, SOFT], [heard + 800, { r: 8 }, SOFT], [heard + 1100, { r: -8 }, SOFT], [heard + 1400, { r: 0 }]]);
    const big = p.prop(svg('0 0 120 62', word('', '#e8545c')).replace('<svg ', '<svg overflow="visible" '), mid + h * 0.040, h * (phone ? 0.440 : 0.420), h * (phone ? 0.227 : 0.217), mouseFoot - ms * 1.050);
    big.style.zIndex = '8';
    big.style.transformOrigin = '43% 100%';
    track(big, [[speaks, { s: 0, o: 1 }, OUT], [speaks + 260, { s: 1.120 }, SOFT], [speaks + 420, { s: 1 }], [heard + 500, { s: 1 }, SOFT], [heard + 900, { s: 1.040 }, SOFT], [heard + 1300, { s: 1 }]]);
    p.say('squeak', speaks, speaks + 200);
    p.say('trumpet', heard + 500);
    p.voice('purr', heard + 1200);
  }],
  show: { shapes: ['paw', 'heart', 'leaf'], colors: ['#f09c4c', '#a4cc7c', '#4c9ce0', '#f8b4c0'] },
};
export default day;
