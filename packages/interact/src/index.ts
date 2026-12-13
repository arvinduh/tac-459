/**
 * The site's floating hints: one short line beside whatever is pointed at.
 *
 * Owns behavior and the floating shell; pages only mark triggers with
 * `data-tip`. Browser-only and framework-free. Styles come from
 * `@tac/interact/interact.css`, which reads the site's tokens.
 */
export { startHints } from './hints.ts';
