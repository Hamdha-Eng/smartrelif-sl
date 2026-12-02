import { useRef } from 'react';
import { ATTENDANCE_STATUS } from '../../constants/schedule';

const STATUS_OPTIONS = [
  { value: ATTENDANCE_STATUS.PRESENT, label: 'Present', active: 'bg-primary-600 text-white' },
  { value: ATTENDANCE_STATUS.ABSENT, label: 'Absent', active: 'bg-red-600 text-white' },
  { value: ATTENDANCE_STATUS.MORNING_HALF, label: 'Morn Half', active: 'bg-primary-500 text-white' },
  { value: ATTENDANCE_STATUS.AFTERNOON_HALF, label: 'Aft Half', active: 'bg-primary-500 text-white' },
];

/**
 * SRSL-52: the four status buttons for one teacher.
 *
 * Built as a radio group (role="radiogroup" + role="radio") because exactly one
 * status can be chosen. That gives screen readers the right meaning, and the
 * left/right arrow keys move between options like native radio buttons.
 * Buttons instead of a dropdown: one click per teacher instead of two, which
 * matters when marking 45 teachers before the 7:55 AM bell.
 */
export default function StatusSegmentedControl({ teacherName, value, onChange }) {
  const refs = useRef([]);
  const index = STATUS_OPTIONS.findIndex((o) => o.value === value);

  const onKeyDown = (e, i) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (i + step + STATUS_OPTIONS.length) % STATUS_OPTIONS.length;
    onChange(STATUS_OPTIONS[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={`Attendance for ${teacherName}`} className="inline-flex rounded-lg bg-slate-100 p-0.5">
      {STATUS_OPTIONS.map((o, i) => {
        const checked = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={checked}
            // only one option is in the Tab order (roving tabindex), as in native radios
            tabIndex={checked || (index === -1 && i === 0) ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              checked ? o.active : 'text-slate-600 hover:bg-white'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
