import { describe, expect, it } from 'vitest';
import type { IsoDate } from './dates';
import type { DishId } from './ids';
import type { Plan } from './plan';
import { moveDayEntries, swapDays } from './planReordering';

const MONDAY = '2026-12-28' as IsoDate;
const TUESDAY = '2026-12-29' as IsoDate;
const WEDNESDAY = '2026-12-30' as IsoDate;
const D1 = 'd1' as DishId;
const D2 = 'd2' as DishId;
const D3 = 'd3' as DishId;

const PLAN: Plan = {
  startDate: MONDAY,
  days: [
    { date: MONDAY, entries: [{ kind: 'dish', dishId: D1 }] },
    { date: TUESDAY, entries: [{ kind: 'dish', dishId: D2 }] },
    { date: WEDNESDAY, entries: [{ kind: 'dish', dishId: D3 }] },
  ],
};

function entriesOf(plan: Plan): (string | undefined)[][] {
  return plan.days.map((day) => day.entries.map((entry) => entry.dishId));
}

describe('swapDays', () => {
  it('swaps the entries of two days and keeps the dates in order', () => {
    const result = swapDays(PLAN, MONDAY, WEDNESDAY);

    expect(result.ok && entriesOf(result.value)).toEqual([[D3], [D2], [D1]]);
    expect(result.ok && result.value.days.map((day) => day.date)).toEqual([
      MONDAY,
      TUESDAY,
      WEDNESDAY,
    ]);
  });

  it('keeps the plan when a day is swapped with itself', () => {
    expect(swapDays(PLAN, TUESDAY, TUESDAY)).toEqual({ ok: true, value: PLAN });
  });

  it('rejects a day that is not part of the plan', () => {
    expect(swapDays(PLAN, MONDAY, '2027-01-01' as IsoDate)).toEqual({
      ok: false,
      error: { code: 'dayNotFound', date: '2027-01-01' },
    });
  });

  it('rejects a swap that would put a leftover before its dish and leaves the plan unchanged', () => {
    const plan: Plan = {
      startDate: MONDAY,
      days: [
        { date: MONDAY, entries: [{ kind: 'dish', dishId: D1 }] },
        { date: TUESDAY, entries: [{ kind: 'leftover', dishId: D1 }] },
      ],
    };
    const before = JSON.stringify(plan);

    expect(swapDays(plan, MONDAY, TUESDAY)).toEqual({
      ok: false,
      error: { code: 'leftoverBeforeDish', dishId: D1, date: MONDAY },
    });
    expect(JSON.stringify(plan)).toBe(before);
  });
});

describe('moveDayEntries', () => {
  it('moves the entries of an earlier day to a later position and shifts the others up', () => {
    const result = moveDayEntries(PLAN, MONDAY, WEDNESDAY);

    expect(result.ok && entriesOf(result.value)).toEqual([[D2], [D3], [D1]]);
    expect(result.ok && result.value.days.map((day) => day.date)).toEqual([
      MONDAY,
      TUESDAY,
      WEDNESDAY,
    ]);
  });

  it('moves the entries of a later day to an earlier position and shifts the others down', () => {
    const result = moveDayEntries(PLAN, WEDNESDAY, MONDAY);

    expect(result.ok && entriesOf(result.value)).toEqual([[D3], [D1], [D2]]);
  });

  it('keeps the plan when a day is moved to its own position', () => {
    expect(moveDayEntries(PLAN, TUESDAY, TUESDAY)).toEqual({ ok: true, value: PLAN });
  });

  it('rejects a day that is not part of the plan', () => {
    expect(moveDayEntries(PLAN, '2027-01-01' as IsoDate, MONDAY)).toEqual({
      ok: false,
      error: { code: 'dayNotFound', date: '2027-01-01' },
    });
  });

  it('rejects a move that would put a leftover before its dish', () => {
    const plan: Plan = {
      startDate: MONDAY,
      days: [
        { date: MONDAY, entries: [{ kind: 'dish', dishId: D1 }] },
        { date: TUESDAY, entries: [{ kind: 'dish', dishId: D2 }] },
        { date: WEDNESDAY, entries: [{ kind: 'leftover', dishId: D1 }] },
      ],
    };

    expect(moveDayEntries(plan, MONDAY, WEDNESDAY)).toEqual({
      ok: false,
      error: { code: 'leftoverBeforeDish', dishId: D1, date: TUESDAY },
    });
  });
});
