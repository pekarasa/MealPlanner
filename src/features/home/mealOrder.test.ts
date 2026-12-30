import { describe, expect, it } from 'vitest';
import type { Catalogue, Dish } from '../../domain/catalogue';
import type { CategoryId, DishId } from '../../domain/ids';
import { CATALOGUE_FIXTURE, PASTA, POTATOES } from '../../test/catalogueFixture';
import { listMeals } from './mealOrder';

function dish(id: string, title: string, categoryIds: readonly CategoryId[]): Dish {
  return { id: id as DishId, title, categoryIds, ingredients: [], source: null, variant: null };
}

function titles(dishes: readonly Dish[]): string[] {
  return dishes.map((entry) => entry.title);
}

describe('listMeals', () => {
  it('sorts by category in catalogue order with uncategorised dishes last', () => {
    expect(titles(listMeals(CATALOGUE_FIXTURE, []))).toEqual([
      'Rotkraut',
      'Gnocchi',
      'Gemüsepfanne',
    ]);
  });

  it('sorts alphabetically within a category', () => {
    const catalogue: Catalogue = {
      categories: CATALOGUE_FIXTURE.categories,
      dishes: [
        dish('a', 'Spaghetti', [PASTA]),
        dish('b', 'Zucchini', []),
        dish('c', 'Rösti', [POTATOES]),
        dish('d', 'Gnocchi', [PASTA]),
        dish('e', 'Apfelstrudel', []),
        dish('f', 'Kartoffelstock', [POTATOES]),
      ],
    };

    expect(titles(listMeals(catalogue, []))).toEqual([
      'Kartoffelstock',
      'Rösti',
      'Gnocchi',
      'Spaghetti',
      'Apfelstrudel',
      'Zucchini',
    ]);
  });

  it('excludes picked dishes', () => {
    expect(titles(listMeals(CATALOGUE_FIXTURE, ['d1' as DishId]))).toEqual([
      'Gnocchi',
      'Gemüsepfanne',
    ]);
  });

  it('does not change the catalogue', () => {
    const original = [...CATALOGUE_FIXTURE.dishes];

    listMeals(CATALOGUE_FIXTURE, []);

    expect(CATALOGUE_FIXTURE.dishes).toEqual(original);
  });
});
