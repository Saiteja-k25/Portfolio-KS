/**
 * Cached getBoundingClientRect for an element.
 *
 * Canvas UI's Liquid imports this from "../rect-cache", which isn't published
 * in its shadcn registry entry, so it's reimplemented here. The point is to
 * avoid calling getBoundingClientRect on every pointermove (a forced layout on
 * a hot path); the rect is re-read only when the element resizes, the page
 * scrolls, or the window changes.
 */
export function createRectCache(element) {
  let rect = element.getBoundingClientRect();

  const refresh = () => {
    rect = element.getBoundingClientRect();
  };

  const observer = new ResizeObserver(refresh);
  observer.observe(element);
  window.addEventListener('scroll', refresh, { passive: true, capture: true });
  window.addEventListener('resize', refresh, { passive: true });

  return {
    get current() {
      return rect;
    },
    refresh,
    destroy() {
      observer.disconnect();
      window.removeEventListener('scroll', refresh, { capture: true });
      window.removeEventListener('resize', refresh);
    },
  };
}

export default createRectCache;
