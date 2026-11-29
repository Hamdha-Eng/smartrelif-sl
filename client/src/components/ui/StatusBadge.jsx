import { ATTENDANCE_STATUS } from '../../constants/schedule';

const STYLES = {
  [ATTENDANCE_STATUS.PRESENT]: { label: 'Active / On Duty', cls: 'bg-primary-50 text-primary-700', dot: 'bg-primary-600' },
  [ATTENDANCE_STATUS.ABSENT]: { label: 'Absent / Leave', cls: 'bg-red-50 text-red-700', dot: 'bg-red-600' },
  [ATTENDANCE_STATUS.MORNING_HALF]: { label: 'Morning Half-Day', cls: 'bg-amber-50 text-amber-800', dot: 'bg-amber-500' },
  [ATTENDANCE_STATUS.AFTERNOON_HALF]: { label: 'Afternoon Half-Day', cls: 'bg-amber-50 text-amber-800', dot: 'bg-amber-500' },
};
const NOT_MARKED = { label: 'Not Marked', cls: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' };

/** Attendance status pill. Colour is paired with a text label so it is not colour-only (accessibility). */
export default function StatusBadge({ status }) {
  const s = STYLES[status] ?? NOT_MARKED;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}
