import { describe, expect, it } from 'vitest';
import type { Catalogue } from './catalogue';
import { addDish, removeDish, updateDish, type DishDraft } from './dishes';
import type { CategoryId, DishId } from './ids';

const POTATOES = 'cat-potatoes' as CategoryId;
const RICE = 'cat-rice' as CategoryId;

function sequentialIds(): () => string {
  let next = 0;
  return () => {
    next += 1;
    return `dish-${next}`;
  };
}

function catalogueWithCategories(): Catalogue {
  return {
    categories: [
      { id: POTATOES, name: 'Potatoes' },
      { id: RICE, name: 'Rice' },
    ],
    dishes: [],
  };
}

function draft(overrides: Partial<DishDraft> = {}): DishDraft {
  return {
    title: 'Fischstaebchen',
    categoryIds: [POTATOES],
    ingredients: [],
    source: '',
    variant: '',
    ...overrides,
  };
}

function addOne(
  catalogue: Catalogue,
  overrides: Partial<DishDraft> = {},
  generate: () => string = sequentialIds(),
): Catalogue {
  const result = addDish(catalogue, draft(overrides), generate);
  if (!result.ok) {
    throw new Error(`expected dish to be added: ${JSON.stringify(result.error)}`);
  }
  return result.value;
}

describe('addDish', () => {
  it('adds a dish with a generated id', () => {
    const result = addDish(catalogueWithCategories(), draft(), sequentialIds());

    expect(result).toEqual({
      ok: true,
      value: {
        categories: catalogueWithCategories().categories,
        dishes: [
          {
            id: 'dish-1',
            title: 'Fischstaebchen',
            categoryIds: [POTATOES],
            ingredients: [],
            source: null,
            variant: null,
          },
        ],
      },
    });
  });

  it('trims the title and turns empty optional fields into null', () => {
    const catalogue = addOne(catalogueWithCategories(), {
      title: '  Gnocchi  ',
      source: '   ',
      variant: ' Pastinake ',
    });

    expect(catalogue.dishes[0]).toMatchObject({
      title: 'Gnocchi',
      source: null,
      variant: 'Pastinake',
    });
  });

  it('rejects a title that is empty after trimming', () => {
    const result = addDish(catalogueWithCategories(), draft({ title: '   ' }), sequentialIds());

    expect(result).toEqual({ ok: false, error: { code: 'titleRequired' } });
  });

  it('rejects an unknown category', () => {
    const unknown = 'cat-unknown' as CategoryId;
    const result = addDish(
      catalogueWithCategories(),
      draft({ categoryIds: [unknown] }),
      sequentialIds(),
    );

    expect(result).toEqual({ ok: false, error: { code: 'unknownCategory', categoryId: unknown } });
  });

  it('normalises ingredients by trimming, dropping blanks and removing case-insensitive duplicates', () => {
    const catalogue = addOne(catalogueWithCategories(), {
      ingredients: [' Spinach ', '', 'spinach', 'Potatoes ', '   ', 'Tartar sauce'],
    });

    expect(catalogue.dishes[0].ingredients).toEqual(['Spinach', 'Potatoes', 'Tartar sauce']);
  });

  it('removes duplicate categories', () => {
    const catalogue = addOne(catalogueWithCategories(), {
      categoryIds: [POTATOES, POTATOES, RICE],
    });

    expect(catalogue.dishes[0].categoryIds).toEqual([POTATOES, RICE]);
  });

  it('does not change the input catalogue', () => {
    const original = catalogueWithCategories();

    addOne(original);

    expect(original.dishes).toEqual([]);
  });
});

describe('updateDish', () => {
  it('replaces the fields of an existing dish and keeps its id', () => {
    const catalogue = addOne(catalogueWithCategories());
    const dishId = catalogue.dishes[0].id;

    const result = updateDish(catalogue, dishId, draft({ title: 'Rotkraut', categoryIds: [RICE] }));

    expect(result).toEqual({
      ok: true,
      value: {
        categories: catalogue.categories,
        dishes: [
          {
            id: dishId,
            title: 'Rotkraut',
            categoryIds: [RICE],
            ingredients: [],
            source: null,
            variant: null,
          },
        ],
      },
    });
  });

  it('rejects an unknown dish id', () => {
    const missing = 'missing' as DishId;

    const result = updateDish(catalogueWithCategories(), missing, draft());

    expect(result).toEqual({ ok: false, error: { code: 'dishNotFound', dishId: missing } });
  });

  it('rejects invalid input and keeps the dish unchanged', () => {
    const catalogue = addOne(catalogueWithCategories());
    const dishId = catalogue.dishes[0].id;

    const result = updateDish(catalogue, dishId, draft({ title: '' }));

    expect(result).toEqual({ ok: false, error: { code: 'titleRequired' } });
    expect(catalogue.dishes[0].title).toBe('Fischstaebchen');
  });
});

describe('removeDish', () => {
  it('removes only the given dish', () => {
    const generate = sequentialIds();
    let catalogue = addOne(catalogueWithCategories(), { title: 'Gnocchi' }, generate);
    catalogue = addOne(catalogue, { title: 'Reis' }, generate);
    const gnocchiId = catalogue.dishes[0].id;

    const result = removeDish(catalogue, gnocchiId);

    expect(result.ok && result.value.dishes.map((dish) => dish.title)).toEqual(['Reis']);
  });

  it('rejects an unknown dish id', () => {
    const missing = 'missing' as DishId;

    const result = removeDish(catalogueWithCategories(), missing);

    expect(result).toEqual({ ok: false, error: { code: 'dishNotFound', dishId: missing } });
  });
});

describe('updateDish with several dishes', () => {
  it('changes only the dish that is updated', () => {
    const generate = sequentialIds();
    let catalogue = addOne(catalogueWithCategories(), { title: 'Gnocchi' }, generate);
    catalogue = addOne(catalogue, { title: 'Reis' }, generate);
    const reisId = catalogue.dishes[1].id;

    const result = updateDish(catalogue, reisId, draft({ title: 'Curry' }));

    expect(result.ok && result.value.dishes.map((dish) => dish.title)).toEqual([
      'Gnocchi',
      'Curry',
    ]);
  });
});
