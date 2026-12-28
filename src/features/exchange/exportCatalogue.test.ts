import { describe, expect, it } from 'vitest';
import type { Catalogue } from '../../domain/catalogue';
import type { CategoryId, DishId } from '../../domain/ids';
import { exportCatalogue, toExchangeDocument } from './exportCatalogue';

const POTATOES = 'cat-potatoes' as CategoryId;
const PASTA = 'cat-pasta' as CategoryId;

const CATALOGUE: Catalogue = {
  categories: [
    { id: POTATOES, name: 'Potatoes' },
    { id: PASTA, name: 'Pasta' },
  ],
  dishes: [
    {
      id: 'd1' as DishId,
      title: 'Fischstäbchen',
      categoryIds: [POTATOES],
      ingredients: ['Spinach', 'Fish sticks', 'Boiled potatoes', 'Tartar sauce'],
      source: null,
      variant: null,
    },
    {
      id: 'd2' as DishId,
      title: 'Rotkraut mit Kartoffelstock oder Spätzli',
      categoryIds: [POTATOES, PASTA],
      ingredients: [],
      source: 'Könemann p. 192',
      variant: 'Pastinakemarroni',
    },
    {
      id: 'd3' as DishId,
      title: 'Gnocchi',
      categoryIds: [],
      ingredients: [],
      source: null,
      variant: null,
    },
  ],
};

describe('toExchangeDocument', () => {
  it('writes version 1 with category names instead of ids', () => {
    const document = toExchangeDocument(CATALOGUE);

    expect(document.version).toBe(1);
    expect(document.categories).toEqual(['Potatoes', 'Pasta']);
    expect(document.dishes[1].categories).toEqual(['Potatoes', 'Pasta']);
  });

  it('keeps the title, ingredients, source and variant of each dish', () => {
    const document = toExchangeDocument(CATALOGUE);

    expect(document.dishes[0]).toEqual({
      title: 'Fischstäbchen',
      categories: ['Potatoes'],
      ingredients: ['Spinach', 'Fish sticks', 'Boiled potatoes', 'Tartar sauce'],
      source: null,
      variant: null,
    });
    expect(document.dishes[1]).toMatchObject({
      source: 'Könemann p. 192',
      variant: 'Pastinakemarroni',
    });
  });

  it('exports dishes without category with an empty category list', () => {
    expect(toExchangeDocument(CATALOGUE).dishes[2].categories).toEqual([]);
  });

  it('does not share the ingredient array with the catalogue', () => {
    const document = toExchangeDocument(CATALOGUE);

    expect(document.dishes[0].ingredients).not.toBe(CATALOGUE.dishes[0].ingredients);
  });

  it('throws when a dish references a category that does not exist', () => {
    const broken: Catalogue = {
      categories: [],
      dishes: [{ ...CATALOGUE.dishes[0], categoryIds: [POTATOES] }],
    };

    expect(() => toExchangeDocument(broken)).toThrow(
      'dish references unknown category "cat-potatoes"',
    );
  });
});

describe('exportCatalogue', () => {
  it('returns the document as pretty-printed JSON', () => {
    const json = exportCatalogue(CATALOGUE);

    expect(JSON.parse(json)).toEqual(toExchangeDocument(CATALOGUE));
    expect(json).toContain('\n  "version": 1');
  });

  it('exports an empty catalogue without dishes', () => {
    const json = exportCatalogue({ categories: [], dishes: [] });

    expect(JSON.parse(json)).toEqual({ version: 1, categories: [], dishes: [] });
  });
});
