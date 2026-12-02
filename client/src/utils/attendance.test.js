import { describe, expect, it } from 'vitest';
import { affectedEntries, freePeriods, missedPeriods, reliefCapacity, rollCallSummary } from './attendance';

const timetable = [
  { entry_id: 1, user_id: 1, day_of_week: 'Monday', period: 1 },
  { entry_id: 2, user_id: 1, day_of_week: 'Monday', period: 5 },
  { entry_id: 3, user_id: 1, day_of_week: 'Tuesday', period: 2 },
  { entry_id: 4, user_id: 2, day_of_week: 'Monday', period: 1 },
];

describe('missedPeriods (FR-04)', () => {
  it('maps each status to its periods', () => {
    expect(missedPeriods('ABSENT')).toHaveLength(8);
    expect(missedPeriods('MORNING_HALF')).toEqual([1, 2, 3, 4]);
    expect(missedPeriods('AFTERNOON_HALF')).toEqual([5, 6, 7, 8]);
    expect(missedPeriods('PRESENT')).toEqual([]);
  });
});

describe('affectedEntries (FR-05)', () => {
  it('returns only that day’s lessons in the missed half', () => {
    expect(affectedEntries(1, 'ABSENT', timetable, 'Monday').map((e) => e.entry_id)).toEqual([1, 2]);
    expect(affectedEntries(1, 'MORNING_HALF', timetable, 'Monday').map((e) => e.entry_id)).toEqual([1]);
    expect(affectedEntries(1, 'AFTERNOON_HALF', timetable, 'Monday').map((e) => e.entry_id)).toEqual([2]);
    expect(affectedEntries(1, 'PRESENT', timetable, 'Monday')).toEqual([]);
  });
});

describe('freePeriods and reliefCapacity', () => {
  it('lists free periods and counts free present teachers per period', () => {
    expect(freePeriods(2, timetable, 'Monday')).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(reliefCapacity([1, 5], { 1: 'ABSENT', 2: 'PRESENT' }, timetable, 'Monday')).toEqual({ 1: 0, 5: 1 });
  });
});

describe('rollCallSummary', () => {
  it('counts marked, present and off-duty teachers', () => {
    const s = rollCallSummary([1, 2, 3], { 1: 'ABSENT', 2: 'PRESENT' }, timetable, 'Monday');
    expect(s).toMatchObject({ total: 3, marked: 2, pending: 1, present: 1, absent: 1, offDuty: 1, progressPct: 67 });
    expect(s.affected).toHaveLength(2);
  });
});
