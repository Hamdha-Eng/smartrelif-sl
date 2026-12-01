import { pageNumbers } from '../../utils/pagination';

/** "Previous 1 2 3 … 7 Next" control from the registry design. */
export default function Pagination({ page, pageCount, onChange, total, pageSize, itemLabel = 'items' }) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const btn = 'min-w-8 rounded-md px-2.5 py-1 text-sm font-medium';
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 px-4 py-3" aria-label="Pagination">
      <p className="text-sm text-slate-600">
        Showing {from} to {to} of {total} {itemLabel}
      </p>
      <div className="flex items-center gap-1">
        <button type="button" className={`${btn} text-slate-600 hover:bg-slate-100 disabled:opacity-40`} disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Previous
        </button>
        {pageNumbers(page, pageCount).map((n, i) =>
          n === '…' ? (
            <span key={`gap-${i}`} className="px-1 text-slate-400">…</span>
          ) : (
            <button
              type="button"
              key={n}
              onClick={() => onChange(n)}
              aria-current={n === page ? 'page' : undefined}
              className={`${btn} ${n === page ? 'bg-primary-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
            >
              {n}
            </button>
          ),
        )}
        <button type="button" className={`${btn} text-slate-600 hover:bg-slate-100 disabled:opacity-40`} disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
          Next
        </button>
      </div>
    </nav>
  );
}
