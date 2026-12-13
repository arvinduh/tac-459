/**
 * Places the course's pieces on the semester's weeks: each curriculum
 * module and each step of the other parts gets the span of weeks it runs.
 *
 * The site draws these spans on the semester line and lights them when a
 * row is pointed at. Pure functions; the pages own the markup.
 */

/** Semester weeks, first and last inclusive. */
export interface Span {
  from: number;
  to: number;
}

interface Step {
  title: string;
  weeks?: Span | undefined;
}

interface Part {
  id: string;
  weeks: Span;
  steps: Step[];
}

interface Module {
  title: string;
  weeks: unknown[];
}

/**
 * Returns the weeks each of a part's steps runs: its own `weeks` when the
 * file gives them, one week each when there is a step per week, else the
 * whole part.
 *
 * Throws when a step's weeks fall outside its part's.
 */
export function stepSpans(part: Part): Span[] {
  const { from, to } = part.weeks;
  const oneEach = part.steps.length === to - from + 1;
  return part.steps.map((step, index) => {
    const span =
      step.weeks ??
      (oneEach ? { from: from + index, to: from + index } : part.weeks);
    if (span.from < from || span.to > to) {
      throw new Error(
        `overview.json: step '${step.title}' runs weeks ${span.from}–${span.to}, ` +
          `outside ${part.id}'s weeks ${from}–${to}`,
      );
    }
    return span;
  });
}

/**
 * Returns the weeks each curriculum module runs, back to back from the
 * curriculum's first week.
 *
 * Throws when the curriculum's span and its weeks of topics disagree.
 */
export function moduleSpans(
  modules: readonly Module[],
  curriculum: Span,
): Span[] {
  const total = modules.reduce((sum, { weeks }) => sum + weeks.length, 0);
  const span = curriculum.to - curriculum.from + 1;
  if (total !== span) {
    throw new Error(
      `overview.json: the curriculum spans ${span} weeks but ` +
        `curriculum.json has ${total} weeks of topics`,
    );
  }
  let next = curriculum.from;
  return modules.map(({ weeks }) => {
    const from = next;
    next += weeks.length;
    return { from, to: next - 1 };
  });
}
