/** Pluto Day: the tiles circle and leave, and one small round one is not told; a telescope finds a faint dot, and it has a heart. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

/**
 * Pluto in its real colors, measured in NASA's true-color picture from New Horizons (owner, 2026-12-31): cream and peach in the north,
 * gray beige, the dark brown Belton Regio at the lower left, and the pale heart, which leans.
 */
const PLUTO = svg('0 0 200 200', '<circle cx="100" cy="100" r="96" fill="#bbb2a4"/>'
  + '<path d="M5.5 83.3 A96 96 0 0 1 183.1 52 C170 66 150 58 132 60 C112 60 100 66 84 78 C62 92 30 84 5.5 83.3 Z" fill="#ede3d2"/>'
  + '<path d="M66 13 C84 4 112 6 126 14 C122 24 108 20 104 34 C102 46 92 48 88 36 C84 26 70 26 66 13 Z M120 44 C132 42 146 50 148 60 C138 62 126 56 120 44 Z" fill="#ecd3a9"/>'
  + '<path d="M4.3 106 C18 92 36 102 52 92 C66 86 80 92 82 106 C84 120 90 128 98 140 L60 146 L8 126 Z" fill="#8f8577"/><path d="M34 104 C44 98 54 104 58 112 C48 118 38 114 34 104 Z" fill="#bbb2a4"/>'
  + '<path d="M6.5 121.6 C20 116 28 128 42 126 C58 122 72 126 80 133 C90 140 96 150 110 166 C98 174 84 170 74 176 C68 180 62 180 55 184.8 A96 96 0 0 1 6.5 121.6 Z" fill="#3e2f20"/>'
  + '<path d="M155 152 C162 144 174 142 180 146 C176 158 168 166 160 168 C154 164 152 158 155 152 Z" fill="#5d5348"/>'
  + '<g fill="none" stroke="#7f776c" stroke-width="2.4"><circle cx="38" cy="66" r="6"/><circle cx="60" cy="58" r="4"/><circle cx="168" cy="72" r="6"/><circle cx="150" cy="34" r="4.5"/></g><g fill="none" stroke="#a08c74" stroke-width="2.4"><circle cx="70" cy="140" r="4.5"/><path d="M20 146 L34 138 L40 140 L54 131 M34 138 L36 131"/></g>'
  + '<path class="heart" d="M138 176 C112 158 85 126 85 99 C86 75 108 62 124 69 C136 74 142 84 143 93 C151 82 169 79 178 93 C186 112 168 144 138 176 Z" fill="#f4ebdc" stroke="#d6cab9" stroke-width="2.4"/>'
  + '<path d="M190.2 67.2 A96 96 0 0 1 52 183.1 C122 190 186 146 190.2 67.2 Z" fill="#201b16" opacity="0.38"/>'
  + '<circle cx="100" cy="100" r="95" fill="none" stroke="#5d5348" stroke-width="3"/>');

const day: DayScene = {
  reload: [5500, (b) => {
    const far = Math.max(...b.tiles.map((tile) => Math.hypot(tile.dx, tile.dy))) || 1;
    // The last in the last row is Pluto.
    const little = b.tiles.at(-1)!;
    const wide = Math.min(b.view.width * 0.48, b.box.width * 0.62);
    const go = 3000;
    for (const tile of b.tiles) {
      if (tile === little) continue;
      const away = Math.hypot(tile.dx, tile.dy) / far;
      const lane = 0.25 + Math.round(away * 5) / 5 * 0.7;
      const start = Math.atan2(tile.dy, tile.dx);
      const speed = 5.6 / (0.5 + lane);
      const round = (at: number) => {
        const angle = start + ((at - 500) / 1000) * speed;
        return { x: b.mid.x - tile.x + Math.cos(angle) * wide * lane, y: b.mid.y - tile.y + Math.sin(angle) * wide * lane * 0.62, s: 0.42 + Math.sin(angle) * 0.1 };
      };
      const keys: Key[] = [[350, {}, SOFT]];
      for (let at = 1000; at <= go; at += 90) keys.push([at, { ...round(at), r: at * 0.12 }]);
      const last = round(go);
      const leaves = go + 100 + lane * 350;
      keys.push([leaves, {}, IN], [leaves + 700, { x: last.x + b.view.width * 1.1, y: last.y - b.view.height * 0.5, s: 0.2, r: go * 0.12 + 300 }]);
      track(tile.el, keys);
    }
    const ball = cover(little, 'inset:4%', PLUTO);
    track(ball, [[300, { o: 0 }], [600, { o: 1 }]]);
    for (const cell of little.el.querySelectorAll('.is-in-block')) track(cell, [[400, { o: 1 }], [600, { o: 0 }]]);
    const spot = { x: b.mid.x + wide * 0.82 - little.x, y: b.mid.y + wide * 0.74 - little.y };
    // It tries to join, is bumped out of the lane, looks after them, and goes its own slow way round.
    const sun = { x: b.mid.x - little.x, y: b.mid.y - little.y };
    track(little.el, [[600, {}, SOFT], [1200, { ...spot, s: 0.8 }], [1700, {}, SOFT], [2050, { x: spot.x - b.size * 0.9, y: spot.y - b.size * 0.7 }, OUT], [2200, { x: spot.x + b.size * 0.3, y: spot.y + b.size * 0.3, r: 200 }], [go, {}, OUT], [go + 160, { y: spot.y - b.size * 0.5 }], [go + 320, { y: spot.y + b.size * 0.3 }, OUT], [go + 480, { y: spot.y - b.size * 0.4 }], [go + 640, { y: spot.y + b.size * 0.3 }], ...range(7, (step): Key => { const angle = 0.8 + step * 0.36; return [go + 1000 + step * 190, { x: sun.x + Math.cos(angle) * wide * 0.84, y: sun.y + Math.sin(angle) * wide * 0.86, r: 200 + step * 30 }]; }), [5400, { s: 0.3, o: 0 }]]);
    b.say('whoosh', 700, go + 150, go + 400);
    b.say('hum', 1100);
    b.say('hop', go + 60, go + 380);
    b.voice('kitten2', go + 750);
  }],
  win: [8800, (p) => {
    p.sky('linear-gradient(#0a0e22, #1c2450 75%, #33386b)');
    const [w, h] = [p.width, p.room];
    range(Math.round(w / 16), (index) => {
      const star = p.prop('', p.random() * w, 2 + (index % 3), 2 + (index % 3), p.floor - h * (0.14 + p.random() * 0.9));
      star.style.cssText += ';border-radius:50%;background:#cfd9ff';
    });
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V30 C120 0 280 2 400 26 V60 Z" fill="#11152e"/></svg>', w / 2, w, h * 0.16);
    const broad = w > h * 1.3;
    const high = Math.min(h * 0.38, w * 0.36);
    const cx = broad ? w * 0.27 : w * 0.24;
    const foot = p.floor - h * 0.06;
    const coat = catCoat(6);
    const tube = '<g stroke="#2b1c10" stroke-width="2" stroke-linejoin="round"><path d="M52 34 L44 63 M56 33 L56 63 M60 32 L70 62" fill="none" stroke="#8a6240" stroke-width="3.4" stroke-linecap="round"/><path d="M36 30 L58 19 L62 27 L40 37 Z" fill="#c98f42"/><path d="M57 17 L84 3 L90 14 L62 29 Z" fill="#e0b04a"/><path d="M82 1 L88 -2 L95 12 L89 15 Z" fill="#c98f42"/></g>';
    const cat = p.prop(catSitSvg(6, 'calm', 'up', { front: 'left' }).replace(/<\/svg>$/, `${tube}${catHold(coat, '', [[1, [45, 36]]])}</svg>`), cx, high * (50 / 64), high, foot);
    // What it sees, in the round.
    const ring = Math.min(broad ? h * 0.8 : w * 0.72, h * 0.62);
    const [vx, vy] = [broad ? w * 0.66 : w * 0.56, p.floor - h * (broad ? 0.52 : 0.64)];
    const eye = { x: cx + high * 0.98, y: foot - high * 0.94 };
    const view = p.prop('', vx, ring, ring, vy + ring / 2);
    view.style.cssText += ';transform-origin:50% 50%;border-radius:50%;overflow:hidden;background:radial-gradient(circle, #141a3c, #05070f);box-shadow:0 0 0 6px #c98f42, 0 0 40px 6px #7a9cff40';
    track(view, [[900, { x: eye.x - vx, y: eye.y - vy, s: 0 }, OUT], [1500, { x: 0, y: 0, s: 1 }]]);
    const sky = document.createElement('div');
    sky.style.cssText = 'position:absolute;inset:-30%';
    sky.innerHTML = range(46, (index) => `<i style="position:absolute;left:${(index * 37) % 100}%;top:${(index * 61) % 100}%;width:${2 + (index % 3)}px;height:${2 + (index % 3)}px;border-radius:50%;background:#dfe6ff"></i>`).join('');
    view.append(sky);
    // It looks here and there, until something is not a star.
    track(sky, [[1500, { x: 0 }, SOFT], [2100, { x: ring * 0.14, y: ring * 0.08 }, SOFT], [2700, { x: -ring * 0.1, y: ring * 0.12 }, SOFT], [3300, { x: 0, y: 0 }], [3600, { s: 1 }, SOFT], [4600, { s: 1.5 }, SOFT], [5800, { s: 2.4, o: 0.5 }]]);
    const world = document.createElement('div');
    world.style.cssText = 'position:absolute;inset:10%';
    world.innerHTML = PLUTO;
    view.append(world);
    track(world, [[1500, { x: ring * 0.02, y: -ring * 0.04, s: 0.012 }, SOFT], [2100, { x: ring * 0.16, y: ring * 0.04 }, SOFT], [2700, { x: -ring * 0.08, y: ring * 0.08 }, SOFT], [3300, { x: ring * 0.02, y: -ring * 0.04 }], [3600, {}, IN], [4200, { s: 0.08 }, SOFT], [5000, { x: 0, y: 0, s: 0.4, r: -14 }, SOFT], [5900, { s: 1, r: 0 }, SOFT], [6500, { s: 1.04 }, SOFT], [7000, { s: 1 }]]);
    const heart = world.querySelector<SVGElement>('.heart')!;
    heart.style.transformOrigin = '134px 118px';
    track(heart, [[6000, { s: 1 }, OUT], ...range(6, (beat): Key => [6150 + beat * 330, { s: beat % 2 ? 1 : 1.12 }, SOFT])]);
    track(cat, [[200, { y: high * 1.3 }, OUT], [700, { y: 0 }], [3500, {}, OUT], [3620, { y: -high * 0.06 }], [3760, { y: 0 }], [6100, {}, SOFT], ...range(6, (beat): Key => [6300 + beat * 260, { y: beat % 2 ? -high * 0.05 : 0 }, SOFT])]);
    p.say('clank', 800);
    p.say('servo', 1600, 2200, 2800);
    p.say('beam', 3500, 5000);
    p.voice('chitter', 3650);
    p.say('hum', 4300);
    p.voice('purr', 6100);
  }],
  show: { shapes: ['heart', 'star', 'spark'], colors: ['#ede3d2', '#bbb2a4', '#7a9cff', '#ffffff'] },
};
export default day;
