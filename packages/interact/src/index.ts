/**
 * The site's floating and sliding helpers: previews (a small card beside a
 * row) and pills (a wash that follows the pointed or selected row).
 *
 * Owns behavior and the floating shells; pages only mark elements with
 * `data-preview` or `data-pill`. Browser-only and
 * framework-free. Styles come from `@tac/interact/interact.css`, which
 * reads the site's tokens.
 */
export { startPills } from './pills.ts';
export { startPreviews } from './previews.ts';
