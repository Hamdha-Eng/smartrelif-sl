import { SCHOOL_DAYS } from '../constants/schedule';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "Monday".."Sunday" for a Date. */
export function dayName(date) {
  return DAY_NAMES[date.getDay()];
}

/** True if the date falls on a school day (Mon-Fri). */
export function isSchoolDay(date) {
  return SCHOOL_DAYS.includes(dayName(date));
}

/** Monday 00:00 of the week containing `date` (weeks run Monday-Sunday). */
export function startOfWeek(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const offset = (d.getDay() + 6) % 7; // Monday -> 0, Sunday -> 6
  d.setDate(d.getDate() - offset);
  return d;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** True if `date` is inside the Monday-Sunday week that starts on `weekStart`. */
export function isInWeek(date, weekStart) {
  const d = new Date(date);
  return d >= weekStart && d < addDays(weekStart, 7);
}

export function isSameDay(a, b) {
  const x = new Date(a);
  const y = new Date(b);
  return x.getFullYear() === y.getFullYear() && x.getMonth() === y.getMonth() && x.getDate() === y.getDate();
}

/** Local YYYY-MM-DD (toISOString would shift the date in Sri Lanka's UTC+5:30). */
export function toISODate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatShortDate(date) {
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function formatLongDate(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

/**
 * The school day the portal should show: today on a weekday, otherwise the
 * previous Friday. On a weekend the registry still shows Friday's attendance
 * and the current week's relief totals instead of an empty screen.
 */
export function lastSchoolDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  while (!isSchoolDay(d)) d.setDate(d.getDate() - 1);
  return d;
}

/** Next (+1) or previous (-1) school day, skipping weekends. */
export function shiftSchoolDay(date, direction) {
  let d = addDays(date, direction);
  while (!isSchoolDay(d)) d = addDays(d, direction);
  return d;
}
