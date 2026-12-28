import { describe, expect, it } from 'vitest';
import { createCategory, deleteCategory, renameCategory } from './categories';
import type { Catalogue } from './catalogue';
import type { CategoryId, DishId } from './ids';

const POTATOES = 'cat-potatoes' as CategoryId;
const PASTA = 'cat-pasta' as CategoryId;
const MISSING = 'cat-missing' as CategoryId;

function sequentialIds(): () => string {
  let next = 0;
  return () => {
    next += 1;
    return `cat-new-${next}`;
  };
}

function catalogueWithCategories(): Catalogue {
  return {
    categories: [
      { id: POTATOES, name: 'Potatoes' },
      { id: PASTA, name: 'Pasta' },
    ],
    dishes: [
      {
        id: 'dish-1' as DishId,
        title: 'Rotkraut',
        categoryIds: [POTATOES, PASTA],
        ingredients: [],
        source: null,
        variant: null,
      },
      {
        id: 'dish-2' as DishId,
        title: 'Gnocchi',
        categoryIds: [PASTA],
        ingredients: [],
        source: null,
        variant: null,
      },
    ],
  };
}

describe('createCategory', () => {
  it('appends a new category with a generated id', () => {
    const result = createCategory(catalogueWithCategories(), 'Rice', sequentialIds());

    expect(result.ok && result.value.categories.map((c) => [c.id, c.name])).toEqual([
      [POTATOES, 'Potatoes'],
      [PASTA, 'Pasta'],
      ['cat-new-1', 'Rice'],
    ]);
  });

  it('trims the name', () => {
    const result = createCategory(catalogueWithCategories(), '  Cakes  ', sequentialIds());

    expect(result.ok && result.value.categories.at(-1)?.name).toBe('Cakes');
  });

  it('rejects an empty name', () => {
    const result = createCategory(catalogueWithCategories(), '   ', sequentialIds());

    expect(result).toEqual({ ok: false, error: { code: 'nameRequired' } });
  });

  it('rejects a name that already exists, ignoring case', () => {
    const result = createCategory(catalogueWithCategories(), ' POTATOES ', sequentialIds());

    expect(result).toEqual({ ok: false, error: { code: 'nameTaken', name: 'POTATOES' } });
  });
});

describe('renameCategory', () => {
  it('renames the category and keeps its id and dishes', () => {
    const catalogue = catalogueWithCategories();

    const result = renameCategory(catalogue, POTATOES, 'Kartoffeln');

    expect(result).toEqual({
      ok: true,
      value: {
        ...catalogue,
        categories: [{ id: POTATOES, name: 'Kartoffeln' }, catalogue.categories[1]],
      },
    });
  });

  it('allows changing only the case of its own name', () => {
    const result = renameCategory(catalogueWithCategories(), PASTA, 'pasta');

    expect(result.ok && result.value.categories[1].name).toBe('pasta');
  });

  it('rejects the name of another category, ignoring case', () => {
    const result = renameCategory(catalogueWithCategories(), POTATOES, 'pasta');

    expect(result).toEqual({ ok: false, error: { code: 'nameTaken', name: 'pasta' } });
  });

  it('rejects an empty name', () => {
    const result = renameCategory(catalogueWithCategories(), POTATOES, '');

    expect(result).toEqual({ ok: false, error: { code: 'nameRequired' } });
  });

  it('rejects an unknown category', () => {
    const result = renameCategory(catalogueWithCategories(), MISSING, 'Rice');

    expect(result).toEqual({ ok: false, error: { code: 'categoryNotFound', categoryId: MISSING } });
  });
});

describe('deleteCategory', () => {
  it('removes the category from the list and from every dish', () => {
    const result = deleteCategory(catalogueWithCategories(), PASTA);

    expect(result).toEqual({
      ok: true,
      value: {
        categories: [{ id: POTATOES, name: 'Potatoes' }],
        dishes: [
          {
            id: 'dish-1',
            title: 'Rotkraut',
            categoryIds: [POTATOES],
            ingredients: [],
            source: null,
            variant: null,
          },
          {
            id: 'dish-2',
            title: 'Gnocchi',
            categoryIds: [],
            ingredients: [],
            source: null,
            variant: null,
          },
        ],
      },
    });
  });

  it('keeps all dishes', () => {
    const result = deleteCategory(catalogueWithCategories(), POTATOES);

    expect(result.ok && result.value.dishes.map((dish) => dish.title)).toEqual([
      'Rotkraut',
      'Gnocchi',
    ]);
  });

  it('rejects an unknown category', () => {
    const result = deleteCategory(catalogueWithCategories(), MISSING);

    expect(result).toEqual({ ok: false, error: { code: 'categoryNotFound', categoryId: MISSING } });
  });
});
