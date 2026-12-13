/**
 * The site's page list for the header, so every page names the same pages
 * in the same order. Home is listed as well as linked from the wordmark, so
 * the way back is a named link like the rest.
 */
import { href } from './paths';

/** Top-level pages in reading order. */
export const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Course', path: '/course/' },
  { label: 'Projects', path: '/projects/' },
  { label: 'Team', path: '/team/' },
] as const;

/**
 * Reports whether a nav path owns the current URL path, children included;
 * Home owns only itself, not every page under it.
 */
export function isCurrentPath(here: string, path: string): boolean {
  return path === '/' ? here === href(path) : here.startsWith(href(path));
}
