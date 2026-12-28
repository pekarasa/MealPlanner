import { describe, expect, it } from 'vitest';
import type { Catalogue } from '../../domain/catalogue';
import type { CategoryId, DishId } from '../../domain/ids';
import type { ExchangeDocument } from './exchangeFormat';
import { mergeExchangeDocument } from './mergeExchange';

const POTATOES = 'cat-potatoes' as CategoryId;

const EXISTING: Catalogue = {
  categories: [{ id: POTATOES, name: 'Potatoes' }],
  dishes: [
    {
      id: 'd-existing' as DishId,
      title: 'Gnocchi',
      categoryIds: [POTATOES],
      ingredients: ['Flour'],
      source: 'Own book',
      variant: null,
    },
  ],
};

function sequentialIds(): () => string {
  let next = 0;
  return () => {
    next += 1;
    return `new-${next}`;
  };
}

function document(overrides: Partial<ExchangeDocument> = {}): ExchangeDocument {
  return { version: 1, categories: [], dishes: [], ...overrides };
}

function mergeOk(catalogue: Catalogue, input: ExchangeDocument) {
  const result = mergeExchangeDocument(catalogue, input, sequentialIds());
  if (!result.ok) {
    throw new Error(`expected merge to succeed: ${JSON.stringify(result.error)}`);
  }
  return result.value;
}

describe('mergeExchangeDocument', () => {
  it('adds new dishes with their categories, ingredients, source and variant', () => {
    const outcome = mergeOk(
      EXISTING,
      document({
        dishes: [
          {
            title: 'Rotkraut',
            categories: ['Potatoes'],
            ingredients: ['Red cabbage', 'Potatoes'],
            source: 'Koenemann p. 192',
            variant: 'Pastinakemarroni',
          },
        ],
      }),
    );

    expect(outcome.catalogue.dishes[1]).toEqual({
      id: 'new-1',
      title: 'Rotkraut',
      categoryIds: [POTATOES],
      ingredients: ['Red cabbage', 'Potatoes'],
      source: 'Koenemann p. 192',
      variant: 'Pastinakemarroni',
    });
    expect(outcome.summary).toEqual({ addedCategories: 0, addedDishes: 1, skippedDishes: 0 });
  });

  it('creates categories that are missing from the catalogue', () => {
    const outcome = mergeOk(
      EXISTING,
      document({
        categories: ['Rice'],
        dishes: [
          { title: 'Curry', categories: ['Spices'], ingredients: [], source: null, variant: null },
        ],
      }),
    );

    expect(outcome.catalogue.categories.map((category) => category.name)).toEqual([
      'Potatoes',
      'Rice',
      'Spices',
    ]);
    expect(outcome.summary.addedCategories).toBe(2);
    expect(outcome.catalogue.dishes[1].categoryIds).toEqual([outcome.catalogue.categories[2].id]);
  });

  it('reuses existing categories whose names differ only in case or spacing', () => {
    const outcome = mergeOk(
      EXISTING,
      document({
        categories: [' potatoes '],
        dishes: [
          {
            title: 'Rösti',
            categories: ['POTATOES'],
            ingredients: [],
            source: null,
            variant: null,
          },
        ],
      }),
    );

    expect(outcome.catalogue.categories).toHaveLength(1);
    expect(outcome.catalogue.dishes[1].categoryIds).toEqual([POTATOES]);
    expect(outcome.summary.addedCategories).toBe(0);
  });

  it('skips a dish whose title already exists, ignoring case and spacing', () => {
    const outcome = mergeOk(
      EXISTING,
      document({
        dishes: [
          {
            title: '  gnocchi ',
            categories: [],
            ingredients: ['Other'],
            source: null,
            variant: null,
          },
        ],
      }),
    );

    expect(outcome.catalogue.dishes).toEqual(EXISTING.dishes);
    expect(outcome.summary).toEqual({ addedCategories: 0, addedDishes: 0, skippedDishes: 1 });
  });

  it('adds a title only once when it appears twice in the import', () => {
    const dish = { title: 'Reis', categories: [], ingredients: [], source: null, variant: null };

    const outcome = mergeOk(EXISTING, document({ dishes: [dish, { ...dish, title: 'REIS' }] }));

    expect(outcome.catalogue.dishes.map((d) => d.title)).toEqual(['Gnocchi', 'Reis']);
    expect(outcome.summary).toEqual({ addedCategories: 0, addedDishes: 1, skippedDishes: 1 });
  });

  it('returns the catalogue unchanged for an empty import', () => {
    const outcome = mergeOk(EXISTING, document());

    expect(outcome).toEqual({
      catalogue: EXISTING,
      summary: { addedCategories: 0, addedDishes: 0, skippedDishes: 0 },
    });
  });

  it('does not change the catalogue it was given', () => {
    mergeOk(
      EXISTING,
      document({
        categories: ['Rice'],
        dishes: [
          { title: 'Reis', categories: ['Rice'], ingredients: [], source: null, variant: null },
        ],
      }),
    );

    expect(EXISTING.categories).toHaveLength(1);
    expect(EXISTING.dishes).toHaveLength(1);
  });
});
