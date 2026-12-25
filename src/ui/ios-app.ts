/**
 * Marks the page when it runs from the Home Screen of an iPhone or iPad, where iOS blurs the top of it: see .top-strip in
 * styles.css. Only iOS and Safari on a Mac have navigator.standalone, and a Mac has no touch screen.
 */
export function markIosApp(): void {
  const { standalone, maxTouchPoints } = navigator as Navigator & { standalone?: boolean };
  document.documentElement.classList.toggle('ios-app', standalone === true && maxTouchPoints > 1);
}
