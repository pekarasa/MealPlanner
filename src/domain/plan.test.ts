import { describe, expect, it } from 'vitest';
import type { IsoDate } from './dates';
import {
  addEntryToDay,
  createPlan,
  createPlanDay,
  createPlanningSession,
  type PlanDay,
  type PlanEntry,
} from './plan';
import type { DishId } from './ids';

const MONDAY = '2026-12-28' as IsoDate;
const TUESDAY = '2026-12-29' as IsoDate;
const WEDNESDAY = '2026-12-30' as IsoDate;

const GNOCCHI: PlanEntry = { kind: 'dish', dishId: 'd1' as DishId };
const CURRY: PlanEntry = { kind: 'dish', dishId: 'd2' as DishId };
const LEFTOVER: PlanEntry = { kind: 'leftover', dishId: 'd1' as DishId };

function dayWith(entries: PlanEntry[]): PlanDay {
  const result = createPlanDay(MONDAY, entries);
  if (!result.ok) {
    throw new Error('expected day to be valid');
  }
  return result.value;
}

describe('createPlanDay', () => {
  it('creates an empty day', () => {
    expect(createPlanDay(MONDAY)).toEqual({ ok: true, value: { date: MONDAY, entries: [] } });
  });

  it('accepts one or two entries', () => {
    expect(createPlanDay(MONDAY, [GNOCCHI]).ok).toBe(true);
    expect(createPlanDay(MONDAY, [GNOCCHI, CURRY]).ok).toBe(true);
  });

  it('rejects more than two entries', () => {
    expect(createPlanDay(MONDAY, [GNOCCHI, CURRY, LEFTOVER])).toEqual({
      ok: false,
      error: { code: 'tooManyEntries', date: MONDAY },
    });
  });

  it('copies the entries so that later changes to the input do not leak in', () => {
    const entries = [GNOCCHI];
    const result = createPlanDay(MONDAY, entries);

    entries.push(CURRY);

    expect(result.ok && result.value.entries).toEqual([GNOCCHI]);
  });
});

describe('addEntryToDay', () => {
  it('adds a dish or a leftover to a day with free places', () => {
    const result = addEntryToDay(dayWith([GNOCCHI]), LEFTOVER);

    expect(result.ok && result.value.entries).toEqual([GNOCCHI, LEFTOVER]);
  });

  it('rejects a third entry and leaves the day unchanged', () => {
    const full = dayWith([GNOCCHI, CURRY]);

    expect(addEntryToDay(full, LEFTOVER)).toEqual({
      ok: false,
      error: { code: 'tooManyEntries', date: MONDAY },
    });
    expect(full.entries).toEqual([GNOCCHI, CURRY]);
  });
});

describe('createPlan', () => {
  it('creates a plan whose days follow the start date without gaps', () => {
    const days: PlanDay[] = [
      { date: MONDAY, entries: [] },
      { date: TUESDAY, entries: [GNOCCHI] },
      { date: WEDNESDAY, entries: [] },
    ];

    expect(createPlan(MONDAY, days)).toEqual({
      ok: true,
      value: { startDate: MONDAY, days },
    });
  });

  it('creates a plan without days', () => {
    expect(createPlan(MONDAY, [])).toEqual({ ok: true, value: { startDate: MONDAY, days: [] } });
  });

  it('rejects a day that skips a date', () => {
    const days: PlanDay[] = [
      { date: MONDAY, entries: [] },
      { date: WEDNESDAY, entries: [] },
    ];

    expect(createPlan(MONDAY, days)).toEqual({
      ok: false,
      error: { code: 'datesNotConsecutive', date: WEDNESDAY },
    });
  });

  it('rejects a first day that is not the start date', () => {
    const days: PlanDay[] = [{ date: TUESDAY, entries: [] }];

    expect(createPlan(MONDAY, days)).toEqual({
      ok: false,
      error: { code: 'datesNotConsecutive', date: TUESDAY },
    });
  });
});

describe('createPlanningSession', () => {
  it('starts in phase 1 without suggestions', () => {
    expect(createPlanningSession()).toEqual({ phase: 1, suggestedDishIds: [] });
  });
});
