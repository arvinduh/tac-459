/**
 * Reads the site's motion tokens for scripts that animate with WAAPI.
 *
 * CSS owns the curve and durations (tokens.css, which also shortens them for
 * reduced motion); this module only translates them for `element.animate`.
 */

/** Returns the site's curve and a duration token in milliseconds. */
export function motion(token: '--duration-fast' | '--duration-base'): {
  duration: number;
  easing: string;
} {
  const root = getComputedStyle(document.documentElement);
  // The token may be minified to seconds ('.32s') or stay in ms ('320ms').
  const value = root.getPropertyValue(token).trim();
  return {
    duration: (parseFloat(value) || 0) * (value.endsWith('ms') ? 1 : 1000),
    easing: root.getPropertyValue('--ease').trim() || 'ease-out',
  };
}
