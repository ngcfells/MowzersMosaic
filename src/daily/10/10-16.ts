/** Global Cat Day: it gets dark and the tiles have eyes, a bowl clinks, and all of them come; a street at night, a warm box, a bowl, and one by one the eyes have names. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#1c1c30';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const EYES = ['#d8ec6c', '#fcd45c', '#8ce4c4', '#fcb45c'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const [darkens, wakes, clinks, runs, ends] = [80, 700, 2300, 2650, 4750];
    const bw = Math.min(width * 0.400, 150);
    const by = bottom - bw * 0.160;
    for (const tile of b.tiles) {
      const own = b.random();
      const at = darkens + ((tile.y - b.box.top) / height) * 350 + own * 120;
      const night = cover(tile, `inset:-1px;background:${['#28284c', '#2c2c54', '#242444'][(tile.row * 2 + tile.col) % 3]!}`, `<svg class="eyes" viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><g fill="${EYES[Math.floor(own * 4)]!}"><ellipse cx="12" cy="20" rx="7" ry="8"/><ellipse cx="28" cy="20" rx="7" ry="8"/></g><g class="look" fill="${L}"><ellipse cx="12" cy="20" rx="2.600" ry="6"/><ellipse cx="28" cy="20" rx="2.600" ry="6"/></g></svg>`);
      track(night, [[at, { o: 0 }], [at + 200, { o: 1 }]]);
      // Nobody there. Then one. Then one sees how many live in a street.
      const opens = wakes + ((own * 7.310) % 1) * 1200;
      const blink = opens + 350 + ((own * 3.170) % 1) * 400;
      track(night.querySelector('.eyes')!, [[opens, { sy: 0 }, OUT], [opens + 120, { sy: 1 }], [blink, { sy: 1 }], [blink + 60, { sy: 0.050 }], [blink + 130, { sy: 1 }]]);
      const look = Math.atan2(by - tile.y, -tile.dx);
      night.querySelector('.look')!.animate([{ transform: 'translate(0, 0)' }, { transform: `translate(${(Math.cos(look) * 3.400).toFixed(1)}px, ${(Math.sin(look) * 2.400).toFixed(1)}px)` }], { delay: clinks + 60, duration: 90, fill: 'both' });
      const far = Math.hypot(tile.dx, by - tile.y) / Math.hypot(width / 2, height);
      const go = runs + far * (ends - runs - 750) + own * 120;
      const hop = (part: number, up: number): Key => [go + part * 600, { x: -tile.dx * part, y: (by - tile.y) * part - up, r: up ? 5 * (tile.dx < 0 ? 1 : -1) : 0 }, SOFT];
      track(tile.el, [[go, { x: 0, y: 0, s: 1, sy: 1 }], [go + 70, { sy: 0.800 }, OUT], hop(0.300, b.size * 0.500), hop(0.500, 0), hop(0.750, b.size * 0.400), [go + 600, { x: -tile.dx, y: by - tile.y, sy: 1, s: 0.500, r: 0 }], [go + 680, { s: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    const bowl = b.prop(svg('0 0 120 60', `<path d="M10 14 H110 L100 50 C98 58 22 58 20 50 Z" fill="#e8545c" ${S}/><ellipse cx="60" cy="14" rx="50" ry="9" fill="#a8683c" ${S}/><path d="M60 28 C52 28 50 36 52 40 C54 45 66 45 68 40 C70 36 68 28 60 28 Z" fill="#fff"/><circle cx="48" cy="29" r="3.600" fill="#fff"/><circle cx="55" cy="24" r="3.600" fill="#fff"/><circle cx="65" cy="24" r="3.600" fill="#fff"/><circle cx="72" cy="29" r="3.600" fill="#fff"/>`), b.mid.x, by, bw, bw * 0.500);
    bowl.style.zIndex = '6';
    track(bowl, [[clinks - 420, { x: b.view.width * 0.550 + bw, r: 0 }, OUT], [clinks, { x: 0 }], [clinks + 60, { r: -8 }], [clinks + 150, { r: 6 }], [clinks + 240, { r: 0 }], ...range(8, (one): Key => [runs + 500 + one * 230, { sy: one % 2 ? 1 : 0.900, sx: one % 2 ? 1 : 1.060 }]), [ends + 150, { sx: 1, sy: 1, r: 0 }], [ends + 260, { r: 12 }], [ends + 360, { r: -10 }], [ends + 460, { r: 0 }, IN], [5500, { y: b.view.height * 0.400 }]]);
    b.say('spook', wakes);
    b.say('clank', clinks);
    b.say('tok', clinks + 90, clinks + 180);
    b.say('scuttle', runs, runs + 500, runs + 1000, runs + 1500);
    b.voice('smack', runs + 900, 1, 0.500);
    b.voice('smack', runs + 1700, 1.100, 0.500);
    b.voice('meow4', wakes + 500, 1.100, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#141430, #34346c 80%)');
    const brick = p.prop('', mid, w * 1.020, h * 0.620, p.floor - h * 0.160);
    brick.style.cssText += `;z-index:1;border-top:5px solid ${L};box-sizing:border-box;background:linear-gradient(90deg, ${L}60 2px, #0000 2px) 0 0/${(h * 0.120).toFixed(0)}px ${(h * 0.100).toFixed(0)}px, linear-gradient(90deg, ${L}60 2px, #0000 2px) ${(h * 0.060).toFixed(0)}px ${(h * 0.050).toFixed(0)}px/${(h * 0.120).toFixed(0)}px ${(h * 0.100).toFixed(0)}px, repeating-linear-gradient(${L}60 0 2px, #0000 2px ${(h * 0.050).toFixed(1)}px), #54486c`;
    p.prop('', mid, w * 1.020, h * 0.180).style.cssText += `;background:#3c3c5c;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const dusk = p.prop('', mid, w * 1.040, h * 1.200, p.floor + 2);
    dusk.style.cssText += ';background:#0c0c24;z-index:2';
    const [hatch, bowls, comes] = [900, 1900, 2900];
    track(dusk, [[hatch, { o: 0.620 }], [hatch + 700, { o: 0.300 }], [comes, { o: 0.300 }], [8000, { o: 0.080 }]]);
    // A door in a wall that somebody has cut, at the height of a cat.
    const foot = p.floor - h * 0.070;
    const hx = phone ? mid : mid - h * 0.010;
    const hs = h * 0.360;
    const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #ffdc8c, #ffdc8c00 68%)"></div>', hx, hs * 3, hs * 3, foot + hs * 0.900);
    glow.style.zIndex = '3';
    track(glow, [[hatch, { o: 0, s: 0.600 }], [hatch + 600, { o: 0.550, s: 1 }], [comes, { o: 0.550 }, SOFT], [7500, { o: 0.800, s: 1.200 }]]);
    const house = p.prop(svg('0 0 140 120', `<path d="M12 118 V44 H128 V118 Z" fill="#c8844c" ${S}/><path d="M4 48 L30 16 H110 L136 48 Z" fill="#4c9c84" ${S}/><path d="M42 118 V84 C42 62 98 62 98 84 V118 Z" fill="#ffdc8c" ${S}/><path d="M42 118 C46 104 94 104 98 118 Z" fill="#e87c9c" ${S}/><g class="flap" style="transform-origin:70px 68px"><path d="M42 118 V84 C42 62 98 62 98 84 V118 Z" fill="#7c4c2c" ${S}/></g><path d="M70 28 C64 28 62 34 64 37 C66 41 74 41 76 37 C78 34 76 28 70 28 Z" fill="#fff"/><circle cx="60" cy="29" r="2.800" fill="#fff"/><circle cx="66" cy="24" r="2.800" fill="#fff"/><circle cx="74" cy="24" r="2.800" fill="#fff"/><circle cx="80" cy="29" r="2.800" fill="#fff"/>`), hx, hs * 1.170, hs, foot - h * 0.030);
    house.style.zIndex = '4';
    house.querySelector('.flap')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.080)' }], { delay: hatch, duration: 600, easing: 'ease-in-out', fill: 'both' });
    const dishW = h * 0.170;
    for (const side of [-1, 1] as const) { const dish = p.prop(svg('0 0 80 34', `<path d="M6 8 H74 L66 28 C64 33 16 33 14 28 Z" fill="${side < 0 ? '#e8545c' : '#5c9cd8'}" ${S}/><ellipse cx="40" cy="8" rx="34" ry="6" fill="${side < 0 ? '#a8683c' : '#d4f0fc'}" ${S}/>`), hx + side * hs * 0.420, dishW, dishW * 0.425, foot + h * 0.030); dish.style.zIndex = '7'; track(dish, [[bowls + (side + 1) * 150, { x: -side * hs * 0.420, o: 0, s: 0.700 }], [bowls + (side + 1) * 150 + 1, { o: 1 }, OUT], [bowls + (side + 1) * 150 + 420, { x: 0, s: 1 }]]); }
    // They have been here all evening. One just did not know that one was being looked at.
    const cast = [
      { name: 'Moss', paint: 1, x: -0.330, up: 0.560, eye: 0, seat: -0.300 },
      { name: 'Pepper', paint: 2, x: 0.300, up: 0.700, eye: 1, seat: 0.300 },
      { name: 'Biscuit', paint: 0, x: 0.420, up: 0.300, eye: 2, seat: 0.460 },
      { name: 'Dot', paint: 3, x: -0.440, up: 0.260, eye: 3, seat: -0.460 },
    ];
    const reachW = phone ? w * 1.020 : Math.min(w * 0.860, h * 1.700);
    const size = phone ? h * 0.260 : h * 0.360;
    for (const [one, { name, paint, x, up, eye, seat }] of cast.entries()) {
      const at = comes + one * 1150;
      const from = { x: mid + x * reachW * 0.920, foot: p.floor - h * up };
      // On a phone there is no room beside the box for all four. Two take the roof; they would have anyway.
      const roof = phone && one < 2;
      const to = { x: mid + (phone ? (one % 2 ? 1 : -1) * w * (roof ? 0.150 : 0.340) : seat * reachW), foot: roof ? foot - h * 0.030 - hs * 0.850 : phone ? p.floor - h * 0.015 : foot + h * (one > 1 ? 0.045 : 0.015) };
      const seen = p.prop(svg('0 0 60 30', `<g fill="${EYES[eye]!}"><ellipse cx="17" cy="15" rx="10" ry="11"/><ellipse cx="43" cy="15" rx="10" ry="11"/></g><ellipse cx="17" cy="15" rx="3.600" ry="8.500" fill="${L}"/><ellipse cx="43" cy="15" rx="3.600" ry="8.500" fill="${L}"/>`), from.x, h * 0.085, h * 0.043, from.foot);
      seen.style.zIndex = '5';
      const wink = 500 + one * 330;
      track(seen, [[wink, { sy: 0 }, OUT], [wink + 120, { sy: 1 }], [wink + 900, { sy: 1 }], [wink + 960, { sy: 0.050 }], [wink + 1040, { sy: 1 }], [at - 250, { sy: 1 }], [at, { o: 0 }]]);
      // The tip of the left ear is missing: that is how one knows somebody looks after this one.
      const cat = p.prop(catSitSvg(paint, 'calm').replace('<svg ', '<svg overflow="visible" '), to.x, size * 0.780, size, to.foot);
      const glad = p.prop(catSitSvg(paint, 'happy').replace('<svg ', '<svg overflow="visible" '), to.x, size * 0.780, size, to.foot);
      const layer = one > 1 ? '8' : '6';
      cat.style.zIndex = layer;
      glad.style.zIndex = layer;
      const [dx, dy] = [from.x - to.x, from.foot - to.foot];
      track(cat, [[at - 200, { x: dx, y: dy, s: 0.500, o: 0 }], [at, { o: 1 }, IN], [at + 330, { x: dx * 0.450, y: 0, s: 0.850, sy: 0.900 }, OUT], [at + 500, { x: dx * 0.220, y: -h * 0.050, s: 0.950, sy: 1 }, IN], [at + 680, { x: 0, y: 0, s: 1 }], [at + 1100, { o: 1 }], [at + 1101, { o: 0 }]]);
      track(glad, [[at + 1100, { o: 0 }], [at + 1101, { o: 1 }], ...range(Math.floor((9800 - at - 1100) / 400), (beat): Key => [at + 1400 + beat * 400, { r: beat % 2 ? 2 : -2 }, SOFT])]);
      const tw = Math.max(size * 0.640, name.length * size * 0.105);
      const tag = p.prop(`<div style="position:absolute;inset:0;display:grid;place-items:center;background:#fff4dc;border:3px solid ${L};border-radius:999px;box-sizing:border-box;color:${L};font:800 ${(size * 0.150).toFixed(1)}px ui-rounded,'Trebuchet MS',sans-serif">${name}</div>`, to.x, tw, size * 0.240, to.foot - size * 1.020);
      tag.style.zIndex = '8';
      track(tag, [[at + 800, { s: 0, o: 1 }, OUT], [at + 1000, { s: 1.150 }, SOFT], [at + 1130, { s: 1 }]]);
      p.say('hop', at + 330, at + 680);
      p.say('jingle', at + 1000);
    }
    p.say('clank', hatch + 100);
    p.say('tok', bowls + 400, bowls + 700);
    p.voice('meow4', 1500, 1, 0.350);
    p.voice('trill1', comes + 900, 1, 0.400);
    p.voice('smack', comes + 3000);
    p.voice('purr', 8200);
  }],
  show: { shapes: ['paw', 'heart', 'star'], colors: ['#ffdc8c', '#e8545c', '#4c9c84', '#d8ec6c'] },
};
export default day;
