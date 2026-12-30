import { describe, expect, it } from 'vitest';
import type { CategoryId, DishId } from './ids';
import type { Catalogue } from './catalogue';
import { pickDish, unpickDish } from './picks';

const GNOCCHI = 'd1' as DishId;
const CURRY = 'd2' as DishId;

const CATALOGUE: Catalogue = {
  categories: [{ id: 'cat' as CategoryId, name: 'Pasta' }],
  dishes: [
    {
      id: GNOCCHI,
      title: 'Gnocchi',
      categoryIds: [],
      ingredients: [],
      source: null,
      variant: null,
    },
    { id: CURRY, title: 'Curry', categoryIds: [], ingredients: [], source: null, variant: null },
  ],
};

describe('pickDish', () => {
  it('adds a dish of the catalogue to the picks', () => {
    expect(pickDish(CATALOGUE, [GNOCCHI], CURRY)).toEqual({ ok: true, value: [GNOCCHI, CURRY] });
  });

  it('keeps a dish that is already picked only once', () => {
    expect(pickDish(CATALOGUE, [GNOCCHI], GNOCCHI)).toEqual({ ok: true, value: [GNOCCHI] });
  });

  it('rejects a dish that is not in the catalogue', () => {
    expect(pickDish(CATALOGUE, [], 'missing' as DishId)).toEqual({
      ok: false,
      error: { code: 'dishNotFound', dishId: 'missing' },
    });
  });

  it('copies the picks so that the input is not changed', () => {
    const picked = [GNOCCHI];

    pickDish(CATALOGUE, picked, CURRY);

    expect(picked).toEqual([GNOCCHI]);
  });
});

describe('unpickDish', () => {
  it('removes the dish from the picks and keeps the others', () => {
    expect(unpickDish([GNOCCHI, CURRY], GNOCCHI)).toEqual([CURRY]);
  });

  it('leaves the picks unchanged when the dish is not picked', () => {
    expect(unpickDish([CURRY], GNOCCHI)).toEqual([CURRY]);
  });
});
