/**
 * More cats (owner, 2027-01-01): the common colors and markings, as plain as the others; only Mowzer has more detail. Three have very short fur and seven long fur (hair.ts), and the Maine Coon is the largest of all.
 * They come in every scene that picks its cats by number (`CAT_FACES` in pets.ts).
 */
import { calico, pied, points, spotted, tortie, van } from './coat-marks';
import type { FaceCoat } from './pets';

const [WHITE, BLUE_EYES, AMBER] = ['#fbf7ef', '#7db7e6', '#e3ac3c'];

/** `ribbon`: which of the ribbons (ribbon-pose.ts) is this cat's own. */
export const MORE_COATS = {
  // One color.
  white: { fur: WHITE, line: '#6f675c', eyes: BLUE_EYES, ribbon: 7 },
  blue: { fur: '#84909c', line: '#343b43', eyes: AMBER, ribbon: 2 },
  chocolate: { fur: '#7b5140', line: '#2f1c14', eyes: '#b9cf5a', ribbon: 4 },
  lilac: { fur: '#c9b6b8', line: '#5c4a4e', eyes: '#9cc46a', ribbon: 1 },
  // Stripes and spots.
  'silver tabby': { fur: '#d3d6d9', line: '#3d4145', mark: '#62686e', eyes: '#8fc06a', ribbon: 7 },
  'spotted tabby': { fur: '#dcab68', line: '#5b3a18', marks: spotted('#7c4c20'), ribbon: 4 },
  // White below.
  'ginger and white': { fur: '#e8964a', line: '#6b3a16', mark: '#c0661f', muzzle: WHITE, ribbon: 0 },
  'gray and white': { fur: '#8f959d', line: '#383b40', muzzle: WHITE, eyes: AMBER, ribbon: 3 },
  // Patches.
  calico: { fur: WHITE, line: '#5d4231', marks: calico('#e0893a', '#3a322d'), ribbon: 4 },
  'dilute calico': { fur: WHITE, line: '#5a5558', marks: calico('#eec79a', '#949ba8'), ribbon: 5 },
  tortoiseshell: { fur: '#40302a', line: '#1b130f', marks: tortie('#cf7a34', '#8f5a34'), eyes: AMBER, ribbon: 2 },
  'dilute tortoiseshell': { fur: '#8d93a0', line: '#3c3f47', marks: tortie('#ecc9a0', '#b9aaa4'), eyes: AMBER, ribbon: 6 },
  'black and white': { fur: WHITE, line: '#3a322c', marks: pied('#35302d'), ribbon: 7 },
  'ginger van': { fur: WHITE, line: '#6b3a16', marks: van('#e8964a'), eyes: BLUE_EYES, ribbon: 5 },
  // Points.
  'seal point': { fur: '#efe3cf', line: '#45322a', muzzle: '#5b4334', marks: points('#5b4334'), eyes: BLUE_EYES, ribbon: 6 },
  'blue point': { fur: '#eceae6', line: '#474d57', muzzle: '#8892a0', marks: points('#8892a0'), eyes: BLUE_EYES, ribbon: 1 },
  'flame point': { fur: '#fbf1e2', line: '#70452a', muzzle: '#e6a468', marks: points('#e6a468'), eyes: BLUE_EYES, ribbon: 0 },
  // Very short fur.
  'sleek fawn': { fur: '#dcb995', line: '#6b4a33', ears: '#efb0a6', eyes: '#8fbf5a', hair: 'sleek', ribbon: 2 },
  'sleek slate': { fur: '#77828f', line: '#2e343c', ears: '#dfa2a6', eyes: '#a9d06a', hair: 'sleek', ribbon: 5 },
  'sleek white and gray': { fur: WHITE, line: '#5f5a58', marks: pied('#8d8f9a'), eyes: BLUE_EYES, hair: 'sleek', ribbon: 3 },
  // Long fur.
  'long white': { fur: WHITE, line: '#6f675c', eyes: BLUE_EYES, hair: 'long', ribbon: 1 },
  'long ginger': { fur: '#e8964a', line: '#6b3a16', mark: '#c0661f', hair: 'long', ruff: '#f3b878', ribbon: 2 },
  'long blue': { fur: '#84909c', line: '#343b43', eyes: AMBER, hair: 'long', ruff: '#a3adb7', ribbon: 4 },
  'long black and white': { fur: '#262524', line: '#0e0e0d', muzzle: '#f8f6f1', hair: 'long', ribbon: 7 },
  'long calico': { fur: WHITE, line: '#5d4231', marks: calico('#e0893a', '#3a322d'), hair: 'long', ribbon: 3 },
  'long seal point': { fur: '#efe3cf', line: '#45322a', muzzle: '#5b4334', marks: points('#5b4334'), eyes: BLUE_EYES, hair: 'long', ribbon: 0 },
  'long silver tabby': { fur: '#d3d6d9', line: '#3d4145', mark: '#62686e', eyes: '#8fc06a', hair: 'long', ruff: '#eceef0', ribbon: 6 },
  'Maine Coon': { fur: '#a98a62', line: '#33291f', eyes: '#d3b84a', hair: 'long', ruff: WHITE, great: { mane: '#c9ab7e' }, tabby: { stripe: '#4a3a2b', white: '#fbf8f2', bridge: '#e0ab84' }, ribbon: 5 },
} as const satisfies Record<string, FaceCoat>;

/**
 * The places after the first nine cats (`CAT_FACES` in pets.ts says how many each kind has), in this order: scenes take neighbors, or every second
 * or third, so no two alike are near each other and the rarer kinds are spread out. A number is one of the first nine once more.
 * The calico and the seal point are not among them: they are the calico and the Siamese of the first nine.
 */
export const LATER_COATS: readonly (FaceCoat | number)[] = (
  [
    'lilac', 'long white', 'tortoiseshell', 'ginger and white', 'long blue', 'spotted tabby', 'chocolate', 'sleek white and gray', 'ginger van', 'blue',
    'long calico', 1, 'dilute tortoiseshell', 'long black and white', 'silver tabby', 0, 'sleek fawn', 'dilute calico', 'Maine Coon', 'gray and white',
    'white', 'long ginger', 2, 'blue point', 'long seal point', 8, 'black and white', 'sleek slate', 4, 'flame point', 'long silver tabby',
  ] as const
).map((name) => (typeof name === 'number' ? name : MORE_COATS[name]));
