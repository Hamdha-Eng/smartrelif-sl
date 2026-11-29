import { RELIEF_WEEKLY_CAP, TEACHING_LOAD_CAP, ATTENDANCE_STATUS } from '../constants/schedule';
import { isInWeek, isSameDay } from './dates';

/** "Mr. W. K. Perera" -> "WP": skip titles, take first initial + surname initial. */
export function initials(fullName = '') {
  const parts = fullName
    .replace(/^(mr|mrs|ms|miss|dr|ven|rev)\.?\s+/i, '')
    .split(/[\s.]+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * How busy a teacher's relief week is. The bands match the design:
 * 0 = standby pool, 1-2 = normal, 3 = near cap (warning), 4+ = at cap (blocked).
 */
export function reliefLevel(count, cap = RELIEF_WEEKLY_CAP) {
  if (count >= cap) return 'at-cap';
  if (count >= cap - 1) return 'near-cap';
  if (count === 0) return 'standby';
  return 'normal';
}

export const RELIEF_LEVEL_LABEL = {
  standby: 'Standby Pool',
  normal: 'Normal',
  'near-cap': 'Near Cap',
  'at-cap': 'At Cap',
};

/** Status shown in the registry, derived from today's attendance record. */
export function todayStatus(attendances = [], today = new Date()) {
  const record = attendances.find((a) => isSameDay(a.date, today));
  return record ? record.status : null; // null = roll call not taken yet
}

/**
 * Adds the numbers the registry needs to each teacher, so the table only
 * has to display them. Everything is derived from raw API data, never stored,
 * so it can't go stale.
 *
 * @param {object} teacher      - User row from the API (with subjects, attendances)
 * @param {Array}  timetable    - all Timetable entries
 * @param {Array}  reliefs      - all Relief rows
 * @param {Date}   weekStart    - Monday of the current week
 */
export function enrichTeacher(teacher, timetable, reliefs, weekStart, today = new Date()) {
  const teachingLoad = timetable.filter((e) => e.user_id === teacher.user_id).length;
  const weeklyReliefs = reliefs.filter(
    (r) => r.user_id === teacher.user_id && isInWeek(r.date, weekStart),
  );
  return {
    ...teacher,
    teachingLoad,
    teachingLoadCap: TEACHING_LOAD_CAP,
    reliefCount: weeklyReliefs.length,
    reliefLevel: reliefLevel(weeklyReliefs.length),
    weeklyReliefs,
    status: todayStatus(teacher.attendances, today),
    department: teacher.subjects?.[0]?.subject_group ?? 'Unassigned',
  };
}

/** Numbers for the four stat cards at the top of School Data Management. */
export function registrySummary(enrichedTeachers) {
  const total = enrichedTeachers.length;
  const present = enrichedTeachers.filter((t) => t.status === ATTENDANCE_STATUS.PRESENT).length;
  const onLeave = enrichedTeachers.filter(
    (t) => t.status && t.status !== ATTENDANCE_STATUS.PRESENT,
  ).length;
  const reliefUsed = enrichedTeachers.reduce((sum, t) => sum + t.reliefCount, 0);
  const reliefCapacity = total * RELIEF_WEEKLY_CAP;
  const nearCap = enrichedTeachers.filter((t) => t.reliefLevel === 'near-cap').length;
  const atCap = enrichedTeachers.filter((t) => t.reliefLevel === 'at-cap').length;
  return {
    total,
    present,
    onLeave,
    reliefUsed,
    reliefCapacity,
    reliefUsedPct: reliefCapacity ? Math.round((reliefUsed / reliefCapacity) * 1000) / 10 : 0,
    averageRelief: total ? Math.round((reliefUsed / total) * 10) / 10 : 0,
    nearCap,
    atCap,
  };
}
