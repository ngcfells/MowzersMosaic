/** World Theatre Day: stagehands in black change the set and wheel the tiles off as flats; a cat takes a bow, the trapdoor opens, and it comes back up as the next character. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [cols, rows] = [2, 3];
    const [wide, high] = [width / cols, height / rows];
    // A castle wall, a wood, a sky, the sea, a room, a night: the set of six different plays.
    const sets = ['linear-gradient(#a8a4b0, #8a8694)', 'linear-gradient(#6bb06a, #3f7a44)', 'linear-gradient(#8accf0, #d0ecf8)', 'linear-gradient(#3f8ac0, #1f5a8a)', 'linear-gradient(#d9907a, #b0604a)', 'linear-gradient(#2c2c5c, #4a3f7a)'];
    const trims = ['<path d="M8 100 V20 H20 V34 H32 V20 H44 V34 H56 V20 H68 V34 H80 V20 H92 V100 Z" fill="#c4c0cc" stroke="#4a4654" stroke-width="2"/><path d="M42 100 V70 C42 58 58 58 58 70 V100 Z" fill="#4a4654"/>', '<path d="M28 96 V70 M72 96 V64" stroke="#5c3a20" stroke-width="8"/><path d="M28 12 L50 74 H6 Z M72 4 L96 68 H50 Z" fill="#8ad07a" stroke="#1f4a24" stroke-width="2"/>', '<circle cx="50" cy="44" r="20" fill="#ffd84a" stroke="#d98a14" stroke-width="3"/><path d="M50 10 V18 M50 70 V78 M16 44 H24 M76 44 H84 M26 20 L32 26 M68 62 L74 68 M74 20 L68 26 M32 62 L26 68" stroke="#d98a14" stroke-width="4" stroke-linecap="round"/>', '<path d="M4 60 q12 -16 23 0 t23 0 t23 0 t23 0 V96 H4 Z" fill="#8accec" stroke="#123a5c" stroke-width="2"/><path d="M34 52 H70 L62 68 H42 Z M50 50 V14 L72 44 H50" fill="#fff6dc" stroke="#123a5c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M30 14 H70 V64 H30 Z" fill="#bfe8fa" stroke="#fff6dc" stroke-width="5"/><path d="M50 14 V64 M30 38 H70" stroke="#fff6dc" stroke-width="4"/><path d="M12 92 H88" stroke="#6b2c1c" stroke-width="7"/>', '<path d="M62 20 C40 22 34 54 58 66 C38 72 18 56 22 38 C26 20 46 12 62 20 Z" fill="#fff0b0"/><g fill="#ffffff"><circle cx="74" cy="30" r="3"/><circle cx="82" cy="56" r="2.4"/><circle cx="68" cy="80" r="3"/><circle cx="30" cy="84" r="2.4"/></g>'];
    const order = [1, 2, 0, 5, 3, 4];
    for (const index of range(cols * rows, (one) => one)) {
      const [col, row] = [index % cols, Math.floor(index / cols)];
      const side = col ? 1 : -1;
      const x = left + (col + 0.5) * wide;
      const y = top + (row + 0.5) * high;
      const goes = 1500 + order.indexOf(index) * 420;
      const far = side * (b.view.width / 2 + wide);
      const roll: Key[] = [[goes, { x: 0, y: 0, r: 0 }, IN], [goes + 260, { x: far * 0.12, r: -side * 1.6 }], ...range(6, (step): Key => [goes + 260 + (step + 1) * 190, { x: far * (0.12 + ((step + 1) / 6) * 0.88), y: step % 2 ? 0 : -3 }])];
      for (const tile of b.tiles) {
        if (Math.min(cols - 1, Math.floor((tile.x - left) / wide)) !== col || Math.min(rows - 1, Math.floor((tile.y - top) / high)) !== row) continue;
        const paint = cover(tile, `inset:-1px;background:${sets[index]};background-size:100% ${high.toFixed(0)}px;background-position:0 ${(-(tile.y - tile.size / 2 - top - row * high)).toFixed(0)}px`);
        track(paint, [[500 + row * 120 + col * 60, { o: 0 }], [800 + row * 120 + col * 60, { o: 1 }]]);
        track(tile.el, roll);
      }
      const art = b.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${trims[index]}</svg>`, x, y, wide * 0.92, high * 0.9);
      const seen = document.createElement('div');
      seen.style.cssText = 'position:absolute;inset:0';
      seen.append(...art.childNodes);
      seen.firstElementChild!.setAttribute('width', '100%');
      seen.firstElementChild!.setAttribute('height', '100%');
      art.append(seen);
      track(seen, [[650 + row * 120, { o: 0 }], [1000 + row * 120, { o: 1 }]]);
      track(art, roll);
      // The stagehand, who was never here.
      const size = Math.min(wide * 0.62, high * 0.7);
      const hand = b.prop(side > 0 ? sideSvg(2) : sideSvg(2).replace('<svg ', '<svg style="transform:scaleX(-1)" '), x - side * (wide * 0.5 + size * 0.3), y + high * 0.5 - size * 0.3, size, size * 0.6);
      hand.style.zIndex = '4';
      track(hand, [[goes - 420, { y: size * 0.2, o: 0 }, OUT], [goes - 150, { y: 0, o: 1 }], ...roll.map(([at, pose, easing], step): Key => [at, { ...pose, y: step % 2 ? -4 : 0, r: step % 2 ? 3 : -3 }, easing])]);
      b.say('rumble', goes + 100);
    }
    b.say('shutter', 550);
    b.say('hum', 900);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('linear-gradient(#2c2444, #5c3f6b)');
    const floor = p.floor - h * 0.24;
    const stage = Math.min(w, h * 1.7);
    p.prop('', mid, w, h * 0.24).style.background = 'repeating-linear-gradient(90deg, #00000026 0 2px, transparent 2px 54px), linear-gradient(#c48a50, #8a5a30)';
    p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M44 0 H56 L90 96 C74 102 26 102 10 96 Z" fill="#fff3c0" opacity="0.24"/></svg>', mid, stage * 0.62, h * 0.86, floor + h * 0.07);
    const size = Math.min(h * 0.36, w * 0.4);
    // What it wears, one after another: a ruff, an eyepatch, a sheet, a crown.
    const ROLES = [
      '<path d="M10 31 q3 6 6 1 q3 6 6 1 q3 6 6 1 q3 6 6 1 q3 5 6 -2 L38 27 H12 Z" fill="#ffffff" stroke="#5c5668" stroke-width="1.4" stroke-linejoin="round"/><path d="M11 12 C4 6 14 -4 28 -2 C42 -3 46 6 39 12 C30 7 20 7 11 12 Z" fill="#7a2c50" stroke="#3a1024" stroke-width="1.6"/><path d="M36 2 C44 -8 52 -6 54 -12 C54 0 46 6 38 6 Z" fill="#ffd45c" stroke="#8a6414" stroke-width="1.4"/>',
      '<path d="M12 9 L40 20" stroke="#17120f" stroke-width="2"/><ellipse cx="29.6" cy="19.4" rx="5" ry="4.6" fill="#17120f"/><path d="M4 10 C10 -10 40 -10 46 10 C34 2 16 2 4 10 Z" fill="#2c2a36" stroke="#0c0b10" stroke-width="1.6" stroke-linejoin="round"/><path d="M21 -1 h8 M25 -5 a3 3 0 1 0 0.1 0" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M13 33 H37 L39 46 H11 Z" fill="#e0405c" stroke="#6b1428" stroke-width="1.4"/><path d="M12 38 H38 M11 42.5 H39" stroke="#ffffff" stroke-width="2.4"/>',
      '<path d="M5 63 C6 40 8 28 11 20 C9 10 12 4 15 -2 L22 4 H28 L35 -2 C38 4 41 10 39 20 C42 28 44 40 45 63 L38 58 L32 63 L25 58 L18 63 L12 58 Z" fill="#fbfaf6" stroke="#8a8694" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="20" cy="19" rx="3.4" ry="4.4" fill="#2c2a36"/><ellipse cx="30.5" cy="19" rx="3.4" ry="4.4" fill="#2c2a36"/>',
      '<path d="M12 10 L9 -7 L18 1 L25 -11 L32 1 L41 -7 L38 10 Z" fill="#ffd045" stroke="#8a6414" stroke-width="1.8" stroke-linejoin="round"/><g fill="#e0405c"><circle cx="25" cy="4.6" r="2"/><circle cx="16" cy="6" r="1.5"/><circle cx="34" cy="6" r="1.5"/></g><path d="M12 32 C6 42 4 52 3 63 H15 C14 50 15 40 19 34 Z M38 32 C44 42 46 52 47 63 H35 C36 50 35 40 31 34 Z" fill="#a82c4a" stroke="#4a1020" stroke-width="1.6"/><path d="M12 32 C18 37 32 37 38 32 L36 38 C30 41 20 41 14 38 Z" fill="#ffffff" stroke="#8a8694" stroke-width="1.2"/><path d="M18 36 v1.6 M25 38 v1.6 M32 36 v1.6" stroke="#17120f" stroke-width="1.8"/>',
    ];
    const first = 900;
    const each = 1950;
    // What goes under the stage is not seen: they are all in a box that ends at the trap.
    const shaft = p.prop('', mid, size * 2, h * 0.9, floor + h * 0.05);
    shaft.style.cssText += ';overflow:hidden';
    const hole = p.prop('', mid, size * 1.24, h * 0.055, floor + h * 0.075);
    hole.style.cssText += ';border-radius:50%;background:#1c1018;box-shadow:0 0 0 3px #5c3a1c';
    p.scene.insertBefore(hole, shaft);
    const lid = p.prop('', mid, size * 1.26, h * 0.06, floor + h * 0.077);
    lid.style.cssText += ';border-radius:50%;background:linear-gradient(#d09a5c, #a87038);box-shadow:0 0 0 3px #5c3a1c;transform-origin:0 50%';
    p.scene.insertBefore(lid, shaft);
    const lids: Key[] = [[first - 300, { sx: 1 }, OUT], [first - 200, { sx: 0 }]];
    for (const [index, wear] of ROLES.entries()) {
      const player = document.createElement('div');
      player.style.cssText = `position:absolute;left:50%;bottom:0;width:${(size * 0.78).toFixed(0)}px;height:${size.toFixed(0)}px;margin-left:${(-size * 0.39).toFixed(0)}px;transform-origin:50% 100%`;
      player.innerHTML = catSitSvg(MOWZER, index === 1 ? 'calm' : 'happy').replace(/<\/svg>$/, `${wear}</svg>`).replace('<svg ', '<svg width="100%" height="100%" style="overflow:visible" ');
      shaft.append(player);
      const at = first + index * each;
      const last = index === ROLES.length - 1;
      const down = size * 1.4;
      const keys: Key[] = [[at - 100, { y: down }, OUT], [at + 250, { y: -size * 0.16 }, IN], [at + 370, { y: 0 }, OUT], [at + 440, { sy: 0.9 }], [at + 530, { sy: 1 }], [at + 800, { r: 0 }, SOFT]];
      // The bow. And before anybody can clap:
      if (!last) keys.push([at + 1080, { sy: 0.74, r: 5 }, SOFT], [at + 1330, { sy: 1, r: 0 }], [at + 1500, {}, IN], [at + 1720, { y: down }]);
      else keys.push([at + 1050, { sy: 0.8 }, SOFT], [at + 1300, { sy: 1 }], [at + 1600, {}, SOFT], [at + 1850, { sy: 0.74 }, SOFT], [at + 2150, { sy: 1 }]);
      track(player, keys);
      lids.push([at + 300, {}, SOFT], [at + 370, { sx: 1 }]);
      if (!last) lids.push([at + 1420, {}, OUT], [at + 1500, { sx: 0 }]);
      p.say('clank', at - 150);
      p.say('thud', at + 370);
    }
    // Once a trap is open it stays open for the next one up.
    track(lid, lids);
    // The curtain above, the stalls below.
    const folds = Math.max(6, Math.round(w / 70));
    p.prop(`<svg viewBox="0 0 ${folds * 20} 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H${folds * 20} V24 ${range(folds, (index) => `Q${(folds - index) * 20 - 10} 44 ${(folds - index - 1) * 20} 24`).join(' ')} Z" fill="#b0243f" stroke="#5c0c1c" stroke-width="1.6"/></svg>`, mid, w * 1.02, h * 0.13, p.floor - h * 0.87);
    const seats = Math.max(5, Math.round(w / (h * 0.17)));
    const claps = first + ROLES.length * each - 700;
    for (const index of range(seats, (one) => one)) {
      const back = p.prop(svg('0 0 60 60', `<path d="M10 24 L8 2 L24 14 H36 L52 2 L50 24 C56 36 54 60 54 60 H6 C6 60 4 36 10 24 Z" fill="${['#3c3a40', '#4a4038', '#1c1a1e', '#5c3a24', '#26242a', '#5c4c40', '#4a4038'][index % 7]}" stroke="#120e16" stroke-width="2.4" stroke-linejoin="round"/>`), ((index + 0.5) / seats) * w, h * 0.13, h * 0.13, p.floor + h * 0.035);
      track(back, [[claps + (index % 3) * 60, { y: 0 }, OUT], ...range(8, (one): Key => [claps + 140 + (index % 3) * 60 + one * 170, { y: one % 2 ? 0 : -h * 0.03 }, SOFT])]);
    }
    for (const index of range(6, (one) => one)) {
      const rose = p.prop(svg('0 0 30 60', '<path d="M15 58 V22 M15 42 L23 36" fill="none" stroke="#3f8a3c" stroke-width="3" stroke-linecap="round"/><path d="M4 14 C2 4 10 0 15 3 C20 0 28 4 26 14 C24 24 6 24 4 14 Z" fill="#f0405c" stroke="#7a1028" stroke-width="2"/><path d="M10 10 q5 -5 10 0 q-2 6 -7 4" fill="none" stroke="#7a1028" stroke-width="1.8"/>'), w * (0.14 + index * 0.144), h * 0.04, h * 0.08, p.floor);
      rose.style.transformOrigin = '50% 50%';
      const at = claps + 250 + index * 130;
      const goal = (mid - w * (0.14 + index * 0.144)) * 0.66;
      track(rose, [[at, { y: h * 0.1, r: 0 }, OUT], [at + 350, { x: goal * 0.6, y: -h * 0.52, r: 200 }, IN], [at + 750, { x: goal, y: -h * (0.15 + (index % 3) * 0.02), r: 440 + index * 15 }]]);
    }
    p.voice('meow4', first + 900, 0.9);
    p.voice('meow2', first + each + 900, 0.75);
    p.voice('meow3', first + each * 2 + 800, 1.1);
    p.say('trumpet', first + each * 3 + 450);
    p.say('drum-slap', claps, claps + 200, claps + 400, claps + 600, claps + 800);
  }],
  show: { shapes: ['flower', 'star', 'petal'], colors: ['#f0405c', '#ffd045', '#ffffff', '#b0243f'] },
};
export default day;
