/**
 * The site's interaction layer: intent (what the visitor points at or has
 * selected, by mouse, touch or keyboard), previews (a small card showing
 * where a row leads) and pills (a wash behind the pointed or selected row).
 *
 * Owns behavior and the floating shells; pages only mark elements with
 * `data-point`, `data-preview`, `data-direct` or `data-pill`, and pages
 * that light their own figures listen with `onPoint`. Browser-only and
 * framework-free. Styles come from `@tac/interact/interact.css`, which
 * reads the site's tokens.
 */
export {
  onPoint,
  pageSignal,
  type PointDetail,
  startIntent,
} from './intent.ts';
export { startPills } from './pills.ts';
export { startPreviews } from './previews.ts';
