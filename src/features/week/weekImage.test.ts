import { describe, expect, it, beforeEach } from 'vitest';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { createEmptyWeekPlan, createWeekPlan, WEEK_LENGTH, type WeekPlan } from '../../domain/week';
import { setActiveLanguage } from '../../i18n/translator';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { WEEK_TEXT } from './messages';
import { weekImageDays } from './weekImage';

const MONDAY = '2026-12-28' as IsoDate;

function weekWith(dayDishIds: Record<number, DishId[]>, discarded: DishId[] = []): WeekPlan {
  const days = Array.from({ length: WEEK_LENGTH }, (_, index) => dayDishIds[index] ?? []);
  const result = createWeekPlan(MONDAY, days, discarded);
  if (!result.ok) {
    throw new Error('expected week to be valid');
  }
  return result.value;
}

describe('weekImageDays', () => {
  beforeEach(() => {
    setActiveLanguage('en');
  });

  it('creates one entry per day with the dish titles', () => {
    const days = weekImageDays(
      CATALOGUE_FIXTURE,
      weekWith({ 0: ['d1' as DishId, 'd2' as DishId] }),
    );

    expect(days).toHaveLength(WEEK_LENGTH);
    expect(days[0].items).toEqual(['Rotkraut', 'Gnocchi']);
    expect(days[0].heading).toContain('December 28');
  });

  it('marks an empty day as having no meal', () => {
    const days = weekImageDays(CATALOGUE_FIXTURE, createEmptyWeekPlan(MONDAY));

    expect(days[1].items).toEqual([WEEK_TEXT.dayEmpty]);
  });

  it('leaves out the discard area', () => {
    const days = weekImageDays(CATALOGUE_FIXTURE, weekWith({}, ['d3' as DishId]));

    expect(days.flatMap((day) => day.items)).not.toContain('Gemüsepfanne');
  });
});
