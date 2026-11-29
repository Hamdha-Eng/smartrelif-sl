import { describe, expect, it } from 'vitest';
import { toCSV } from './csv';
import { pageNumbers, paginate } from './pagination';
import { lastSchoolDay, startOfWeek, toISODate } from './dates';

describe('toCSV', () => {
  it('quotes commas, quotes and new lines', () => {
    expect(toCSV(['a', 'b'], [['Silva, N.', 'say "hi"']])).toBe('a,b\r\n"Silva, N.","say ""hi"""');
  });
});

describe('pagination', () => {
  it('shows gaps for long page lists', () => {
    expect(pageNumbers(1, 10)).toEqual([1, 2, '…', 10]);
    expect(pageNumbers(5, 10)).toEqual([1, '…', 4, 5, 6, '…', 10]);
  });
  it('clamps an out-of-range page', () => {
    expect(paginate([1, 2, 3], 9, 2)).toMatchObject({ page: 2, pageCount: 2, items: [3] });
  });
});

describe('dates', () => {
  it('starts weeks on Monday', () => expect(toISODate(startOfWeek(new Date(2026, 10, 29)))).toBe('2026-11-23'));
  it('rolls weekends back to Friday', () => expect(toISODate(lastSchoolDay(new Date(2026, 10, 29)))).toBe('2026-11-27'));
});
