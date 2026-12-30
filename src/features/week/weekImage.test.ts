import { describe, expect, it, beforeEach } from 'vitest';
import type { Catalogue } from '../../domain/catalogue';
import type { IsoDate } from '../../domain/dates';
import type { DishId } from '../../domain/ids';
import { createEmptyWeekPlan, createWeekPlan, WEEK_LENGTH, type WeekPlan } from '../../domain/week';
import { setActiveLanguage } from '../../i18n/translator';
import { CATALOGUE_FIXTURE } from '../../test/catalogueFixture';
import { weekImageDays } from './weekImage';

const MONDAY = '2026-12-28' as IsoDate;
const PASTINAKEN = 'd4' as DishId;

const CATALOGUE: Catalogue = {
  ...CATALOGUE_FIXTURE,
  dishes: [
    ...CATALOGUE_FIXTURE.dishes,
    {
      id: PASTINAKEN,
      title: 'Rotkraut mit Kartoffelstock',
      categoryIds: [],
      ingredients: ['Rotkraut', 'Kartoffeln'],
      source: 'Das grosse Buch, Seite 122',
      variant: 'Pastinakenmarroni',
    },
  ],
};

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

  it('lists the menus of a day in the order of the week', () => {
    const days = weekImageDays(CATALOGUE, weekWith({ 0: ['d2' as DishId, 'd1' as DishId] }));

    expect(days[0].menus.map((menu) => menu.title)).toEqual(['Gnocchi', 'Rotkraut']);
  });

  it('leaves out days without menus', () => {
    const days = weekImageDays(CATALOGUE, weekWith({ 1: ['d1' as DishId], 4: ['d2' as DishId] }));

    expect(days.map((day) => day.menus[0].title)).toEqual(['Rotkraut', 'Gnocchi']);
    expect(weekImageDays(CATALOGUE, createEmptyWeekPlan(MONDAY))).toEqual([]);
  });

  it('uses the full date as heading without a today label', () => {
    const [english] = weekImageDays(CATALOGUE, weekWith({ 3: ['d1' as DishId] }));
    setActiveLanguage('de');
    const [german] = weekImageDays(CATALOGUE, weekWith({ 3: ['d1' as DishId] }));

    expect(english.heading).toMatch(/^Thursday, .*31/);
    expect(english.heading).toContain('December');
    expect(german.heading).toBe('Donnerstag, 31. Dezember');
  });

  it('includes source, ingredients and the labelled variant of a menu', () => {
    const [day] = weekImageDays(CATALOGUE, weekWith({ 0: [PASTINAKEN] }));
    setActiveLanguage('de');
    const [germanDay] = weekImageDays(CATALOGUE, weekWith({ 0: [PASTINAKEN] }));

    expect(day.menus[0]).toEqual({
      title: 'Rotkraut mit Kartoffelstock',
      source: 'Das grosse Buch, Seite 122',
      ingredients: ['Rotkraut', 'Kartoffeln'],
      variant: 'Variant: Pastinakenmarroni',
    });
    expect(germanDay.menus[0].variant).toBe('Variante: Pastinakenmarroni');
  });

  it('omits empty optional fields', () => {
    const [day] = weekImageDays(CATALOGUE, weekWith({ 0: ['d2' as DishId] }));

    expect(day.menus[0]).toEqual({ title: 'Gnocchi', ingredients: [] });
  });

  it('leaves out the discard area', () => {
    const days = weekImageDays(CATALOGUE, weekWith({ 0: ['d1' as DishId] }, ['d3' as DishId]));

    expect(days.flatMap((day) => day.menus.map((menu) => menu.title))).not.toContain(
      'Gemüsepfanne',
    );
  });
});
