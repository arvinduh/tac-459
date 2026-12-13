/** Unit tests for packing tenures into timeline lanes. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatRuns, toRuns } from './tenure.ts';

test('toRuns splits at gaps', () => {
  assert.deepEqual(toRuns([3, 0, 1]), [
    [0, 1],
    [3, 3],
  ]);
});

test('formatRuns names runs by their first and last terms', () => {
  const labels = ['Spring 2024', 'Fall 2024', 'Spring 2025', 'Fall 2025'];
  assert.equal(
    formatRuns(
      [
        [0, 1],
        [3, 3],
      ],
      labels,
    ),
    'Spring 2024–Fall 2024, Fall 2025',
  );
});
