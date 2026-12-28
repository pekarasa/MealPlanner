import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Catalogue } from '../domain/catalogue';
import type { CategoryId, DishId } from '../domain/ids';
import {
  CATALOGUE_STORAGE_KEY,
  loadCatalogue,
  openLocalStorage,
  saveCatalogue,
  type KeyValueStore,
} from './catalogueRepository';

function createMemoryStore(initial: Record<string, string> = {}): KeyValueStore & {
  values: Map<string, string>;
} {
  const values = new Map<string, string>(Object.entries(initial));
  return {
    values,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
}

function sequentialIds(): () => string {
  let next = 0;
  return () => {
    next += 1;
    return `id-${next}`;
  };
}

function storedRecord(record: unknown): Record<string, string> {
  return { [CATALOGUE_STORAGE_KEY]: JSON.stringify(record) };
}

const VALID_RECORD = {
  schemaVersion: 1,
  categories: [{ id: 'cat-1', name: 'Potatoes' }],
  dishes: [
    {
      id: 'dish-1',
      title: 'Fischstaebchen',
      categoryIds: ['cat-1'],
      ingredients: ['Spinach'],
      source: null,
      variant: 'Pastinake',
    },
  ],
};

const EXPECTED_CATALOGUE: Catalogue = {
  categories: [{ id: 'cat-1' as CategoryId, name: 'Potatoes' }],
  dishes: [
    {
      id: 'dish-1' as DishId,
      title: 'Fischstaebchen',
      categoryIds: ['cat-1' as CategoryId],
      ingredients: ['Spinach'],
      source: null,
      variant: 'Pastinake',
    },
  ],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('loadCatalogue', () => {
  it('returns the default catalogue on first start without writing to storage', () => {
    const store = createMemoryStore();

    const result = loadCatalogue(store, sequentialIds());

    expect(result.ok && result.value.categories.map((category) => category.name)).toEqual([
      'Potatoes',
      'Pasta',
      'Rice',
    ]);
    expect(store.values.size).toBe(0);
  });

  it('reads a stored catalogue of the current schema version', () => {
    const store = createMemoryStore(storedRecord(VALID_RECORD));

    expect(loadCatalogue(store, sequentialIds())).toEqual({ ok: true, value: EXPECTED_CATALOGUE });
  });

  it('reports data that is not valid JSON and does not overwrite it', () => {
    const store = createMemoryStore({ [CATALOGUE_STORAGE_KEY]: '{not json' });

    const result = loadCatalogue(store, sequentialIds());

    expect(result).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'stored data is not valid JSON' },
    });
    expect(store.values.get(CATALOGUE_STORAGE_KEY)).toBe('{not json');
  });

  it('reports an unknown schema version', () => {
    const store = createMemoryStore(storedRecord({ ...VALID_RECORD, schemaVersion: 2 }));

    expect(loadCatalogue(store, sequentialIds())).toEqual({
      ok: false,
      error: { code: 'unsupportedVersion', version: 2 },
    });
  });

  it('reports a missing schema version as unsupported', () => {
    const store = createMemoryStore(storedRecord({ ...VALID_RECORD, schemaVersion: undefined }));

    expect(loadCatalogue(store, sequentialIds())).toEqual({
      ok: false,
      error: { code: 'unsupportedVersion', version: undefined },
    });
  });

  it('reports data that is not an object', () => {
    const store = createMemoryStore(storedRecord(['not', 'an', 'object']));

    expect(loadCatalogue(store, sequentialIds())).toEqual({
      ok: false,
      error: { code: 'corrupt', reason: 'stored data is not an object' },
    });
  });

  it('reports a dish with a wrong field type and names the dish', () => {
    const record = {
      ...VALID_RECORD,
      dishes: [{ ...VALID_RECORD.dishes[0], ingredients: 'Spinach' }],
    };
    const store = createMemoryStore(storedRecord(record));

    expect(loadCatalogue(store, sequentialIds())).toEqual({
      ok: false,
      error: {
        code: 'corrupt',
        reason: 'invalid entry in "dishes": dish "Fischstaebchen" has invalid ingredients',
      },
    });
  });

  it('reports a category without a name', () => {
    const record = { ...VALID_RECORD, categories: [{ id: 'cat-1' }] };
    const store = createMemoryStore(storedRecord(record));

    expect(loadCatalogue(store, sequentialIds())).toEqual({
      ok: false,
      error: {
        code: 'corrupt',
        reason: 'invalid entry in "categories": category name must be a string',
      },
    });
  });

  it('reports a dish that references an unknown category', () => {
    const record = {
      ...VALID_RECORD,
      dishes: [{ ...VALID_RECORD.dishes[0], categoryIds: ['cat-missing'] }],
    };
    const store = createMemoryStore(storedRecord(record));

    expect(loadCatalogue(store, sequentialIds())).toEqual({
      ok: false,
      error: {
        code: 'corrupt',
        reason: 'dish "Fischstaebchen" references unknown category "cat-missing"',
      },
    });
  });

  it('reports storage that cannot be read', () => {
    const cause = new Error('SecurityError');
    const store: KeyValueStore = {
      getItem: () => {
        throw cause;
      },
      setItem: () => undefined,
    };

    expect(loadCatalogue(store, sequentialIds())).toEqual({
      ok: false,
      error: { code: 'unavailable', cause },
    });
  });
});

describe('saveCatalogue', () => {
  it('stores the catalogue with its schema version', () => {
    const store = createMemoryStore();

    const result = saveCatalogue(store, EXPECTED_CATALOGUE);

    expect(result).toEqual({ ok: true, value: undefined });
    expect(JSON.parse(store.values.get(CATALOGUE_STORAGE_KEY) ?? '')).toEqual(VALID_RECORD);
  });

  it('loads back exactly what was saved', () => {
    const store = createMemoryStore();

    saveCatalogue(store, EXPECTED_CATALOGUE);

    expect(loadCatalogue(store, sequentialIds())).toEqual({ ok: true, value: EXPECTED_CATALOGUE });
  });

  it('reports a failed write, for example when the quota is exceeded', () => {
    const cause = new Error('QuotaExceededError');
    const store: KeyValueStore = {
      getItem: () => null,
      setItem: () => {
        throw cause;
      },
    };

    expect(saveCatalogue(store, EXPECTED_CATALOGUE)).toEqual({
      ok: false,
      error: { code: 'writeFailed', cause },
    });
  });
});

describe('openLocalStorage', () => {
  it('returns the browser local storage', () => {
    const result = openLocalStorage();

    expect(result.ok && result.value).toBe(window.localStorage);
  });

  it('reports local storage that the browser refuses to provide', () => {
    const cause = new Error('SecurityError');
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw cause;
    });

    expect(openLocalStorage()).toEqual({ ok: false, error: { code: 'unavailable', cause } });
  });
});
