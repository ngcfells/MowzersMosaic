/**
 * A pulsing Xenia, the soft coral whose hands open and close all day long: the cherry tree of the sea (owner, 2026-12-24: "much
 * larger and fuller, and of the pulsing variety"). Painted by Fable. A still picture holds the rock, the stalks and the filling of
 * the crown; over it 34 polyps pulse, each in its own time. A polyp is a closed fist that always stays, and over it an open
 * hand that folds into its wrist and fades, so that nothing can flash or leave a gap.
 */
import { SEA_MS, type SeaProp } from './season-kit';
import { artSize, seaArt } from './sea-art';

type Pair = readonly [number, number];
type Kind = 'a' | 'b' | 'c' | 'd' | 'e';

/** Each kind of polyp, in its own pixels: its foot, the wrist that its hand folds into, and how small the hand gets. */
const KINDS: Record<Kind, { size: Pair; foot: Pair; wrist: Pair; squeeze: Pair }> = {
  a: { size: [90, 90], foot: [40, 88], wrist: [44, 42], squeeze: [0.49, 0.87] },
  b: { size: [88, 90], foot: [46, 89], wrist: [42, 45], squeeze: [0.49, 0.86] },
  c: { size: [101, 88], foot: [50, 86], wrist: [53, 54], squeeze: [0.42, 0.58] },
  d: { size: [99, 90], foot: [47, 55], wrist: [47, 47], squeeze: [0.45, 0.49] },
  e: { size: [99, 86], foot: [51, 84], wrist: [48, 52], squeeze: [0.44, 0.54] },
};

/** The polyps from back to front: kind, foot on the still picture, scale, turn in degrees, and where in the pulse it begins. */
const POLYPS: readonly (readonly [Kind, number, number, number, number, number])[] = [
  ['a', 198.5, 84.7, 0.9, -66, 0.735],
  ['b', 237.3, 84.7, 0.9, 68, 0.73],
  ['a', 203, 74.2, 1, -32, 0.148],
  ['a', 225.2, 70.3, 1, 35, 0.283],
  ['a', 214.1, 63.6, 0.95, 2, 0.565],
  ['a', 320.5, 113.5, 0.88, 34, 0.062],
  ['b', 331.5, 138.7, 0.92, 102, 0.638],
  ['a', 311.1, 109.2, 0.86, 4, 0.476],
  ['a', 111.1, 123.9, 0.88, -36, 0.868],
  ['b', 334.9, 125.6, 1, 66, 0.905],
  ['a', 107.6, 145, 0.9, -104, 0.3],
  ['a', 120.1, 115.7, 0.86, -4, 0.599],
  ['a', 104.7, 133.8, 1, -70, 0.03],
  ['b', 356.3, 229.2, 0.9, 130, 0.991],
  ['b', 365.4, 220.3, 0.97, 94, 0.204],
  ['b', 74.8, 227.1, 0.9, -128, 0.243],
  ['a', 71.4, 223.5, 0.95, -92, 0.959],
  ['c', 233.9, 95.1, 0.92, 30, 0.879],
  ['c', 196.4, 100.3, 0.92, -28, 0.018],
  ['e', 319.1, 138.2, 0.95, 46, 0.337],
  ['c', 121.7, 141.5, 0.95, -48, 0.462],
  ['e', 258.7, 155.2, 0.9, 18, 0.599],
  ['c', 176.3, 157.1, 0.88, -12, 0.311],
  ['c', 216.2, 199.4, 0.95, 0, 0.845],
  ['e', 343.5, 211.8, 0.95, 62, 0.775],
  ['c', 91.7, 215.3, 0.92, -62, 0.721],
  ['d', 217.5, 114.6, 0.95, 4, 0.44],
  ['c', 203.3, 233.4, 1, -40, 0.684],
  ['e', 233.8, 234.8, 1, 42, 0.002],
  ['e', 318.9, 257.3, 0.9, 30, 0.435],
  ['d', 149.5, 163.9, 0.92, -20, 0.16],
  ['d', 290.2, 163.8, 0.92, 22, 0.183],
  ['d', 111.9, 241.4, 0.88, -24, 0.501],
  ['d', 218.7, 249, 1, 2, 0.324],
];

/** One pulse: when, how far the hand is open, and how clear it is. */
const PULSE: readonly (readonly [number, number, number])[] = [
  [0, -0.12, 0],
  [0.04, 0.03, 1],
  [0.12, 0.32, 1],
  [0.22, 0.68, 1],
  [0.34, 0.93, 1],
  [0.44, 1, 1],
  [0.62, 0.97, 1],
  [0.67, 0.66, 1],
  [0.72, 0.16, 0.9],
  [0.76, -0.12, 0],
  [1, -0.12, 0],
];
export const XENIA_PULSE_MS = 2000;

/** An open hand reaches a little past its painted size, so that the pulse is clear to see on a phone. */
const REACH = 1.1;

const share = (value: number, of: number): string => `${((value / of) * 100).toFixed(2)}%`;

/** `other` is the second one on a page: a little slower, and in another order. */
export function xenia(at: number, height: number, other = false): SeaProp {
  const [wide, tall] = artSize('xenia-stalks');
  const polyps = POLYPS.map(([kind, x, y, scale, turn]) => {
    const { size, foot, wrist } = KINDS[kind];
    const place = `left:${share(x - foot[0] * scale, wide)};top:${share(y - foot[1] * scale, tall)};width:${share(size[0] * scale, wide)};height:${share(size[1] * scale, tall)}`;
    const layer = 'position:absolute;inset:0;';
    return `<div style="position:absolute;${place};transform-origin:${share(foot[0], size[0])} ${share(foot[1], size[1])};transform:rotate(${turn}deg)">${seaArt(`xenia-${kind}-closed`, layer)}<div class="xenia-hand" style="${layer}transform-origin:${share(wrist[0], size[0])} ${share(wrist[1], size[1])}">${seaArt(`xenia-${kind}-open`)}</div></div>`;
  });
  return {
    html: `<div style="position:relative;width:100%;height:100%">${seaArt('xenia-stalks', 'position:absolute;inset:0;')}${polyps.join('')}</div>`,
    at,
    height,
    wide: wide / tall,
    tallest: 520,
    // On a narrow page the sea folk stand before it, and its crown has to show above them.
    widest: 0.46,
    live: (element) => {
      const duration = XENIA_PULSE_MS * (other ? 1.1 : 1);
      for (const [index, hand] of [...element.querySelectorAll('.xenia-hand')].entries()) {
        const [kind, , , , , phase] = POLYPS[index]!;
        const [sx, sy] = KINDS[kind].squeeze;
        const frames = PULSE.map(([offset, open, opacity]) => ({ offset, opacity, transform: `scale(${(sx + (REACH - sx) * open).toFixed(3)}, ${(sy + (REACH - sy) * open).toFixed(3)})` }));
        if (typeof hand.animate === 'function') hand.animate(frames, { duration, iterations: Math.ceil(SEA_MS / duration) + 1, iterationStart: other ? 1 - phase : phase, fill: 'both' });
      }
    },
  };
}
