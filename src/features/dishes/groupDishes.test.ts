import { describe, expect, it } from 'vitest';
import type { Catalogue } from '../../domain/catalogue';
import type { CategoryId, DishId } from '../../domain/ids';
import { groupDishesByCategory, UNCATEGORISED_KEY } from './groupDishes';

const POTATOES = 'cat-potatoes' as CategoryId;
const PASTA = 'cat-pasta' as CategoryId;
const RICE = 'cat-rice' as CategoryId;

function dish(id: string, title: string, categoryIds: CategoryId[]) {
  return {
    id: id as DishId,
    title,
    categoryIds,
    ingredients: [],
    source: null,
    variant: null,
  };
}

const CATALOGUE: Catalogue = {
  categories: [
    { id: POTATOES, name: 'Potatoes' },
    { id: PASTA, name: 'Pasta' },
    { id: RICE, name: 'Rice' },
  ],
  dishes: [
    dish('d1', 'Rotkraut', [POTATOES, PASTA]),
    dish('d2', 'Gnocchi', [PASTA]),
    dish('d3', 'Curry', [RICE]),
    dish('d4', 'Fischstaebchen', [POTATOES]),
    dish('d5', 'Gemuese', []),
  ],
};

describe('groupDishesByCategory', () => {
  it('groups dishes under each of their categories in category order', () => {
    const groups = groupDishesByCategory(CATALOGUE, 'Uncategorised');

    expect(groups.map((group) => [group.name, group.dishes.map((d) => d.title)])).toEqual([
      ['Potatoes', ['Fischstaebchen', 'Rotkraut']],
      ['Pasta', ['Gnocchi', 'Rotkraut']],
      ['Rice', ['Curry']],
      ['Uncategorised', ['Gemuese']],
    ]);
  });

  it('sorts the dishes of a group by title', () => {
    const catalogue: Catalogue = {
      categories: [{ id: RICE, name: 'Rice' }],
      dishes: [dish('d1', 'Reis mit Erbsen', [RICE]), dish('d2', 'Curry', [RICE])],
    };

    const [group] = groupDishesByCategory(catalogue, 'Uncategorised');

    expect(group.dishes.map((d) => d.title)).toEqual(['Curry', 'Reis mit Erbsen']);
  });

  it('omits categories without dishes', () => {
    const catalogue: Catalogue = {
      categories: [
        { id: POTATOES, name: 'Potatoes' },
        { id: RICE, name: 'Rice' },
      ],
      dishes: [dish('d1', 'Curry', [RICE])],
    };

    expect(groupDishesByCategory(catalogue, 'Uncategorised').map((group) => group.name)).toEqual([
      'Rice',
    ]);
  });

  it('places dishes without category in a last uncategorised group', () => {
    const groups = groupDishesByCategory(CATALOGUE, 'Uncategorised');

    expect(groups.at(-1)).toEqual({
      key: UNCATEGORISED_KEY,
      name: 'Uncategorised',
      dishes: [CATALOGUE.dishes[4]],
    });
  });

  it('returns no groups for an empty catalogue', () => {
    expect(
      groupDishesByCategory({ categories: CATALOGUE.categories, dishes: [] }, 'Uncategorised'),
    ).toEqual([]);
  });
});
