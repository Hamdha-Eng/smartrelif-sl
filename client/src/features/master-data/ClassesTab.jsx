import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Pencil } from 'lucide-react';
import { EmptyState } from '../../components/ui/States';
import { PERIODS_PER_WEEK } from '../../constants/schedule';
import { classLabel } from '../../utils/timetable';

/** SRSL-98: Classes & Sections registry, grouped by grade. */
export default function ClassesTab({ classes, timetable, onEdit }) {
  const byGrade = useMemo(() => {
    const groups = new Map();
    [...classes]
      .sort((a, b) => a.grade - b.grade || a.section.localeCompare(b.section))
      .forEach((c) => {
        const allocated = timetable.filter((e) => e.class_id === c.class_id).length;
        const teachers = new Set(timetable.filter((e) => e.class_id === c.class_id).map((e) => e.user_id)).size;
        if (!groups.has(c.grade)) groups.set(c.grade, []);
        groups.get(c.grade).push({ ...c, allocated, teachers });
      });
    return [...groups.entries()];
  }, [classes, timetable]);

  if (classes.length === 0) return <EmptyState title="No classes yet" message="Add the first class section to start building the timetable." />;

  return (
    <div className="space-y-6">
      {byGrade.map(([grade, list]) => (
        <section key={grade} aria-labelledby={`grade-${grade}`}>
          <h3 id={`grade-${grade}`} className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Grade {grade}</h3>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((c) => {
              const pct = Math.round((c.allocated / PERIODS_PER_WEEK) * 100);
              return (
                <li key={c.class_id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xl font-semibold text-slate-900">{classLabel(c)}</p>
                      <p className="text-xs text-slate-500">{c.teachers} subject teachers</p>
                    </div>
                    <button type="button" onClick={() => onEdit(c)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={`Edit class ${classLabel(c)}`}>
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3">
                    <div className="flex justify-between text-xs font-medium text-slate-600">
                      <span>Timetable allocated</span>
                      <span>{c.allocated} / {PERIODS_PER_WEEK} periods</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div className={`h-full rounded-full ${pct === 100 ? 'bg-primary-600' : 'bg-amber-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <Link to={`/timetable?view=class&classId=${c.class_id}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:underline">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" /> View timetable
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
