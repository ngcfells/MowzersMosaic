/**
 * The sound of a robot vacuum, made by the game itself: air rushing through it, the whirr of its small motor, and the brush
 * flicking over the floor. Two seconds that repeat without a seam, so that it lasts as long as the ride does (owner, 2026-12-30).
 */

/** How long it is before it repeats, in seconds. Every tone and every beat in it fits a whole number of times. */
export const VACUUM_SECONDS = 2;
/** The motor's note and its overtones, each with its share. Low and soft: nothing in it whistles. */
const MOTOR = [
  [118, 0.3],
  [236, 1],
  [472, 0.5],
  [708, 0.26],
  [944, 0.1],
] as const;
/** The brush has three arms and goes round twice a second. */
const FLICKS = 6;
/** How long the end of the noise takes to pass into its beginning, in seconds. */
const BLEND = 0.25;
const LOUDNESS = 0.16;

/** Noise between two pitches, as a filter with two poles hears it. */
function band(noise: Float32Array, rate: number, middle: number, width: number): Float32Array {
  const turn = (2 * Math.PI * middle) / rate;
  const alpha = Math.sin(turn) / (2 * width);
  const a0 = 1 + alpha;
  const [b0, a1, a2] = [alpha / a0, (-2 * Math.cos(turn)) / a0, (1 - alpha) / a0];
  const out = new Float32Array(noise.length);
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let index = 0; index < noise.length; index += 1) {
    const x = noise[index]!;
    const y = b0 * (x - x2) - a1 * y1 - a2 * y2;
    [x2, x1, y2, y1] = [x1, x, y1, y];
    out[index] = y;
  }
  return out;
}

export function vacuumSamples(rate: number, random: () => number = Math.random): Float32Array<ArrayBuffer> {
  const length = Math.round(rate * VACUUM_SECONDS);
  const blend = Math.round(rate * BLEND);
  // The filters need a moment to settle: that much is made before the part that is kept.
  const lead = Math.round(rate * 0.1);
  const noise = Float32Array.from({ length: lead + length + blend }, () => random() * 2 - 1);
  const [air, hiss] = [band(noise, rate, 620, 0.5), band(noise, rate, 2300, 0.7)];
  const rush = (index: number) => air[lead + index]! * 1.5 + hiss[lead + index]! * 0.5;

  const out = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    const time = index / rate;
    // What would come after the end fades out while the beginning fades in.
    const into = Math.min(1, index / blend);
    const wind = into < 1 ? rush(index) * Math.sqrt(into) + rush(length + index) * Math.sqrt(1 - into) : rush(index);
    const flick = Math.max(0, Math.sin(2 * Math.PI * FLICKS * time)) ** 3;
    // The motor strains a little, now more, now less.
    const strain = 0.5 * Math.sin(2 * Math.PI * time) + 0.3 * Math.sin(2 * Math.PI * 2.5 * time);
    let motor = 0;
    for (const [note, share] of MOTOR) motor += share * Math.sin(2 * Math.PI * note * time + (note / 236) * strain);
    out[index] = wind * (0.85 + 0.35 * flick) + motor * 0.11;
  }
  const power = Math.sqrt(out.reduce((sum, value) => sum + value * value, 0) / length);
  return out.map((value) => Math.max(-0.95, Math.min(0.95, (value * LOUDNESS) / power)));
}
