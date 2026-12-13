/**
 * Names the terms someone held a role, such as 'Spring 2024–Fall 2025'.
 *
 * A tenure is the set of term positions (0 = earliest term) someone held a
 * role; it splits into unbroken runs, and each run is named by its ends.
 */

/** Splits sorted term positions into unbroken runs, e.g. [0,1,3] → [0,1],[3,3]. */
export function toRuns(terms: readonly number[]): Array<[number, number]> {
  const runs: Array<[number, number]> = [];
  for (const term of [...terms].sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last && term === last[1] + 1) last[1] = term;
    else runs.push([term, term]);
  }
  return runs;
}

/**
 * Names each unbroken run of terms by its first and last term, e.g.
 * 'Spring 2024–Fall 2025, Fall 2026'; `labels` maps term positions to names.
 */
export function formatRuns(
  runs: ReadonlyArray<[number, number]>,
  labels: readonly string[],
): string {
  return runs
    .map(([first, last]) =>
      first === last
        ? (labels[first] ?? '')
        : `${labels[first] ?? ''}–${labels[last] ?? ''}`,
    )
    .join(', ');
}
