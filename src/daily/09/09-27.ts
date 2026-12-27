/** World Tourism Day: stickers of far places are slapped on, and the tiles go round on the luggage belt; postcards fly in, and in each the same cat waves, ever more sunburnt. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#33303c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const edge = `stroke="${L}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"`;
/** Far places, each as a sticker 100 wide. No names; everyone has been to one of them, or says so. */
const STICKERS = [
  `<circle cx="50" cy="50" r="46" fill="#fff" ${edge}/><circle cx="50" cy="50" r="38" fill="#8cd4f0" ${edge}/><path d="M16 66 L42 32 L58 54 L66 44 L84 66 C78 80 66 88 50 88 C34 88 22 80 16 66 Z" fill="#6c7ca4" ${edge}/><path d="M42 32 L33 44 L41 42 L47 47 L51 44 Z" fill="#fff"/>`,
  `<path d="M6 14 H94 V86 H6 Z" fill="#fff" ${edge}/><path d="M13 21 H87 V79 H13 Z" fill="#ffd87c" ${edge}/><path d="M22 79 L52 34 L82 79 Z" fill="#dc9c4c" ${edge}/><path d="M52 34 L60 79 H82 Z" fill="#b87834"/><circle cx="26" cy="35" r="7" fill="#f0744c"/>`,
  `<path d="M50 4 L94 30 V70 L50 96 L6 70 V30 Z" fill="#fff" ${edge}/><path d="M50 13 L86 34 V66 L50 87 L14 66 V34 Z" fill="#5cc4b4" ${edge}/><path d="M44 80 C50 62 46 50 52 40" fill="none" stroke="#8c5c3c" stroke-width="6" stroke-linecap="round"/><path d="M52 40 C40 28 28 32 24 42 C36 40 44 42 52 40 C52 26 62 22 74 28 C64 32 58 36 52 40 C64 38 74 44 74 54 C64 48 58 44 52 40 Z" fill="#3c9c54" ${edge}/>`,
  `<ellipse cx="50" cy="50" rx="47" ry="34" fill="#fff" ${edge}/><ellipse cx="50" cy="50" rx="40" ry="27" fill="#e8545c" ${edge}/><path d="M22 62 C40 68 60 68 78 62 M28 60 V44 M72 60 V44 M22 46 H78 M28 44 C36 54 44 54 50 44 C56 54 64 54 72 44" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  `<path d="M8 8 H92 V92 H8 Z" fill="#fff" ${edge}/><path d="M15 15 H85 V85 H15 Z" fill="#2c3c74" ${edge}/><path d="M15 85 V72 H28 V48 H40 V66 H50 V38 H62 V60 H72 V52 H85 V85 Z" fill="#8c9cd4" ${edge}/><circle cx="70" cy="28" r="7" fill="#fff4b4"/>`,
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const [cases, slaps, runs, ends] = [80, 600, 2300, 5000];
    const leathers = ['#a8683c', '#c4543c', '#4c7c94', '#6c9454', '#8c5c84', '#d49c3c'];
    for (const tile of b.tiles) {
      const own = b.random();
      const at = cases + own * 400;
      const bag = cover(tile, 'inset:0;background:none', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:-4%;width:108%;height:108%"><path d="M14 10 V5 H26 V10" fill="none" stroke="${L}" stroke-width="3"/><path d="M4 11 C4 9 6 9 7 9 H33 C35 9 36 10 36 12 V33 C36 35 35 36 33 36 H7 C5 36 4 35 4 33 Z" fill="${leathers[Math.floor(own * 600) % 6]!}" stroke="${L}" stroke-width="2"/><path d="M11 9 V36 M29 9 V36" stroke="${L}" stroke-width="2" opacity="0.450"/></svg>`);
      track(bag, [[at, { s: 0.400, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 220, { s: 1.080 }, SOFT], [at + 330, { s: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 90, duration: 120, fill: 'both' }));
      // Up to the band, round by the wall, down behind the curtain. Nobody's is ever first.
      const line = tile.row / b.rows;
      const go = runs + line * 1300 + own * 60;
      const bandY = top + height * 0.900 - tile.y;
      const ring = [{ x: tile.dx * 0.150 - tile.dx, y: bandY }, { x: right - tile.x + width * 0.040, y: bandY - height * 0.010 }, { x: right - tile.x + width * 0.050, y: top + height * 0.100 - tile.y }, { x: left - tile.x - width * 0.050, y: top + height * 0.100 - tile.y }, { x: left - tile.x - width * 0.050, y: bandY }];
      const spread = own * 0.400;
      track(tile.el, [[go, { x: 0, y: 0, r: 0, s: 1 }, IN], [go + 330 + spread * 200, { ...ring[0]!, r: own * 24 - 12 }], [go + 700, { ...ring[1]! }], [go + 1000, { ...ring[2]!, r: own * 24 - 100 }], [go + 1300, { ...ring[3]!, r: own * 24 - 190 }], [go + 1480, { ...ring[4]!, y: top + height * 0.350 - tile.y, s: 0.900 }], [go + 1500, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    // The band itself, round the place where the board was.
    const thick = Math.max(b.size * 1.700, width * 0.130);
    const belt = b.prop(`<svg viewBox="0 0 ${width + thick} ${height}" aria-hidden="true" style="overflow:visible"><rect x="${thick / 2}" y="${height * 0.100}" width="${width}" height="${height * 0.800}" rx="${thick * 0.700}" fill="none" stroke="${L}" stroke-width="${thick + 6}"/><rect x="${thick / 2}" y="${height * 0.100}" width="${width}" height="${height * 0.800}" rx="${thick * 0.700}" fill="none" stroke="#6c7080" stroke-width="${thick}"/><rect class="slats" x="${thick / 2}" y="${height * 0.100}" width="${width}" height="${height * 0.800}" rx="${thick * 0.700}" fill="none" stroke="#565a68" stroke-width="${thick}" stroke-dasharray="3 22"/></svg>`, b.mid.x, b.mid.y, width + thick, height, true);
    belt.style.zIndex = '2';
    track(belt, [[runs - 400, { o: 0 }], [runs, { o: 1 }], [ends, { o: 1 }], [ends + 450, { o: 0 }]]);
    belt.querySelector('.slats')!.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 25 * 40 }], { delay: runs - 400, duration: ends + 400 - runs, easing: 'linear', fill: 'both' });
    // The curtain, of rubber, through which one looks and sees a wall.
    const curtain = b.prop(`<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H98 V14 H2 Z" fill="#f0b43c" stroke="${L}" stroke-width="3"/>${range(6, (one) => `<path d="M${4 + one * 15.500} 14 H${18 + one * 15.500} V58 H${4 + one * 15.500} Z" fill="#3c3c48" stroke="${L}" stroke-width="2"/>`).join('')}</svg>`, left - width * 0.030, top + height * 0.350, thick * 1.700, thick * 1.150);
    curtain.style.zIndex = '6';
    track(curtain, [[runs - 400, { s: 0 }, OUT], [runs - 100, { s: 1 }], [ends, { s: 1 }, IN], [ends + 350, { s: 0 }]]);
    // On they go, over other people's.
    const size = Math.min(width * 0.360, height * 0.220);
    const spots = [[0.270, 0.200], [0.730, 0.340], [0.300, 0.520], [0.720, 0.660], [0.330, 0.830]] as const;
    for (const [one, [x, y]] of spots.entries()) {
      const at = slaps + one * 280;
      const sticker = b.prop(svg('0 0 100 100', STICKERS[one]!), left + x * width, top + y * height, size);
      sticker.style.zIndex = '7';
      const turn = [-12, 9, -6, 14, -9][one]!;
      const leaves = runs + y * 1300 - 150;
      track(sticker, [[at - 160, { s: 2.600, r: turn * 3, o: 0 }], [at - 100, { o: 1 }, IN], [at, { s: 0.940, r: turn }, OUT], [at + 110, { s: 1 }], [leaves, { y: 0, r: turn }, IN], [leaves + 420, { y: (0.900 - y) * height, s: 0.400, r: turn + 40 }], [leaves + 440, { o: 0 }]]);
      b.say('stamp', at);
    }
    b.say('rumble', runs, runs + 1100);
    b.say('rattle', runs + 500, runs + 1700);
    b.say('horn', runs - 300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#e4c49c, #c89c6c)');
    // A cork board in somebody's kitchen. Every few days there is something on the mat.
    p.prop('', mid, w * 0.980, h * 0.840, p.floor - h * 0.030).style.cssText += `;background:radial-gradient(circle at 30% 40%, #b8844c 0 2px, #0000 3px) 0 0/19px 17px, radial-gradient(circle at 70% 70%, #dcb07c 0 2px, #0000 3px) 0 0/23px 21px, #cc9c64;border:8px solid #8c5c34;border-radius:8px;box-sizing:border-box;box-shadow:0 0 0 3px ${L};z-index:1`;
    const red = ['#ffb48c', '#ff8c6c', '#f4644c', '#e43c34'];
    const places = [
      // Snow, a beach, a desert; and the last one is from the plane home.
      `<path d="M0 0 H150 V100 H0 Z" fill="#a4ccec"/><path d="M0 74 L40 22 L68 58 L98 14 L150 78 V100 H0 Z" fill="#7c94bc" ${S}/><path d="M40 22 L29 36 L38 34 L46 40 L51 36 Z M98 14 L84 34 L96 31 L106 38 L114 34 Z" fill="#fff"/><path d="M0 80 C50 68 100 72 150 80 V100 H0 Z" fill="#fff" ${S}/>`,
      `<path d="M0 0 H150 V100 H0 Z" fill="#8cdcf0"/><circle cx="24" cy="22" r="13" fill="#ffd84c" ${S}/><path d="M0 52 H150 V80 H0 Z" fill="#3ca4c4" ${S}/><path d="M0 74 C40 66 100 68 150 76 V100 H0 Z" fill="#f8e0a4" ${S}/><path d="M124 84 C128 62 122 46 126 32" fill="none" stroke="#8c5c3c" stroke-width="6" stroke-linecap="round"/><path d="M126 32 C112 18 98 24 94 36 C108 32 118 34 126 32 C126 18 136 12 150 18 C138 24 132 28 126 32 C138 30 148 38 150 48 C138 42 132 36 126 32 Z" fill="#3c9c54" ${S}/>`,
      `<path d="M0 0 H150 V100 H0 Z" fill="#ffc46c"/><circle cx="116" cy="26" r="18" fill="#ff8c3c" ${S}/><path d="M0 76 L34 28 L66 76 Z" fill="#d89444" ${S}/><path d="M0 72 C40 56 80 84 150 66 V100 H0 Z" fill="#e8b45c" ${S}/><path d="M128 78 V52 M128 66 H118 V56 M128 70 H138 V60" fill="none" stroke="#4c8c4c" stroke-width="7" stroke-linecap="round"/>`,
      `<path d="M0 0 H150 V100 H0 Z" fill="#e4e8f0"/><path d="M96 14 C96 4 140 4 140 14 V62 C140 74 96 74 96 62 Z" fill="#7cc4f4" ${S}/><path d="M104 48 C112 40 122 46 132 40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M0 84 H150 V100 H0 Z" fill="#4c6ca4" ${S}/><path d="M14 100 V40 C14 26 76 26 76 40 V100 Z" fill="#5c7cb4" ${S}/>`,
    ];
    const extras = [
      '<path d="M12 36 C20 42 30 42 38 36 L37 42 C30 47 20 47 13 42 Z" fill="#e8545c" stroke="#33303c" stroke-width="1.400" stroke-linejoin="round"/>',
      '<path d="M13 16 H23 V22 C21 25 15 25 13 22 Z M27 16 H37 V22 C35 25 29 25 27 22 Z M23 18 H27" fill="#33303c" stroke="#33303c" stroke-width="1.600" stroke-linejoin="round"/>',
      '<path d="M4 11 C14 6 36 6 46 11 C36 15 14 15 4 11 Z M14 10 C15 -2 35 -2 36 10" fill="#f4dc9c" stroke="#33303c" stroke-width="1.500" stroke-linejoin="round"/>',
      '<path d="M15 13 L23 18 M23 12 L15 19" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><path d="M10 42 h9 v6 h-9 Z" fill="#fff" stroke="#33303c" stroke-width="1.200"/>',
    ];
    const cw = Math.min(w * 0.440, h * 0.560);
    const ch = cw * 0.720;
    const gapX = phone ? w * 0.030 : h * 0.120;
    const spots = phone ? range(4, (one) => ({ x: mid + ((one % 2) - 0.500) * (cw + gapX), foot: p.floor - h * 0.130 - (1 - Math.floor(one / 2)) * (ch + h * 0.060) })) : range(4, (one) => ({ x: mid + (one - 1.500) * Math.min(w * 0.236, h * 0.520), foot: p.floor - h * (one % 2 ? 0.180 : 0.340) }));
    const wide = phone ? cw : Math.min(w * 0.225, h * 0.500);
    const tall = wide * 0.720;
    const seen: number[] = [500, 2300, 4100, 5900];
    for (const [one, at] of seen.entries()) {
      const skin = one === 0 ? catCoat(5).fur : ['', '#ffd0b8', '#ff9c84', '#f0584c'][one]!;
      const coat = { ...catCoat(5), fur: skin, muzzle: one ? skin : catCoat(5).muzzle };
      const waving = catSitSvg(5, one === 3 ? 'calm' : 'happy', 'up', { front: 'left' }).replaceAll(catCoat(5).fur, skin).replace('<svg ', '<svg overflow="visible" x="50" y="22" width="56" height="72" ').replace(/<\/svg>$/, `${one ? `<circle cx="17" cy="25" r="3.400" fill="${red[one]!}"/><circle cx="33" cy="25" r="3.400" fill="${red[one]!}"/>` : ''}${extras[one]!}<g class="wave" style="transform-origin:34px 35px">${catHold(coat, '', [[1, [45, 15]]] as never)}</g></svg>`);
      const card = p.prop(`<svg viewBox="0 0 166 120" aria-hidden="true" style="overflow:visible"><path d="M2 2 H164 V118 H2 Z" fill="#fff" ${S}/><svg x="8" y="8" width="150" height="100" viewBox="0 0 150 100">${places[one]!}</svg><path d="M8 8 H158 V108 H8 Z" fill="none" stroke="${L}" stroke-width="2.400"/>${waving}<path class="pin" d="M83 8 V-2" stroke="${L}" stroke-width="3"/><circle cx="83" cy="-3" r="7" fill="${['#4c9ce0', '#5cb86c', '#f8c43c', '#a470d0'][one]!}" ${S}/></svg>`, spots[one]!.x, wide, tall, spots[one]!.foot);
      card.style.zIndex = String(3 + one);
      card.style.transformOrigin = '50% 0';
      const turn = [-5, 4, 5, -4][one]!;
      const side = one % 2 ? 1 : -1;
      track(card, [[at - 1, { x: side * w * 0.700, y: h * 0.500, r: side * 200, s: 1.400, o: 0 }], [at, { o: 1 }, OUT], [at + 620, { x: 0, y: -h * 0.030, r: turn * 3, s: 1.150 }, IN], [at + 780, { y: 0, r: turn, s: 1 }, SOFT], [at + 1000, { r: turn * 1.500 }, SOFT], [at + 1250, { r: turn }], ...(at < 7000 ? range(5, (beat): Key => [7800 + beat * 400, { r: turn + (beat % 2 ? 1.500 : -1.500) }, SOFT]) : [])]);
      card.querySelector('.wave')!.animate([{ transform: 'rotate(-10deg)' }, { transform: 'rotate(14deg)' }], { delay: at, duration: 260 + one * 90, iterations: 30, direction: 'alternate', easing: 'ease-in-out' });
      p.say('whoosh', at);
      p.say('stamp', at + 780);
    }
    p.voice('meow1', seen[0]! + 950);
    p.voice('meow1', seen[1]! + 950, 0.960);
    p.voice('meow4', seen[2]! + 950, 0.920);
    p.voice('meow5', seen[3]! + 950, 0.850, 0.600);
  }],
  show: { shapes: ['star', 'heart', 'leaf'], colors: ['#8cd4f0', '#ffd84c', '#e8545c', '#5cc4b4'] },
};
export default day;
