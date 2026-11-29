/** KPI card used on the top row of every admin screen. */
export default function StatCard({ label, value, suffix, hint, icon: Icon, tone = 'default', children }) {
  const danger = tone === 'danger';
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="min-w-0">
        <p className={`text-xs font-semibold uppercase tracking-wide ${danger ? 'text-red-600' : 'text-slate-500'}`}>{label}</p>
        <p className="mt-2 flex items-baseline gap-2">
          <span className={`text-3xl font-bold ${danger ? 'text-red-600' : 'text-slate-900'}`}>{value}</span>
          {suffix && <span className={`text-sm font-medium ${danger ? 'text-red-600' : 'text-primary-600'}`}>{suffix}</span>}
        </p>
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        {children}
      </div>
      {Icon && (
        <span className={`rounded-xl p-2.5 ${danger ? 'bg-red-50 text-red-600' : 'bg-primary-50 text-primary-600'}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
    </div>
  );
}
