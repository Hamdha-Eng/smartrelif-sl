import { ATTENDANCE_STATUS, MORNING_PERIODS, AFTERNOON_PERIODS, PERIODS } from '../constants/schedule';

const ALL_PERIODS = PERIODS.map((p) => p.number);

/** Which periods a teacher misses for a given status (FR-04). */
export function missedPeriods(status) {
  switch (status) {
    case ATTENDANCE_STATUS.ABSENT: return ALL_PERIODS;
    case ATTENDANCE_STATUS.MORNING_HALF: return MORNING_PERIODS;
    case ATTENDANCE_STATUS.AFTERNOON_HALF: return AFTERNOON_PERIODS;
    default: return [];
  }
}

export function isOffDuty(status) {
  return missedPeriods(status).length > 0;
}

/**
 * The lessons that lose their teacher (FR-05). Worked out in the browser so the
 * red alert appears the moment the admin clicks a status. The server repeats
 * this check when attendance is saved (SRSL-53), so this is only a preview.
 */
export function affectedEntries(teacherId, status, timetable, day) {
  const missed = missedPeriods(status);
  return timetable
    .filter((e) => e.user_id === teacherId && e.day_of_week === day && missed.includes(e.period))
    .sort((a, b) => a.period - b.period);
}

/** Periods in which a present teacher has no lesson (candidates for relief). */
export function freePeriods(teacherId, timetable, day) {
  const busy = new Set(timetable.filter((e) => e.user_id === teacherId && e.day_of_week === day).map((e) => e.period));
  return ALL_PERIODS.filter((p) => !busy.has(p));
}

/**
 * How many present, free teachers exist for each disrupted period.
 * Shown in the "Available Relief Capacity" card so the admin knows early if a
 * period will be hard to cover.
 */
export function reliefCapacity(disruptedPeriods, statuses, timetable, day) {
  const result = {};
  for (const period of disruptedPeriods) {
    result[period] = Object.entries(statuses).filter(([id, status]) => {
      if (status !== ATTENDANCE_STATUS.PRESENT) return false;
      return freePeriods(Number(id), timetable, day).includes(period);
    }).length;
  }
  return result;
}

/** Roll-call totals for the banner, progress bar and quorum card. */
export function rollCallSummary(teacherIds, statuses, timetable, day) {
  const total = teacherIds.length;
  let marked = 0, present = 0, absent = 0, halfDay = 0;
  const affected = [];
  for (const id of teacherIds) {
    const status = statuses[id];
    if (!status) continue;
    marked += 1;
    if (status === ATTENDANCE_STATUS.PRESENT) present += 1;
    else if (status === ATTENDANCE_STATUS.ABSENT) absent += 1;
    else halfDay += 1;
    affected.push(...affectedEntries(id, status, timetable, day));
  }
  return {
    total, marked, pending: total - marked, present, absent, halfDay,
    offDuty: absent + halfDay,
    affected,
    progressPct: total ? Math.round((marked / total) * 100) : 0,
    quorumPct: marked ? Math.round((present / total) * 1000) / 10 : 0,
  };
}
