/**
 * Daily attendance (SRSL-51 frontend, backed by SRSL-48/50 when ready).
 *
 * Expected endpoints:
 *   GET  /api/attendance?date=YYYY-MM-DD  -> { success, attendances: Attendance[] }
 *   POST /api/attendance                  -> { success, attendances, pendingReliefs }
 *        body: { date: 'YYYY-MM-DD', records: [{ user_id, status }] }
 * Saving should also create PENDING relief rows for every lesson an absent
 * teacher misses (SRSL-53/55). The mock below does the same so the demo flows
 * straight into the relief screens.
 */
import { api, USE_MOCKS } from './api';
import { db, delay, clone } from './mockStore';
import { getTeachers, getSubjects, getClasses, getTimetable, getReliefs } from './masterDataService';
import { addDays, dayName, isSameDay, startOfWeek, toISODate } from '../utils/dates';
import { affectedEntries } from '../utils/attendance';

export async function getAttendance(date) {
  if (!USE_MOCKS) return (await api.get(`/api/attendance?date=${toISODate(date)}`)).attendances;
  await delay();
  return clone(db().attendances.filter((a) => isSameDay(a.date, date)));
}

/** Everything the roll-call screen needs, loaded in parallel. */
export async function getRollCallData(date) {
  const weekStart = startOfWeek(date);
  const [teachers, subjects, classes, timetable, attendances, reliefs] = await Promise.all([
    getTeachers(), getSubjects(), getClasses(), getTimetable(), getAttendance(date),
    getReliefs(weekStart, addDays(weekStart, 7)),
  ]);
  return { teachers, subjects, classes, timetable, attendances, reliefs };
}

/** records: [{ user_id, status }] for one date. Replaces that day's roll call. */
export async function saveAttendance(date, records) {
  if (!USE_MOCKS) return api.post('/api/attendance', { date: toISODate(date), records });
  await delay(400);
  const store = db();
  const day = dayName(date);
  const iso = new Date(date).toISOString();

  for (const { user_id, status } of records) {
    let row = store.attendances.find((a) => a.user_id === user_id && isSameDay(a.date, date));
    if (row) row.status = status;
    else {
      row = { attendance_id: Math.max(0, ...store.attendances.map((a) => a.attendance_id)) + 1, date: iso, status, user_id };
      store.attendances.push(row);
    }

    // Drop PENDING reliefs that no longer apply (teacher marked present again)...
    const needed = affectedEntries(user_id, status, store.timetable, day);
    store.reliefs = store.reliefs.filter(
      (r) => !(r.attendance_id === row.attendance_id && r.status === 'PENDING' && !needed.some((e) => e.entry_id === r.entry_id)),
    );
    // ...and add one for each newly affected lesson.
    for (const entry of needed) {
      const exists = store.reliefs.some((r) => r.entry_id === entry.entry_id && isSameDay(r.date, date));
      if (!exists) {
        store.reliefs.push({
          relief_id: Math.max(0, ...store.reliefs.map((r) => r.relief_id)) + 1,
          date: iso, period: entry.period, score: 0, status: 'PENDING',
          attendance_id: row.attendance_id, entry_id: entry.entry_id, user_id: null,
        });
      }
    }
  }
  const attendances = store.attendances.filter((a) => isSameDay(a.date, date));
  const pendingReliefs = store.reliefs.filter((r) => r.status === 'PENDING' && isSameDay(r.date, date));
  return clone({ success: true, attendances, pendingReliefs });
}
