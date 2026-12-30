import { describe, expect, it } from 'vitest';
import type { IsoDate } from './dates';
import type { DishId } from './ids';
import { addToDiscardArea, DISCARD_AREA, moveDish, removeDishFromWeek } from './weekMoves';
import { createWeekPlan, WEEK_LENGTH, type WeekPlan } from './week';

const MONDAY = '2026-12-28' as IsoDate;

const GNOCCHI = 'd1' as DishId;
const CURRY = 'd2' as DishId;
const RISOTTO = 'd3' as DishId;

function weekWith(dayDishIds: Record<number, DishId[]>, discarded: DishId[] = []): WeekPlan {
  const days = Array.from({ length: WEEK_LENGTH }, (_, index) => dayDishIds[index] ?? []);
  const result = createWeekPlan(MONDAY, days, discarded);
  if (!result.ok) {
    throw new Error('expected week to be valid');
  }
  return result.value;
}

function dishIdsOfDay(week: WeekPlan, index: number): readonly DishId[] {
  return week.days[index].dishIds;
}

describe('moveDish', () => {
  it('moves a dish from one day to another day', () => {
    const week = weekWith({ 0: [GNOCCHI] });

    const result = moveDish(week, GNOCCHI, 3);

    expect(result.ok && dishIdsOfDay(result.value, 0)).toEqual([]);
    expect(result.ok && dishIdsOfDay(result.value, 3)).toEqual([GNOCCHI]);
  });

  it('moves a dish from a day into the discard area', () => {
    const week = weekWith({ 2: [CURRY, GNOCCHI] });

    const result = moveDish(week, GNOCCHI, DISCARD_AREA);

    expect(result.ok && dishIdsOfDay(result.value, 2)).toEqual([CURRY]);
    expect(result.ok && result.value.discardedDishIds).toEqual([GNOCCHI]);
  });

  it('moves a dish from the discard area onto a day', () => {
    const week = weekWith({}, [RISOTTO]);

    const result = moveDish(week, RISOTTO, 5);

    expect(result.ok && result.value.discardedDishIds).toEqual([]);
    expect(result.ok && dishIdsOfDay(result.value, 5)).toEqual([RISOTTO]);
  });

  it('moves a dish between two days and keeps the other dishes', () => {
    const week = weekWith({ 0: [GNOCCHI], 1: [CURRY] });

    const result = moveDish(week, GNOCCHI, 1);

    expect(result.ok && dishIdsOfDay(result.value, 0)).toEqual([]);
    expect(result.ok && dishIdsOfDay(result.value, 1)).toEqual([CURRY, GNOCCHI]);
  });

  it('keeps a dish in the week when moved to its own day', () => {
    const week = weekWith({ 4: [GNOCCHI] });

    const result = moveDish(week, GNOCCHI, 4);

    expect(result.ok && dishIdsOfDay(result.value, 4)).toEqual([GNOCCHI]);
  });

  it('never places a dish on two places at once', () => {
    const week = weekWith({ 0: [GNOCCHI] }, [CURRY]);

    const result = moveDish(week, GNOCCHI, DISCARD_AREA);

    const placements = result.ok
      ? [...result.value.days.flatMap((day) => day.dishIds), ...result.value.discardedDishIds]
      : [];
    expect(placements.filter((id) => id === GNOCCHI)).toEqual([GNOCCHI]);
  });

  it('rejects a dish that is not in the week', () => {
    const week = weekWith({ 0: [GNOCCHI] });

    expect(moveDish(week, CURRY, 1)).toEqual({
      ok: false,
      error: { code: 'dishNotInWeek', dishId: CURRY },
    });
  });

  it('rejects a day index outside the week', () => {
    const week = weekWith({ 0: [GNOCCHI] });

    expect(moveDish(week, GNOCCHI, WEEK_LENGTH)).toEqual({
      ok: false,
      error: { code: 'dayNotFound', dayIndex: WEEK_LENGTH },
    });
    expect(moveDish(week, GNOCCHI, -1)).toEqual({
      ok: false,
      error: { code: 'dayNotFound', dayIndex: -1 },
    });
  });

  it('does not change the week it was given', () => {
    const week = weekWith({ 0: [GNOCCHI] });

    moveDish(week, GNOCCHI, DISCARD_AREA);

    expect(dishIdsOfDay(week, 0)).toEqual([GNOCCHI]);
  });
});

describe('addToDiscardArea', () => {
  it('adds dishes that are not in the week to the discard area', () => {
    const week = weekWith({ 0: [GNOCCHI] });

    const result = addToDiscardArea(week, [GNOCCHI, CURRY]);

    expect(result.discardedDishIds).toEqual([CURRY]);
    expect(dishIdsOfDay(result, 0)).toEqual([GNOCCHI]);
  });

  it('keeps the week unchanged when all dishes are already in it', () => {
    const week = weekWith({ 0: [GNOCCHI] }, [CURRY]);

    expect(addToDiscardArea(week, [GNOCCHI, CURRY])).toEqual(week);
  });
});

describe('removeDishFromWeek', () => {
  it('removes a dish from its day and from the discard area', () => {
    const week = weekWith({ 1: [GNOCCHI, CURRY] }, [RISOTTO]);

    expect(dishIdsOfDay(removeDishFromWeek(week, GNOCCHI), 1)).toEqual([CURRY]);
    expect(removeDishFromWeek(week, RISOTTO).discardedDishIds).toEqual([]);
  });
});
