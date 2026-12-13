/**
 * Pills: a soft wash that slides behind the row a mouse is on, and rests on
 * the row a list has selected.
 *
 * A list opts in with `data-pill`; its rows are the link or button in each
 * of its items, and a row with `aria-pressed="true"` is the selected one.
 * Scrolling under a still mouse moves nothing, and touch screens see only
 * the selection. Another part of the page can point at a row too: a
 * `pill:point` event on the row moves the pill there, and `pill:rest` on
 * the list sends it back.
 */

/** Wires every pill list on the page. Call once per page load. */
export function startPills(): void {
  for (const list of document.querySelectorAll<HTMLElement>('[data-pill]')) {
    wire(list);
  }
}

/** Gives one list its pill and keeps it on the pointed or selected row. */
function wire(list: HTMLElement): void {
  const pill = document.createElement('span');
  pill.className = 'interact-pill';
  pill.setAttribute('aria-hidden', 'true');
  list.prepend(pill);
  const rows = [
    ...list.querySelectorAll<HTMLElement>(':scope > li > :is(a, button)'),
  ];
  let lastX = Number.NaN;
  let lastY = Number.NaN;
  // The row under the mouse, so a click there leaves the pill where it is.
  let hovered: HTMLElement | undefined;

  const moveTo = (row: HTMLElement | undefined, held = false) => {
    pill.classList.toggle('is-shown', Boolean(row));
    pill.classList.toggle('is-held', held);
    if (!row) return;
    const top = row.getBoundingClientRect().top;
    const offset = top - list.getBoundingClientRect().top;
    pill.style.transform = `translateY(${offset}px)`;
    pill.style.height = `${row.offsetHeight}px`;
  };

  const rest = () => {
    const held = rows.find(
      (row) => row.getAttribute('aria-pressed') === 'true',
    );
    moveTo(held, Boolean(held));
  };

  for (const row of rows) {
    row.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const moved = event.clientX !== lastX || event.clientY !== lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      hovered = row;
      if (moved) moveTo(row, row.getAttribute('aria-pressed') === 'true');
    });
    row.addEventListener('pointerleave', () => {
      if (hovered === row) hovered = undefined;
    });
    // A click only deepens or lightens the pill under the mouse; it never
    // sends the pill away from the row being pointed at.
    row.addEventListener('click', () =>
      requestAnimationFrame(() =>
        hovered === row
          ? moveTo(row, row.getAttribute('aria-pressed') === 'true')
          : rest(),
      ),
    );
    row.addEventListener('pill:point', () =>
      moveTo(row, row.getAttribute('aria-pressed') === 'true'),
    );
  }
  list.addEventListener('pointerleave', rest);
  list.addEventListener('pill:rest', rest);
  new ResizeObserver(rest).observe(list);
}
