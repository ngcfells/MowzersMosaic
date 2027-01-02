/**
 * More cats (owner, 2027-01-01): the common colors and markings, all short-haired and as plain as the others; only Mowzer has more detail.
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
} as const satisfies Record<string, FaceCoat>;

/**
 * Those that come after the first nine cats, in this order: scenes take neighbors, or every second or third, so no two alike are near each other.
 * The calico and the seal point are not among them: they are the calico and the Siamese of the first nine.
 */
export const LATER_COATS: readonly FaceCoat[] = (
  [
    'black and white', 'lilac', 'tortoiseshell', 'ginger and white', 'silver tabby', 'chocolate', 'ginger van', 'blue', 'flame point', 'dilute tortoiseshell',
    'dilute calico', 'gray and white', 'blue point', 'spotted tabby', 'white',
  ] as const
).map((name) => MORE_COATS[name]);
