/**
 * Previews: a small frosted card beside a row, showing a little more of
 * what the row leads to, such as a module's weekly topics.
 *
 * A row opts in with `data-preview` naming a `<template>` id. Only wide
 * screens with a mouse show them: a preview adds to what the page says and
 * never replaces it, so touch screens and keyboards go without. One shared
 * card serves the page.
 */

/** The card's width in CSS pixels; interact.css sets the same. */
const WIDTH = 280;
/** Space kept between the card and the viewport, or the row's end mark. */
const INSET = 40;
/** Gap between the card and the row, in CSS pixels. */
const GAP = 8;

/** Wires every preview on the page. Call once per page load. */
export function startPreviews(): void {
  const wide = matchMedia('(hover: hover) and (width >= 64rem)');
  const card = document.createElement('aside');
  card.className = 'interact-preview';
  card.popover = 'manual';
  card.setAttribute('aria-hidden', 'true');
  let current: Element | null = null;

  function show(row: Element): void {
    const template = document.getElementById(
      row.getAttribute('data-preview') ?? '',
    );
    if (!(template instanceof HTMLTemplateElement)) return;
    if (current !== row) {
      card.replaceChildren(template.content.cloneNode(true));
      current = row;
    }
    if (!card.isConnected) document.body.append(card);
    if (!card.matches(':popover-open')) card.showPopover();
    // Beside the row in the margin when it fits; otherwise under the row's
    // right end, clear of its mark, so the card never covers the row itself.
    const rect = row.getBoundingClientRect();
    const height = card.getBoundingClientRect().height;
    const beside =
      document.documentElement.clientWidth - rect.right >= WIDTH + INSET;
    const x = beside ? rect.right + 2 * GAP : rect.right - WIDTH - INSET;
    const below =
      rect.bottom + GAP + height <= innerHeight
        ? rect.bottom + GAP
        : rect.top - GAP - height;
    const y = beside
      ? Math.max(72, Math.min(rect.top - 12, innerHeight - height - 16))
      : below;
    card.style.setProperty('--card-x', `${x}px`);
    card.style.setProperty('--card-y', `${y}px`);
  }

  function hide(): void {
    current = null;
    if (card.matches(':popover-open')) card.hidePopover();
  }

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse' || !wide.matches) return;
    const row = (event.target as Element).closest?.('[data-preview]');
    if (row) show(row);
    else hide();
  });
  addEventListener('scroll', hide, { passive: true });
}
