import { SCHOOL_DAYS, PERIODS } from '../constants/schedule';

/**
 * Short code like "MAT-10" shown on timetable cells. The schema has no code
 * column yet, so it is derived from the subject name and the class grade.
 */
export function subjectCode(subjectName = '', grade) {
  const letters = subjectName.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
  return grade ? `${letters}-${grade}` : letters;
}

/** "10-A" */
export function classLabel(cls) {
  return cls ? `${cls.grade}-${cls.section}` : '';
}

/**
 * Turns a flat list of timetable entries into grid[day][period] = entry.
 * The same function feeds Class View and Teacher View: the caller filters the
 * entries first, so the grid component never needs to know which view it is in.
 */
export function buildGrid(entries) {
  const grid = {};
  for (const day of SCHOOL_DAYS) {
    grid[day] = {};
    for (const p of PERIODS) grid[day][p.number] = null;
  }
  for (const entry of entries) {
    if (grid[entry.day_of_week] && entry.period in grid[entry.day_of_week]) {
      grid[entry.day_of_week][entry.period] = entry;
    }
  }
  return grid;
}

export function entriesForClass(entries, classId) {
  return entries.filter((e) => e.class_id === Number(classId));
}

export function entriesForTeacher(entries, teacherId) {
  return entries.filter((e) => e.user_id === Number(teacherId));
}

/**
 * Integrity check: the same teacher, or the same class, booked twice in one
 * slot. Returned so the page can show "Zero double-booking detected" or list
 * the clashes.
 */
export function findConflicts(entries) {
  const conflicts = [];
  const seen = new Map();
  for (const e of entries) {
    for (const [kind, id] of [['teacher', e.user_id], ['class', e.class_id]]) {
      const key = `${kind}:${id}:${e.day_of_week}:${e.period}`;
      if (seen.has(key)) conflicts.push({ kind, a: seen.get(key), b: e });
      else seen.set(key, e);
    }
  }
  return conflicts;
}
