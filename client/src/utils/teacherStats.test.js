import { describe, expect, it } from 'vitest';
import { enrichTeacher, initials, registrySummary, reliefLevel } from './teacherStats';

describe('initials', () => {
  it('skips the title and uses first + last initials', () => {
    expect(initials('Mr. W. K. Perera')).toBe('WP');
    expect(initials('Ms. N. Silva')).toBe('NS');
    expect(initials('Ven. Rahula')).toBe('R');
  });
});

describe('reliefLevel', () => {
  it.each([
    [0, 'standby'], [1, 'normal'], [2, 'normal'], [3, 'near-cap'], [4, 'at-cap'], [5, 'at-cap'],
  ])('%i duties -> %s', (count, level) => expect(reliefLevel(count)).toBe(level));
});

describe('enrichTeacher', () => {
  const weekStart = new Date(2026, 7, 17); // Monday 17 Aug 2026
  const teacher = {
    user_id: 7, full_name: 'Ms. N. Silva', grades_taught: ['10'],
    subjects: [{ subject_id: 1, subject_name: 'Mathematics', subject_group: 'Core' }],
    attendances: [{ date: new Date(2026, 7, 18).toISOString(), status: 'PRESENT' }],
  };
  const timetable = [{ user_id: 7 }, { user_id: 7 }, { user_id: 8 }];
  const reliefs = [
    { user_id: 7, date: new Date(2026, 7, 17).toISOString() },
    { user_id: 7, date: new Date(2026, 7, 10).toISOString() }, // previous week: ignored
    { user_id: 9, date: new Date(2026, 7, 18).toISOString() },
  ];

  it('counts teaching periods, this week’s reliefs and today’s status', () => {
    const t = enrichTeacher(teacher, timetable, reliefs, weekStart, new Date(2026, 7, 18));
    expect(t.teachingLoad).toBe(2);
    expect(t.reliefCount).toBe(1);
    expect(t.reliefLevel).toBe('normal');
    expect(t.status).toBe('PRESENT');
    expect(t.department).toBe('Core');
  });

  it('reports no status when the roll call has not been taken', () => {
    expect(enrichTeacher(teacher, [], [], weekStart, new Date(2026, 7, 19)).status).toBeNull();
  });
});

describe('registrySummary', () => {
  it('adds up the stat-card numbers', () => {
    const s = registrySummary([
      { status: 'PRESENT', reliefCount: 3, reliefLevel: 'near-cap' },
      { status: 'ABSENT', reliefCount: 0, reliefLevel: 'standby' },
      { status: null, reliefCount: 1, reliefLevel: 'normal' },
    ]);
    expect(s).toMatchObject({ total: 3, present: 1, onLeave: 1, reliefUsed: 4, reliefCapacity: 12, nearCap: 1, averageRelief: 1.3 });
  });
});
