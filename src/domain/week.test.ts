import { describe, expect, it } from 'vitest';
import type { IsoDate } from './dates';
import type { DishId } from './ids';
import { createEmptyWeekPlan, createWeekPlan, WEEK_LENGTH } from './week';

const MONDAY = '2026-12-28' as IsoDate;
const TUESDAY = '2026-12-29' as IsoDate;
const SUNDAY = '2027-01-03' as IsoDate;

const GNOCCHI = 'd1' as DishId;
const CURRY = 'd2' as DishId;
const RISOTTO = 'd3' as DishId;

function emptyDays(): DishId[][] {
  return Array.from({ length: WEEK_LENGTH }, () => []);
}

describe('createEmptyWeekPlan', () => {
  it('creates seven days starting at the start date without dishes', () => {
    const week = createEmptyWeekPlan(MONDAY);

    expect(week.startDate).toBe(MONDAY);
    expect(week.days).toHaveLength(WEEK_LENGTH);
    expect(week.days[0]).toEqual({ date: MONDAY, dishIds: [] });
    expect(week.days[WEEK_LENGTH - 1]).toEqual({ date: SUNDAY, dishIds: [] });
    expect(week.discardedDishIds).toEqual([]);
  });
});

describe('createWeekPlan', () => {
  it('creates a week with dishes on days and in the discard area', () => {
    const days = emptyDays();
    days[0] = [GNOCCHI];
    days[1] = [CURRY, RISOTTO];

    const result = createWeekPlan(MONDAY, days, []);

    expect(result.ok && result.value.days.slice(0, 2)).toEqual([
      { date: MONDAY, dishIds: [GNOCCHI] },
      { date: TUESDAY, dishIds: [CURRY, RISOTTO] },
    ]);
  });

  it('keeps discarded dishes in the discard area', () => {
    const result = createWeekPlan(MONDAY, emptyDays(), [GNOCCHI]);

    expect(result.ok && result.value.discardedDishIds).toEqual([GNOCCHI]);
  });

  it('rejects a week that does not have exactly seven days', () => {
    expect(createWeekPlan(MONDAY, emptyDays().slice(1), [])).toEqual({
      ok: false,
      error: { code: 'wrongDayCount', count: WEEK_LENGTH - 1 },
    });
  });

  it('rejects a dish that appears on two days', () => {
    const days = emptyDays();
    days[0] = [GNOCCHI];
    days[4] = [GNOCCHI];

    expect(createWeekPlan(MONDAY, days, [])).toEqual({
      ok: false,
      error: { code: 'dishPlacedTwice', dishId: GNOCCHI },
    });
  });

  it('rejects a dish that is on a day and in the discard area', () => {
    const days = emptyDays();
    days[2] = [CURRY];

    expect(createWeekPlan(MONDAY, days, [CURRY])).toEqual({
      ok: false,
      error: { code: 'dishPlacedTwice', dishId: CURRY },
    });
  });

  it('copies the input so that later changes do not leak in', () => {
    const days = emptyDays();
    const discarded = [CURRY];
    const result = createWeekPlan(MONDAY, days, discarded);

    days[0].push(GNOCCHI);
    discarded.push(RISOTTO);

    expect(result.ok && result.value.days[0].dishIds).toEqual([]);
    expect(result.ok && result.value.discardedDishIds).toEqual([CURRY]);
  });
});
