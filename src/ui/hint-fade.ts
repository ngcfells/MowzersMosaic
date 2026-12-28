/**
 * Everything on the board that a hint does not speak of is gray and out of focus, as in the tutorial (owner, 2026-12-28). One gray
 * copy of the board lies over it, with holes where the hint is, and the tiles under the copy are clear; they still take the presses.
 * What failed: a filter on every tile (a slow phone stood still for a second), and sheets with a `backdrop-filter` (Chrome leaves
 * it out of one that is partly scrolled out of view, and Safari's engine showed none).
 */

/** `atOnce`: gray without fading in. */
export function fadeAllBut(board: HTMLElement, squares: Iterable<number>, atOnce = false): void {
  clearFade(board);
  const open = new Set(squares);
  const copy = document.createElement('div');
  copy.className = 'hint-fade';
  copy.classList.toggle('is-at-once', atOnce);
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  copy.append(...[...board.children].map((row) => row.cloneNode(true)));
  for (const tile of copy.querySelectorAll<HTMLElement>('.cell')) {
    if (open.has(Number(tile.dataset.index))) {
      const hole = document.createElement('span');
      hole.className = 'hint-hole';
      tile.replaceWith(hole);
    } else for (const name of ['id', 'data-index', 'tabindex']) tile.removeAttribute(name);
  }
  for (const tile of board.querySelectorAll<HTMLElement>('.cell')) tile.classList.toggle('is-faded', !open.has(Number(tile.dataset.index)));
  board.append(copy);
}

export function clearFade(board: HTMLElement): void {
  for (const copy of board.querySelectorAll('.hint-fade')) copy.remove();
  for (const tile of board.querySelectorAll('.is-faded')) tile.classList.remove('is-faded');
}
