/** Unit tests for placing modules and steps on the semester's weeks. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { moduleSpans, stepSpans } from './semester.ts';

const step = (title: string, weeks?: { from: number; to: number }) => ({
  title,
  weeks,
});

test('stepSpans gives one week per step when steps fill the part', () => {
  const part = {
    id: 'capstone',
    weeks: { from: 8, to: 9 },
    steps: [step('a'), step('b')],
  };
  assert.deepEqual(stepSpans(part), [
    { from: 8, to: 8 },
    { from: 9, to: 9 },
  ]);
});

test('stepSpans keeps weeks a step names and spans the part otherwise', () => {
  const part = {
    id: 'company-overview',
    weeks: { from: 6, to: 11 },
    steps: [step('a', { from: 7, to: 10 }), step('b')],
  };
  assert.deepEqual(stepSpans(part), [
    { from: 7, to: 10 },
    { from: 6, to: 11 },
  ]);
});

test('stepSpans rejects a step outside its part', () => {
  const part = {
    id: 'capstone',
    weeks: { from: 8, to: 9 },
    steps: [step('a', { from: 7, to: 8 })],
  };
  assert.throws(() => stepSpans(part), /outside capstone's weeks 8–9/);
});

test('moduleSpans lays modules back to back from the first week', () => {
  const modules = [
    { title: 'One', weeks: [1, 2] },
    { title: 'Two', weeks: [3] },
  ];
  assert.deepEqual(moduleSpans(modules, { from: 1, to: 3 }), [
    { from: 1, to: 2 },
    { from: 3, to: 3 },
  ]);
});

test('moduleSpans rejects a span the topics do not fill', () => {
  assert.throws(
    () => moduleSpans([{ title: 'One', weeks: [1] }], { from: 1, to: 2 }),
    /spans 2 weeks but curriculum.json has 1/,
  );
});
