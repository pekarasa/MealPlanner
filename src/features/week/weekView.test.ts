import { beforeEach, describe, expect, it } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { createEmptyWeekPlan, createWeekPlan, WEEK_LENGTH, type WeekPlan } from '../../domain/week';
import { setActiveLanguage } from '../../i18n/translator';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { dishColour } from '../home/categoryColours';
import { WEEK_TEXT } from './messages';
import { discardedDishes, weekDayViews } from './weekView';

const MONDAY = '2026-12-28' as IsoDate;
const ROTKRAUT = 'd1' as DishId;
const GNOCCHI = 'd2' as DishId;

function weekWith(dayDishIds: Record<number, DishId[]>, discarded: DishId[] = []): WeekPlan {
  const days = Array.from({ length: WEEK_LENGTH }, (_, index) => dayDishIds[index] ?? []);
  const result = createWeekPlan(MONDAY, days, discarded);
  if (!result.ok) {
    throw new Error('expected week to be valid');
  }
  return result.value;
}

describe('weekDayViews', () => {
  beforeEach(() => {
    setActiveLanguage('en');
  });

  it('labels the first day as today and the others by weekday', () => {
    const views = weekDayViews(CATALOGUE_FIXTURE, createEmptyWeekPlan(MONDAY));

    expect(views).toHaveLength(WEEK_LENGTH);
    expect(views[0].label).toBe(WEEK_TEXT.today);
    expect(views[1].label).toBe('Tu');
  });

  it('lists the dishes of each day and tints the day with their category colour', () => {
    const views = weekDayViews(CATALOGUE_FIXTURE, weekWith({ 2: [GNOCCHI] }));

    expect(views[2].dishes.map((dish) => dish.title)).toEqual(['Gnocchi']);
    expect(views[2].tint).toEqual(dishColour(CATALOGUE_FIXTURE, CATALOGUE_FIXTURE.dishes[1]));
  });

  it('has no tint on an empty day', () => {
    const views = weekDayViews(CATALOGUE_FIXTURE, createEmptyWeekPlan(MONDAY));

    expect(views[3].tint).toBeNull();
  });
});

describe('discardedDishes', () => {
  it('returns the dishes of the discard area', () => {
    const week = weekWith({}, [ROTKRAUT]);

    expect(discardedDishes(CATALOGUE_FIXTURE, week).map((dish) => dish.title)).toEqual([
      'Rotkraut',
    ]);
  });
});
