import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Wraps a wide table so the hidden columns can be reached by swiping.
 *  - Touch: native finger swipe.
 *  - Mouse: click-and-drag sideways, or the arrow buttons.
 *  - Keyboard: the region is focusable, so the arrow keys scroll it.
 * Arrows and edge fades only appear on the side that has more content,
 * so the admin can see at a glance that more columns exist.
 */
export default function HorizontalScroller({ children, label = 'Scrollable table' }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      setEdges({
        left: el.scrollLeft > 4,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
      });
    };
    // ResizeObserver fires once on start, and again when the inspector opens/closes.
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    ro?.observe(el);
    if (el.firstElementChild) ro?.observe(el.firstElementChild);
    const frame = requestAnimationFrame(measure); // older browsers without ResizeObserver
    el.addEventListener('scroll', measure, { passive: true });
    return () => {
      ro?.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', measure);
    };
  }, []);

  const scrollBy = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.6, behavior: 'smooth' });

  // Mouse drag-to-swipe. Touch is left to the browser, which already swipes natively.
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('button, a, input, select')) return; // keep clicks on controls working
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 3) drag.current.moved = true;
    ref.current.scrollLeft = drag.current.left - dx;
  };
  const endDrag = () => { drag.current = null; };

  const arrow = 'absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-white p-1.5 text-primary-700 shadow-md ring-1 ring-slate-200 hover:bg-primary-50';

  return (
    <div className="relative">
      <div
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        className={`overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-primary-500 ${
          edges.left || edges.right ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        {children}
      </div>
      {edges.left && (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent" aria-hidden="true" />
          <button type="button" onClick={() => scrollBy(-1)} className={`${arrow} left-2`} aria-label="Show previous columns">
            <ChevronLeft className="h-4 w-4" />
          </button>
        </>
      )}
      {edges.right && (
        <>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent" aria-hidden="true" />
          <button type="button" onClick={() => scrollBy(1)} className={`${arrow} right-2`} aria-label="Show more columns">
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}
