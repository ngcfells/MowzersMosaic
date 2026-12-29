/** Fishing Cat Day: a paw taps the water, and at each tap some of the tiles bite; the moon that is scooped out of the river is a fish. */
import { IN, OUT, SOFT, range, reach, svg, sway, track, wildFace, type DayScene, type Key, type WildCoat } from '../season-kit-daily';
import { tailRoot } from '../../ui/tabby-marks';

const COAT: WildCoat = { fur: '#a79a80', line: '#3b3224', mark: '#2a2218', pale: '#f3ead6' };
const LINE = `stroke="${COAT.line}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
const RING = svg('0 0 100 60', '<ellipse cx="50" cy="30" rx="48" ry="28" fill="none" stroke="#e8f8ff" stroke-width="3"/><ellipse cx="50" cy="30" rx="32" ry="18" fill="none" stroke="#e8f8ff" stroke-width="2.4" opacity="0.7"/>');
const FISH = (body: string, dark: string): string => `<path d="M8 30 C22 6 58 4 74 26 L94 10 C90 24 90 36 94 50 L74 34 C58 56 22 54 8 30 Z" fill="${body}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="26" r="3.6" fill="${dark}"/><path d="M38 18 C43 26 43 34 38 42 M50 17 q6 5 0 10 M50 31 q6 5 0 10 M62 22 q5 5 0 12" fill="none" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/>`;
/** The cat along the branch, 170 x 90; its arm hangs down apart from it. */
const LYING = `<path d="M150 40 C176 44 178 70 160 78" fill="none" stroke="${COAT.line}" stroke-width="13" stroke-linecap="round"/><path d="M150 40 C176 44 178 70 160 78" fill="none" stroke="${COAT.fur}" stroke-width="8" stroke-linecap="round"/><path d="M165 48 l8 -4 M169 60 l9 1 M164 72 l6 6" stroke="${COAT.mark}" stroke-width="3.4"/><path d="M30 60 C34 28 80 16 118 22 C148 26 160 44 154 62 C130 72 60 72 30 60 Z" fill="${COAT.fur}" ${LINE}/>${tailRoot('M143 40 L150 40 C176 44 178 70 160 78', 8, COAT.fur, 21)}${range(16, (index) => `<ellipse cx="${66 + ((index * 29) % 78)}" cy="${32 + ((index * 17) % 28)}" rx="4.6" ry="2.4" fill="${COAT.mark}"/>`).join('')}<path d="M116 62 C112 46 130 40 142 48 C152 56 148 68 136 70 C126 71 118 70 116 62 Z" fill="${COAT.fur}" ${LINE}/><g transform="translate(0 8)">${wildFace(COAT)}</g>`;

const day: DayScene = {
  reload: [5000, (b) => {
    const river = b.prop('', b.mid.x, b.mid.y, b.box.width, b.box.height, true);
    river.style.background = 'linear-gradient(#5fa8b8, #2f6f86)';
    track(river, [[300, { o: 0 }], [900, { o: 1 }], [4300, {}], [4850, { o: 0 }]]);
    const spots = [[0.3, 0.3], [0.72, 0.5], [0.28, 0.68], [0.7, 0.18], [0.62, 0.84], [0.2, 0.06]].map(([x, y], index) => ({ x: b.box.left + x! * b.box.width, y: b.box.top + y! * b.box.height, at: 1000 + index * 520 }));
    for (const tile of b.tiles) {
      const spot = spots.reduce((best, one) => (Math.hypot(one.x - tile.x, one.y - tile.y) < Math.hypot(best.x - tile.x, best.y - tile.y) ? one : best));
      const far = Math.hypot(spot.x - tile.x, spot.y - tile.y);
      const keys: Key[] = [];
      // Every ring that goes by lifts it a little; at its own it is taken from below.
      for (const one of spots) {
        if (one.at >= spot.at) break;
        const wave = one.at + Math.hypot(one.x - tile.x, one.y - tile.y) * 1.1;
        if (wave < spot.at - 260 && wave > (keys.at(-1)?.[0] ?? 0)) keys.push([wave, { y: 0 }, SOFT], [wave + 110, { y: -b.size * 0.16 }, SOFT], [wave + 230, { y: 0 }]);
      }
      const bite = spot.at + 120 + far * 1.6;
      keys.push([bite, { y: 0 }, OUT], [bite + 90, { y: b.size * 0.2, s: 0.9 }], [bite + 180, { y: 0, s: 1 }, IN], [bite + 480, { x: (spot.x - tile.x) * 0.3, y: b.size * 0.8, s: 0, r: 60 }]);
      track(tile.el, keys);
    }
    const wide = Math.min(b.box.width * 0.24, 80);
    const arm = b.prop(reach(COAT.fur, COAT.line, 900), b.mid.x, b.mid.y, wide, wide * 22.5);
    arm.style.rotate = '180deg';
    arm.style.transformOrigin = '50% 0';
    // It is turned upside down, so that it comes from above: its moves are the other way round too.
    const at = (spot: { x: number; y: number }, up: number) => ({ x: -(spot.x - b.mid.x), y: -(spot.y - b.mid.y + wide * 11.25 - up) });
    track(arm, [[300, at(spots[0]!, b.view.height)], ...spots.flatMap((spot): Key[] => [[spot.at - 170, at(spot, wide * 0.8), IN], [spot.at, at(spot, 0), OUT], [spot.at + 170, at(spot, wide * 0.8), SOFT]]), [4300, at(spots.at(-1)!, b.view.height)]]);
    for (const spot of spots) {
      const ring = b.prop(RING, spot.x, spot.y, b.box.width * 0.8, b.box.width * 0.48);
      track(ring, [[spot.at, { s: 0, o: 1 }, OUT], [spot.at + 900, { s: 1.2, o: 0 }]]);
      b.say('splash', spot.at);
    }
    b.say('bubble', 1500, 2500, 3600);
  }],
  win: [8200, (p) => {
    p.sky('linear-gradient(#141d38, #2c4060 60%)');
    const water = p.room * 0.42;
    const line = p.floor - water;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(Math.round(p.width / 14), (index, count = Math.round(p.width / 14)) => { const x = (index / count) * 400; return `<path d="M${x} 100 q${(index % 3) - 1} ${-40 - ((index * 13) % 40)} ${((index * 7) % 9) - 4} ${-50 - ((index * 13) % 46)} q2 50 4 ${50 + ((index * 13) % 46)} Z" fill="${index % 2 ? '#1c3040' : '#243c48'}"/>`; }).join('')}</svg>`, p.width / 2, p.width, p.room * 0.34, line + 4);
    p.prop('', p.width / 2, p.width, water + 2).style.background = 'linear-gradient(#3a6078, #16283c)';
    const size = Math.min(p.width * 0.26, p.room * 0.3);
    const x = p.width * 0.5;
    const moon = p.prop('', p.width * 0.8, size * 0.7, size * 0.7, p.floor - p.room * 0.72);
    moon.style.cssText += ';border-radius:50%;background:radial-gradient(circle at 40% 40%, #fffbe2, #f3e2a0);box-shadow:0 0 34px 8px #fff3b055';
    const wide = Math.min(p.width * 0.78, p.room * 1.2);
    const branch = line - p.room * 0.1;
    p.prop(svg('0 0 200 60', '<path d="M0 14 C50 20 90 28 140 26 C160 26 176 20 190 10 M120 27 C140 34 152 44 160 56" fill="none" stroke="#3a281a" stroke-width="13" stroke-linecap="round"/><path d="M0 12 C50 18 90 26 140 24" fill="none" stroke="#5c4229" stroke-width="5"/><g fill="#3f6b4c"><path d="M188 10 q14 -12 22 -2 q-10 10 -22 2 Z M160 54 q14 0 16 12 q-14 0 -16 -12 Z M176 18 q4 14 -6 18 q-6 -10 6 -18 Z"/></g>'), wide * 0.5, wide, wide * 0.3, branch + wide * 0.2);
    const long = wide * 0.62;
    const catX = x + long * 0.24;
    const scoop = 3200;
    const cat = p.prop(svg('0 0 170 90', LYING), catX, long, long * (90 / 170), branch + long * 0.05);
    track(cat, [[600, { r: 0 }], [1400, {}, SOFT], [1700, { r: -2 }], [scoop - 400, {}, IN], [scoop, { r: -7, y: long * 0.03 }, OUT], [scoop + 450, { r: 2, y: 0 }], [scoop + 900, { r: 0 }]]);
    sway(cat, 400, 1200, 0.6, 1200);
    // The moon in the water shakes a little, and it is watched for a while.
    const [dropX, dropY] = [catX - long * 0.25, line + water * 0.45];
    const glint = p.prop('', dropX, size, size * 0.5, dropY + size * 0.25);
    glint.style.cssText += ';border-radius:50%;transform-origin:50% 50%;background:radial-gradient(#fff6c8, #f0dc90 65%, #f0dc9000)';
    track(glint, [...range(8, (beat): Key => [beat * 400, { sx: beat % 2 ? 1.08 : 0.94, x: beat % 2 ? 4 : -4 }, SOFT]), [scoop, { sx: 1.2 }], [scoop + 90, { s: 0, o: 0 }]]);
    // Its arm comes out from under it, over the branch.
    const [armWide, armTop] = [long * 0.13, branch - long * 0.2];
    const armLong = dropY + size * 0.15 - armTop;
    const arm = p.prop('', dropX + long * 0.02, armWide, armLong, armTop + armLong);
    arm.style.cssText += ';overflow:hidden;transform-origin:50% 0';
    arm.innerHTML = `<div style="position:absolute;inset:0;rotate:180deg">${reach(COAT.fur, COAT.line, Math.round((armLong / armWide) * 40))}</div>`;
    cat.before(arm);
    const inside = arm.firstElementChild!;
    const rest = armLong - long * 0.26;
    track(inside, [[scoop - 700, { y: rest }, SOFT], [scoop - 350, { y: rest * 0.9 }, IN], [scoop, { y: 0 }, OUT], [scoop + 380, { y: rest * 0.8 }], [scoop + 1000, { y: rest }]]);
    track(arm, [[scoop, { r: 0 }, OUT], [scoop + 300, { r: 14 }, SOFT], [scoop + 1000, { r: 0 }]]);
    range(3, (index) => {
      const ring = p.prop(RING, dropX, size * 2.6, size * 1.1, dropY + size * 0.55);
      ring.style.transformOrigin = '50% 50%';
      track(ring, [[scoop + index * 240, { s: 0.1, o: 1 }, OUT], [scoop + 1700 + index * 240, { s: 1.2, o: 0 }]]);
    });
    range(12, (index) => {
      const drop = p.prop('', dropX, 7, 9, dropY);
      drop.style.cssText += ';border-radius:50%;background:#cdeefa';
      track(drop, [[scoop, { o: 0 }], [scoop + 10, { o: 1 }, OUT], [scoop + 350, { x: (index - 5.5) * size * 0.16, y: -size * (0.7 + (index % 3) * 0.4) }, IN], [scoop + 800, { x: (index - 5.5) * size * 0.26, y: 0 }], [scoop + 810, { o: 0 }]]);
    });
    // It was round, it was bright, and it has fins.
    const big = size * 1.5;
    const fish = p.prop(svg('0 0 100 60', FISH('#fff0b0', '#a07a24')), dropX, big, big * 0.6, dropY);
    fish.style.transformOrigin = '50% 50%';
    fish.style.filter = 'drop-shadow(0 0 14px #ffeea0)';
    const broad = p.width > p.room * 1.3;
    const [midX, midY] = [p.width * (broad ? 0.22 : 0.42) - dropX, p.floor - p.room * (broad ? 0.64 : 0.8) - dropY];
    track(fish, [[scoop + 20, { s: 0.2, o: 0 }], [scoop + 40, { o: 1 }, OUT], [scoop + 650, { s: 1, x: midX, y: midY, r: -200 }, SOFT], [scoop + 1100, { r: -360 }, SOFT], ...range(6, (beat): Key => [scoop + 1500 + beat * 420, { y: midY + (beat % 2 ? 8 : -8), r: -360 + (beat % 2 ? 7 : -7) }, SOFT])]);
    p.say('splash', scoop);
    p.say('oar', 900, 2000);
    p.say('beam', scoop + 500);
    p.voice('trill2', scoop + 1400);
  }],
  show: { shapes: ['fish', 'drop', 'star'], colors: ['#fff0b0', '#5fa8b8', '#a79a80', '#ffffff'] },
};
export default day;
