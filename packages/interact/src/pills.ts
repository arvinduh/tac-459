/**
 * Pills: a soft wash that slides behind the row the visitor points at
 * (see intent.ts), and rests on the row a list has selected.
 *
 * A list opts in with `data-pill`; its rows are the link or button in each
 * of its items, and a row with `aria-current="true"` is the selected one,
 * shown deeper. A row the pill should follow also needs `data-preview` or
 * `data-point`, so intent knows to announce it. An element elsewhere that
 * stands for a row, such as a bar on a timeline, names it with
 * `data-pill-for` (the row's id), so pointing at it moves the pill too.
 */
import { onPoint, pageSignal } from './intent.ts';

/** Wires every pill list on the page. Call once per page load. */
export function startPills(): void {
  const signal = pageSignal();
  for (const list of document.querySelectorAll<HTMLElement>('[data-pill]')) {
    wire(list, signal);
  }
}

/** Gives one list its pill and keeps it on the pointed or selected row. */
function wire(list: HTMLElement, signal: AbortSignal): void {
  const pill = document.createElement('span');
  pill.className = 'interact-pill';
  pill.setAttribute('aria-hidden', 'true');
  list.prepend(pill);
  const rows = [
    ...list.querySelectorAll<HTMLElement>(':scope > li > :is(a, button)'),
  ];
  const held = (row: Element) => row.getAttribute('aria-current') === 'true';

  const moveTo = (row: HTMLElement | undefined) => {
    pill.classList.toggle('is-shown', Boolean(row));
    pill.classList.toggle('is-held', Boolean(row && held(row)));
    if (!row) return;
    const offset =
      row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    pill.style.transform = `translateY(${offset}px)`;
    pill.style.height = `${row.offsetHeight}px`;
  };

  const rest = () => moveTo(rows.find(held));

  onPoint(({ target }) => {
    const stand = target?.getAttribute('data-pill-for');
    const row = rows.find(
      (candidate) => candidate === target || (stand && candidate.id === stand),
    );
    if (row) moveTo(row);
    else rest();
  }, signal);
  new ResizeObserver(rest).observe(list);
}
