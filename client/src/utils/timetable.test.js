import { describe, expect, it } from 'vitest';
import { buildGrid, findConflicts, subjectCode, entriesForClass } from './timetable';

describe('subjectCode', () => {
  it('builds codes like the design (MAT-10)', () => {
    expect(subjectCode('Mathematics', 10)).toBe('MAT-10');
    expect(subjectCode('Health & PE')).toBe('HEA');
  });
});

describe('buildGrid', () => {
  it('places entries by day and period and leaves the rest empty', () => {
    const grid = buildGrid([{ entry_id: 1, day_of_week: 'Tuesday', period: 3 }]);
    expect(grid.Tuesday[3].entry_id).toBe(1);
    expect(grid.Monday[1]).toBeNull();
    expect(Object.keys(grid)).toHaveLength(5);
    expect(Object.keys(grid.Friday)).toHaveLength(8);
  });

  it('ignores entries outside Mon-Fri / periods 1-8', () => {
    const grid = buildGrid([{ entry_id: 2, day_of_week: 'Saturday', period: 1 }, { entry_id: 3, day_of_week: 'Monday', period: 9 }]);
    expect(Object.values(grid).flatMap((d) => Object.values(d)).filter(Boolean)).toHaveLength(0);
  });
});

describe('findConflicts', () => {
  it('finds a teacher booked in two classes at once', () => {
    const entries = [
      { entry_id: 1, user_id: 5, class_id: 1, day_of_week: 'Monday', period: 1 },
      { entry_id: 2, user_id: 5, class_id: 2, day_of_week: 'Monday', period: 1 },
    ];
    expect(findConflicts(entries)).toEqual([expect.objectContaining({ kind: 'teacher' })]);
  });

  it('finds a class given two lessons at once', () => {
    const entries = [
      { entry_id: 1, user_id: 5, class_id: 1, day_of_week: 'Monday', period: 1 },
      { entry_id: 2, user_id: 6, class_id: 1, day_of_week: 'Monday', period: 1 },
    ];
    expect(findConflicts(entries)).toEqual([expect.objectContaining({ kind: 'class' })]);
  });

  it('accepts string ids from the URL when filtering', () => {
    expect(entriesForClass([{ class_id: 3 }, { class_id: 4 }], '3')).toHaveLength(1);
  });
});
