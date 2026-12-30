import { describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { createEmptyWeekPlan, createWeekPlan, WEEK_LENGTH } from '../../domain/week';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { DISCARD_AREA } from '../../domain/weekMoves';
import { dropDishFromWeek, moveDishInWeek, prepareWeek } from './weekActions';

const TODAY = '2026-01-05' as IsoDate;
const ROTKRAUT = 'd1' as DishId;
const GNOCCHI = 'd2' as DishId;
const GEMUESEPFANNE = 'd3' as DishId;

function fixedRandom(): () => number {
  return () => 0;
}

function weekWithDiscard(discarded: DishId[]) {
  const days = Array.from({ length: WEEK_LENGTH }, () => [] as DishId[]);
  const result = createWeekPlan(TODAY, days, discarded);
  if (!result.ok) {
    throw new Error('expected week to be valid');
  }
  return result.value;
}

describe('prepareWeek', () => {
  it('creates a week from the picked meals when no week exists', () => {
    const week = prepareWeek(CATALOGUE_FIXTURE, null, [ROTKRAUT, GNOCCHI], TODAY, fixedRandom());

    expect(week?.startDate).toBe(TODAY);
    expect(week?.days.flatMap((day) => day.dishIds).sort()).toEqual([GNOCCHI, ROTKRAUT].sort());
    expect(week?.discardedDishIds).toEqual([]);
  });

  it('creates no week when nothing is picked', () => {
    expect(prepareWeek(CATALOGUE_FIXTURE, null, [], TODAY, fixedRandom())).toBeNull();
  });

  it('ignores picked dishes that are not in the catalogue', () => {
    const week = prepareWeek(CATALOGUE_FIXTURE, null, ['missing' as DishId], TODAY, fixedRandom());

    expect(week?.days.flatMap((day) => day.dishIds)).toEqual([]);
  });

  it('adds meals picked later to the discard area of an existing week', () => {
    const existing = weekWithDiscard([ROTKRAUT]);

    const week = prepareWeek(
      CATALOGUE_FIXTURE,
      existing,
      [ROTKRAUT, GNOCCHI],
      TODAY,
      fixedRandom(),
    );

    expect(week?.discardedDishIds).toEqual([ROTKRAUT, GNOCCHI]);
  });

  it('keeps the existing week when no meal was picked since', () => {
    const existing = createEmptyWeekPlan(TODAY);

    expect(prepareWeek(CATALOGUE_FIXTURE, existing, [], TODAY, fixedRandom())).toEqual(existing);
  });
});

describe('dropDishFromWeek', () => {
  it('removes the dish from the week', () => {
    const week = weekWithDiscard([GNOCCHI, GEMUESEPFANNE]);

    expect(dropDishFromWeek(week, GNOCCHI)?.discardedDishIds).toEqual([GEMUESEPFANNE]);
  });

  it('keeps the absence of a week', () => {
    expect(dropDishFromWeek(null, GNOCCHI)).toBeNull();
  });
});

describe('moveDishInWeek', () => {
  it('moves the dish inside the week', () => {
    const week = weekWithDiscard([GNOCCHI]);

    const result = moveDishInWeek(week, GNOCCHI, 0);

    expect(result.ok && result.value?.days[0].dishIds).toEqual([GNOCCHI]);
    expect(result.ok && result.value?.discardedDishIds).toEqual([]);
  });

  it('reports a dish that is not in the week', () => {
    expect(moveDishInWeek(weekWithDiscard([]), GNOCCHI, DISCARD_AREA)).toEqual({
      ok: false,
      error: { code: 'dishNotInWeek', dishId: GNOCCHI },
    });
  });

  it('does nothing when there is no week', () => {
    expect(moveDishInWeek(null, GNOCCHI, 0)).toEqual({ ok: true, value: null });
  });
});
