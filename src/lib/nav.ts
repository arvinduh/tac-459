/**
 * The site's page list for the header, so every page names the same pages
 * in the same order. The wordmark links home, so Home is not listed.
 */
import { href } from './paths';

/** Top-level pages in reading order. */
export const NAV_LINKS = [
  { label: 'Course', path: '/course/' },
  { label: 'Projects', path: '/projects/' },
  { label: 'Team', path: '/team/' },
] as const;

/** Reports whether a nav path owns the current URL path, children included. */
export function isCurrentPath(here: string, path: string): boolean {
  return here.startsWith(href(path));
}
