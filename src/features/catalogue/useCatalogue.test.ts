import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { DishDraft } from '../../domain/dishes';
import type { CategoryId } from '../../domain/ids';
import { err, ok } from '../../shared/result';
import { CATALOGUE_STORAGE_KEY } from '../../storage/catalogueRepository';
import type { KeyValueStore } from '../../storage/keyValueStore';
import { createMemoryStore } from '../../test/memoryStore';
import { createStoreWithoutDishes } from '../../test/catalogueStore';
import { STARTER_CATEGORY_NAMES, STARTER_DISHES } from '../../domain/starterDishes';
import { useCatalogue } from './useCatalogue';

const STORED_RECORD = JSON.stringify({
  schemaVersion: 1,
  categories: [{ id: 'cat-rice', name: 'Rice' }],
  dishes: [],
});

function draft(overrides: Partial<DishDraft> = {}): DishDraft {
  return {
    title: 'Gnocchi',
    categoryIds: [],
    ingredients: [],
    source: '',
    variant: '',
    ...overrides,
  };
}

function renderWithStore(store: KeyValueStore) {
  return renderHook(() => useCatalogue(ok(store)));
}

describe('useCatalogue', () => {
  it('starts with the default categories when nothing is stored', () => {
    const store = createMemoryStore();

    const { result } = renderWithStore(store);

    expect(result.current.catalogue.categories.map((category) => category.name)).toEqual([
      'Pasta',
      'Kartoffeln',
      'Reis',
      'Sonstige',
      'Kuchen und Wähen',
    ]);
    expect(result.current.loadError).toBeNull();
    expect(store.values.size).toBe(0);
  });

  it('loads the catalogue stored on the device', () => {
    const store = createMemoryStore({ [CATALOGUE_STORAGE_KEY]: STORED_RECORD });

    const { result } = renderWithStore(store);

    expect(result.current.catalogue.categories.map((category) => category.name)).toEqual(['Rice']);
  });

  it('adds a dish to the state and persists it', () => {
    const store = createStoreWithoutDishes();
    const { result } = renderWithStore(store);
    const potatoesId = result.current.catalogue.categories[0].id;

    let outcome;
    act(() => {
      outcome = result.current.addDish(draft({ categoryIds: [potatoesId] }));
    });

    expect(outcome).toEqual({ ok: true, value: undefined });
    expect(result.current.catalogue.dishes.map((dish) => dish.title)).toEqual(['Gnocchi']);
    expect(store.values.get(CATALOGUE_STORAGE_KEY)).toContain('"title":"Gnocchi"');
  });

  it('returns a validation error and changes neither state nor storage', () => {
    const store = createStoreWithoutDishes();
    const { result } = renderWithStore(store);
    const storedBefore = store.values.get(CATALOGUE_STORAGE_KEY);

    let outcome;
    act(() => {
      outcome = result.current.addDish(draft({ title: '  ' }));
    });

    expect(outcome).toEqual({ ok: false, error: { code: 'titleRequired' } });
    expect(result.current.catalogue.dishes).toEqual([]);
    expect(store.values.get(CATALOGUE_STORAGE_KEY)).toBe(storedBefore);
  });

  it('updates and removes dishes', () => {
    const { result } = renderWithStore(createStoreWithoutDishes());

    act(() => {
      result.current.addDish(draft());
    });
    const dishId = result.current.catalogue.dishes[0].id;
    act(() => {
      result.current.updateDish(dishId, draft({ title: 'Rotkraut' }));
    });
    expect(result.current.catalogue.dishes.map((dish) => dish.title)).toEqual(['Rotkraut']);

    act(() => {
      result.current.removeDish(dishId);
    });
    expect(result.current.catalogue.dishes).toEqual([]);
  });

  it('manages categories and keeps dishes when a category is deleted', () => {
    const { result } = renderWithStore(createStoreWithoutDishes());

    act(() => {
      result.current.createCategory('Cakes');
    });
    const cakesId = result.current.catalogue.categories.at(-1)?.id as CategoryId;
    act(() => {
      result.current.renameCategory(cakesId, 'Desserts');
    });
    act(() => {
      result.current.addDish(draft({ categoryIds: [cakesId] }));
    });
    act(() => {
      result.current.deleteCategory(cakesId);
    });

    expect(result.current.catalogue.categories.map((category) => category.name)).toEqual([
      'Potatoes',
      'Pasta',
      'Rice',
    ]);
    expect(result.current.catalogue.dishes.map((dish) => dish.categoryIds)).toEqual([[]]);
  });

  it('keeps corrupt stored data untouched and blocks changes', () => {
    const store = createMemoryStore({ [CATALOGUE_STORAGE_KEY]: '{broken' });
    const { result } = renderWithStore(store);

    expect(result.current.loadError).toEqual({
      code: 'corrupt',
      reason: 'stored data is not valid JSON',
    });
    expect(result.current.catalogue.categories).toHaveLength(STARTER_CATEGORY_NAMES.length);

    let outcome;
    act(() => {
      outcome = result.current.addDish(draft());
    });

    expect(outcome).toEqual({ ok: false, error: result.current.loadError });
    expect(store.values.get(CATALOGUE_STORAGE_KEY)).toBe('{broken');
  });

  it('reports storage that is unavailable and blocks changes', () => {
    const cause = new Error('SecurityError');
    const { result } = renderHook(() => useCatalogue(err({ code: 'unavailable', cause })));

    expect(result.current.loadError).toEqual({ code: 'unavailable', cause });

    let outcome;
    act(() => {
      outcome = result.current.createCategory('Cakes');
    });

    expect(outcome).toEqual({ ok: false, error: { code: 'unavailable', cause } });
    expect(result.current.catalogue.categories).toHaveLength(STARTER_CATEGORY_NAMES.length);
  });

  it('reports a failed write and keeps the previous catalogue', () => {
    const cause = new Error('QuotaExceededError');
    const store: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw cause;
      },
    };
    const { result } = renderWithStore(store);

    let outcome;
    act(() => {
      outcome = result.current.addDish(draft());
    });

    expect(outcome).toEqual({ ok: false, error: { code: 'writeFailed', cause } });
    expect(result.current.catalogue.dishes).toHaveLength(STARTER_DISHES.length);
  });
});
