/** St. Nicholas Day: a coin is let down the chimney of each square, and in the morning the stockings are taken in; someone goes over the snow roofs by night, sets down three bags of gold, and leaves no name. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#28304c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const SOCKS = ['#c4443c', '#4c8c74', '#5c84b4', '#d49c4c'];
const COIN = `<circle cx="20" cy="20" r="16" fill="#fcd45c" stroke="${L}" stroke-width="3"/><path d="M20 10 V30 M12 20 H28" stroke="#b8862c" stroke-width="3.400" stroke-linecap="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [dusk, falls, dawn, taken] = [80, 900, 3100, 3700];
    const light = b.prop('<div style="position:absolute;inset:0;border-radius:14px;background:radial-gradient(circle at 50% 20%, #fcdc9c, #f4b87c)"></div>', b.mid.x, b.mid.y, width * 1.060, height * 1.050, true);
    light.style.zIndex = '1';
    track(light, [[dawn - 100, { o: 0 }], [dawn + 500, { o: 1 }], [4900, { o: 1 }], [5500, { o: 0 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const hue = SOCKS[(tile.row * 2 + tile.col) % SOCKS.length]!;
      const wall = cover(tile, 'inset:-0.500px;background:#344068;box-shadow:inset 0 0 0 1px #44507c');
      const sock = cover(tile, 'inset:0', svg('0 0 60 60', `<path d="M8 9 H52" stroke="#a4744c" stroke-width="5" stroke-linecap="round"/><path d="M22 14 H40 V34 C40 38 50 40 50 47 C50 55 38 55 30 52 C22 50 22 44 22 38 Z" fill="${hue}" ${S}/><path d="M20 11 H42 V21 H20 Z" fill="#fff" ${S}/>`));
      const coin = cover(tile, 'left:33%;top:8%;width:36%;height:36%', svg('0 0 40 40', COIN));
      const at = dusk + ((tile.row * 0.755 + tile.col * 0.570) % 1) * 500;
      track(wall, [[at, { o: 0 }], [at + 260, { o: 1 }], [dawn, { o: 1 }], [dawn + 450, { o: 0 }]]);
      track(sock, [[at + 100, { o: 0, y: -b.size * 0.150 }], [at + 360, { o: 1, y: 0 }]]);
      const lands = falls + (tile.col / b.cols) * 900 + own * 700;
      // One coin each, no more to the big ones, and no less to the ones in the corners.
      track(coin, [[lands - 420, { o: 0, y: -b.view.height * 0.350, r: 0 }], [lands - 419, { o: 1 }, 'linear'], [lands, { y: 0, r: 180 }, 'linear'], [lands + 70, { y: b.size * 0.140, s: 0.700 }], [lands + 71, { o: 0 }]]);
      const up = taken + (tile.col / b.cols) * 500 + (tile.row / b.rows) * 350;
      track(tile.el, [[lands + 60, { y: 0, sy: 1 }, OUT], [lands + 130, { y: b.size * 0.070, sy: 1.080 }, SOFT], [lands + 300, { y: 0, sy: 1 }], [up, { y: 0, r: 0, s: 1, o: 1 }, SOFT], [up + 180, { y: b.size * 0.120, r: (own - 0.500) * 14 }, IN], [up + 620, { y: -b.view.height * 0.600 - height * 0.400, r: (own - 0.500) * 40 }], [up + 621, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('candle', dusk + 200);
    b.say('coin', falls + 200, falls + 700, falls + 1200);
    b.say('cheep', dawn + 100, dawn + 350);
    b.say('swish', taken + 300, taken + 700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#141c3c, #344478 80%)');
    for (const one of range(phone ? 22 : 44, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.009, h * 0.009, p.floor * (0.030 + ((one * 0.570) % 1) * 0.500)); star.style.zIndex = '0'; track(star, range(6, (beat): Key => [one * 40 + beat * 1500, { o: beat % 2 ? 1 : 0.350 }, SOFT])); }
    const back = p.prop(`<svg viewBox="0 0 600 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 200 V110 L40 60 L80 110 L130 50 L180 110 L230 74 L280 120 L330 40 L390 110 L440 66 L490 116 L545 54 L600 110 V200 Z" fill="#28345c"/><path d="M0 110 L40 60 L80 110 L130 50 L180 110 L230 74 L280 120 L330 40 L390 110 L440 66 L490 116 L545 54 L600 110" fill="none" stroke="#8c9cc8" stroke-width="6" stroke-linejoin="round"/></svg>`, mid, w * 1.040, h * 0.400, p.floor - h * 0.140);
    back.style.zIndex = '1';
    // Three houses. The ridges are level, for somebody who goes on foot and carries a good deal.
    const hw = w / 3 + 2;
    const roof = p.floor - h * 0.340;
    const stops = [0, 1, 2].map((one) => w * (one + 0.500) / 3);
    const visits = [2500, 4700, 6900];
    for (const [one, x] of stops.entries()) {
      const house = p.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M8 70 H192 V200 H8 Z" fill="${['#7c5c64', '#64647c', '#7c6854'][one]!}" stroke="${L}" stroke-width="3"/><path d="M0 74 L22 10 H178 L200 74 Z" fill="#54546c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M0 74 L22 8 H178 L200 74 C186 62 178 80 164 68 C150 58 144 80 128 68 C112 58 104 82 88 68 C74 58 64 80 48 68 C34 58 24 82 0 74 Z" fill="#f4f8ff" stroke="${L}" stroke-width="3" stroke-linejoin="round"/></svg>`, x, hw, p.floor + h * 0.020 - roof + h * 0.012, p.floor + h * 0.020);
      house.style.zIndex = '3';
      const ws = Math.min(hw * 0.340, h * 0.130);
      const pane = p.prop('', x, ws, ws * 1.150, p.floor - h * 0.030);
      pane.innerHTML = `<div style="position:absolute;inset:0;background:#1c2444"></div><div class="d1206-lit" style="position:absolute;inset:0;background:radial-gradient(circle at 50% 60%, #fff4c4, #f4b454)"></div><svg viewBox="0 0 60 69" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"><path d="M2 2 H58 V67 H2 Z M30 2 V67 M2 34 H58" fill="none" ${S}/></svg>`;
      pane.style.zIndex = '4';
      const lit = pane.querySelector<HTMLElement>('.d1206-lit')!;
      track(lit, [[visits[one]! + 1000, { o: 0 }], [visits[one]! + 1700, { o: 1 }]]);
      const ch = h * 0.120;
      const chimney = p.prop(svg('0 0 60 80', `<path d="M8 14 H52 V80 H8 Z" fill="#a46454" ${S}/><path d="M8 34 H52 M8 54 H52 M30 14 V34 M20 34 V54 M40 34 V54 M30 54 V74" stroke="${L}" stroke-width="2"/><path d="M2 14 C2 2 14 6 20 3 C30 -2 40 4 48 4 C58 4 60 14 56 16 H4 Z" fill="#f4f8ff" ${S}/>`), x + hw * 0.200, ch * 0.750, ch, roof + h * 0.018);
      chimney.style.zIndex = '4';
      const bs = h * 0.085;
      const bag = p.prop(svg('0 0 60 64', `<path d="M22 16 C6 28 2 60 14 61 H46 C58 60 54 28 38 16 Z" fill="#d4a45c" ${S}/><path d="M20 4 C26 9 34 9 40 4 L37 17 H23 Z" fill="#d4a45c" ${S}/><path d="M21 17 H39" stroke="#c4443c" stroke-width="5" stroke-linecap="round"/><circle cx="30" cy="40" r="9" fill="#fcd45c" ${S}/>`), x + hw * 0.200, bs * 0.940, bs, roof - ch * 0.780);
      bag.style.zIndex = '5';
      const at = visits[one]!;
      track(bag, [[at + 180, { o: 0, x: -h * 0.050, y: -h * 0.020 }], [at + 240, { o: 1 }, SOFT], [at + 600, { x: 0, y: 0 }]]);
      const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #ffe48c 0, #ffe48c00 68%)"></div>', x + hw * 0.200, h * 0.260, h * 0.260, roof - ch * 0.800 + h * 0.090);
      glow.style.zIndex = '4';
      track(glow, [[at + 500, { o: 0 }], [at + 1100, { o: 0.800 }]]);
    }
    // A cloak, a hood, a lantern held low. The face is not shown, which is how it was wanted.
    const fs = h * (phone ? 0.260 : 0.300);
    const figure = p.prop(svg('0 0 100 130', `<path d="M40 112 L34 127 H48 M62 112 L62 127 H76" fill="#54402c" ${S}/><path d="M50 14 C28 14 26 34 30 44 C16 62 12 96 14 116 C38 122 66 122 84 116 C86 92 80 62 68 44 C74 30 68 14 50 14 Z" fill="#a43c44" ${S}/><path d="M56 22 C72 22 74 42 64 48 C54 46 50 30 56 22 Z" fill="#3c1c2c" ${S}/><path d="M22 116 C40 121 64 121 84 115 L83 104 C64 110 40 110 17 105 Z" fill="#fff4dc" ${S}/><path d="M56 62 C68 64 76 68 84 74" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M56 62 C68 64 76 68 84 74" fill="none" stroke="#b84c50" stroke-width="9.500" stroke-linecap="round"/><path d="M86 76 V84" ${S}/><path d="M78 84 H94 L92 102 H80 Z" fill="#fff0a4" ${S}/><path d="M20 60 C6 62 4 88 16 92 C30 94 36 74 32 62 Z" fill="#d4a45c" ${S}/>`), 0, fs * 0.770, fs, roof + h * 0.012);
    figure.style.zIndex = '6';
    const halo = document.createElement('div');
    halo.style.cssText = 'position:absolute;left:36%;top:32%;width:100%;height:80%;border-radius:50%;background:radial-gradient(circle, #ffe89c99 0, #ffe89c00 65%);z-index:-1';
    figure.append(halo);
    const legs: Key[] = [[0, { x: -fs, y: 0, r: 0 }, 'linear']];
    let [time, place] = [0, -fs];
    const walk = (until: number, to: number) => { const steps = Math.max(2, Math.round((until - time) / 260)); const [start, from] = [time, place]; for (const one of range(steps, (index) => index + 1)) legs.push([start + ((until - start) * one) / steps, { x: from + ((to - from) * one) / steps, y: one % 2 ? -h * 0.010 : 0, r: one % 2 ? 2 : -1 }, 'linear']); time = until; place = to; };
    for (const [one, x] of stops.entries()) {
      walk(visits[one]!, x + hw * 0.200 - fs * 0.480);
      legs.push([visits[one]! + 250, { x: place, y: 0, r: 7 }, SOFT], [visits[one]! + 650, { r: 0, y: 0 }, 'linear']);
      time = visits[one]! + 650;
      if (one < 2) continue;
      walk(9300, w + fs);
    }
    track(figure, legs);
    for (const one of range(phone ? 18 : 40, (index) => index)) { const flake = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.013, h * 0.013, 0); flake.style.zIndex = '7'; const at = ((one * 0.570) % 1) * 4500; track(flake, [[at, { y: -h * 0.020 }, 'linear'], [at + 5400, { y: p.floor * 1.020, x: (one % 2 ? 1 : -1) * h * 0.060 }]]); }
    p.say('snow', 700, 1300, 1900, 3500, 4100, 5700, 6300, 8000, 8600);
    p.say('coin', ...visits.map((at) => at + 600));
  }],
  show: { calm: true, shapes: ['flake', 'coin', 'star'], colors: ['#fcd45c', '#fff', '#a43c44', '#8c9cc8'] },
};
export default day;
