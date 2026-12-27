/** African Wildcat Day: tall dry grass, a tail tip, and the tiles are gathered into the stores of a village on the Nile; a wildcat walks toward a fire over ten thousand years, and lies down on a sofa. */
import { IN, OUT, SOFT, cover, curledCat, range, svg, track, wildSide, type DayScene, type Key, type WildCoat } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const L = '#4c3420';
const WILD: WildCoat = { fur: '#d4b07c', line: L, mark: '#8c6844', pale: '#f4e4c4' };
const HOUSE = catCoat(6);
const BARS = '<path d="M46 34 l-3 14 M58 32 l-2 15 M70 32 l-1 14" stroke="#8c6844" stroke-width="3" stroke-linecap="round" fill="none"/>';
const TAIL = `<path d="M14 82 C4 62 26 54 20 34 C16 18 24 7 34 11 C42 15 38 25 31 22" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M14 82 C4 62 26 54 20 34 C16 18 24 7 34 11 C42 15 38 25 31 22" fill="none" stroke="#d4b07c" stroke-width="5.600" stroke-linecap="round"/><path d="M19 26 C19 16 26 8 34 11 C42 15 38 25 31 22" fill="none" stroke="#3c2c20" stroke-width="5.600" stroke-linecap="round" stroke-dasharray="5 3"/>`;
/** A cat's ears are pointed, a wild one's too. */
const EARS = `<path d="M4 24 L1 -9 L27 6 M56 24 L59 -9 L33 6" fill="#d4b07c" stroke="${L}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M8 13 L6 0 L17 6 Z M52 13 L54 0 L43 6 Z" fill="#8c6844"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, bottom, width, height } = b.box;
    const [grows, stalks, ends] = [80, 1000, 4500];
    // Every tile is a sheaf before it is anything else.
    const barn = { x: right - width * 0.170, y: bottom - height * 0.150 };
    for (const tile of b.tiles) {
      const own = b.random();
      const at = grows + own * 600;
      const sheaf = cover(tile, 'inset:0;background:none', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:-10%;width:120%;height:120%"><path d="M14 38 L10 8 M18 38 L17 4 M22 38 L23 4 M26 38 L30 8" stroke="#c8943c" stroke-width="3" stroke-linecap="round"/><path d="M10 11 l-3 -5 M17 8 l-3 -5 M17 8 l3 -5 M23 8 l3 -5 M30 11 l3 -5" stroke="#ecc46c" stroke-width="3.400" stroke-linecap="round"/><path d="M12 25 H28" stroke="#a8542c" stroke-width="4" stroke-linecap="round"/></svg>`);
      track(sheaf, [[at, { sy: 0.200, y: b.size * 0.400, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 350, { sy: 1, y: 0 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 100, duration: 200, fill: 'both' }));
      // Where the tail has been, they are brought in. The mice of the village are not consulted.
      const part = (tile.x - left) / width;
      const go = stalks + 250 + part * (ends - stalks - 1000) + own * 300;
      track(tile.el, [[go - 200, { r: 0 }, SOFT], [go - 60, { r: own < 0.500 ? 14 : -14 }, SOFT], [go, { x: 0, y: 0, s: 1, r: 0 }, OUT], [go + 300, { x: (barn.x - tile.x) * 0.350, y: Math.min(0, barn.y - tile.y) * 0.300 - height * 0.140, s: 0.800, r: 60 }, IN], [go + 640, { x: barn.x - tile.x, y: barn.y - height * 0.130 - tile.y, s: 0.300, r: 150 }], [go + 680, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    // The store: a round house of clay with a hole in the top, up on the bank out of the river's reach.
    const store = b.prop(svg('0 0 120 130', `<path d="M14 126 C8 80 16 36 46 28 H74 C104 36 112 80 106 126 Z" fill="#d49c64" stroke="${L}" stroke-width="3.400"/><path d="M44 28 C46 18 74 18 76 28 C70 34 50 34 44 28 Z" fill="#5c3420" stroke="${L}" stroke-width="3"/><path d="M15 88 H105 M20 60 H100" stroke="#a86c3c" stroke-width="4" stroke-dasharray="7 6"/><path d="M48 126 V104 H72 V126 Z" fill="#7c4c2c" stroke="${L}" stroke-width="3"/>`), barn.x, bottom - height * 0.140, width * 0.340, height * 0.300);
    store.style.zIndex = '5';
    track(store, [[grows, { y: height * 0.500, o: 0 }], [grows + 1, { o: 1 }, OUT], [stalks, { y: 0 }], ...range(12, (one): Key => [stalks + 900 + one * 240, { sx: one % 2 ? 1 : 1.040, sy: one % 2 ? 1 : 0.970 }, SOFT]), [ends + 250, { y: 0 }, IN], [5500, { y: height * 0.400 + b.view.height * 0.500 }]]);
    // Of the cat, one sees what it means one to see.
    const th = Math.min(height * 0.280, width * 0.440);
    const tail = b.prop(svg('0 0 44 84', TAIL), left, bottom - height * 0.200, th * 0.524, th);
    tail.style.zIndex = '4';
    tail.style.transformOrigin = '40% 95%';
    track(tail, [[stalks - 300, { x: -width * 0.250, y: th, r: 0 }, OUT], [stalks, { y: 0, x: 0 }], ...range(12, (one): Key => [stalks + 280 * (one + 1), { x: ((one + 1) / 12) * width * 0.700, r: one % 2 ? 13 : -13, y: one % 3 === 2 ? th * 0.120 : 0 }, SOFT]), [ends + 150, { y: th * 0.100 }, IN], [ends + 420, { y: th * 1.600 }]]);
    const grass = b.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 ${range(50, (one) => `L${one * 8 + 1} ${26 + ((one * 37) % 40)} L${one * 8 + 6} 74`).join(' ')} L400 100 Z" fill="#dcb45c" stroke="#a87c34" stroke-width="1.200"/></svg>`, b.mid.x, bottom - height * 0.060, width * 1.080, height * 0.260);
    grass.style.zIndex = '4';
    grass.style.transformOrigin = '50% 100%';
    track(grass, [[grows, { sy: 0 }, OUT], [grows + 600, { sy: 1 }], ...range(7, (one): Key => [stalks + one * 500, { r: one % 2 ? 0.800 : -0.800 }, SOFT]), [ends + 100, { sy: 1 }, IN], [5400, { sy: 0 }]]);
    b.say('swish', stalks, stalks + 560, stalks + 1120, stalks + 1680, stalks + 2240, stalks + 2800);
    b.say('thud', 2300, 3200, 4000);
    b.voice('chitter', 2700, 0.900, 0.400);
    b.voice('meow4', 4400, 0.900, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    // One walk, and round it the ages change. The cat does not look up.
    const eras = [
      { at: 0, sky: 'linear-gradient(#141c48, #6c3c5c 70%, #d47c4c)', land: '#5c3c2c' },
      { at: 2300, sky: 'linear-gradient(#5cb4dc, #f8e4b4)', land: '#dcb46c' },
      { at: 4100, sky: 'linear-gradient(#8ca4c4, #dce0dc)', land: '#6c9450' },
      { at: 5700, sky: 'linear-gradient(#f4dcc4, #ecc8a8)', land: '#a87450' },
    ];
    const layer = (at: number, sky: string, land: string, order: number) => {
      const era = document.createElement('div');
      era.style.cssText = `position:absolute;inset:0;overflow:hidden;z-index:${order}`;
      era.style.background = sky;
      p.scene.append(era);
      if (at) era.animate([{ opacity: 0 }, { opacity: 1 }], { delay: at, duration: 700, easing: 'ease-in-out', fill: 'both' });
      const put = (html: string, x: number, wide: number, tall: number, foot: number) => { const one = p.prop(html, x, wide, tall, foot); era.append(one); return one; };
      const ground = put('', mid, w * 1.040, h * 0.240, p.floor + h * 0.020);
      ground.style.cssText += `;background:${land};border-top:3px solid ${L};box-sizing:border-box`;
      return put;
    };
    const line = p.floor - h * 0.200;
    const fireX = w * (phone ? 0.700 : 0.720);
    const FIRE = `<path d="M10 92 L90 78 M10 78 L90 92" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M10 92 L90 78 M10 78 L90 92" stroke="#8c5834" stroke-width="9" stroke-linecap="round"/><g class="fire" style="transform-origin:50px 80px"><path d="M50 6 C60 26 84 40 78 64 C74 80 28 80 22 64 C18 48 34 44 34 26 C42 32 48 22 50 6 Z" fill="#f08c2c" stroke="${L}" stroke-width="2.600"/><path d="M50 36 C58 48 66 54 62 68 C58 78 42 78 38 68 C36 56 48 52 50 36 Z" fill="#fcdc6c"/></g>`;
    // The first night. Somebody has left a fire on, and next to it, grain, and in that, supper.
    const one = layer(eras[0]!.at, eras[0]!.sky, eras[0]!.land, 1);
    for (const star of range(phone ? 14 : 28, (index) => index)) one('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3" fill="#fff4dc"/></svg>', w * ((star * 0.755) % 1), h * 0.012, h * 0.012, line - h * (0.280 + ((star * 0.570) % 1) * 0.500));
    one('<div style="position:absolute;inset:0;background:radial-gradient(circle, #ffb45c90, #ffb45c00 68%)"></div>', fireX, h * 0.800, h * 0.800, line + h * 0.360);
    const HUT = (door: string) => svg('0 0 140 100', `<path d="M6 98 C8 44 40 8 70 6 C100 8 132 44 134 98 Z" fill="#c89458" ${S}/><path d="M22 60 C40 52 100 52 118 60 M38 32 C56 26 84 26 102 32" fill="none" stroke="#8c6034" stroke-width="3"/><path d="M52 98 V66 C54 54 86 54 88 66 V98 Z" fill="${door}" ${S}/>`);
    one(HUT('#ffbc5c'), w * (phone ? 0.900 : 0.900), h * 0.420, h * 0.300, line + h * 0.010);
    const flames = one(svg('0 0 100 100', FIRE), fireX, h * 0.200, h * 0.200, line + h * 0.060);
    // The river, and houses which have a place for a cat, and pictures to say so.
    const two = layer(eras[1]!.at, eras[1]!.sky, eras[1]!.land, 2);
    two(`<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 100 L56 14 L104 100 Z M92 100 L136 34 L182 100 Z" fill="#e4bc74" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/><path d="M56 14 L70 100 H104 Z M136 34 L148 100 H182 Z" fill="#c4985c"/></svg>`, w * (phone ? 0.400 : 0.300), h * 0.900, h * 0.400, line + 2);
    for (const palm of phone ? [0.900] : [0.560, 0.930]) two(svg('0 0 100 150', `<path d="M48 148 C54 110 48 80 52 50" fill="none" stroke="${L}" stroke-width="12"/><path d="M48 148 C54 110 48 80 52 50" fill="none" stroke="#a8784c" stroke-width="7"/><path d="M52 48 C30 26 12 34 4 54 C24 46 40 50 52 48 C44 20 30 8 14 10 C34 22 42 36 52 48 C58 18 74 8 90 14 C72 24 62 36 52 48 C74 32 92 40 98 58 C80 48 66 50 52 48 Z" fill="#5c9c4c" ${S}/>`), w * palm, h * 0.330, h * 0.500, line + h * 0.020);
    // Rain, and a farm, and a barn door that was left open on purpose.
    const three = layer(eras[2]!.at, eras[2]!.sky, eras[2]!.land, 3);
    three(svg('0 0 200 140', `<path d="M16 138 V66 L60 20 H140 L184 66 V138 Z" fill="#b84c3c" ${S}/><path d="M6 72 L58 12 H142 L194 72" fill="none" stroke="${L}" stroke-width="12" stroke-linejoin="round"/><path d="M6 72 L58 12 H142 L194 72" fill="none" stroke="#f0e4d0" stroke-width="6" stroke-linejoin="round"/><path d="M66 138 V82 H134 V138 Z" fill="#4c2c20" ${S}/><path d="M84 36 H116 V58 H84 Z" fill="#4c2c20" ${S}/>`), w * (phone ? 0.620 : 0.700), h * 0.620, h * 0.434, line + h * 0.010);
    if (!phone) three(svg('0 0 100 120', `<path d="M44 118 V70 H56 V118 Z" fill="#7c5434" ${S}/><path d="M50 8 C76 8 92 30 86 52 C82 74 62 80 50 78 C38 80 18 74 14 52 C8 30 24 8 50 8 Z" fill="#5c8c44" ${S}/>`), w * 0.180, h * 0.380, h * 0.456, line + h * 0.010);
    // And this evening. It is warm here as well, and there is something soft.
    const four = layer(eras[3]!.at, eras[3]!.sky, eras[3]!.land, 4);
    const sofaW = Math.min(w * 0.620, h * 0.760);
    const sofaX = w * (phone ? 0.660 : 0.680);
    four(svg('0 0 100 80', `<path d="M4 4 H96 V76 H4 Z" fill="#fff" ${S}/><path d="M11 11 H89 V69 H11 Z" fill="#dcb46c" stroke="${L}" stroke-width="2"/><path d="M11 69 L38 28 L58 58 L68 44 L89 69 Z" fill="#a87c44"/><circle cx="72" cy="26" r="7" fill="#f8ecc4"/>`), sofaX, h * 0.260, h * 0.208, line - h * 0.420);
    four(svg('0 0 60 170', `<path d="M27 168 V52 H33 V168 Z" fill="${L}"/><path d="M10 54 L20 10 H40 L50 54 Z" fill="#ffe4a0" ${S}/><path d="M12 168 H48" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`), phone ? w * 0.120 : sofaX - sofaW * 0.720, h * 0.200, h * 0.567, line + h * 0.050);
    four(svg('0 0 200 100', `<path d="M22 92 V98 M178 92 V98" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M26 60 V24 C26 12 36 8 48 8 H152 C164 8 174 12 174 24 V60 Z" fill="#4c8c94" ${S}/><path d="M100 10 V60" stroke="${L}" stroke-width="2.400"/><path d="M26 56 H174 V76 H26 Z" fill="#5ca4ac" ${S}/><path d="M8 48 C8 36 30 36 30 48 V72 H170 V48 C170 36 192 36 192 48 V92 H8 Z" fill="#4c8c94" ${S}/>`), sofaX, sofaW, sofaW * 0.500, p.floor - h * 0.090);
    flames.querySelector('.fire')!.animate([{ transform: 'scale(1, 1)' }, { transform: 'scale(0.940, 1.100)' }], { duration: 220, iterations: 14, direction: 'alternate', easing: 'ease-in-out' });
    // The walker. Ten thousand years, and it still has the same trousers.
    const cw = h * (phone ? 0.340 : 0.400);
    const ch = cw * (70 / 130);
    const catFoot = p.floor - h * 0.070;
    const cat = p.prop(wildSide(WILD, BARS, EARS), 0, cw, ch, catFoot);
    cat.style.zIndex = '6';
    const leaps = 7300;
    const seat = p.floor - h * 0.090 - sofaW * 0.500 * 0.300;
    const from = w * 0.020;
    const till = sofaX - sofaW * (phone ? 0.420 : 0.560);
    const strides = 26;
    track(cat, [[0, { x: from - cw * 0.300 }], ...range(strides, (step): Key => [300 + ((step + 1) / strides) * (leaps - 700), { x: from + (till - from) * ((step + 1) / strides), y: step % 2 ? 0 : -h * 0.009, r: step % 2 ? 1 : -1 }]), [leaps - 200, { sy: 0.900, y: 0, r: 0 }, OUT], [leaps + 230, { sy: 1, x: (till + sofaX) / 2, y: seat - catFoot - h * 0.110, r: -8 }, IN], [leaps + 450, { x: sofaX, y: seat - catFoot, r: 0 }], [leaps + 900, { o: 1 }], [leaps + 901, { o: 0 }]]);
    const lies = p.prop(curledCat(6).replaceAll(HOUSE.fur, WILD.fur).replaceAll(HOUSE.line, L).replaceAll(HOUSE.mark ?? HOUSE.line, WILD.mark!), sofaX, cw * 0.900, cw * 0.450, seat + h * 0.004);
    lies.style.zIndex = '6';
    track(lies, [[leaps + 900, { o: 0, sy: 1.200, sx: 0.900 }], [leaps + 901, { o: 1 }, OUT], [leaps + 1150, { sy: 0.960, sx: 1.030 }, SOFT], ...range(4, (breath): Key => [leaps + 1450 + breath * 380, { sy: breath % 2 ? 0.970 : 1.050, sx: 1 }, SOFT])]);
    p.say('crackle', 300, 1100);
    p.say('oar', 2700);
    p.say('squeak', 4700);
    p.say('hop', leaps);
    p.voice('purr', leaps + 800);
    p.voice('meow1', 6400, 0.900, 0.400);
  }],
  show: { shapes: ['paw', 'leaf', 'star'], colors: ['#d4b07c', '#f08c2c', '#4c8c94', '#ecc46c'] },
};
export default day;
