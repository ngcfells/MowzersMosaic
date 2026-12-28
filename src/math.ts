/** Small number helpers shared by the game, the scenes and the audio. */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

/** A share from 0 to 1. Anything that is not a finite number is the fallback. */
export function clampUnit(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return clamp(value, 0, 1);
}

/** A number for SVG path text, rounded to two decimal places: for small drawings. */
export function svgNumberFine(value: number): string {
  return Number(value.toFixed(2)).toString();
}

/** A number for SVG path text, rounded to one decimal place. */
export function svgNumber(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** A length as a share of another, for CSS: "12.50%". */
export const share = (value: number, of: number): string => `${((value / of) * 100).toFixed(2)}%`;
