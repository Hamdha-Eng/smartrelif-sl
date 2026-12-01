import { useEffect, useId } from 'react';
import { X } from 'lucide-react';

/**
 * Right-hand slide-over used by the Staff Inspector. On wide screens it sits
 * beside the table (the design keeps the list visible); on small screens it
 * covers the page with a backdrop. Escape closes it.
 */
export default function Drawer({ open, onClose, title, badge, children }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-30 bg-slate-900/30 xl:hidden" onClick={onClose} aria-hidden="true" />
      <aside
        role="complementary"
        aria-labelledby={titleId}
        className="fixed inset-y-0 right-0 z-40 w-full max-w-md overflow-y-auto bg-white p-5 shadow-xl
          xl:sticky xl:top-4 xl:z-0 xl:max-h-[calc(100vh-2rem)] xl:w-96 xl:shrink-0 xl:rounded-2xl xl:border xl:border-slate-100 xl:shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900">{title}</h2>
          <div className="flex items-center gap-2">
            {badge}
            <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close inspector">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        {children}
      </aside>
    </>
  );
}
