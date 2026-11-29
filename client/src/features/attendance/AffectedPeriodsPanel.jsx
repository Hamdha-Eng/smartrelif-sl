import { Link } from 'react-router-dom';
import { AlertCircle, UserSearch } from 'lucide-react';
import { PERIODS, formatTime } from '../../constants/schedule';
import { classLabel } from '../../utils/timetable';
import { toISODate } from '../../utils/dates';

/**
 * The expandable red alert under an absent teacher's row (SRSL-51 acceptance
 * criteria). One card per lost lesson, each with a shortcut to find relief.
 * A lesson starting within 40 minutes of now is flagged URGENT.
 */
export default function AffectedPeriodsPanel({ teacher, entries, lookups, date, now = new Date() }) {
  const periodInfo = (n) => PERIODS.find((p) => p.number === n);
  const minutesUntil = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    const start = new Date(date);
    start.setHours(h, m, 0, 0);
    return (start - now) / 60000;
  };

  return (
    <div className="rounded-xl border border-red-100 bg-white p-4" role="region" aria-label={`Affected periods for ${teacher.full_name}`}>
      <p className="mb-3 flex items-center gap-2 text-sm font-medium text-red-700">
        <AlertCircle className="h-4 w-4" aria-hidden="true" />
        {entries.length} affected timetable period{entries.length === 1 ? '' : 's'} detected for {teacher.full_name} today
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {entries.map((e) => {
          const p = periodInfo(e.period);
          const mins = minutesUntil(p.start);
          const urgent = mins >= 0 && mins <= 40;
          return (
            <li key={e.entry_id} className={`rounded-lg p-3 text-sm ${urgent ? 'bg-red-50 ring-1 ring-red-200' : 'bg-primary-50/60'}`}>
              <div className="flex items-center justify-between gap-2">
                <p className={`font-semibold ${urgent ? 'text-red-700' : 'text-primary-700'}`}>
                  Period {e.period} ({formatTime(p.start)} – {formatTime(p.end)})
                </p>
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${urgent ? 'bg-red-600 text-white' : 'bg-white text-slate-600'}`}>
                  {urgent ? 'Urgent' : e.period <= 4 ? 'Morning' : 'Afternoon'}
                </span>
              </div>
              <p className="mt-1.5 font-medium text-slate-800">
                Grade {classLabel(lookups.classById[e.class_id])} • {lookups.subjectById[e.subject_id]?.subject_name}
              </p>
              <Link
                to={`/relief?date=${toISODate(date)}&entryId=${e.entry_id}`}
                className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-primary-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-primary-700"
              >
                <UserSearch className="h-3.5 w-3.5" aria-hidden="true" /> Find Relief for Period {e.period}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
