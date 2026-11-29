/** Breadcrumb + title + description + action buttons, as on every admin screen. */
export default function PageHeader({ breadcrumb, title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {breadcrumb && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {breadcrumb.map((b, i) => (
              <span key={b} className={i === breadcrumb.length - 1 ? 'text-primary-600' : ''}>
                {i > 0 && <span className="mx-1.5 text-slate-400">›</span>}
                {b}
              </span>
            ))}
          </p>
        )}
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1.5 text-slate-600">{description}</p>}
      </div>
      {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
