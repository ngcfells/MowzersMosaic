/** The value when it is one of the allowed choices, else the fallback. */
export function oneOf<T extends string | number>(
  choices: readonly T[],
  value: unknown,
  fallback: T,
): T {
  return (choices as readonly unknown[]).includes(value) ? (value as T) : fallback;
}
