/**
 * Remembers how the visitor reached each page of the site, for back links.
 *
 * Every page imports this module once from the layout, so it hears every
 * client-side navigation; a back link reads the record for its own page. A
 * full page load starts with an empty record.
 */

/** Each page's way in (keyed by path), kept through history traversal. */
export const cameFrom = new Map<string, URL>();

/** Starts recording; the layout calls this once per full page load. */
export function trackWayBack(): void {
  document.addEventListener('astro:before-preparation', (event) => {
    if (event.navigationType === 'traverse') return;
    cameFrom.set(event.to.pathname, event.from);
  });
}
