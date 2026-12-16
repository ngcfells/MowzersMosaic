/**
 * Text safe to store and show: control characters become spaces, runs of
 * white space fold to one, the ends are trimmed, and at most maxLength
 * characters (whole code points) are kept. Anything but a string is ''.
 */
export function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  const withoutControls = value.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ');
  return Array.from(withoutControls.replace(/\s+/g, ' ').trim())
    .slice(0, maxLength)
    .join('');
}

/** The singular or plural wording for a count. */
export function plural(count: number, one: string, many: string): string {
  return count === 1 ? one : many;
}
