import type { Catalogue } from '../domain/catalogue';
import type { CategoryId, DishId } from '../domain/ids';

export const POTATOES = 'cat-potatoes' as CategoryId;
export const PASTA = 'cat-pasta' as CategoryId;

export const CATALOGUE_FIXTURE: Catalogue = {
  categories: [
    { id: POTATOES, name: 'Potatoes' },
    { id: PASTA, name: 'Pasta' },
  ],
  dishes: [
    {
      id: 'd1' as DishId,
      title: 'Rotkraut',
      categoryIds: [POTATOES, PASTA],
      ingredients: [],
      source: null,
      variant: null,
    },
    {
      id: 'd2' as DishId,
      title: 'Gnocchi',
      categoryIds: [PASTA],
      ingredients: [],
      source: null,
      variant: null,
    },
    {
      id: 'd3' as DishId,
      title: 'Gemüsepfanne',
      categoryIds: [],
      ingredients: [],
      source: null,
      variant: null,
    },
  ],
};
