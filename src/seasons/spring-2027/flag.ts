/** The flag with thirteen stars in a ring and thirteen stripes, 60 x 40. Its pole is on our left, or on our right. */
export function flagSvg(poleRight = false): string {
  const stripe = 40 / 13;
  const stripes = Array.from({ length: 7 }, (_, index) => `<rect y="${(index * 2 * stripe).toFixed(2)}" width="60" height="${stripe.toFixed(2)}" fill="#b8332e"/>`).join('');
  const stars = Array.from({ length: 13 }, (_, index) => {
    const turn = (index / 13) * Math.PI * 2;
    return `<circle cx="${(13 + Math.sin(turn) * 7.4).toFixed(1)}" cy="${(10.8 - Math.cos(turn) * 7.4).toFixed(1)}" r="1.25" fill="#ffffff"/>`;
  }).join('');
  return (
    '<svg viewBox="0 0 60 40" aria-hidden="true" focusable="false">' +
    `<g${poleRight ? ' transform="translate(60 0) scale(-1 1)"' : ''}><rect width="60" height="40" fill="#fbf6ea"/>${stripes}` +
    `<rect width="26" height="${(stripe * 7).toFixed(2)}" fill="#22356b"/>${stars}<rect width="60" height="40" fill="none" stroke="#33200f" stroke-width="1.4"/></g></svg>`
  );
}
