import { describe, expect, it } from 'vitest';
import { addDays, isoDateOf, parseIsoDate, weekdayIndex, type IsoDate } from './dates';

describe('parseIsoDate', () => {
  it('accepts a calendar date in YYYY-MM-DD format', () => {
    expect(parseIsoDate('2026-12-28')).toEqual({ ok: true, value: '2026-12-28' });
  });

  it('accepts 29 February in a leap year', () => {
    expect(parseIsoDate('2028-02-29').ok).toBe(true);
  });

  it.each(['2026-02-30', '2027-02-29', '2026-13-01', '2026-00-10', '2026-1-1', '28.12.2026', ''])(
    'rejects "%s"',
    (value) => {
      expect(parseIsoDate(value)).toEqual({ ok: false, error: { code: 'invalidDate', value } });
    },
  );

  it('rejects a date with surrounding spaces or a time part', () => {
    expect(parseIsoDate(' 2026-12-28').ok).toBe(false);
    expect(parseIsoDate('2026-12-28T10:00').ok).toBe(false);
  });
});

describe('addDays', () => {
  it('moves forward across month and year boundaries', () => {
    expect(addDays('2026-12-31' as IsoDate, 1)).toBe('2027-01-01');
    expect(addDays('2026-01-31' as IsoDate, 1)).toBe('2026-02-01');
  });

  it('respects leap years', () => {
    expect(addDays('2028-02-28' as IsoDate, 1)).toBe('2028-02-29');
    expect(addDays('2027-02-28' as IsoDate, 1)).toBe('2027-03-01');
  });

  it('moves backward and keeps the date when adding zero', () => {
    expect(addDays('2026-01-01' as IsoDate, -1)).toBe('2025-12-31');
    expect(addDays('2026-05-17' as IsoDate, 0)).toBe('2026-05-17');
  });
});

describe('weekdayIndex', () => {
  it('numbers the weekday of a date starting with Sunday', () => {
    expect(weekdayIndex('2026-12-28' as IsoDate)).toBe(1);
    expect(weekdayIndex('2026-12-27' as IsoDate)).toBe(0);
    expect(weekdayIndex('2028-02-29' as IsoDate)).toBe(2);
  });
});

describe('isoDateOf', () => {
  it('formats the local calendar date with two-digit month and day', () => {
    expect(isoDateOf(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});
