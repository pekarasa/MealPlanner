import { describe, expect, it } from 'vitest';
import type { Dish } from './catalogue';
import type { DishId } from './ids';
import { searchDishes } from './search';

function dish(id: string, title: string, ingredients: string[] = []): Dish {
  return {
    id: id as DishId,
    title,
    categoryIds: [],
    ingredients,
    source: null,
    variant: null,
  };
}

const DISHES = [
  dish('d1', 'Fischstäbchen', ['Spinach', 'Fish sticks', 'Boiled potatoes']),
  dish('d2', 'Rotkraut mit Kartoffelstock'),
  dish('d3', 'Gnocchi', ['Potatoes', 'Flour']),
];

function titles(dishes: Dish[]): string[] {
  return dishes.map((item) => item.title);
}

describe('searchDishes', () => {
  it('returns all dishes for an empty or blank query', () => {
    expect(titles(searchDishes(DISHES, ''))).toEqual([
      'Fischstäbchen',
      'Rotkraut mit Kartoffelstock',
      'Gnocchi',
    ]);
    expect(titles(searchDishes(DISHES, '   '))).toHaveLength(3);
  });

  it('finds dishes by part of their title', () => {
    expect(titles(searchDishes(DISHES, 'stäb'))).toEqual(['Fischstäbchen']);
  });

  it('finds dishes by an ingredient', () => {
    expect(titles(searchDishes(DISHES, 'flour'))).toEqual(['Gnocchi']);
  });

  it('ignores case and surrounding spaces', () => {
    expect(titles(searchDishes(DISHES, '  SPINACH  '))).toEqual(['Fischstäbchen']);
  });

  it('requires every word to match, possibly in different fields', () => {
    expect(titles(searchDishes(DISHES, 'gnocchi flour'))).toEqual(['Gnocchi']);
    expect(titles(searchDishes(DISHES, 'gnocchi spinach'))).toEqual([]);
  });

  it('matches a term in the title or in the ingredients of a dish', () => {
    expect(titles(searchDishes(DISHES, 'kartoffel'))).toEqual(['Rotkraut mit Kartoffelstock']);
    expect(titles(searchDishes(DISHES, 'potatoes'))).toEqual(['Fischstäbchen', 'Gnocchi']);
  });

  it('returns no dishes when nothing matches', () => {
    expect(searchDishes(DISHES, 'pizza')).toEqual([]);
  });

  it('does not change the dishes it was given', () => {
    const copy = [...DISHES];

    searchDishes(DISHES, 'gnocchi');

    expect(DISHES).toEqual(copy);
  });
});
