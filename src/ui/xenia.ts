/**
 * A pulsing Xenia, the soft coral whose hands open and close all day long: the cherry tree of the sea (owner, 2026-12-24: "much
 * larger and fuller, and of the pulsing variety"). Painted by Fable. A still picture holds the rock, the stalks and the filling of
 * the crown; over it 26 painted polyps and the EXTRA ones pulse, each in its own time. A polyp is a closed fist that always stays, and over it an open
 * hand that folds into its wrist and fades, so that nothing can flash or leave a gap.
 */
import { SEA_MS, type SeaProp } from './season-kit';
import { artSize, seaArt } from './sea-art';

type Pair = readonly [number, number];
type Kind = 'a' | 'b' | 'c' | 'd';

/** Each kind of polyp, in its own pixels: its foot, the wrist that its hand folds into, and how small the hand gets. */
const KINDS: Record<Kind, { size: Pair; foot: Pair; wrist: Pair; squeeze: Pair }> = {
  a: { size: [72, 79], foot: [31, 78], wrist: [35, 34], squeeze: [0.51, 0.86] },
  b: { size: [72, 80], foot: [38, 79], wrist: [34, 37], squeeze: [0.48, 0.88] },
  c: { size: [81, 75], foot: [39, 73], wrist: [42, 43], squeeze: [0.43, 0.59] },
  d: { size: [81, 73], foot: [38, 46], wrist: [38, 38], squeeze: [0.46, 0.49] },
};

/** The polyps from back to front: kind, foot on the still picture, scale, turn in degrees, and where in the pulse it begins. */
const POLYPS: readonly (readonly [Kind, number, number, number, number, number])[] = [
  ['a', 196.9, 87.3, 0.92, -64, 0.862],
  ['b', 239.9, 87.6, 0.9, 68, 0.883],
  ['a', 226.4, 73.8, 1, 37, 0.605],
  ['a', 202.5, 75.9, 1, -30, 0.372],
  ['a', 215, 66.6, 0.95, 4, 0.135],
  ['a', 320.9, 115.8, 0.88, 32, 0.377],
  ['b', 334.6, 142.5, 0.92, 100, 0.946],
  ['a', 110.6, 126, 0.88, -34, 0.11],
  ['b', 336.5, 128, 1, 64, 0.163],
  ['a', 104.6, 149, 0.9, -102, 0.831],
  ['a', 102.9, 136.4, 1, -68, 0.604],
  ['c', 322.6, 121, 0.95, 44, 0.626],
  ['c', 111, 131.4, 0.95, -46, 0.368],
  ['b', 358.5, 235, 0.9, 130, 0.968],
  ['b', 367, 224.1, 0.98, 93, 0.692],
  ['b', 72.9, 233.5, 0.9, -130, 0.798],
  ['a', 70.1, 227.9, 0.96, -93, 0.303],
  ['c', 359.1, 207.6, 0.95, 60, 0.451],
  ['c', 73.6, 215.4, 0.92, -58, 0.072],
  ['d', 329.5, 237.5, 0.92, 28, 0.218],
  ['d', 103.9, 243.6, 0.9, -24, 0.503],
  ['c', 197.8, 215.3, 1, -54, 0.304],
  ['c', 236.1, 209.9, 1, 52, 0.915],
  ['c', 217.6, 198.7, 0.96, 3, 0.111],
  ['d', 193.8, 264.4, 0.95, -14, 0.721],
  ['d', 243.5, 268.6, 1, 18, 0.502],
];

/** One pulse: when, how far the hand is open, and how clear it is. */
const PULSE: readonly (readonly [number, number, number])[] = [
  [0, -0.12, 0],
  [0.05, 0.03, 1],
  [0.15, 0.34, 1],
  [0.28, 0.7, 1],
  [0.42, 0.93, 1],
  [0.54, 1, 1],
  [0.72, 0.97, 1],
  [0.78, 0.66, 1],
  [0.84, 0.16, 0.9],
  [0.89, -0.12, 0],
  [1, -0.12, 0],
];
export const XENIA_PULSE_MS = 2000;

/** More hands, seen from the front, all over the upper crown: that is what shows above the sea folk on a phone. */
const EXTRA: typeof POLYPS = ([
  [168, 128], [212, 118], [262, 126], [300, 152], [138, 168], [186, 164], [234, 160], [276, 188], [154, 208], [318, 200], [118, 206],
] as const).map(([x, y], index) => ['d', x, y, 0.92, index * 47, (index * 0.382) % 1] as const);
const HANDS = [...POLYPS, ...EXTRA];
/** An open hand reaches this far past its painted size, so that the pulse is clear to see (owner, 2026-12-24: "the stronger pulse"). */
const REACH = 1.36;

const share = (value: number, of: number): string => `${((value / of) * 100).toFixed(2)}%`;

/** `other` is the second one on a page: a little slower, and in another order. */
export function xenia(at: number, height: number, other = false): SeaProp {
  const [wide, tall] = artSize('xenia-stalks');
  const polyps = HANDS.map(([kind, x, y, scale, turn]) => {
    const { size, foot, wrist } = KINDS[kind];
    const place = `left:${share(x - foot[0] * scale, wide)};top:${share(y - foot[1] * scale, tall)};width:${share(size[0] * scale, wide)};height:${share(size[1] * scale, tall)}`;
    const layer = 'position:absolute;inset:0;';
    return `<div style="position:absolute;${place};transform-origin:${share(foot[0], size[0])} ${share(foot[1], size[1])};transform:rotate(${turn}deg)">${seaArt(`xenia-${kind}-closed`, layer)}<div class="xenia-hand" style="${layer}transform-origin:${share(wrist[0], size[0])} ${share(wrist[1], size[1])}">${seaArt(`xenia-${kind}-open`)}</div></div>`;
  });
  return {
    html: `<div style="position:relative;width:100%;height:100%">${seaArt('xenia-stalks', 'position:absolute;inset:0;')}<div class="xenia-dusk"></div>${polyps.join('')}</div>`,
    at,
    height,
    wide: wide / tall,
    tallest: 520,
    // On a narrow page the sea folk stand before it, and its crown has to show above them.
    widest: 0.46,
    live: (element) => {
      const duration = XENIA_PULSE_MS * (other ? 1.1 : 1);
      for (const [index, hand] of [...element.querySelectorAll('.xenia-hand')].entries()) {
        const [kind, , , , , phase] = HANDS[index]!;
        const [sx, sy] = KINDS[kind].squeeze;
        const frames = PULSE.map(([offset, open, opacity]) => ({ offset, opacity, transform: `scale(${(sx + (REACH - sx) * open).toFixed(3)}, ${(sy + (REACH - sy) * open).toFixed(3)})` }));
        if (typeof hand.animate === 'function') hand.animate(frames, { duration, iterations: Math.ceil(SEA_MS / duration) + 1, iterationStart: other ? 1 - phase : phase, fill: 'both' });
      }
    },
  };
}
