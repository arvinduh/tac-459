/**
 * Previews: a small frosted card in the margin beside a row, showing a
 * miniature of the page the row leads to.
 *
 * A row opts in with `data-preview` naming a `<template>` id; inside a
 * wider figure, such as a timeline, the closest `data-preview-edge` sets
 * the edge the card sits beside instead of the row's own. The card only
 * ever sits to the side of its row, never over the list, so it shows only
 * on screens with a mouse and room beside the row; lists that carry
 * previews keep a bounded width to leave that room. A preview adds to what
 * the page says and never replaces it, so touch screens and keyboards go
 * without. One shared card serves the page.
 */

/** The card's width in CSS pixels; interact.css sets the same. */
const WIDTH = 280;
/** Space between the row and the card, in CSS pixels. */
const GAP = 24;
/** Space the card keeps from the viewport's right edge, in CSS pixels. */
const EDGE = 16;

/** Wires every preview on the page. Call once per page load. */
export function startPreviews(): void {
  const mouse = matchMedia('(hover: hover)');
  const card = document.createElement('aside');
  card.className = 'interact-preview';
  card.popover = 'manual';
  card.setAttribute('aria-hidden', 'true');
  let current: Element | null = null;

  function show(row: Element): void {
    const rect = row.getBoundingClientRect();
    const edge = row.closest('[data-preview-edge]') ?? row;
    const x = edge.getBoundingClientRect().right + GAP;
    if (x + WIDTH + EDGE > document.documentElement.clientWidth) {
      hide();
      return;
    }
    const template = document.getElementById(
      row.getAttribute('data-preview') ?? '',
    );
    if (!(template instanceof HTMLTemplateElement)) return;
    if (current !== row) {
      const copy = template.content.cloneNode(true) as DocumentFragment;
      // A copy must not share a page-transition name with the original.
      for (const scoped of copy.querySelectorAll(
        '[data-astro-transition-scope]',
      )) {
        scoped.removeAttribute('data-astro-transition-scope');
      }
      card.replaceChildren(copy);
      current = row;
    }
    if (!card.isConnected) document.body.append(card);
    if (!card.matches(':popover-open')) card.showPopover();
    const height = card.getBoundingClientRect().height;
    const y = Math.max(
      72,
      Math.min(rect.top - 16, innerHeight - height - EDGE),
    );
    card.style.setProperty('--card-x', `${x}px`);
    card.style.setProperty('--card-y', `${y}px`);
  }

  function hide(): void {
    current = null;
    if (card.matches(':popover-open')) card.hidePopover();
  }

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse' || !mouse.matches) return;
    const row = (event.target as Element).closest?.('[data-preview]');
    if (row) show(row);
    else hide();
  });
  addEventListener('scroll', hide, { passive: true });
  document.addEventListener('astro:before-swap', hide);
}
