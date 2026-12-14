/**
 * Intent: the site's one rule for pointing, selecting and opening.
 *
 * Owns which element the visitor means right now and announces it as a
 * `interact:point` event on the document, whose detail names the element
 * (or null) and how it was reached. Previews, pills, the semester line and
 * the team timeline all listen to that one event instead of reading
 * pointers themselves, so every page behaves the same way:
 *
 * - A mouse points by hovering; a click always opens (follows the link).
 * - Touch cannot hover, so a first tap selects: the element is marked
 *   `aria-current="true"` and pointed at, and a second tap opens it. A tap
 *   on nothing pointable clears the selection.
 * - A keyboard points by focus; Enter opens.
 *
 * An element takes part when it carries `data-preview` or `data-point`. One
 * that also carries `data-direct`, such as a tab or a row that opens a
 * sheet, acts on its first tap, since what it opens is itself the preview.
 */

/** How the pointed element was reached. */
export type PointVia = 'mouse' | 'touch' | 'key';

/** The detail of an `interact:point` event. */
export interface PointDetail {
  /** The element meant now, or null when nothing is. */
  target: Element | null;
  via: PointVia;
}

const POINTABLE = '[data-preview], [data-point]';

/** Starts tracking intent. Call once per full page load. */
export function startIntent(): void {
  let pointed: Element | null = null;
  let selected: Element | null = null;
  let touch = false;
  let lastX = Number.NaN;
  let lastY = Number.NaN;

  const announce = (target: Element | null, via: PointVia) => {
    pointed = target;
    document.dispatchEvent(
      new CustomEvent<PointDetail>('interact:point', {
        detail: { target, via },
      }),
    );
  };

  const select = (target: Element | null) => {
    selected?.removeAttribute('aria-current');
    selected = target;
    selected?.setAttribute('aria-current', 'true');
    announce(target, 'touch');
  };

  // Which kind of pointer pressed last decides what the click means.
  document.addEventListener(
    'pointerdown',
    (event) => {
      touch = event.pointerType !== 'mouse';
    },
    { capture: true },
  );
  document.addEventListener(
    'keydown',
    () => {
      touch = false;
    },
    { capture: true },
  );

  // A mouse points by moving; scrolling under a still mouse points nowhere
  // new, so lists never flicker while the page scrolls.
  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    if (event.clientX === lastX && event.clientY === lastY) return;
    lastX = event.clientX;
    lastY = event.clientY;
    const target =
      (event.target as Element).closest?.(POINTABLE) ?? selected ?? null;
    if (target !== pointed) announce(target, 'mouse');
  });
  document.documentElement.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') announce(selected, 'mouse');
  });

  // On touch, the first tap selects and the second opens.
  document.addEventListener(
    'click',
    (event) => {
      if (!touch) return;
      const target = (event.target as Element).closest?.(POINTABLE) ?? null;
      if (target === null) {
        if (selected) select(null);
        return;
      }
      if (target.hasAttribute('data-direct')) return;
      if (target === selected) return;
      if (target.closest('a[href]')) event.preventDefault();
      select(target);
    },
    { capture: true },
  );

  document.addEventListener('focusin', (event) => {
    const target = (event.target as Element).closest?.(POINTABLE);
    if (target && target.matches(':focus-visible')) announce(target, 'key');
  });

  // A new page starts with nothing pointed or selected.
  document.addEventListener('astro:after-swap', () => {
    pointed = null;
    selected = null;
  });
}

/**
 * Calls `listener` whenever the visitor points at something new, until
 * `signal` aborts; pages pass `pageSignal()` so their listeners end with
 * the page.
 */
export function onPoint(
  listener: (detail: PointDetail) => void,
  signal?: AbortSignal,
): void {
  document.addEventListener(
    'interact:point',
    (event) => listener((event as CustomEvent<PointDetail>).detail),
    signal ? { signal } : {},
  );
}

/** Returns a signal that aborts when the router leaves the current page. */
export function pageSignal(): AbortSignal {
  const controller = new AbortController();
  document.addEventListener('astro:before-swap', () => controller.abort(), {
    once: true,
  });
  return controller.signal;
}
