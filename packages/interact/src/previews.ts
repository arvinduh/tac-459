/**
 * Previews: a small frosted card showing a miniature of the page a row
 * leads to, shown for whatever the visitor points at (see intent.ts).
 *
 * A row opts in with `data-preview` naming a `<template>` id; inside a
 * wider figure, such as a timeline, the closest `data-preview-edge` sets
 * the edge the card sits beside instead of the row's own. The card sits in
 * the margin beside its row, never over the list. When there is no margin,
 * a tap still shows it, docked at the foot of the screen, so iPads and
 * phones see every preview too; a mouse there goes without, since its
 * click opens the page at once. One shared card serves the page.
 */
import { onPoint, type PointVia } from './intent.ts';

/** The card's width in CSS pixels; interact.css sets the same. */
const WIDTH = 280;
/** Space between the row and the card, in CSS pixels. */
const GAP = 24;
/** Space the card keeps from the viewport's edges, in CSS pixels. */
const EDGE = 16;

/** Wires the shared preview card. Call once per full page load. */
export function startPreviews(): void {
  const card = document.createElement('aside');
  card.className = 'interact-preview';
  card.popover = 'manual';
  card.setAttribute('aria-hidden', 'true');
  let current: Element | null = null;

  function show(row: Element, via: PointVia): void {
    const edge = row.closest('[data-preview-edge]') ?? row;
    const x = edge.getBoundingClientRect().right + GAP;
    const docked = x + WIDTH + EDGE > document.documentElement.clientWidth;
    if (docked && via !== 'touch') {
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
    card.classList.toggle('is-docked', docked);
    if (!card.isConnected) document.body.append(card);
    if (!card.matches(':popover-open')) card.showPopover();
    if (docked) return;
    const height = card.getBoundingClientRect().height;
    const top = row.getBoundingClientRect().top;
    const y = Math.max(72, Math.min(top - 16, innerHeight - height - EDGE));
    card.style.setProperty('--card-x', `${x}px`);
    card.style.setProperty('--card-y', `${y}px`);
  }

  function hide(): void {
    current = null;
    if (card.matches(':popover-open')) card.hidePopover();
  }

  onPoint(({ target, via }) => {
    if (target?.hasAttribute('data-preview')) show(target, via);
    else hide();
  });
  addEventListener('scroll', hide, { passive: true });
  document.addEventListener('astro:before-swap', hide);
}
