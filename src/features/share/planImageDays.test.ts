import { describe, expect, it } from 'vitest';
import type { Catalogue } from '../../domain/catalogue';
import type { IsoDate } from '../../domain/dates';
import type { CategoryId, DishId } from '../../domain/ids';
import type { Plan } from '../../domain/plan';
import { planImageDays } from './planImageDays';

const CATALOGUE: Catalogue = {
  categories: [{ id: 'cat' as CategoryId, name: 'Pasta' }],
  dishes: [
    {
      id: 'd1' as DishId,
      title: 'Gnocchi',
      categoryIds: [],
      ingredients: [],
      source: null,
      variant: null,
    },
    {
      id: 'd2' as DishId,
      title: 'Rotkraut',
      categoryIds: [],
      ingredients: [],
      source: null,
      variant: null,
    },
  ],
};

describe('planImageDays', () => {
  it('names each day with its weekday and date', () => {
    const plan: Plan = {
      startDate: '2026-12-28' as IsoDate,
      days: [{ date: '2026-12-28' as IsoDate, entries: [] }],
    };

    expect(planImageDays(plan, CATALOGUE)[0].heading).toBe('Monday, 2026-12-28');
  });

  it('lists dishes and marks leftovers as rest', () => {
    const plan: Plan = {
      startDate: '2026-12-28' as IsoDate,
      days: [
        {
          date: '2026-12-28' as IsoDate,
          entries: [{ kind: 'dish', dishId: 'd1' as DishId }],
        },
        {
          date: '2026-12-29' as IsoDate,
          entries: [
            { kind: 'dish', dishId: 'd2' as DishId },
            { kind: 'leftover', dishId: 'd1' as DishId },
          ],
        },
      ],
    };

    expect(planImageDays(plan, CATALOGUE).map((day) => day.items)).toEqual([
      ['Gnocchi'],
      ['Rotkraut', 'Rest: Gnocchi'],
    ]);
  });

  it('marks an empty day as nothing planned', () => {
    const plan: Plan = {
      startDate: '2026-12-28' as IsoDate,
      days: [{ date: '2026-12-28' as IsoDate, entries: [] }],
    };

    expect(planImageDays(plan, CATALOGUE)[0].items).toEqual(['Nothing planned']);
  });
});
