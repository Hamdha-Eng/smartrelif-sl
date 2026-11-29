/**
 * School-day rules shared by every screen (timetable, attendance, relief).
 * Keeping them in one place means the attendance screen and the timetable can
 * never disagree about when Period 3 starts or what the relief cap is.
 */

export const SCHOOL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

// Standard 8-period day used in the Figma designs (40-minute periods).
export const PERIODS = [
  { number: 1, start: '08:00', end: '08:40' },
  { number: 2, start: '08:40', end: '09:20' },
  { number: 3, start: '09:40', end: '10:20' },
  { number: 4, start: '10:20', end: '11:00' },
  { number: 5, start: '11:40', end: '12:20' },
  { number: 6, start: '12:20', end: '13:00' },
  { number: 7, start: '13:00', end: '13:40' },
  { number: 8, start: '13:40', end: '14:20' },
];

// The main interval sits between Period 4 and Period 5 (SRSL-37 acceptance criteria).
export const INTERVAL = { afterPeriod: 4, start: '11:00', end: '11:40', label: 'Interval' };

// Morning half-day covers P1-4, afternoon half-day covers P5-8 (FR-04).
export const MORNING_PERIODS = [1, 2, 3, 4];
export const AFTERNOON_PERIODS = [5, 6, 7, 8];

// MoE Circular ED/01/2024: max relief periods a teacher can be given per week.
export const RELIEF_WEEKLY_CAP = 4;

// Maximum regular teaching periods per week shown as "24 / 30 pds".
export const TEACHING_LOAD_CAP = 30;

export const PERIODS_PER_WEEK = SCHOOL_DAYS.length * PERIODS.length; // 40

export const GRADES = [6, 7, 8, 9, 10, 11, 12, 13];

export const ATTENDANCE_STATUS = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  MORNING_HALF: 'MORNING_HALF',
  AFTERNOON_HALF: 'AFTERNOON_HALF',
};

/** Turns "13:40" into "01:40 PM" for display. */
export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = ((h + 11) % 12) + 1;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
}
